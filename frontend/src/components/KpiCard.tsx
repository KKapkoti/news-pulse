import React from "react";
interface Props {
  label: string; value: string; badge: string; badgeUp?: boolean;
  sub: string; liveLabel: string; iconColor: string; icon: React.ReactNode;
}
export default function KpiCard({ label, value, badge, badgeUp = true, sub, liveLabel, iconColor, icon }: Props) {
  return (
    <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:16,padding:"16px 18px",display:"flex",flexDirection:"column",gap:10}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{fontSize:11,fontWeight:500,color:"var(--muted)"}}>{label}</span>
        <div style={{width:28,height:28,borderRadius:6,background:iconColor,display:"flex",alignItems:"center",justifyContent:"center"}}>{icon}</div>
      </div>
      <div style={{fontSize:26,fontWeight:700,letterSpacing:"-1px",lineHeight:1,fontVariantNumeric:"tabular-nums"}}>{value}</div>
      <div style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--muted)"}}>
        <span style={{background:badgeUp?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)",color:badgeUp?"var(--green)":"var(--red)",borderRadius:4,padding:"1px 5px",fontWeight:600}}>{badge}</span>
        <span>{sub}</span>
        <span style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:4,color:"var(--green)",fontSize:10,fontWeight:600}}>
          <span style={{width:5,height:5,background:"var(--green)",borderRadius:"50%",animation:"pulse 2s infinite",display:"inline-block"}}/>
          {liveLabel}
        </span>
      </div>
    </div>
  );
}
