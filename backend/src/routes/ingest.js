import { Router } from "express";
import { createHash } from "crypto";
import Article from "../models/Article.js";
import Cluster from "../models/Cluster.js";

const router = Router();

const RSS_FEEDS = [
  { source: "BBC News", url: "http://feeds.bbci.co.uk/news/rss.xml" },
  { source: "NPR", url: "https://feeds.npr.org/1001/rss.xml" },
  { source: "The Guardian", url: "https://www.theguardian.com/world/rss" },
];

function hashId(value) {
  return createHash("sha1").update(value).digest("hex");
}

function parseDate(value) {
  if (!value) return new Date();
  const date = new Date(value);
  return isNaN(date.getTime()) ? new Date() : date;
}

function stripCdata(value) {
  return value.replace(/^<!\[CDATA\[(.*)\]\]>$/s, "$1");
}

function extractTag(text, tag) {
  const regex = new RegExp(`<${tag}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = regex.exec(text);
  return match ? stripCdata(match[1].trim()) : "";
}

function parseItems(xml) {
  const itemRegex = /<item[\s\S]*?<\/item>/gi;
  const items = xml.match(itemRegex) || [];
  return items.map((itemXml) => ({
    title: extractTag(itemXml, "title") || "Untitled",
    link: extractTag(itemXml, "link") || "",
    description: extractTag(itemXml, "description") || extractTag(itemXml, "summary") || "",
    pubDate: extractTag(itemXml, "pubDate") || extractTag(itemXml, "updated") || new Date().toISOString(),
  }));
}

function cleanText(raw = "") {
  return raw.replace(/<[^>]+>/g, " ").replace(/[\s\n\r]+/g, " ").trim();
}

function makeClusterLabel(title) {
  return title
    .replace(/[\n\r]+/g, " ")
    .replace(/\s+/g, " ")
    .split(" ")
    .filter((w) => w.length > 0)
    .slice(0, 4)
    .join(" ")
    .trim() || "News";
}

async function fetchFeedItems(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch feed ${url}: ${res.status}`);
  const xml = await res.text();
  return parseItems(xml);
}

async function createSingletonCluster(article) {
  const clusterId = `singleton_${article._id}`;
  const cluster = {
    _id: clusterId,
    label: makeClusterLabel(article.title),
    article_count: 1,
    sources: [article.source],
    earliest: article.published_at,
    latest: article.published_at,
    updated_at: new Date(),
  };
  await Cluster.create(cluster);
  await Article.updateOne({ _id: article._id }, { cluster_id: clusterId });
}

async function handleRefresh(req, res) {
  const results = await Promise.all(
    RSS_FEEDS.map(async (feed) => {
      try {
        const items = await fetchFeedItems(feed.url);
        let added = 0;

        for (const entry of items.slice(0, 30)) {
          if (!entry.link) continue;
          const id = hashId(entry.link);
          const exists = await Article.exists({ _id: id });
          if (exists) continue;

          const article = {
            _id: id,
            title: entry.title,
            summary: cleanText(entry.description),
            body: cleanText(entry.description),
            url: entry.link,
            source: feed.source,
            published_at: parseDate(entry.pubDate),
            cluster_id: null,
            ingested_at: new Date(),
          };

          await Article.create(article);
          await createSingletonCluster(article);
          added += 1;
        }

        return { source: feed.source, added, status: "ok" };
      } catch (error) {
        console.error(`Refresh feed failed: ${feed.source}`, error);
        return {
          source: feed.source,
          added: 0,
          status: "error",
          error: error instanceof Error ? error.message : "Fetch failed",
        };
      }
    })
  );

  const hasSuccess = results.some((item) => item.status === "ok");
  const status = hasSuccess ? "ok" : "error";
  const message = hasSuccess ? "News refreshed" : "News refresh failed for all sources";

  res.status(hasSuccess ? 200 : 500).json({ status, message, results });
}

router.get("/refresh", (_req, res) => {
  res.status(405).json({
    status: "error",
    message: "This endpoint accepts POST only. Use POST /ingest/refresh to trigger a refresh.",
  });
});

router.get("/trigger", (_req, res) => {
  res.status(405).json({
    status: "error",
    message: "This endpoint accepts POST only. Use POST /ingest/trigger to trigger a refresh.",
  });
});

router.post("/refresh", handleRefresh);
router.post("/trigger", handleRefresh);

export default router;
