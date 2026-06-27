# News Pulse — Topic-Clustered News Timeline

News Pulse is a full-stack news ingestion and timeline visualization app. It pulls live RSS articles from multiple news sources, groups articles by topic, stores them in MongoDB, and shows an interactive timeline with cluster detail.

---

## Overview

- `scraper/` contains the Python RSS scraper and clustering logic.
- `backend/` contains the Node.js + Express API that serves clusters, timeline data, and the refresh endpoint.
- `frontend/` contains the Next.js 14 app router UI that displays the timeline and lets users refresh data.
- MongoDB Atlas stores ingested articles and derived clusters.

---

## Architecture

```
[RSS feeds] -> scraper/ (Python)
                 └─ fetch RSS XML
                 └─ parse items
                 └─ create/update articles
                 └─ create topic clusters
                     └─ MongoDB Atlas
                           ^
                           |
backend/ (Node.js + Express)
  ├─ /timeline
  ├─ /clusters
  ├─ /clusters/:id
  └─ /ingest/refresh
                           |
                           v
frontend/ (Next.js 14)
  └─ interactive timeline + cluster detail
```

## Data Flow Diagram

```mermaid
flowchart TD
  RSS[RSS feeds]
  Scraper[Python scraper]
  DB[MongoDB Atlas]
  Backend[Node.js / Express API]
  Frontend[Next.js frontend]

  RSS --> Scraper
  Scraper --> DB
  Backend --> DB
  Frontend --> Backend
  Frontend -->|refresh| Backend
  Backend -->|timeline / clusters| Frontend
```

---

## What runs where, and why

- `scraper/` (Python): runs feed ingestion and topic grouping because the existing scraper code is written in Python and can use RSS/XML parsing plus text extraction easily.
- `backend/` (Node.js + Express): runs the REST API and MongoDB access. This keeps the frontend simple and lets the browser load only JSON data.
- `frontend/` (Next.js): runs the UI, query state, and page rendering. This separation keeps the visualization and user experience isolated from ingestion logic.

This split is intentional because the scraper is a data pipeline concern, the backend is an API/service layer, and the frontend is presentation.

---

## Setup Instructions

### Prerequisites

- Node.js 18+ (for backend and frontend)
- Python 3.10+ (for scraper)
- MongoDB Atlas cluster or local MongoDB
- Git and a terminal

### Local setup

1. Clone repository

```bash
git clone <repo-url>
cd news-pulse
```

2. Start MongoDB or use Atlas

- If using Atlas, copy the connection URI into backend and scraper env files.

3. Scraper

```bash
cd scraper
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Set MONGO_URI in .env
python scraper.py
```

4. Backend

```bash
cd ../backend
npm install
cp .env.example .env
# Set MONGO_URI and CORS_ORIGIN in .env
npm run dev
```

5. Frontend

```bash
cd ../frontend
npm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev
```

Open the frontend at `http://localhost:3000`.

---

## News Sources Used

The app ingests RSS articles from these sources:

- BBC News — `http://feeds.bbci.co.uk/news/rss.xml`
- NPR — `https://feeds.npr.org/1001/rss.xml`
- The Guardian — `https://www.theguardian.com/world/rss`

---

## Topic Grouping Approach

**Method:** simple lexical topic grouping using article text similarity.

1. Each article is represented by cleaned title/summary text.
2. The scraper groups articles by topic using a text-similarity based clustering rule.
3. The backend stores each article and a cluster for each topic.

### Limitations

- The grouping is lexical and does not understand deep semantics.
- Similar stories with different wording may not be grouped.
- Very short articles or noisy feed descriptions can produce weak clusters.
- The current approach is best for rough topic grouping, not precise event linking.

> If you want stronger grouping, use semantic embeddings / sentence transformers instead of plain lexical similarity.

---

## Deployment Notes

- `frontend/` is deployed on Vercel and serves the user interface.
- `backend/` is deployed as a serverless API and serves JSON endpoints for timeline/clusters/refresh.
- `scraper/` can run as a scheduled or manually triggered process, then writes data into MongoDB.
- MongoDB Atlas holds the canonical article and cluster data.

This separation means the UI only consumes API data, while ingestion and storage are handled independently.

---

## Tips

- Use the refresh button in the frontend to trigger `POST /ingest/refresh`.
- If the database is cleared, `POST /ingest/refresh` should ingest fresh feed items again.
- If you need a custom frontend alias, set it in Vercel.
