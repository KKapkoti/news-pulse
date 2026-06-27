"use client";
import { useEffect, useRef } from "react";

export default function SparklineCard() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const W = canvas.offsetWidth, H = 80;
    canvas.width = W; canvas.height = H;
    const data = [120,180,145,210,195,280,310,290,340,260,220,280,320,290,260,240];
    const max = Math.max(...data), min = Math.min(...data);
    const pts = data.map((v,i) => ({
      x: (i / (data.length-1)) * W,
      y: H - ((v-min)/(max-min)) * (H*.7) - H*.1,
    }));
    const grad = ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,"rgba(79,156,249,0.25)");
    grad.addColorStop(1,"rgba(79,156,249,0)");
    const draw = () => {
      ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
      for (let i=1;i<pts.length;i++){
        const cp={x:(pts[i-1].x+pts[i].x)/2,y:pts[i-1].y};
        ctx.quadraticCurveTo(cp.x,cp.y,pts[i].x,pts[i].y);
      }
    };
    draw(); ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    draw(); ctx.strokeStyle="#4f9cf9"; ctx.lineWidth=2; ctx.stroke();
    const last = pts[pts.length-1];
    ctx.beginPath(); ctx.arc(last.x,last.y,4,0,Math.PI*2);
    ctx.fillStyle="#4f9cf9"; ctx.fill();
  }, []);

  const sources = [
    { l:"BBC News",     p:38, c:"#ef4444" },
    { l:"NPR",          p:27, c:"#6366f1" },
    { l:"The Guardian", p:35, c:"#22c55e" },
  ];

  return (
    <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:16,overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid var(--border)"}}>
        <span style={{fontSize:13,fontWeight:600}}>Article Volume</span>
        <span style={{display:"flex",alignItems:"center",gap:5,background:"rgba(34,197,94,.1)",border:"1px solid rgba(34,197,94,.2)",borderRadius:20,padding:"2px 8px",fontSize:10,fontWeight:600,color:"var(--green)"}}>
          <span style={{width:5,height:5,background:"var(--green)",borderRadius:"50%",animation:"pulse 2s infinite",display:"inline-block"}}/>Live
        </span>
      </div>
      <div style={{padding:"12px 16px 4px"}}>
        <div style={{fontSize:22,fontWeight:700,fontVariantNumeric:"tabular-nums"}}>2,847</div>
        <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>articles today <span style={{color:"var(--green)",fontWeight:600}}>↑ 18%</span></div>
      </div>
      <canvas ref={ref} style={{width:"100%",height:80,display:"block"}} height={80}/>
      <div style={{padding:"0 16px 14px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:4}}>
        {[{label:"Peak Hour",value:"14:00",sub:"↑ 340 articles",sc:"var(--green)"},
          {label:"Top Source",value:"BBC",  sub:"38% of today",  sc:"var(--muted)"}].map(x=>(
          <div key={x.label} style={{background:"var(--surface2)",borderRadius:8,padding:10}}>
            <div style={{fontSize:10,color:"var(--muted)",marginBottom:4}}>{x.label}</div>
            <div style={{fontSize:15,fontWeight:700}}>{x.value}</div>
            <div style={{fontSize:10,color:x.sc}}>{x.sub}</div>
          </div>
        ))}
      </div>
      <div style={{padding:"0 16px 16px",borderTop:"1px solid var(--border)"}}>
        <div style={{fontSize:11,color:"var(--muted)",padding:"10px 0 8px",fontWeight:500}}>Source Breakdown</div>
        {sources.map(s=>(
          <div key={s.l} style={{marginBottom:8}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:3}}>
              <span>{s.l}</span><span style={{color:"var(--muted)"}}>{s.p}%</span>
            </div>
            <div style={{height:4,background:"var(--surface3)",borderRadius:4}}>
              <div style={{width:`${s.p}%`,height:"100%",background:s.c,borderRadius:4}}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
