"use client";
import { useState } from "react";

interface Props { onRefresh: () => Promise<void>; }

export default function RefreshButton({ onRefresh }: Props) {
  const [state, setState] = useState<"idle"|"running"|"done"|"error">("idle");
  const [log, setLog] = useState("");

  const handle = async () => {
    try {
      setState("running");
      setLog("Refreshing timeline…");
      await onRefresh();
      setState("done");
      setLog("Timeline updated");
      setTimeout(() => setState("idle"), 2000);
    } catch (error) {
      setState("error");
      setLog(error instanceof Error ? error.message : "Refresh failed");
      setTimeout(() => setState("idle"), 4000);
    }
  };

  const busy = state === "running";
  const bg = state === "done" ? "rgba(34,197,94,.15)" : state === "error" ? "rgba(239,68,68,.15)" : "var(--accent)";
  const col = state === "done" ? "var(--green)" : state === "error" ? "var(--red)" : "#fff";

  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
      <button onClick={handle} disabled={busy} style={{display:"flex",alignItems:"center",gap:7,background:bg,color:col,border:"none",borderRadius:8,padding:"7px 14px",fontSize:12,fontWeight:600,cursor:busy?"not-allowed":"pointer",transition:"all .15s"}}>
        <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" style={{animation:busy?"spin 1s linear infinite":"none"}}>
          <polyline points="23 4 23 10 17 10"/>
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
        </svg>
        {state==="done" ? "Updated!" : state==="error" ? "Failed" : busy ? "Refreshing…" : "Refresh data"}
      </button>
      {state !== "idle" && <p style={{fontSize:10,color:"var(--muted)",maxWidth:200,textAlign:"right",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{log}</p>}
    </div>
  );
}
