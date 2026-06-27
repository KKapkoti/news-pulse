"use client";
interface Props { onRefresh: () => void; refreshing: boolean; }
export default function Topbar({ onRefresh, refreshing }: Props) {
  return (
    <header style={{height:56,background:"var(--surface)",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:12,padding:"0 20px",flexShrink:0}}>
      <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}>
        <span style={{color:"var(--muted)"}}>News Pulse</span>
        <span style={{color:"var(--faint)"}}>/</span>
        <span style={{fontWeight:600}}>Interactive timeline</span>
      </div>
      <span style={{display:"flex",alignItems:"center",gap:5,background:"rgba(34,197,94,.1)",border:"1px solid rgba(34,197,94,.2)",borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600,color:"var(--green)"}}>
        <span style={{width:6,height:6,background:"var(--green)",borderRadius:"50%",animation:"pulse 2s infinite",display:"inline-block"}}/>
        Real time
      </span>
      <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8}}>
        <div style={{display:"flex",alignItems:"center",gap:8,background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:8,padding:"6px 12px",width:200}}>
          <svg width="13" height="13" fill="none" stroke="var(--faint)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input style={{background:"none",border:"none",outline:"none",fontSize:12,color:"var(--text)",width:"100%"}} placeholder="Search articles…"/>
        </div>
        <button style={{width:34,height:34,borderRadius:8,background:"var(--surface2)",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"var(--muted)",position:"relative"}}>
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          <span style={{position:"absolute",top:6,right:6,width:6,height:6,background:"var(--red)",borderRadius:"50%",border:"1px solid var(--surface)"}}/>
        </button>
        <div style={{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#4f9cf9,#6366f1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff",flexShrink:0}}>KK</div>
      </div>
    </header>
  );
}
