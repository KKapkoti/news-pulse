import { Router } from "express";
import Cluster from "../models/Cluster.js";
import Article from "../models/Article.js";

const router = Router();

// GET /clusters
router.get("/", async (req, res, next) => {
  try {
    const { source } = req.query;
    let clusters = await Cluster.find({}).sort({ latest: -1 }).lean();

    if (source) {
      const sources = source.split(",").map((s) => s.trim());
      clusters = clusters.filter((c) =>
        c.sources.some((s) => sources.includes(s))
      );
    }

    res.json({
      total: clusters.length,
      clusters: clusters.map((c) => ({
        id: c._id,
        label: c.label,
        article_count: c.article_count,
        sources: c.sources,
        time_range: { from: c.earliest, to: c.latest },
      })),
    });
  } catch (e) {
    next(e);
  }
});

// GET /clusters/:id
router.get("/:id", async (req, res, next) => {
  try {
    const cluster = await Cluster.findById(req.params.id).lean();
    if (!cluster) return res.status(404).json({ error: "Cluster not found" });

    const articles = await Article.find({ cluster_id: req.params.id })
      .sort({ published_at: 1 })
      .lean();

    res.json({
      id: cluster._id,
      label: cluster.label,
      sources: cluster.sources,
      time_range: { from: cluster.earliest, to: cluster.latest },
      articles: articles.map((a) => ({
        id: a._id,
        title: a.title,
        summary: a.summary,
        url: a.url,
        source: a.source,
        published_at: a.published_at,
      })),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
