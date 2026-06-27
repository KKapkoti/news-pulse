"use client";
import { useMemo } from "react";
import type { TimelineItem } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

const BAR_COLORS: Record<string, string> = {
  "BBC News": "#ef4444",
  "NPR": "#6366f1",
  "The Guardian": "#22c55e",
};
const getColor = (sources: string[]) =>
  sources.length === 1 ? (BAR_COLORS[sources[0]] || "#4f9cf9") : "#4f9cf9";

const MONTHS = [""];

interface Props {
  items: TimelineItem[];
  loading: boolean;
  onSelect: (id: string) => void;
  selectedId?: string;
}

export default function Timeline({ items, loading, onSelect, selectedId }: Props) {
  const { gStart, dur } = useMemo(() => {
    if (!items.length) return { gStart: 0, dur: 1 };
    const times = items.flatMap(i => [new Date(i.start).getTime(), new Date(i.end).getTime()]);
    const gStart = Math.min(...times);
    return { gStart, dur: Math.max(Math.max(...times) - gStart, 1) };
  }, [items]);

  if (loading) return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
        <div className="skeleton" style={{ width: 140, height: 16 }} />
      </div>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderBottom: "1px solid rgba(255,255,255,.03)" }}>
          <div className="skeleton" style={{ width: 130, height: 32, flexShrink: 0 }} />
          <div className="skeleton" style={{ flex: 1, height: 18 }} />
          <div className="skeleton" style={{ width: 24, height: 14 }} />
        </div>
      ))}
    </div>
  );

  if (!items.length) return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, color: "var(--muted)" }}>
      <svg width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
      </svg>
      <p style={{ fontSize: 13, fontWeight: 500 }}>No clusters yet</p>
      <p style={{ fontSize: 12, color: "var(--faint)" }}>Click &ldquo;Refresh data&rdquo; to fetch live articles</p>
    </div>
  );

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Topic Timeline</span>
        <div style={{ display: "flex", background: "var(--surface2)", borderRadius: 8, padding: 3, gap: 2 }}>
          {/* {["24h", "Week", "Month"].map(t => (
            <span key={t} style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: "pointer", background: t === "Week" ? "var(--surface3)" : "transparent", color: t === "Week" ? "var(--text)" : "var(--muted)" }}>{t}</span>
          ))} */}
        </div>
      </div>

      {/* Axis */}
      {/* <div style={{ padding: "8px 18px 0", marginLeft: 130 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--faint)", paddingBottom: 4 }}>
          {MONTHS.map(m => <span key={m}>{m}</span>)}
        </div>
        <div style={{ height: 1, background: "var(--border)" }} />
      </div> */}

      {/* Rows */}
      <div style={{  overflowY: "auto", maxHeight: "52vh"  }}>
        {items.map((item, i) => {
          const s = new Date(item.start).getTime();
          const e = new Date(item.end).getTime();
          const left = ((s - gStart) / dur) * 100;
          const width = "100%"; // Math.max(((e - s) / dur) * 100, 0.5);
          const color = getColor(item.sources);
          const sel = item.id === selectedId;
          return (
            <div key={item.id} onClick={() => onSelect(item.id)} style={{ padding: "6px 18px", borderBottom: "1px solid rgba(255,255,255,.03)" }}>
              <div className="news-row" style={{ display: "flex", alignItems: "right", flexWrap: "wrap", gap: 8, cursor: "pointer", background: sel ? "rgba(79,156,249,.07)" : "transparent", transition: "background .15s", padding: "6px" }}>

                {/* Box 1: Label */}
                <div style={{  flex: "0 0 70%",
              width: "70%", background: "rgba(255,255,255,.05)", borderRadius: 6, padding: "4px 10px",  minWidth: 0,
    boxSizing: "border-box" }}>
                  <div style={{ fontSize: 11, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: sel ? "var(--accent)" : "var(--text)" }}>{item.label}</div>
                </div>

                {/* Box 2: Article Count */}
                <div style={{ background: "rgba(255,255,255,.05)", borderRadius: 6, padding: "4px 10px" }}>
                  <div style={{ fontSize: 10, color: "var(--muted)", whiteSpace: "nowrap" }}>📰 {item.article_count} articles</div>
                </div>

                {/* Box 3: Time */}
                <div style={{ background: "rgba(255,255,255,.05)", borderRadius: 6, padding: "4px 10px" }}>
                  <div style={{ fontSize: 10, color: "var(--muted)", whiteSpace: "nowrap" }}>🕐 {formatDistanceToNow(new Date(item.end), { addSuffix: true })}</div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ padding: "10px 18px", borderTop: "1px solid var(--border)", display: "flex", gap: 16, flexWrap: "wrap" }}>
        {Object.entries(BAR_COLORS).map(([src, col]) => (
          <span key={src} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--muted)" }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: col, display: "inline-block" }} />{src}
          </span>
        ))}
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--muted)" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#4f9cf9", display: "inline-block" }} />Multi-source
        </span>
      </div>
    </div>
  );
}
