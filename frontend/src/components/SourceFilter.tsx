interface Props { selected: string[]; onChange: (s: string[]) => void; }
const CHIPS = [
  { key:"BBC News",     label:"BBC",      cls:"bbc"      },
  { key:"NPR",          label:"NPR",      cls:"npr"      },
  { key:"The Guardian", label:"Guardian", cls:"guardian" },
];
const CS: Record<string,{bg:string;color:string;border:string}> = {
  bbc:      { bg:"rgba(239,68,68,.12)",  color:"#f87171", border:"rgba(239,68,68,.3)"  },
  npr:      { bg:"rgba(99,102,241,.12)", color:"#a5b4fc", border:"rgba(99,102,241,.3)" },
  guardian: { bg:"rgba(34,197,94,.12)",  color:"#4ade80", border:"rgba(34,197,94,.3)"  },
};
const DC: Record<string,string> = { bbc:"#ef4444", npr:"#6366f1", guardian:"#22c55e" };

export default function SourceFilter({ selected, onChange }: Props) {
  const toggle = (key: string) => {
    if (selected.includes(key)) {
      if (selected.length === 1) return;
      onChange(selected.filter(x => x !== key));
    } else {
      onChange([...selected, key]);
    }
  };
  return (
    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
      <span style={{fontSize:10,color:"var(--muted)",fontWeight:500}}>Source by</span>
      {CHIPS.map(c => {
        const active = selected.includes(c.key);
        const s = CS[c.cls];
        return (
          <button key={c.key} onClick={() => toggle(c.key)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:20,fontSize:11,fontWeight:600,cursor:"pointer",border:`1.5px solid ${active?s.border:"transparent"}`,background:active?s.bg:"var(--surface3)",color:active?s.color:"var(--muted)",opacity:active?1:.5,transition:"all .15s"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:DC[c.cls],display:"inline-block"}}/>
            {c.label}
          </button>
        );
      })}
    </div>
  );
}
