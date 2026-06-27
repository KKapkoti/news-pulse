import { Router } from "express";
import Cluster from "../models/Cluster.js";

const router = Router();

// GET /timeline
// Returns clusters shaped for Gantt-style timeline plotting
router.get("/", async (req, res, next) => {
  try {
    const { source, limit = 100, start, end } = req.query;
    let clusters = await Cluster.find({}).sort({ earliest: -1 }).limit(Number(limit)).lean();

    if (source) {
      const sources = source.split(",").map((s) => s.trim());
      clusters = clusters.filter((c) =>
        c.sources.some((s) => sources.includes(s))
      );
    }

    // filter by date range if provided (expects ISO date or yyyy-mm-dd)
    if (start || end) {
      const sTs = start ? new Date(String(start)).getTime() : null;
      const eTs = end ? new Date(String(end)).getTime() : null;
      clusters = clusters.filter((c) => {
        const cStart = c.earliest ? new Date(c.earliest).getTime() : null;
        const cEnd = c.latest   ? new Date(c.latest).getTime()   : null;
        if (sTs && cEnd && cEnd < sTs) return false;
        if (eTs && cStart && cStart > eTs) return false;
        return true;
      });
    }

    // Find global bounds
    const allEarliest = clusters.map((c) => new Date(c.earliest).getTime()).filter(Boolean);
    const allLatest   = clusters.map((c) => new Date(c.latest).getTime()).filter(Boolean);
    const maxCount    = Math.max(...clusters.map((c) => c.article_count), 1);

    res.json({
      meta: {
        total_clusters: clusters.length,
        global_start: allEarliest.length ? new Date(Math.min(...allEarliest)).toISOString() : null,
        global_end:   allLatest.length   ? new Date(Math.max(...allLatest)).toISOString()   : null,
      },
      items: clusters.map((c) => ({
        id: c._id,
        label: c.label,
        sources: c.sources,
        start: c.earliest,
        end:   c.latest,
        article_count: c.article_count,
        // intensity: 0..1 normalised by max cluster size
        intensity: c.article_count / maxCount,
      })),
    });
  } catch (e) {
    next(e);
  }
});

export default router;
