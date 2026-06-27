#!/usr/bin/env python3
"""
News Pulse - RSS Scraper & Topic Grouper
Sources: BBC News, NPR, The Guardian
Approach: TF-IDF + cosine similarity clustering
"""
import os
import re
import logging
import hashlib
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import feedparser
import requests
import trafilatura
import numpy as np
import nltk
from dotenv import load_dotenv
from pymongo import MongoClient, UpdateOne
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.cluster import DBSCAN

load_dotenv()
nltk.download("stopwords", quiet=True)
nltk.download("punkt", quiet=True)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger(__name__)

MONGO_URI = os.environ["MONGO_URI"]
DB_NAME = os.environ.get("DB_NAME", "newspulse")

RSS_FEEDS = [
    {"source": "BBC News",     "url": "http://feeds.bbci.co.uk/news/rss.xml"},
    {"source": "NPR",          "url": "https://feeds.npr.org/1001/rss.xml"},
    {"source": "The Guardian", "url": "https://www.theguardian.com/world/rss"},
]

SIMILARITY_THRESHOLD = 0.30  # articles with cosine sim >= this go in same cluster


# ── helpers ──────────────────────────────────────────────────

def article_id(url: str) -> str:
    return hashlib.sha1(url.encode()).hexdigest()


def parse_date(entry) -> datetime:
    for field in ("published", "updated"):
        raw = entry.get(field)
        if raw:
            try:
                return parsedate_to_datetime(raw).astimezone(timezone.utc)
            except Exception:
                pass
    return datetime.now(timezone.utc)


def fetch_full_text(url: str) -> str:
    try:
        downloaded = trafilatura.fetch_url(url)
        if downloaded:
            text = trafilatura.extract(downloaded, include_comments=False, include_tables=False)
            if text:
                return text[:5000]
    except Exception as e:
        log.debug("trafilatura failed for %s: %s", url, e)
    # fallback: return empty string; caller will use summary
    return ""


def clean_html(raw: str) -> str:
    return re.sub(r"<[^>]+>", " ", raw or "").strip()


# ── ingestion ────────────────────────────────────────────────

def ingest_feeds(db) -> list[dict]:
    articles_col = db["articles"]
    new_articles = []

    for feed_meta in RSS_FEEDS:
        log.info("Fetching feed: %s", feed_meta["source"])
        try:
            parsed = feedparser.parse(feed_meta["url"])
        except Exception as e:
            log.warning("Feed parse error %s: %s", feed_meta["url"], e)
            continue

        for entry in parsed.entries[:30]:
            url = entry.get("link", "")
            if not url:
                continue

            _id = article_id(url)
            if articles_col.count_documents({"_id": _id}, limit=1):
                continue  # already stored

            title = entry.get("title", "").strip()
            summary = clean_html(
                entry.get("summary", "") or entry.get("description", "") or ""
            )
            published_at = parse_date(entry)

            log.info("Fetching full text: %s", title[:60])
            body = fetch_full_text(url) or summary

            article = {
                "_id": _id,
                "title": title,
                "summary": summary,
                "body": body,
                "url": url,
                "source": feed_meta["source"],
                "published_at": published_at,
                "cluster_id": None,
                "ingested_at": datetime.now(timezone.utc),
            }
            articles_col.insert_one(article)
            new_articles.append(article)
            log.info("Stored: %s [%s]", title[:60], feed_meta["source"])

    log.info("Ingested %d new articles", len(new_articles))
    return new_articles


# ── clustering ───────────────────────────────────────────────

def cluster_articles(db):
    articles_col = db["articles"]
    clusters_col = db["clusters"]

    # Load all articles
    articles = list(articles_col.find({}).sort("published_at", -1).limit(500))
    if len(articles) < 2:
        log.info("Not enough articles to cluster")
        return

    log.info("Clustering %d articles...", len(articles))

    # Build corpus: title + summary are most signal-dense
    corpus = [
        (a["title"] + " " + a.get("summary", ""))[:1000]
        for a in articles
    ]

    # TF-IDF vectorise
    from nltk.corpus import stopwords
    stop = list(stopwords.words("english"))
    vectorizer = TfidfVectorizer(
        max_features=5000,
        stop_words=stop,
        ngram_range=(1, 2),
        min_df=1,
    )
    X = vectorizer.fit_transform(corpus)

    # Cosine similarity matrix
    sim = cosine_similarity(X)

    # DBSCAN on distance matrix (distance = 1 - similarity)
    dist = 1 - sim
    dist = np.clip(dist, 0, 1)

    dbscan = DBSCAN(
        eps=1 - SIMILARITY_THRESHOLD,
        min_samples=2,
        metric="precomputed",
    )
    labels = dbscan.fit_predict(dist)

    # Map cluster label → article ids
    from collections import defaultdict
    cluster_map = defaultdict(list)
    for idx, label in enumerate(labels):
        cluster_map[label].append(idx)

    # Clear old cluster assignments
    articles_col.update_many({}, {"$set": {"cluster_id": None}})
    clusters_col.delete_many({})

    feature_names = vectorizer.get_feature_names_out()
    ops = []

    for label, indices in cluster_map.items():
        if label == -1:
            # noise — singleton clusters (each article its own cluster)
            for idx in indices:
                a = articles[idx]
                top_words = _top_words(X[idx], feature_names, n=3)
                cluster_label = top_words or a["title"][:40]
                c_id = f"singleton_{a['_id']}"
                _save_cluster(
                    clusters_col, articles_col,
                    c_id, cluster_label, [a], [a["source"]]
                )
        else:
            group = [articles[i] for i in indices]
            # Pick top TF-IDF terms from centroid
            centroid = X[indices].mean(axis=0)
            centroid_arr = np.asarray(centroid).flatten()
            top_words = _top_words_from_dense(centroid_arr, feature_names, n=4)
            cluster_label = top_words or group[0]["title"][:60]
            sources = list({a["source"] for a in group})
            c_id = f"cluster_{label}"
            _save_cluster(clusters_col, articles_col, c_id, cluster_label, group, sources)

    log.info("Clustering complete. %d clusters created.", clusters_col.count_documents({}))


def _top_words(sparse_row, feature_names, n=3):
    if hasattr(sparse_row, "todense"):
        dense = np.asarray(sparse_row.todense()).ravel()
    else:
        dense = np.asarray(sparse_row).ravel()
    return _top_words_from_dense(dense, feature_names, n)


def _top_words_from_dense(arr, feature_names, n=3):
    dense = np.asarray(arr).ravel()
    top_idx = dense.argsort()[-n:][::-1]
    words = [feature_names[i] for i in top_idx if dense[i] > 0]
    return " · ".join(words[:n]).title() if words else ""


def _save_cluster(clusters_col, articles_col, c_id, label, group, sources):
    times = [a["published_at"] for a in group]
    cluster_doc = {
        "_id": c_id,
        "label": label,
        "article_count": len(group),
        "sources": sources,
        "earliest": min(times),
        "latest": max(times),
        "updated_at": datetime.now(timezone.utc),
    }
    clusters_col.replace_one({"_id": c_id}, cluster_doc, upsert=True)
    ids = [a["_id"] for a in group]
    articles_col.update_many({"_id": {"$in": ids}}, {"$set": {"cluster_id": c_id}})


# ── main ─────────────────────────────────────────────────────

def run():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    db["articles"].create_index("url", unique=False)
    db["articles"].create_index("cluster_id")
    db["clusters"].create_index("earliest")

    log.info("=== Starting ingestion ===")
    ingest_feeds(db)
    log.info("=== Starting clustering ===")
    cluster_articles(db)
    log.info("=== Done ===")
    client.close()


if __name__ == "__main__":
    run()
