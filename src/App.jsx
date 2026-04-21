import { useState } from "react";

/* ── Power Apps Canvas App Colors (Fluent / Segoe UI) ── */
const C = {
  bg: "#f3f2f1", w: "#ffffff", hdr: "#0078d4", pr: "#0078d4", prH: "#106ebe",
  tx: "#323130", sec: "#605e5c", lt: "#a19f9d", bd: "#edebe9", bm: "#c8c6c4",
  ok: "#107c10", okBg: "#dff6dd", wn: "#ffb900", wnBg: "#fff4ce",
  dn: "#d13438", dnBg: "#fde7e9", inf: "#eff6fc", sel: "#e1effa",
};

/* ── Role → allowed screen flow ── */
const FLOWS = {
  DM: ["dashboard","yards","delegate","audit","review","signoff","reports"],
  Auditor: ["myaudits","audit"],
  AuditTeam: ["reports"],
};
const LABELS = {
  dashboard:"Dashboard", yards:"Select Yard", delegate:"Delegate Audit",
  audit:"Audit Form", review:"DM Review", signoff:"Sign-Off", reports:"Reports",
  myaudits:"My Audits",
};

/* ── Small reusables ── */
const Pill = ({ s }) => {
  const m = { Draft:["#f3f2f1",C.lt], Assigned:[C.inf,C.pr], InProgress:[C.wnBg,"#7a6400"],
    Submitted:["#eee0f7","#8b5cf6"], UnderReview:["#eee0f7","#8b5cf6"],
    Returned:[C.dnBg,C.dn], Approved:[C.okBg,C.ok], SignedOff:[C.okBg,C.ok],
    Verified:[C.okBg,C.ok], Pending:["#f3f2f1",C.lt], Discrepancy:[C.wnBg,"#7a6400"],
    Open:[C.dnBg,C.dn], Corrected:[C.okBg,C.ok], High:[C.dnBg,C.dn], Medium:[C.wnBg,"#7a6400"], Low:["#f3f2f1",C.sec] };
  const v = m[s] || m.Draft;
  return <span style={{fontSize:11,fontWeight:600,padding:"2px 8px",borderRadius:2,background:v[0],color:v[1]}}>{s}</span>;
};

const Card = ({ children, style: sx }) => <div style={{background:C.w,borderRadius:4,border:`1px solid ${C.bd}`,...sx}}>{children}</div>;
const Lbl = ({ children }) => <div style={{fontSize:12,color:C.sec,fontWeight:600,marginBottom:5,textTransform:"uppercase",letterSpacing:.3}}>{children}</div>;
const Chev = () => <svg width="14" height="14" viewBox="0 0 20 20" fill="none"><path d="M7.5 5l5 5-5 5" stroke={C.lt} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;

const Btn = ({ children, onClick, v="primary", disabled, full }) => {
  const base = {padding:"10px 20px",borderRadius:4,fontSize:14,fontWeight:600,cursor:disabled?"default":"pointer",border:"none",opacity:disabled?.4:1,fontFamily:"inherit",display:"inline-flex",alignItems:"center",gap:6,justifyContent:"center"};
  const styles = { primary:{...base,background:C.pr,color:"#fff"}, outline:{...base,background:"transparent",color:C.pr,border:`1px solid ${C.pr}`},
    danger:{...base,background:C.dn,color:"#fff"}, dangerOut:{...base,background:"transparent",color:C.dn,border:`1px solid ${C.dn}`},
    success:{...base,background:C.ok,color:"#fff"} };
  return <button onClick={onClick} disabled={disabled} style={{...(styles[v]||styles.primary),...(full?{width:"100%"}:{})}}>{children}</button>;
};

const Radio = ({ on }) => (
  <div style={{width:18,height:18,borderRadius:9,border:`2px solid ${on?C.pr:C.bm}`,background:on?C.pr:"transparent",marginRight:12,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
    {on && <div style={{width:7,height:7,borderRadius:4,background:"#fff"}}/>}
  </div>
);

/* ── Data ── */
const YARDS = [
  {id:"Y-001",name:"Midland Central Yard",assets:142},
  {id:"Y-002",name:"Odessa South Yard",assets:98},
  {id:"Y-003",name:"Williston Basin Yard",assets:215},
  {id:"Y-004",name:"Carlsbad Operations",assets:76},
];
const SESSIONS = [
  {id:"SES-001",yard:"Midland Central",st:"UnderReview",user:"Carlos M.",a:142,d:142,disc:3},
  {id:"SES-002",yard:"Odessa South",st:"InProgress",user:"Maria L.",a:98,d:61,disc:1},
  {id:"SES-003",yard:"Carlsbad Ops",st:"Approved",user:"Self",a:76,d:76,disc:0},
];
const USERS = [
  {id:"U-001",name:"Carlos Medina",email:"c.medina@keyenergy.com"},
  {id:"U-002",name:"Maria Lopez",email:"m.lopez@keyenergy.com"},
  {id:"U-003",name:"Diego Torres",email:"d.torres@keyenergy.com"},
];
const ASSETS_DATA = [
  {id:"FA-10234",name:"Well Service Rig #12",serial:"WSR-2019-0012",st:"Verified",ph:2,flag:false},
  {id:"FA-10235",name:"Pump Truck Unit #7",serial:"PTU-2020-0007",st:"Verified",ph:1,flag:false},
  {id:"FA-10236",name:"Blowout Preventer",serial:"BOP-2018-0003",st:"Discrepancy",ph:3,flag:true},
  {id:"FA-10237",name:"Wireline Unit #4",serial:"WLU-2021-0004",st:"Pending",ph:0,flag:false},
  {id:"FA-10238",name:"Frac Tank 20BBL #2",serial:"FTK-2017-0002",st:"Verified",ph:1,flag:false},
  {id:"FA-10239",name:"Generator Set 500KW",serial:"GEN-2022-0001",st:"Pending",ph:0,flag:false},
];
const DISC = [
  {id:"DSC-001",asset:"Blowout Preventer",sev:"High",desc:"Certification expired 03/2026",st:"Open"},
  {id:"DSC-002",asset:"Coiled Tubing Reel",sev:"Medium",desc:"Serial plate missing",st:"Open"},
  {id:"DSC-003",asset:"Pump Truck Unit #7",sev:"Low",desc:"Paint code mismatch",st:"Corrected"},
];

/* ════════════════ SCREENS ════════════════ */

function ScrDashboard({ go }) {
  return <div style={{padding:16}}>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
      {[["3","Active Audits",C.pr],["5","Discrepancies",C.wn],["279","Assets Done",C.ok],["1","Pending Review","#8b5cf6"]].map(([n,l,c])=>(
        <Card key={l} style={{padding:"14px 16px"}}>
          <div style={{fontSize:26,fontWeight:700,color:c}}>{n}</div>
          <div style={{fontSize:12,color:C.sec}}>{l}</div>
        </Card>
      ))}
    </div>
    <Lbl>Active Sessions</Lbl>
    <Card style={{marginBottom:16}}>
      {SESSIONS.map((s,i)=>(
        <div key={s.id} onClick={()=>s.st==="UnderReview"?go("review"):go("audit")}
          style={{padding:"12px 16px",borderBottom:i<SESSIONS.length-1?`1px solid ${C.bd}`:"none",display:"flex",alignItems:"center",cursor:"pointer"}}>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600,color:C.tx}}>{s.yard}</div>
            <div style={{fontSize:12,color:C.lt}}>{s.id} · {s.user} · {s.d}/{s.a} assets</div>
          </div>
          {s.disc>0&&<span style={{fontSize:11,color:C.dn,marginRight:8}}>{s.disc} disc.</span>}
          <Pill s={s.st}/><span style={{marginLeft:8}}><Chev/></span>
        </div>
      ))}
    </Card>
    <Btn onClick={()=>go("yards")} full>+ New Audit Session</Btn>
  </div>;
}

function ScrMyAudits({ go }) {
  const mine = [{id:"SES-002",yard:"Odessa South Yard",st:"InProgress",a:98,d:61}];
  return <div style={{padding:16}}>
    <Card style={{padding:"14px 16px",marginBottom:12,background:C.inf,border:`1px solid ${C.pr}30`}}>
      <div style={{fontSize:13,color:C.pr}}>You have <strong>1</strong> assigned audit. Tap to continue.</div>
    </Card>
    <Lbl>Assigned to Me</Lbl>
    <Card>
      {mine.map(s=>(
        <div key={s.id} onClick={()=>go("audit")} style={{padding:"14px 16px",display:"flex",alignItems:"center",cursor:"pointer"}}>
          <div style={{flex:1}}>
            <div style={{fontSize:15,fontWeight:600,color:C.tx}}>{s.yard}</div>
            <div style={{fontSize:12,color:C.lt}}>{s.id} · {s.d}/{s.a} assets completed</div>
          </div>
          <Pill s={s.st}/><span style={{marginLeft:8}}><Chev/></span>
        </div>
      ))}
    </Card>
  </div>;
}

function ScrYards({ go }) {
  const [sel,setSel]=useState(null);
  return <div style={{padding:16}}>
    <div style={{position:"relative",marginBottom:14}}>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" style={{position:"absolute",left:10,top:10}}>
        <circle cx="9" cy="9" r="5" stroke={C.lt} strokeWidth="1.3"/><path d="M13 13l4 4" stroke={C.lt} strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
      <input placeholder="Search yards..." style={{width:"100%",boxSizing:"border-box",padding:"9px 12px 9px 34px",border:`1px solid ${C.bm}`,borderRadius:4,fontSize:13,color:C.tx,fontFamily:"inherit",outline:"none"}}/>
    </div>
    <Lbl>Available Yards</Lbl>
    <Card style={{marginBottom:16}}>
      {YARDS.map((y,i)=>(
        <div key={y.id} onClick={()=>setSel(y.id)} style={{padding:"12px 16px",borderBottom:i<YARDS.length-1?`1px solid ${C.bd}`:"none",display:"flex",alignItems:"center",cursor:"pointer",background:sel===y.id?C.sel:"transparent"}}>
          <Radio on={sel===y.id}/>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600,color:C.tx}}>{y.name}</div>
            <div style={{fontSize:12,color:C.lt}}>{y.id}</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:16,fontWeight:700,color:C.tx}}>{y.assets}</div>
            <div style={{fontSize:11,color:C.lt}}>assets</div>
          </div>
        </div>
      ))}
    </Card>
    <Btn onClick={()=>go("delegate")} disabled={!sel} full>Continue →</Btn>
  </div>;
}

function ScrDelegate({ go }) {
  const [sel,setSel]=useState(null);
  const [self,setSelf]=useState(false);
  return <div style={{padding:16}}>
    <Card style={{padding:"12px 16px",marginBottom:14}}>
      <div style={{fontSize:12,color:C.lt}}>Selected Yard</div>
      <div style={{fontSize:15,fontWeight:600,color:C.tx}}>Midland Central Yard</div>
      <div style={{fontSize:12,color:C.lt}}>142 assets · SES-2026-006</div>
    </Card>
    <div onClick={()=>{setSelf(!self);setSel(null);}}
      style={{padding:"12px 16px",marginBottom:14,border:`1.5px solid ${self?C.pr:C.bm}`,borderRadius:4,background:self?C.sel:C.w,cursor:"pointer",display:"flex",alignItems:"center",gap:10}}>
      <div style={{width:16,height:16,borderRadius:2,border:`2px solid ${self?C.pr:C.bm}`,background:self?C.pr:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
        {self&&<svg width="10" height="10" viewBox="0 0 16 16"><path d="M3 8l3.5 3.5L13 5" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <div>
        <div style={{fontSize:14,fontWeight:600,color:C.tx}}>I'll perform this audit myself</div>
        <div style={{fontSize:12,color:C.lt}}>Skip delegation — start immediately</div>
      </div>
    </div>
    {!self&&<>
      <Lbl>Or Select an Auditor</Lbl>
      <Card style={{marginBottom:14}}>
        {USERS.map((u,i)=>(
          <div key={u.id} onClick={()=>setSel(u.id)} style={{padding:"12px 16px",borderBottom:i<USERS.length-1?`1px solid ${C.bd}`:"none",display:"flex",alignItems:"center",cursor:"pointer",background:sel===u.id?C.sel:"transparent"}}>
            <Radio on={sel===u.id}/>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,color:C.tx}}>{u.name}</div>
              <div style={{fontSize:12,color:C.lt}}>{u.email}</div>
            </div>
          </div>
        ))}
      </Card>
    </>}
    {sel&&!self&&<div style={{padding:"10px 14px",background:C.inf,borderRadius:4,marginBottom:12,fontSize:13,color:C.pr}}>
      FL-01 will email the auditor with a deep link to this audit.
    </div>}
    <Btn onClick={()=>go("audit")} disabled={!sel&&!self} full>{self?"Start Audit →":"Assign & Notify →"}</Btn>
  </div>;
}

function ScrAudit({ go }) {
  const [exp,setExp]=useState(null);
  const vCount=ASSETS_DATA.filter(a=>a.st==="Verified").length;
  const fCount=ASSETS_DATA.filter(a=>a.flag).length;
  const pCount=ASSETS_DATA.filter(a=>a.st==="Pending").length;
  return <div style={{padding:16}}>
    <Card style={{padding:"10px 14px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div><div style={{fontSize:14,fontWeight:600,color:C.tx}}>Midland Central Yard</div><div style={{fontSize:12,color:C.lt}}>SES-2026-001</div></div>
      <Pill s="InProgress"/>
    </Card>
    <div style={{display:"flex",gap:8,marginBottom:14}}>
      {[[vCount,"Verified",C.ok],[fCount,"Flagged",C.wn],[pCount,"Pending",C.lt]].map(([n,l,c])=>(
        <Card key={l} style={{flex:1,padding:"10px 12px",textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:700,color:c}}>{n}</div>
          <div style={{fontSize:11,color:C.lt}}>{l}</div>
        </Card>
      ))}
    </div>
    <Lbl>Assets ({ASSETS_DATA.length})</Lbl>
    <Card style={{marginBottom:16}}>
      {ASSETS_DATA.map((a,i)=>(
        <div key={a.id}>
          <div onClick={()=>setExp(exp===a.id?null:a.id)}
            style={{padding:"10px 14px",borderBottom:(exp!==a.id&&i<ASSETS_DATA.length-1)?`1px solid ${C.bd}`:"none",display:"flex",alignItems:"center",cursor:"pointer"}}>
            <div style={{width:10,height:10,borderRadius:5,marginRight:10,flexShrink:0,
              background:a.st==="Verified"?C.ok:a.st==="Discrepancy"?C.wn:C.bm}}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:600,color:C.tx,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{a.name}</div>
              <div style={{fontSize:11,color:C.lt}}>{a.id} · {a.serial}</div>
            </div>
            {a.ph>0&&<span style={{fontSize:11,color:C.sec,marginRight:6}}>{a.ph} 📷</span>}
            <Pill s={a.st}/><span style={{marginLeft:6}}><Chev/></span>
          </div>
          {exp===a.id&&(
            <div style={{padding:"12px 14px",background:"#faf9f8",borderBottom:`1px solid ${C.bd}`,borderTop:`1px solid ${C.bd}`}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px 16px",marginBottom:10}}>
                {[["Asset ID",a.id],["Serial #",a.serial]].map(([l,v])=>(
                  <div key={l}><div style={{fontSize:11,color:C.lt}}>{l}</div><div style={{fontSize:13,color:C.tx}}>{v}</div></div>
                ))}
              </div>
              <Lbl>Photos</Lbl>
              <div style={{display:"flex",gap:6,marginBottom:10}}>
                {a.ph>0&&[...Array(a.ph)].map((_,pi)=>(
                  <div key={pi} style={{width:52,height:52,borderRadius:4,background:"#e1dfdd",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <span style={{fontSize:11,color:C.lt}}>IMG</span>
                  </div>
                ))}
                <div style={{width:52,height:52,borderRadius:4,border:`1.5px dashed ${C.pr}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                  <span style={{fontSize:18,color:C.pr}}>+</span>
                </div>
              </div>
              {a.flag&&<div style={{marginBottom:10}}>
                <Lbl>Discrepancy Notes</Lbl>
                <textarea defaultValue="Certification expired 03/2026. Wear on rams."
                  style={{width:"100%",boxSizing:"border-box",padding:"8px 10px",border:`1px solid ${C.bm}`,borderRadius:4,fontSize:13,color:C.tx,fontFamily:"inherit",resize:"vertical",minHeight:44,outline:"none"}}/>
              </div>}
              <div style={{display:"flex",gap:8}}>
                <Btn v="success" full>✓ Verify</Btn>
                <Btn v="dangerOut" full>⚑ Flag</Btn>
              </div>
            </div>
          )}
        </div>
      ))}
    </Card>
    <div style={{display:"flex",gap:10}}>
      <Btn v="outline" full>Save Draft</Btn>
      <Btn onClick={()=>go("review")} full>Submit →</Btn>
    </div>
  </div>;
}

function ScrReview({ go }) {
  return <div style={{padding:16}}>
    <Card style={{padding:"12px 16px",marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div><div style={{fontSize:14,fontWeight:600,color:C.tx}}>Midland Central Yard</div><div style={{fontSize:12,color:C.lt}}>SES-2026-001 · Auditor: Carlos Medina</div></div>
      <Pill s="UnderReview"/>
    </Card>
    <div style={{display:"flex",gap:8,marginBottom:14}}>
      {[["142","Total",C.tx],["139","Verified",C.ok],["3","Discrepancies",C.dn]].map(([n,l,c])=>(
        <Card key={l} style={{flex:1,padding:"10px 12px",textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:700,color:c}}>{n}</div><div style={{fontSize:11,color:C.lt}}>{l}</div>
        </Card>
      ))}
    </div>
    <Lbl>Discrepancies ({DISC.length})</Lbl>
    <Card style={{marginBottom:14}}>
      {DISC.map((d,i)=>(
        <div key={d.id} style={{padding:"12px 14px",borderBottom:i<DISC.length-1?`1px solid ${C.bd}`:"none"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
            <span style={{fontSize:13,fontWeight:600,color:C.tx}}>{d.asset}</span>
            <div style={{display:"flex",gap:6}}><Pill s={d.sev}/><Pill s={d.st}/></div>
          </div>
          <div style={{fontSize:12,color:C.sec}}>{d.desc}</div>
        </div>
      ))}
    </Card>
    <Lbl>Review Notes</Lbl>
    <textarea placeholder="Add review notes..." style={{width:"100%",boxSizing:"border-box",padding:"8px 10px",border:`1px solid ${C.bm}`,borderRadius:4,fontSize:13,color:C.tx,fontFamily:"inherit",resize:"vertical",minHeight:50,outline:"none",marginBottom:14}}/>
    <div style={{display:"flex",gap:10}}>
      <Btn v="dangerOut" full>↩ Return</Btn>
      <Btn v="success" onClick={()=>go("signoff")} full>✓ Approve</Btn>
    </div>
  </div>;
}

function ScrSignoff({ go }) {
  return <div style={{padding:16}}>
    <Card style={{padding:"12px 16px",marginBottom:14}}>
      <div style={{fontSize:14,fontWeight:600,color:C.tx}}>Midland Central Yard</div>
      <div style={{fontSize:12,color:C.lt}}>SES-2026-001 · Status: Approved</div>
    </Card>
    <Lbl>Variance Documentation</Lbl>
    <Card style={{padding:"14px 16px",marginBottom:14}}>
      <div style={{marginBottom:10}}>
        <div style={{fontSize:12,color:C.lt,marginBottom:3}}>Change Description</div>
        <textarea defaultValue="BOP certification expired, serial plate replacement ordered for CTR unit."
          style={{width:"100%",boxSizing:"border-box",padding:"8px 10px",border:`1px solid ${C.bm}`,borderRadius:4,fontSize:13,color:C.tx,fontFamily:"inherit",resize:"vertical",minHeight:44,outline:"none"}}/>
      </div>
      <div>
        <div style={{fontSize:12,color:C.lt,marginBottom:3}}>Justification</div>
        <textarea defaultValue="Assets flagged until replacement parts arrive. Units operational."
          style={{width:"100%",boxSizing:"border-box",padding:"8px 10px",border:`1px solid ${C.bm}`,borderRadius:4,fontSize:13,color:C.tx,fontFamily:"inherit",resize:"vertical",minHeight:44,outline:"none"}}/>
      </div>
    </Card>
    <Lbl>Digital Signature</Lbl>
    <Card style={{marginBottom:14}}>
      <div style={{height:90,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:4,borderBottom:`1px solid ${C.bd}`}}>
        <svg width="28" height="28" viewBox="0 0 20 20" fill="none"><path d="M13.5 3.5l3 3L7 16H4v-3L13.5 3.5z" stroke={C.lt} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <span style={{fontSize:12,color:C.lt}}>Tap to sign</span>
      </div>
    </Card>
    <div style={{padding:"10px 14px",background:C.wnBg,borderRadius:4,marginBottom:14,fontSize:12,color:"#7a6400"}}>
      ⚠ Signing will lock this session permanently. No further edits.
    </div>
    <Btn onClick={()=>go("reports")} v="success" full>Sign Off & Generate Reports</Btn>
  </div>;
}

function ScrReports() {
  return <div style={{padding:16}}>
    <div style={{padding:"10px 14px",background:C.okBg,borderRadius:4,marginBottom:14,fontSize:13,color:C.ok,fontWeight:600}}>
      ✓ Session completed and locked. Reports generated.
    </div>
    {[
      {title:"Assets Audit Report",desc:"Full audit — 142 assets, photos, verification",file:"AuditReport_SES-001.pdf",size:"2.4 MB"},
      {title:"Discrepancies Report",desc:"3 flagged items with resolution notes",file:"DiscReport_SES-001.pdf",size:"840 KB"},
    ].map(r=>(
      <Card key={r.title} style={{padding:"14px 16px",marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
          <div style={{width:40,height:40,borderRadius:4,background:C.dnBg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M6 2h6l5 5v10a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" stroke={C.dn} strokeWidth="1.3"/><path d="M12 2v5h5" stroke={C.dn} strokeWidth="1.3"/></svg>
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600,color:C.tx}}>{r.title}</div>
            <div style={{fontSize:12,color:C.lt}}>{r.desc}</div>
            <div style={{fontSize:11,color:C.sec,marginTop:2}}>{r.file} · {r.size}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn full>View PDF</Btn>
          <Btn v="outline" full>Share</Btn>
        </div>
      </Card>
    ))}
    <Card style={{padding:"14px 16px"}}>
      <div style={{fontSize:13,fontWeight:600,color:C.tx,marginBottom:4}}>RPA Submission</div>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <div style={{width:8,height:8,borderRadius:4,background:C.wn}}/>
        <div>
          <div style={{fontSize:13,color:"#7a6400",fontWeight:600}}>Queued for SPA</div>
          <div style={{fontSize:12,color:C.lt}}>FL-09 desktop flow — ~5 min</div>
        </div>
      </div>
    </Card>
  </div>;
}

/* ════════════════ MAIN APP ════════════════ */
export default function App() {
  const [role, setRole] = useState("DM");
  const flow = FLOWS[role];
  const [idx, setIdx] = useState(0);
  const screen = flow[Math.min(idx, flow.length - 1)];

  const go = (target) => {
    const ti = flow.indexOf(target);
    if (ti >= 0) setIdx(ti);
  };
  const back = () => { if (idx > 0) setIdx(idx - 1); };

  // Reset to first screen when role changes
  const switchRole = (r) => { setRole(r); setIdx(0); };

  const screens = {
    dashboard: <ScrDashboard go={go}/>,
    myaudits: <ScrMyAudits go={go}/>,
    yards: <ScrYards go={go}/>,
    delegate: <ScrDelegate go={go}/>,
    audit: <ScrAudit go={go}/>,
    review: <ScrReview go={go}/>,
    signoff: <ScrSignoff go={go}/>,
    reports: <ScrReports/>,
  };

  return (
    <div style={{
      width: "100%",
      maxWidth: 834, // iPad landscape width
      minWidth: 600, // iPad portrait min width
      margin: "0 auto",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      background: C.bg,
      fontFamily: "'Segoe UI',system-ui,sans-serif",
      color: C.tx,
      overflow: "hidden",
      borderLeft: `1px solid ${C.bd}`,
      borderRight: `1px solid ${C.bd}`,
      boxShadow: "0 0 32px #bbb8"
    }}>


      {/* Role switcher - simulates testing different roles */}
      <div style={{display:"flex",background:"#1b1b1b",flexShrink:0}}>
        {["DM","Auditor","AuditTeam"].map(r=>(
          <button key={r} onClick={()=>switchRole(r)}
            style={{flex:1,padding:"8px 0",background:role===r?"#333":"transparent",color:role===r?"#fff":"#888",
              border:"none",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",
              borderBottom:role===r?`2px solid ${C.pr}`:"2px solid transparent"}}>
            {r==="AuditTeam"?"Audit Team":r}
          </button>
        ))}
      </div>

      {/* Power Apps header bar */}
      <div style={{background:C.hdr,padding:"0 16px",height:48,display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
        {idx>0&&<button onClick={back} style={{background:"none",border:"none",cursor:"pointer",padding:4,display:"flex"}}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12.5 15l-5-5 5-5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>}
        <span style={{color:"#fff",fontSize:16,fontWeight:600,flex:1}}>{LABELS[screen]}</span>
        <span style={{color:"rgba(255,255,255,.5)",fontSize:11}}>{idx+1}/{flow.length}</span>
      </div>

      {/* Flow indicator - shows which step in the linear flow */}
      <div style={{display:"flex",gap:3,padding:"8px 16px",background:C.w,borderBottom:`1px solid ${C.bd}`,flexShrink:0}}>
        {flow.map((s,i)=>(
          <div key={s} onClick={()=>setIdx(i)} title={LABELS[s]}
            style={{flex:1,height:4,borderRadius:2,cursor:"pointer",
              background:i<idx?C.ok:i===idx?C.pr:C.bd,transition:"background .2s"}}/>
        ))}
      </div>

      {/* Screen content */}
      <div style={{flex:1,overflow:"auto"}}>
        {screens[screen]}
      </div>

      {/* Bottom nav hint */}
      <div style={{padding:"8px 16px",background:C.w,borderTop:`1px solid ${C.bd}`,display:"flex",justifyContent:"center",gap:4,flexShrink:0}}>
        {flow.map((s,i)=>(
          <div key={s} onClick={()=>setIdx(i)} title={LABELS[s]}
            style={{width:8,height:8,borderRadius:4,cursor:"pointer",
              background:i===idx?C.pr:C.bd}}/>
        ))}
      </div>
    </div>
  );
}
