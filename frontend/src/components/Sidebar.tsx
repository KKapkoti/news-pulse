"use client";

export default function Sidebar() {
  const nav = [
    { label: "Dashboard", active: false, d: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
    { label: "Timeline",  active: true,  d: "M17 10H3M21 6H3M21 14H3M17 18H3" },
    { label: "Clusters",  active: false, d: "M18 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM13 6h3a2 2 0 0 1 2 2v7M6 9v12" },
    { label: "Sources",   active: false, d: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" },
  ];
  const ss = (active: boolean) => ({
    display:"flex" as const, alignItems:"center" as const, gap:10,
    padding:"8px 10px", borderRadius:8, fontSize:13, fontWeight:500,
    textDecoration:"none", cursor:"pointer",
    background: active ? "rgba(79,156,249,.12)" : "transparent",
    color: active ? "var(--accent)" : "var(--muted)",
    transition:"all .15s",
  });
  return (
    <aside style={{width:220,minWidth:220,background:"var(--surface)",borderRight:"1px solid var(--border)",display:"flex",flexDirection:"column",flexShrink:0}}>
      {/* Logo */}
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"20px 18px 16px",borderBottom:"1px solid var(--border)"}}>
        <div style={{width:32,height:32,background:"linear-gradient(135deg,#4f9cf9,#6366f1)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
          <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <span style={{fontSize:15,fontWeight:700,letterSpacing:"-0.3px"}}>News<span style={{color:"var(--accent)"}}>Pulse</span></span>
      </div>
      {/* Nav */}
      <nav style={{flex:1,padding:"12px 10px",display:"flex",flexDirection:"column",gap:2}}>
        <span style={{fontSize:10,fontWeight:600,color:"var(--faint)",letterSpacing:".8px",textTransform:"uppercase" as const,padding:"10px 8px 4px"}}>Main</span>
        {nav.map(n => (
          <a key={n.label} href="#" style={ss(n.active)}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              {n.d.split("M").filter(Boolean).map((part,i) => <path key={i} d={"M"+part}/>)}
            </svg>
            {n.label}
          </a>
        ))}
        <span style={{fontSize:10,fontWeight:600,color:"var(--faint)",letterSpacing:".8px",textTransform:"uppercase" as const,padding:"10px 8px 4px"}}>System</span>
        <a href="#" style={ss(false)}>
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
          </svg>
          Settings
        </a>
      </nav>
      {/* User */}
      <div style={{padding:"12px 10px",borderTop:"1px solid var(--border)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:8,cursor:"pointer"}}>
          <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#4f9cf9,#6366f1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff",flexShrink:0}}>NS</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:12,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>Neeraj Singh</div>
            <div style={{fontSize:10,color:"var(--muted)"}}>Admin</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
