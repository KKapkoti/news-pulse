"use client";
import type { ClusterDetail } from "@/lib/types";
import { format } from "date-fns";

const TAGS: Record<string,{bg:string;color:string}> = {
  "BBC News":     { bg:"rgba(239,68,68,.15)",  color:"#f87171" },
  "NPR":          { bg:"rgba(99,102,241,.15)", color:"#a5b4fc" },
  "The Guardian": { bg:"rgba(34,197,94,.15)",  color:"#4ade80" },
};

interface Props { cluster: ClusterDetail | null; loading: boolean; onClose: () => void; }

export default function ClusterDetail({ cluster, loading, onClose }: Props) {
  return (
    <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:16,overflow:"hidden",display:"flex",flexDirection:"column",maxHeight:"calc(100vh - 200px)",position:"sticky",top:0}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid var(--border)",flexShrink:0}}>
        <span style={{fontSize:13,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,marginRight:8}}>
          {loading ? "Loading…" : cluster?.label || "Cluster Details"}
        </span>
        <button onClick={onClose} style={{width:24,height:24,borderRadius:6,background:"var(--surface2)",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"var(--muted)",flexShrink:0}}>
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Skeleton */}
      {loading && (
        <div style={{padding:16,display:"flex",flexDirection:"column",gap:8}}>
          {Array.from({length:5},(_,i)=><div key={i} className="skeleton" style={{height:64}}/>)}
        </div>
      )}

      {/* Content */}
      {!loading && cluster && (
        <>
          <div style={{padding:"10px 18px",borderBottom:"1px solid var(--border)",display:"flex",gap:8,flexWrap:"wrap",fontSize:11,color:"var(--muted)",flexShrink:0}}>
            <span>{cluster.articles.length} articles</span>
            <span>·</span>
            <span>{format(new Date(cluster.time_range.from),"MMM d, HH:mm")} → {format(new Date(cluster.time_range.to),"MMM d, HH:mm")}</span>
          </div>
          <div style={{overflowY:"auto",flex:1,padding:12}}>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {cluster.articles.map(a => {
                const tag = TAGS[a.source] || { bg:"rgba(255,255,255,.08)", color:"var(--muted)" };
                return (
                  <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer"
                    style={{display:"flex",gap:12,alignItems:"flex-start",padding:12,borderRadius:10,background:"var(--surface2)",border:"1px solid var(--border)",textDecoration:"none",color:"inherit"}}>
                    <div style={{minWidth:100,display:"flex",flexDirection:"column",gap:6}}>
                      <span style={{fontSize:11,fontWeight:700,padding:"4px 8px",borderRadius:8,background:tag.bg,color:tag.color,display:"inline-block"}}>{a.source}</span>
                      <span style={{fontSize:11,color:"var(--muted)"}}>{format(new Date(a.published_at),"MMM d, HH:mm")}</span>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:6}}>{a.title}</div>
                      {a.summary && (
                        <p style={{fontSize:13,color:"var(--muted)",marginTop:0,lineHeight:1.4,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical" as const}}>
                          {a.summary}
                        </p>
                      )}
                    </div>
                    <div style={{width:70,display:"flex",alignItems:"center",justifyContent:"flex-end"}}>
                      <span style={{fontSize:12,color:"var(--accent)"}}>Open ↗</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
