export interface TimelineItem {
  id: string;
  label: string;
  sources: string[];
  start: string;
  end: string;
  article_count: number;
  intensity: number;
}

export interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  published_at: string;
}

export interface ClusterDetail {
  id: string;
  label: string;
  sources: string[];
  time_range: { from: string; to: string };
  articles: Article[];
}

export interface TimelineResponse {
  meta: {
    total_clusters: number;
    global_start: string | null;
    global_end:   string | null;
  };
  items: TimelineItem[];
}
