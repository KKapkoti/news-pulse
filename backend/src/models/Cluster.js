import mongoose from "mongoose";

const ClusterSchema = new mongoose.Schema({
  _id: String,
  label: String,
  article_count: Number,
  sources: [String],
  earliest: Date,
  latest: Date,
  updated_at: Date,
}, { _id: false });

export default mongoose.model("Cluster", ClusterSchema, "clusters");
