import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema({
  _id: String,
  title: String,
  summary: String,
  body: String,
  url: String,
  source: String,
  published_at: Date,
  cluster_id: { type: String, default: null },
  ingested_at: Date,
}, { _id: false });

export default mongoose.model("Article", ArticleSchema, "articles");
