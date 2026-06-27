"use client";
import { useEffect, useState, useCallback } from "react";
import Topbar from "@/components/Topbar";
import Timeline from "@/components/Timeline";
import ClusterDetail from "@/components/ClusterDetail";
import KpiCard from "@/components/KpiCard";
import SourceFilter from "@/components/SourceFilter";
import RefreshButton from "@/components/RefreshButton";
import SparklineCard from "@/components/SparklineCard";
import { fetchTimeline, fetchCluster, refreshNews } from "@/lib/api";
import type { TimelineItem, ClusterDetail as CD } from "@/lib/types";

const ALL_SOURCES = ["BBC News", "NPR", "The Guardian"];

// Sidebar removed per request: only timeline shown
function LiveBadge() {
  return (
    <span style={{display:"flex",alignItems:"center",gap:5,background:"rgba(34,197,94,.1)",border:"1px solid rgba(34,197,94,.2)",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600,color:"var(--green)"}}>
      <span style={{width:6,height:6,background:"var(--green)",borderRadius:"50%",animation:"pulse 2s infinite",display:"inline-block"}}/>
      Real time
    </span>
  );
}

export default function Home() {
  const [items,   setItems]   = useState<TimelineItem[]>([]);
  const [sources, setSources] = useState<string[]>(ALL_SOURCES);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [cluster, setCluster] = useState<CD | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [meta, setMeta] = useState<{ total_clusters:number; global_start:string|null; global_end:string|null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const d = await fetchTimeline(sources);
      setItems(d.items); setMeta(d.meta);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [sources]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const t = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(t);
  }, [load]);

  const handleSelect = async (id: string) => {
    setDetailLoading(true);
    try { setCluster(await fetchCluster(id)); }
    catch (e) { console.error(e); }
    finally { setDetailLoading(false); }
  };

  const refresh = useCallback(async () => {
    await refreshNews();
    await load();
  }, [load]);

  const totalArticles = items.reduce((s, i) => s + i.article_count, 0);
  const uniqueSources = new Set(items.flatMap(i => i.sources)).size;

  return (
    <div style={{display:"flex",height:"100vh",background:"var(--bg)",overflow:"hidden"}}>
      {/* <Sidebar/> */}

      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
        <Topbar onRefresh={load} refreshing={loading}/>

        <div style={{flex:1,overflowY:"auto",padding:20,display:"flex",flexDirection:"column",gap:16}}>

          {/* Page header */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
            <div>
              <h1 style={{fontSize:18,fontWeight:700,letterSpacing:"-0.3px"}}>Interactive timeline</h1>
              {meta && (
                <p style={{fontSize:12,color:"var(--muted)",marginTop:2}}>
                  {meta.total_clusters} clusters
                </p>
              )}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
              <LiveBadge/>
              <RefreshButton onRefresh={refresh}/>
            </div>
          </div>

          {/* Filter panel */}
          <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:16,padding:"14px 18px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
            <span style={{fontSize:11,fontWeight:600,color:"var(--muted)",textTransform:"uppercase" as const,letterSpacing:".6px"}}>Filter News</span>
            {/* <div style={{display:"flex",alignItems:"center",gap:6,background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:8,padding:"6px 12px",fontSize:12,color:"var(--muted)",cursor:"pointer",minWidth:160}}>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              Filter news…
              <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{marginLeft:"auto"}}><polyline points="6 9 12 15 18 9"/></svg>
            </div> */}
            <SourceFilter selected={sources} onChange={setSources}/>
            <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:6,background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:8,padding:"6px 12px",fontSize:12,color:"var(--muted)",cursor:"pointer"}}>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              Today
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.2)",borderRadius:12,padding:"12px 16px",color:"#f87171",fontSize:13}}>
              ⚠ {error} — make sure your backend is running at {process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}
            </div>
          )}

          {/* Timeline + Detail Panel */}
          <div style={{display:"flex",gap:16}}>
            <div style={{flex:1,minWidth:0}}>
              <Timeline items={items} loading={loading} onSelect={handleSelect} selectedId={cluster?.id}/>
            </div>
            {(cluster || detailLoading) && (
              <div style={{width:360,flexShrink:0}}>
                <ClusterDetail cluster={cluster} loading={detailLoading} onClose={()=>setCluster(null)}/>
              </div>
            )}
          </div>

          {/* KPI Grid */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
            <KpiCard
              label="Total Articles"
              value={totalArticles > 0 ? (totalArticles/1000).toFixed(1)+"k" : "—"}
              badge="↑ 12%" badgeUp sub="vs last week"
              liveLabel="Real time" iconColor="rgba(79,156,249,.12)"
              icon={<svg width="14" height="14" fill="none" stroke="#4f9cf9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
            />
            <KpiCard
              label="Active Clusters"
              value={items.length ? String(items.length) : "—"}
              badge="↑ 8%" badgeUp sub="vs last week"
              liveLabel="Clusters" iconColor="rgba(168,85,247,.12)"
              icon={<svg width="14" height="14" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" y1="9" x2="6" y2="21"/></svg>}
            />
            <KpiCard
              label="Sources"
              value={String(uniqueSources || sources.length)}
              badge="Active" badgeUp sub="feeds monitored"
              liveLabel="Sources" iconColor="rgba(20,184,166,.12)"
              icon={<svg width="14" height="14" fill="none" stroke="#14b8a6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>}
            />
            <KpiCard
              label="Last Updated"
              value="Live"
              badge="Auto" badgeUp sub="every 5 min"
              liveLabel="Syncing" iconColor="rgba(234,179,8,.12)"
              icon={<svg width="14" height="14" fill="none" stroke="#eab308" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
            />
          </div>

          {/* Sparkline */}
          <SparklineCard/>

        </div>
      </div>
    </div>
  );
}
