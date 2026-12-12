
const {useState,useEffect,useRef}=React;
const DATA=window.PTG.data;
const FOREST="#473A29",GOLD="#5A410A",
  /* jewel tones: opal (foundation), emerald (practices), ruby (effort/grace/realization) */
  BLUE="#2E5FB0",BLU_HI="#5A8FE0",BLU_L="#A9C4F5",BLU_DK="#1F3F7A",BLU_DEEP="#132A55",
  GREEN="#0E7A4E",GRN_HI="#23AC70",GRN_L="#8FE0B4",GRN_DK="#0B5A3A",GRN_DEEP="#053421",
  RED="#A3173A",RED_HI="#D0365F",RED_L="#F2A3B5",RED_DK="#7E1230",RED_DEEP="#4E0A1C",
  TEAL="#5BD1D7",TEA_L="#9BE4E8",AMBER="#F0BF4C",AMB_DK="#8A5F0A",LIME="#D4ED31",
  CREAM="#FAF9F7",INK="#1C0A00",INK_D="#5A3A0A",
  PAPER="#FAF9F7",LINK="#1E4FA3",LINE="#CABBA7",TXT="#0A0500",TXT_D="#2B1B03";
const SERIF="'Cormorant Garamond',Georgia,'Times New Roman',serif";
const SANS="'Inter',system-ui,-apple-system,'Segoe UI',sans-serif";
const BODY="15.5pt";           /* reading text size requested */
const SIDE="clamp(18px, 4vw, 52px)"; /* inner padding of cream text panels */
const OUT="min(96px, 5vw)";   /* width of patterned border around panels */
const FRAME="#9A7418"; /* gold panel frame */
const PANEL={background:"var(--pnl-sheer)",border:"clamp(14px, 2.5vw, 24px) solid transparent",marginLeft:OUT,marginRight:OUT};
const CX=400,CY=400;
const rad=d=>d*Math.PI/180;
const pc=(r,deg)=>[CX+r*Math.cos(rad(deg-90)),CY+r*Math.sin(rad(deg-90))];
const shapeD=(h,w)=>{const h2=h/2,w2=w/2,inf=h2*.44;
  return `M 0,${-h2} L ${w2},${-inf} L ${w2},${inf} L 0,${h2} L ${-w2},${inf} L ${-w2},${-inf} Z`;};
const diamondD=(h,w)=>{const h2=h/2,w2=w/2;
  return `M 0,${-h2} L ${w2},0 L 0,${h2} L ${-w2},0 Z`;};

/* topic labels for the mandala come from data/topics/NN.json */
const META=DATA.mods.map(m=>({n:m.n,ph:m.mandala_label,en:m.mandala_subtitle,g:m.group,name:m.short_name,d:m.hover_description}));
const MODULES=META.map((m,i)=>({...m,...DATA.mods[i]}));
/* footnote numbers that are Physicians of the Heart references: their superscripts link to the combined section */
const PHOH_FN=new Set();(DATA.phoh||[]).forEach(x=>(x.fn||[]).forEach(n=>PHOH_FN.add(n)));
const linkSup=h=>h.replace(/<sup>(\d+)<\/sup>/g,(m,n)=>PHOH_FN.has(+n)?`<sup><a href="#phoh-fn-${n}" data-phoh="${n}" class="fnlink" title="Physicians of the Heart reference ${n}">${n}</a></sup>`:m);

const GRP={f:{label:"Foundations",leg:[["Foundations","Usus"]],c:BLUE,hi:BLU_HI,lt:BLU_L,dk:BLU_DK,deep:BLU_DEEP,ink:"#FFFFFF"},p:{label:"Practices",leg:[["Practices","Riyazat"]],c:GREEN,hi:GRN_HI,lt:GRN_L,dk:GRN_DK,deep:GRN_DEEP,ink:"#FFFFFF"},r:{label:"Effort, Grace, & Realization",leg:[["Effort","Mujahida"],["Grace","Lutf"],["Realization","Ma'arifa"]],c:RED,hi:RED_HI,lt:RED_L,dk:RED_DK,deep:RED_DEEP,ink:"#FFFFFF"}};
const PR=284,PH=156,PW=110;

const Rich=({html,style,className})=><div className={"rt "+(className||"")} style={style} dangerouslySetInnerHTML={{__html:html}}/>;

function Footnotes({fns,gc,gdk}){
  if(!fns||!fns.length)return null;
  return(
    <div style={{marginTop:10,paddingTop:10,borderTop:"0.5px solid rgba(28,10,0,0.18)"}}>
      {fns.map(fn=>(
        <div key={fn.n} style={{display:"flex",gap:8,marginBottom:4,alignItems:"baseline"}}>
          <span style={{fontFamily:SANS,fontSize:"11.5pt",color:gdk,fontWeight:500,minWidth:24,flexShrink:0}}>{fn.n}</span>
          <span style={{fontFamily:SANS,fontSize:"11.5pt",color:TXT,lineHeight:1.5}}>
            {fn.href?<a href={fn.href} target="_blank" rel="noopener noreferrer" style={{color:LINK}}>{fn.ref}</a>:fn.ref}
            {fn.phoh&&<span title="Physicians of the Heart" style={{marginLeft:8,background:gc,color:"#fff",fontSize:"10pt",padding:"1px 6px",fontWeight:500}}>PHoH</span>}
          </span>
        </div>
      ))}
    </div>
  );
}

const toggleStyle=gdk=>({background:"transparent",border:"none",cursor:"pointer",fontFamily:SANS,fontSize:"12pt",fontWeight:500,color:LINK,letterSpacing:"0.04em",padding:"6px 0 0",textDecoration:"underline",textUnderlineOffset:3,display:"block"});

function ExpandableItem({item,idx,num,tab,gc,gdk,domId,focusKey}){
  const [open,setOpen]=useState(!!focusKey);
  useEffect(()=>{if(focusKey)setOpen(true);},[focusKey]);
  const isR=tab==="r";
  const canToggle=!!item.seed;
  const showFull=open||!canToggle;
  return(
    <div id={domId} style={{display:"flex",gap:14,alignItems:"flex-start",scrollMarginTop:24,outline:focusKey?`2px solid ${gc}`:"none",outlineOffset:8}}>
      <span style={{fontFamily:SERIF,fontSize:BODY,color:gdk,fontWeight:600,minWidth:26,lineHeight:1.7,flexShrink:0}}>{isR?"◈":(num||idx+1)+"."}</span>
      <div style={{flex:1,minWidth:0}}>
        <Rich html={linkSup(showFull?item.full:`<p>${item.seed}</p>`)} className={isR?"refl":""}/>
        {showFull&&<Footnotes fns={(item.fns||[]).filter(f=>!f.phoh)} gc={gc} gdk={gdk}/>}
        {canToggle&&<button onClick={()=>setOpen(o=>!o)} style={toggleStyle(gdk)}>{open?"↑ Collapse":"↓ Full instruction"}</button>}
      </div>
    </div>
  );
}

function ReadingCard({r,gc,gdk,domId,focusKey}){
  const [open,setOpen]=useState(!!focusKey);
  useEffect(()=>{if(focusKey)setOpen(true);},[focusKey]);
  const hasEx=!!r.excerpt;
  const html=(open||!hasEx)?r.text:r.excerpt;
  return(
    <div id={domId} style={{scrollMarginTop:24,outline:focusKey?`2px solid ${gc}`:"none",outlineOffset:8}}>
      <a href={r.href} target="_blank" rel="noopener noreferrer" style={{fontFamily:SERIF,fontSize:"17.5pt",fontWeight:600,color:LINK,textDecoration:"underline",textUnderlineOffset:3,display:"inline-block",marginBottom:6,lineHeight:1.3}}>{r.title}</a>
      <Rich html={html} className="reading"/>
      {(open||!hasEx)&&<Footnotes fns={r.fns} gc={gc} gdk={gdk}/>}
      {hasEx&&<button onClick={()=>setOpen(o=>!o)} style={toggleStyle(gdk)}>{open?"↑ Show less":"↓ Read full passage"}</button>}
    </div>
  );
}

function BottomClose({onClick,label}){
  return(<div style={{display:"flex",justifyContent:"center",marginTop:26}}>
    <button onClick={onClick} style={{fontFamily:SANS,fontSize:"12pt",fontWeight:500,color:LINK,background:"transparent",border:`1px solid ${LINK}`,padding:"8px 26px",cursor:"pointer",letterSpacing:"0.04em"}}>{label||"↑ Close"}</button>
  </div>);
}
/* collapse a section and bring its heading back into view */
const closeAndReturn=(ref,setOpen)=>{setOpen(false);requestAnimationFrame(()=>{const el=ref.current;if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:"start"});});};

function Section({s}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    /* opened from elsewhere on the page (e.g. a "Guidance →" link), optionally at a footnote */
    const h=e=>{
      if(!e.detail||e.detail.title!==s.title)return;
      setOpen(true);
      setTimeout(()=>{
        const root=ref.current;if(!root)return;
        const el=e.detail.fn?root.querySelector(`a[data-phoh="${e.detail.fn}"]`):null;
        (el||root).scrollIntoView({behavior:"smooth",block:el?"center":"start"});
        if(el){el.style.outline="2px solid #1E4FA3";el.style.outlineOffset="3px";setTimeout(()=>{el.style.outline="";},2500);}
      },120);
    };
    window.addEventListener("ptg-open-section",h);
    return()=>window.removeEventListener("ptg-open-section",h);
  },[]);
  return(
    <div ref={ref} style={{borderTop:"0.5px solid rgba(28,10,0,0.25)",scrollMarginTop:16}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",cursor:"pointer",padding:"16px 0",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:16,color:LINK}}>
        <span style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"19.5pt"}}>{s.title}</span>
        <span style={{fontFamily:SANS,fontSize:"12pt",color:LINK,flexShrink:0}}>{open?"Close":"Open"}</span>
      </button>
      {open&&<div style={{paddingBottom:28}}><Rich html={linkSup(s.html)}/><Footnotes fns={(s.fns||[]).filter(f=>!f.phoh)} gc={AMBER} gdk={AMB_DK}/>{(s.fns||[]).some(f=>f.phoh)&&<div style={{marginTop:6}}>{(s.fns||[]).filter(f=>f.phoh).map(fn=>(<div key={fn.n} style={{display:"flex",gap:8,marginBottom:4,alignItems:"baseline"}}><a href={`#phoh-fn-${fn.n}`} data-phoh={fn.n} style={{fontFamily:SANS,fontSize:"11.5pt",color:LINK,fontWeight:600,minWidth:24,flexShrink:0,textDecoration:"underline",textUnderlineOffset:3}}>{fn.n}</a><span style={{fontFamily:SANS,fontSize:"11.5pt",color:TXT,lineHeight:1.5}}>{fn.ref} · <a href={`#phoh-fn-${fn.n}`} data-phoh={fn.n} style={{color:LINK,textDecoration:"underline",textUnderlineOffset:3}}>Physicians of the Heart compendium →</a></span></div>))}</div>}<BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/></div>}
    </div>
  );
}

function Welcome({s}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  const at=s.html.indexOf("in our time");
  const cut=at<0?-1:s.html.indexOf("</p>",at);
  const lead=cut<0?s.html:s.html.slice(0,cut+4);
  const hasMore=cut>=0&&cut+4<s.html.length;
  return(
    <div ref={ref} style={{margin:"4px 0 26px",scrollMarginTop:16}}>
      <h2 style={{fontFamily:SERIF,fontWeight:400,fontSize:"clamp(26px, 4vw, 30pt)",color:INK,margin:"0 0 14px",lineHeight:1.15}}>{s.title}</h2>
      <Rich html={open?s.html:lead}/>
      {open&&<Footnotes fns={s.fns} gc={AMBER} gdk={AMB_DK}/>}
      {hasMore&&!open&&<button onClick={()=>setOpen(true)} aria-expanded={open} style={toggleStyle(INK_D)}>↓ Expand</button>}
      {open&&<BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/>}
    </div>
  );
}

function PhohSection({onGo}){
  const [open,setOpen]=useState(false);
  const [openT,setOpenT]=useState({});
  const toggleT=mi=>setOpenT(o=>({...o,[mi]:!o[mi]}));
  const ref=useRef(null);
  const [hl,setHl]=useState(null);
  useEffect(()=>{
    /* a click on a linked superscript anywhere on the page opens this section at that reference */
    const onClick=e=>{
      const a=e.target.closest&&e.target.closest("a[data-phoh]");if(!a)return;
      e.preventDefault();
      const n=+a.getAttribute("data-phoh");
      const x=(DATA.phoh||[]).find(y=>(y.fn||[]).includes(n));if(!x)return;
      setOpen(true);setOpenT(o=>({...o,[x.g?"g":x.m]:true}));setHl(n);
      setTimeout(()=>{const el=document.getElementById("phoh-fn-"+n);if(el)el.scrollIntoView({behavior:"smooth",block:"center"});},120);
    };
    document.addEventListener("click",onClick);
    return()=>document.removeEventListener("click",onClick);
  },[]);
  const byMod=[];
  (DATA.phoh||[]).forEach(x=>{if(!x.g)(byMod[x.m]=byMod[x.m]||[]).push(x);});
  const GUIDE="Guidance for Practice, Reflection, and Contemplation";
  const groups=[];
  const gItems=(DATA.phoh||[]).filter(x=>x.g);
  if(gItems.length)groups.push({k:"g",items:gItems,g:{c:AMBER,dk:AMB_DK},head:<>Guidance <span style={{fontWeight:400,fontStyle:"italic",color:INK}}>— for Practice, Reflection &amp; Contemplation</span></>});
  byMod.forEach((items,mi)=>{if(!items)return;const md=MODULES[mi];groups.push({k:mi,items,g:GRP[md.g],head:<>{md.n}. {md.ph} <span style={{fontWeight:400,fontStyle:"italic",color:INK}}>— {md.name}</span></>});});
  return(
    <div ref={ref} style={{borderTop:"0.5px solid rgba(28,10,0,0.25)",scrollMarginTop:16}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",cursor:"pointer",padding:"16px 0",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:16,color:LINK}}>
        <span style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"19.5pt"}}>Practices from Physicians of the Heart</span>
        <span style={{fontFamily:SANS,fontSize:"12pt",color:LINK,flexShrink:0}}>{open?"Close":"Open"}</span>
      </button>
      {open&&<div style={{paddingBottom:28}}>
        <p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:BODY,color:INK,lineHeight:1.6,margin:"0 0 18px"}}>Practices and reflections in the Guidance section and across the fourteen topics that draw on <i>Physicians of the Heart</i>, organized by section. Footnote numbers match the superscripts in the text; clicking a superscript there brings you to its entry here. Page numbers refer to that book. Each link opens the full passage where it appears.</p>
        <div style={{display:"flex",gap:10,margin:"0 0 14px"}}>
          <button onClick={()=>{const all={};groups.forEach(gp=>{all[gp.k]=true;});setOpenT(all);}} style={toggleStyle(LINK)}>Open all</button>
          <button onClick={()=>setOpenT({})} style={toggleStyle(LINK)}>Close all</button>
        </div>
        {groups.map(({k:mi,items,g,head})=>{const to=!!openT[mi];return(
          <div key={mi} style={{margin:"0 0 10px"}}>
            <button onClick={()=>toggleT(mi)} aria-expanded={to} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",borderBottom:`2px solid ${g.c}`,cursor:"pointer",padding:"6px 0 4px",margin:"0 0 8px",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12}}>
              <span style={{fontFamily:SERIF,fontSize:"17.5pt",fontWeight:600,color:g.dk}}>{head} <span style={{fontFamily:SANS,fontSize:"10.5pt",fontWeight:400,color:INK_D}}>({items.length})</span></span>
              <span style={{fontFamily:SANS,fontSize:"11.5pt",color:LINK,flexShrink:0}}>{to?"Close":"Open"}</span>
            </button>
            {to&&<div style={{display:"flex",flexDirection:"column",gap:12,borderLeft:`3px solid ${g.c}`,paddingLeft:16,margin:"0 0 14px"}}>
              {items.map(x=>(
                <div key={(x.t||"p")+x.i}>
                  <p style={{fontFamily:SERIF,fontSize:BODY,color:INK,lineHeight:1.55,margin:0}}>{x.s}</p>
                  <div style={{fontFamily:SANS,fontSize:"11.5pt",color:INK,margin:"4px 0 0",lineHeight:1.5}}>
                    {x.refs.map((r,ri)=>{const fnn=x.fn&&x.fn[ri];return <div key={ri} id={fnn?"phoh-fn-"+fnn:undefined} style={{display:"flex",gap:8,scrollMarginTop:24,outline:hl===fnn?`2px solid ${g.c}`:"none",outlineOffset:4}}><span style={{color:g.dk,fontWeight:600,minWidth:22}}>{x.fn&&x.fn[ri]}</span><span>{r}</span></div>;})}
                  </div>
                  <p style={{fontFamily:SANS,fontSize:"11.5pt",color:INK,margin:"3px 0 0"}}>
                    <a href={`#it-${x.m}-${x.t||"p"}-${x.i}`} onClick={e=>{e.preventDefault();if(x.g){window.dispatchEvent(new CustomEvent("ptg-open-section",{detail:{title:GUIDE,fn:x.fn[0]}}));return;}onGo(x.m,x.i,x.t||"p");}} style={{color:LINK,fontWeight:500,textDecoration:"underline",textUnderlineOffset:3}}>{x.g?"Guidance →":x.t==="r"?"Reflection →":`Practice ${x.num||x.i+1} →`}</a>
                  </p>
                </div>
              ))}
            </div>}
          </div>);})}
      <BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/>
      </div>}
    </div>
  );
}

const GL_FILTERS=[["all","All"],["Arabic","Arabic"],["Persian","Persian"],["Hindi","Hindi"],["Sanskrit","Sanskrit"],["names","Divine Names"]];
const glNorm=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[‘’'ʿʾ]/g,"").toLowerCase();
/* glossary entries are sorted and lettered automatically, so new terms can go anywhere in data/glossary.json */
const glKey=e=>glNorm(e.t).replace(/^(al|ar|as|ash|at|ad|an)-/,"");
const GLOSS=window.PTG.glossary.map(e=>({...e,tp:e.tp||[],o:e.o||[],loc:e.loc||{},k:glKey(e).charAt(0).toUpperCase()})).sort((a,b)=>glKey(a).localeCompare(glKey(b)));
function Glossary({onTopic}){
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState("");
  const [f,setF]=useState("all");
  const ref=useRef(null);
  const nq=glNorm(q.trim());
  const list=GLOSS.filter(e=>(f==="all"||(f==="names"?e.n:e.l.split("/").includes(f)))&&(!nq||glNorm(e.t+" "+e.d).includes(nq)));
  const groups=[];list.forEach(e=>{const last=groups[groups.length-1];if(last&&last.k===e.k)last.items.push(e);else groups.push({k:e.k,items:[e]});});
  const jump=k=>{const el=document.getElementById("gl-"+k);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});};
  const chip=(on)=>({fontFamily:SANS,fontSize:"11.5pt",padding:"5px 12px",cursor:"pointer",border:`1px solid ${LINK}`,background:on?LINK:"transparent",color:on?"#fff":LINK});
  return(
    <div ref={ref} style={{borderTop:"0.5px solid rgba(28,10,0,0.25)",scrollMarginTop:16}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",cursor:"pointer",padding:"16px 0",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:16,color:LINK}}>
        <span style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"19.5pt"}}>Glossary of Arabic, Persian, Hindi &amp; Sanskrit Terms</span>
        <span style={{fontFamily:SANS,fontSize:"12pt",color:LINK,flexShrink:0}}>{open?"Close":"Open"}</span>
      </button>
      {open&&<div style={{paddingBottom:28}}>
        <p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:BODY,color:INK,lineHeight:1.6,margin:"0 0 16px"}}>Terms used throughout the curriculum, with the topics where each appears. Click a topic number to open that topic at the first place it is mentioned (P = practice, R = reflection, Rd = reading). Spellings vary across sources; each term is listed under its most common form.</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:10,alignItems:"center",marginBottom:12}}>
          <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search terms or meanings" aria-label="Search glossary" style={{fontFamily:SANS,fontSize:"12pt",padding:"7px 10px",border:`1px solid ${LINE}`,background:"#fff",color:INK,minWidth:0,flex:"1 1 220px",maxWidth:340}}/>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{GL_FILTERS.map(([k,l])=><button key={k} onClick={()=>setF(k)} aria-pressed={f===k} style={chip(f===k)}>{l}</button>)}</div>
        </div>
        <nav aria-label="Glossary letters" style={{display:"flex",flexWrap:"wrap",gap:"4px 2px",margin:"0 0 18px",paddingBottom:12,borderBottom:`1px solid ${LINE}`}}>
          {groups.map(gp=><button key={gp.k} onClick={()=>jump(gp.k)} style={{fontFamily:SERIF,fontSize:"15pt",fontWeight:600,color:LINK,background:"transparent",border:"none",cursor:"pointer",padding:"2px 7px",textDecoration:"underline",textUnderlineOffset:3}}>{gp.k}</button>)}
        </nav>
        {groups.length===0&&<p style={{fontFamily:SERIF,fontSize:BODY,color:INK}}>No terms match.</p>}
        {groups.map((gp,gi)=>(
          <div key={gp.k} id={"gl-"+gp.k} style={{scrollMarginTop:20,margin:"0 0 18px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12,borderBottom:`2px solid ${AMBER}`,margin:"0 0 10px"}}>
              <span style={{fontFamily:SERIF,fontSize:"22pt",fontWeight:600,color:AMB_DK,lineHeight:1.3}}>{gp.k}</span>
              {gi>0&&<button onClick={()=>{const el=document.querySelector('nav[aria-label="Glossary letters"]');if(el)el.scrollIntoView({behavior:"smooth",block:"center"});}} aria-label="Return to the letter index" style={{fontFamily:SANS,fontSize:"11.5pt",fontWeight:500,color:LINK,background:"transparent",border:"none",cursor:"pointer",padding:0,textDecoration:"underline",textUnderlineOffset:3}}>↑ Return</button>}
            </div>
            {gp.items.map(e=>(
              <div key={e.t} style={{margin:"0 0 12px",paddingLeft:4}}>
                <div style={{display:"flex",flexWrap:"wrap",alignItems:"baseline",gap:"2px 10px"}}>
                  <span style={{fontFamily:SERIF,fontStyle:"italic",fontWeight:700,fontSize:"16.5pt",color:INK}}>{e.t}</span>
                  <span style={{fontFamily:SANS,fontSize:"10pt",color:INK_D,letterSpacing:"0.04em"}}>{e.l}{e.n?" · Divine Name":""}</span>
                </div>
                <p style={{fontFamily:SERIF,fontSize:BODY,color:INK,lineHeight:1.5,margin:"2px 0 3px"}}>{e.d}</p>
                <TopicRefs e={e} onTopic={onTopic}/>
              </div>
            ))}
          </div>
        ))}
        <BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/>
      </div>}
    </div>
  );
}

const NAMES=window.PTG.names.map(e=>({...e,tp:e.tp||[],o:e.o||[],loc:e.loc||{}}));
const NAME_CATS=["Inayati & Ruhaniat lineage","Classical Sufi masters & poets","Prophets & world teachers","Other teachers & mystics"];
const TABNAME={p:"Practice",r:"Reflection",x:"Reading"},TABABBR={p:"P",r:"R",x:"Rd"};
function TopicRefs({e,onTopic}){
  return(<p style={{fontFamily:SANS,fontSize:"11pt",color:INK,margin:0,display:"flex",flexWrap:"wrap",gap:"2px 8px",alignItems:"baseline"}}>
    {e.tp.length>0&&<span>{e.tp.length===14?"All topics":(e.tp.length===1?"Topic":"Topics")}</span>}
    {e.tp.length>0&&e.tp.length<14&&e.tp.map(n=>{const lc=e.loc&&e.loc[n];const where=lc?`, ${TABNAME[lc[0]]} ${lc[2]||lc[1]+1}`:"";return <button key={n} onClick={()=>onTopic(n,lc)} title={`Topic ${n}${where}`} aria-label={`Open topic ${n}${where}`} style={{fontFamily:SANS,fontSize:"11pt",fontWeight:600,color:LINK,background:"transparent",border:"none",padding:0,cursor:"pointer",textDecoration:"underline",textUnderlineOffset:3}}>{n}{lc&&<span style={{fontWeight:400,fontSize:"9.5pt",color:INK_D,marginLeft:2}}>{TABABBR[lc[0]]}{lc[2]||lc[1]+1}</span>}</button>;})}
    {e.o.length>0&&<span style={{color:INK_D}}>{e.tp.length>0?"· ":""}{e.o.join(", ")}</span>}
  </p>);
}
function NamesIndex({onTopic}){
  const [open,setOpen]=useState(false);
  const [q,setQ]=useState("");
  const ref=useRef(null);
  const nq=glNorm(q.trim());
  const list=NAMES.filter(e=>!nq||glNorm(e.t+" "+e.d).includes(nq));
  return(
    <div ref={ref} style={{borderTop:"0.5px solid rgba(28,10,0,0.25)",scrollMarginTop:16}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",cursor:"pointer",padding:"16px 0",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:16,color:LINK}}>
        <span style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"19.5pt"}}>Index of Masters &amp; Teachers</span>
        <span style={{fontFamily:SANS,fontSize:"12pt",color:LINK,flexShrink:0}}>{open?"Close":"Open"}</span>
      </button>
      {open&&<div style={{paddingBottom:28}}>
        <p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:BODY,color:INK,lineHeight:1.6,margin:"0 0 16px"}}>Masters, teachers, prophets, and poets named in the curriculum, with the topics where each appears. Click a topic number to open that topic at the first place it is mentioned (P = practice, R = reflection, Rd = reading).</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:10,alignItems:"center",marginBottom:12}}>
          <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search names" aria-label="Search names" style={{fontFamily:SANS,fontSize:"12pt",padding:"7px 10px",border:`1px solid ${LINE}`,background:"#fff",color:INK,minWidth:0,flex:"1 1 220px",maxWidth:340}}/>
        </div>
        <nav aria-label="Index sections" style={{display:"flex",flexWrap:"wrap",gap:"4px 14px",margin:"0 0 18px",paddingBottom:12,borderBottom:`1px solid ${LINE}`}}>
          {NAME_CATS.map((c,ci)=><button key={c} onClick={()=>{const el=document.getElementById("nm-"+ci);if(el)el.scrollIntoView({behavior:"smooth",block:"start"});}} style={{fontFamily:SERIF,fontSize:"14pt",fontWeight:600,color:LINK,background:"transparent",border:"none",cursor:"pointer",padding:"2px 0",textDecoration:"underline",textUnderlineOffset:3}}>{c}</button>)}
        </nav>
        {list.length===0&&<p style={{fontFamily:SERIF,fontSize:BODY,color:INK}}>No names match.</p>}
        {NAME_CATS.map((c,ci)=>{const items=list.filter(e=>e.c===c);if(!items.length)return null;return(
          <div key={c} id={"nm-"+ci} style={{scrollMarginTop:20,margin:"0 0 20px"}}>
            <div style={{fontFamily:SERIF,fontSize:"20pt",fontWeight:600,color:AMB_DK,borderBottom:`2px solid ${AMBER}`,margin:"0 0 10px",lineHeight:1.3}}>{c}</div>
            {items.map(e=>(
              <div key={e.t} style={{margin:"0 0 12px",paddingLeft:4}}>
                <div style={{fontFamily:SERIF,fontWeight:700,fontSize:"16.5pt",color:INK}}>{e.t}</div>
                <p style={{fontFamily:SERIF,fontSize:BODY,color:INK,lineHeight:1.5,margin:"2px 0 3px"}}>{e.d}</p>
                <TopicRefs e={e} onTopic={onTopic}/>
              </div>
            ))}
          </div>);})}
        <BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/>
      </div>}
    </div>
  );
}

const ytId=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/);return m?m[1]:String(u||"");};
const INTERVIEWS=window.PTG.interviews.map(v=>({title:v.title,guides:v.guides,yt:ytId(v.youtube),topics:v.topics||[],related:v.related_section?{section:v.related_section,label:v.related_label||v.related_section}:null}));
/* YouTube players can't be embedded inside claude.ai, so there the cards link out; on a regular website (e.g. Netlify) they play in place */
const IN_CLAUDE=!!window.claude||/claude/i.test(location.hostname);
const vLink={fontFamily:SANS,fontSize:"11.5pt",fontWeight:500,color:LINK,background:"transparent",border:"none",padding:0,cursor:"pointer",textDecoration:"underline",textUnderlineOffset:3};
function VideoCard({v,onTopic}){
  const [play,setPlay]=useState(false);
  const url="https://youtu.be/"+v.yt;
  return(
    <div style={{border:`1px solid ${LINE}`,background:"rgba(255,255,255,0.6)",padding:"16px 18px",display:"flex",flexDirection:"column",gap:8}}>
      {!IN_CLAUDE&&(play
        ?<div style={{position:"relative",paddingTop:"56.25%"}}><iframe src={`https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{position:"absolute",inset:0,width:"100%",height:"100%",border:0}}/></div>
        :<button onClick={()=>setPlay(true)} aria-label={`Play ${v.title}`} style={{position:"relative",width:"100%",aspectRatio:"16/9",background:FOREST,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{width:64,height:64,borderRadius:"50%",background:RED,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:26,paddingLeft:5}}>▶</span></button>)}
      <div style={{fontFamily:SERIF,fontSize:"19pt",fontWeight:600,color:INK,lineHeight:1.2}}>{v.title}</div>
      <div style={{fontFamily:SERIF,fontStyle:"italic",fontSize:BODY,color:INK_D,lineHeight:1.4}}>with {v.guides}</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:"6px 16px",alignItems:"baseline",fontFamily:SANS,fontSize:"11.5pt",color:INK}}>
        <a href={url} target="_blank" rel="noopener noreferrer" style={{...vLink,fontWeight:600}}>Watch on YouTube →</a>
        {v.topics.length>0&&<span>Related: {v.topics.map((n,i)=><React.Fragment key={n}>{i>0?", ":""}<button onClick={()=>onTopic(n)} style={vLink}>{n}. {MODULES[n-1].ph}</button></React.Fragment>)}</span>}
        {v.related&&<span>Related: <button onClick={()=>window.dispatchEvent(new CustomEvent("ptg-open-section",{detail:{title:v.related.section}}))} style={vLink}>{v.related.label}</button></span>}
      </div>
    </div>
  );
}
function InterviewsSection({onTopic}){
  const [open,setOpen]=useState(false);
  const ref=useRef(null);
  return(
    <div ref={ref} style={{borderTop:"0.5px solid rgba(28,10,0,0.25)",scrollMarginTop:16}}>
      <button onClick={()=>setOpen(o=>!o)} aria-expanded={open} style={{width:"100%",textAlign:"left",background:"transparent",border:"none",cursor:"pointer",padding:"16px 0",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:16,color:LINK}}>
        <span style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"19.5pt"}}>Teaching Interviews with Senior SRI Guides on Select Topics</span>
        <span style={{fontFamily:SANS,fontSize:"12pt",color:LINK,flexShrink:0}}>{open?"Close":"Open"}</span>
      </button>
      {open&&<div style={{paddingBottom:28}}>
        <p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:BODY,color:INK,lineHeight:1.6,margin:"0 0 18px"}}>Conversations with senior guides of the Sufi Ruhaniat International on topics in this curriculum. {IN_CLAUDE?"Each video opens on YouTube.":"Press play to watch here, or open the video on YouTube."}</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:18}}>{INTERVIEWS.map(v=><VideoCard key={v.yt} v={v} onTopic={onTopic}/>)}</div>
        <BottomClose onClick={()=>closeAndReturn(ref,setOpen)}/>
      </div>}
    </div>
  );
}

const PDF_TITLE="Preparing the Ground - Printable All-inclusive PDF";
const PDF_FILE="files/preparing-the-ground.pdf";

function PdfSection(){
  const [dl,setDl]=useState(null);
  const [msg,setMsg]=useState("");
  useEffect(()=>{
    let alive=true;
    if(window.claude&&window.claude.use){window.claude.use("downloads").then(d=>{if(alive)setDl(d);}).catch(()=>{});}
    return()=>{alive=false;};
  },[]);
  const save=async()=>{
    setMsg("");
    if(dl){
      let blob;try{blob=await (await fetch(PDF_FILE)).blob();}catch(e){setMsg("The PDF couldn't be loaded.");return;}
      try{await dl.save({filename:PDF_TITLE+".pdf",data:blob});}
      catch(e){if(e&&e.code==="rate_limited")setMsg("A save prompt is already open.");else if(e&&e.code!=="declined")setMsg("Saving isn't available in this view.");}
      return;
    }
    const a=document.createElement("a");a.href=PDF_FILE;a.download=PDF_TITLE+".pdf";document.body.appendChild(a);a.click();a.remove();
  };
  return(
    <div style={{...PANEL,margin:`40px ${OUT} 64px`,padding:`24px ${SIDE}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"14px 24px"}}>
      <h2 style={{fontFamily:SERIF,fontWeight:400,fontSize:"22pt",color:INK,margin:0,lineHeight:1.2}}>{PDF_TITLE}</h2>
      <button onClick={save} style={{fontFamily:SANS,fontSize:"12pt",fontWeight:500,color:"#fff",background:BLU_DK,border:"none",padding:"11px 24px",cursor:"pointer",letterSpacing:"0.03em"}}>Download PDF</button>
      {msg&&<p style={{fontFamily:SANS,fontSize:"11pt",color:INK,margin:0,flexBasis:"100%"}}>{msg}</p>}
    </div>
  );
}

function App(){
  const [hov,setHov]=useState(null);
  const [sel,setSel]=useState(null);
  const [tab,setTab]=useState("p");
  const [rot,setRot]=useState(0);
  const [focus,setFocus]=useState(null);
  const raf=useRef(null),last=useRef(null),panelRef=useRef(null),topRef=useRef(null);
  useEffect(()=>{
    const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduce)return;
    const tick=t=>{if(last.current!=null)setRot(r=>(r+(t-last.current)*0.005)%360);last.current=t;raf.current=requestAnimationFrame(tick);};
    raf.current=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(raf.current);
  },[]);
  /* open topic m at a specific practice / reflection / reading and bring it into view */
  const openAt=(m,tb,i)=>{
    setSel(m);setTab(tb);setFocus({m,tab:tb,i,t:Date.now()});
    setTimeout(()=>{const el=document.getElementById(`it-${m}-${tb}-${i}`);if(el)el.scrollIntoView({behavior:"smooth",block:"center"});},120);
  };
  const openPractice=(m,i)=>openAt(m,"p",i);
  const openTopic=(n,loc)=>{if(loc&&loc[0]){openAt(n-1,loc[0],loc[1]);return;}setFocus(null);setSel(n-1);setTab("p");setTimeout(()=>{panelRef.current&&panelRef.current.scrollIntoView({behavior:"smooth",block:"start"});},60);};
  const click=i=>{
    setFocus(null);
    if(sel===i){setSel(null);}else{setSel(i);setTab("p");
      setTimeout(()=>{panelRef.current&&panelRef.current.scrollIntoView({behavior:"smooth",block:"start"});},60);}
  };
  const prevM=hov!=null?MODULES[hov]:null;
  const selM=sel!=null?MODULES[sel]:null;
  const dispM=prevM||selM;
  const svgRef=useRef(null),patRef=useRef(null);
  useEffect(()=>{
    /* keep the button pattern registered with the fixed page background */
    let raf=0;
    const align=()=>{raf=0;const sv=svgRef.current,pt=patRef.current;if(!sv||!pt)return;const r=sv.getBoundingClientRect();if(!r.width)return;const k=r.width/800;pt.setAttribute("patternTransform",`translate(${-r.left/k},${-r.top/k}) scale(${1/k})`);};
    const req=()=>{if(!raf)raf=requestAnimationFrame(align);};
    align();window.addEventListener("scroll",req,{passive:true});window.addEventListener("resize",req);
    const ro=window.ResizeObserver?new ResizeObserver(req):null;if(ro&&svgRef.current)ro.observe(document.body);
    return()=>{window.removeEventListener("scroll",req);window.removeEventListener("resize",req);if(ro)ro.disconnect();if(raf)cancelAnimationFrame(raf);};
  },[]);
  const centerSVG=()=>{
    if(!dispM)return(<image href={"images/heart-wings.png"} x={250} y={334.5} width={300} height={131} preserveAspectRatio="xMidYMid meet" aria-hidden="true"/>);
    const m=dispM,g=GRP[m.g],isPrev=prevM!=null;
    return(
      <g transform={`translate(${CX},${CY})`}>
        <circle r={122} fill={FOREST} fillOpacity="0.97"/>
        {selM&&!isPrev&&<circle r={120} fill="none" stroke={GRP[selM.g].c} strokeWidth="2" strokeOpacity="0.5"/>}
        <text y="-64" textAnchor="middle" fontFamily={SANS} fontSize="15" fill={g.hi} letterSpacing="1.2" fontWeight="600">{m.g==="r"?(<><tspan x="0" dy="-18">Effort, Grace,</tspan><tspan x="0" dy="18">and Realization</tspan></>):g.label}</text>
        <line x1="-66" y1="-53" x2="66" y2="-53" stroke={g.hi} strokeWidth="0.8" strokeOpacity="0.6"/>
        <text y="-11" textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize="36" fontWeight="600" fill={CREAM}>{m.ph}</text>
        <text y="16" textAnchor="middle" fontFamily={SERIF} fontSize="18" fill={CREAM} fillOpacity="0.8">{m.name}</text>
        <line x1="-60" y1="30" x2="60" y2="30" stroke={CREAM} strokeWidth="0.4" strokeOpacity="0.3"/>
        <text y="49" textAnchor="middle" fontFamily={SANS} fontSize="14" fontWeight="300" fill={isPrev?CREAM:g.lt} fillOpacity="0.85">{isPrev?(selM?"click to switch":"click to open"):"open below"}</text>
        {!isPrev&&<text y="67" textAnchor="middle" fontFamily={SANS} fontSize="12.5" fontWeight="300" fill={CREAM} fillOpacity="0.5">hover or click another</text>}
      </g>
    );
  };
  const TABS=[{k:"p",l:"Practice"},{k:"r",l:"Reflection"},{k:"x",l:"Readings"}];
  const contentPanel=()=>{
    if(!selM)return null;
    const g=GRP[selM.g],items=selM[tab];
    return(
      <div ref={panelRef} className="topic-panel" style={{...PANEL,color:TXT,padding:`26px ${SIDE} 48px`,marginTop:24,scrollMarginTop:20}}>
        <div style={{borderTop:`5px solid ${g.c}`,paddingTop:22}}>
          <div style={{display:"flex",alignItems:"baseline",gap:"6px 18px",marginBottom:6,flexWrap:"wrap"}}>
            <span style={{fontFamily:SERIF,fontSize:"20pt",color:g.dk,fontWeight:600}}>{selM.n}.</span>
            <h2 style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"clamp(22px, 3.2vw, 26pt)",color:TXT,fontWeight:400,margin:0,lineHeight:1.2}}>{selM.title}</h2>
          </div>
          {selM.sub&&<p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"16.5pt",color:TXT_D,margin:"0 0 10px"}}>{selM.sub}</p>}
          {selM.intro&&<div style={{margin:"10px 0 4px"}}><Rich html={selM.intro} className="intro"/><Footnotes fns={selM.introfns} gc={g.c} gdk={g.dk}/></div>}
          <div role="tablist" style={{display:"flex",gap:6,margin:"20px 0 24px",flexWrap:"wrap"}}>
            {TABS.map(t=>(<button key={t.k} role="tab" aria-selected={tab===t.k} onClick={()=>setTab(t.k)} style={{fontFamily:SANS,fontSize:"13pt",fontWeight:tab===t.k?500:400,color:tab===t.k?g.ink:LINK,background:tab===t.k?g.c:"transparent",border:`1px solid ${g.dk}`,padding:"8px 22px",cursor:"pointer",letterSpacing:"0.04em"}}>{t.l} <span style={{opacity:.7,fontWeight:300}}>({selM[t.k].filter(x=>!x.head).length})</span></button>))}
            <button onClick={()=>setSel(null)} style={{fontFamily:SANS,fontSize:"13pt",fontWeight:300,color:LINK,background:"transparent",border:`1px solid ${LINK}80`,padding:"8px 16px",cursor:"pointer",marginLeft:"auto"}}>✕ Close</button>
          </div>
          {tab==="x"&&selM.by&&<p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"16.5pt",color:TXT_D,margin:"0 0 20px"}}>{selM.xtitle} — {selM.by}</p>}
          <div style={{borderLeft:`3px solid ${g.c}`,paddingLeft:22,marginLeft:`calc(10px - ${SIDE})`}}>
            {tab==="x"
              ?(<div style={{display:"flex",flexDirection:"column",gap:30}}>{items.map((rd,i)=><ReadingCard key={selM.n+"-"+i} r={rd} gc={g.c} gdk={g.dk} domId={`it-${sel}-x-${i}`} focusKey={focus&&focus.m===sel&&focus.tab==="x"&&focus.i===i?focus.t:0}/>)}</div>)
              :(<div style={{display:"flex",flexDirection:"column",gap:22}}>{(()=>{let c=0;const nums=items.map(x=>x.head?null:++c);return items.map((item,i)=>item.head?(<div key={"h"+i} style={{fontFamily:SERIF,fontStyle:"italic",fontWeight:600,fontSize:"17.5pt",color:g.dk,margin:"10px 0 -6px",paddingBottom:6,borderBottom:`1px solid ${g.c}`}}>{item.head}</div>):<ExpandableItem key={selM.n+tab+i} item={item} idx={i} num={nums[i]} tab={tab} gc={g.c} gdk={g.dk} domId={`it-${sel}-${tab}-${i}`} focusKey={focus&&focus.m===sel&&focus.tab===tab&&focus.i===i?focus.t:0}/>);})()}</div>)}
          </div>
          <BottomClose label="✕ Close topic" onClick={()=>{setSel(null);requestAnimationFrame(()=>{const el=svgRef.current;if(el)el.scrollIntoView({block:"center"});});}}/>
        </div>
      </div>
    );
  };
  return(
    <div ref={topRef} style={{minHeight:"100%",fontFamily:SANS,color:INK,paddingTop:1}}>
      <div style={{...PANEL,background:"var(--pnl-sheer)",textAlign:"center",padding:`26px ${SIDE} 28px`,marginTop:32}}>
        <p style={{fontSize:"12pt",color:INK_D,letterSpacing:"0.18em",margin:"0 0 14px",fontWeight:400}}>Sufi Ruhaniat International</p>
        <h1 style={{fontFamily:SERIF,fontStyle:"italic",fontWeight:400,fontSize:"clamp(32px,6vw,60px)",color:INK,lineHeight:1.1,margin:0}}>Preparing the Ground</h1>
        <p style={{fontFamily:SERIF,fontSize:"clamp(16px,2.4vw,22px)",color:INK_D,marginTop:8}}>Resources for the Ninth Initiation & Beyond</p>
        <img src={"images/heart-wings.png"} alt="" aria-hidden="true" style={{display:"block",width:"clamp(110px, 16vw, 150px)",height:"auto",margin:"14px auto 0"}}/>
      </div>
      <div style={{...PANEL,background:"var(--pnl-sheer)",marginTop:28,padding:`26px ${SIDE} 18px`}}>
        {DATA.front.map((s,i)=>i===0?<Welcome key="w" s={s}/>:<Section key={"f"+i} s={s}/>)}
      </div>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"12px 4px 0"}}>
        <div style={{position:"relative",width:"min(100%, 1240px, 112vh)"}}>
        <div aria-hidden="true" style={{position:"absolute",left:"1.25%",top:"1.25%",width:"97.5%",height:"97.5%",borderRadius:"50%",background:"var(--mandala-bg)"}}/>
        <svg ref={svgRef} viewBox="0 0 800 800" role="img" aria-label="Mandala of fourteen topics" style={{position:"relative",width:"100%",display:"block"}}>
                    <defs>
            <pattern id="btnpat" ref={patRef} patternUnits="userSpaceOnUse" width="289" height="396"><image href={"images/button-lines.png"} width="289" height="396"/></pattern>
            <clipPath id="btnshape"><path d={shapeD(PH,PW)}/></clipPath>
            {Object.entries(GRP).map(([k,g])=>[
            <radialGradient key={k} id={"gem-"+k} cx="38%" cy="28%" r="80%"><stop offset="0%" stopColor={g.hi}/><stop offset="55%" stopColor={g.c}/><stop offset="100%" stopColor={g.deep}/></radialGradient>,
            <radialGradient key={k+"h"} id={"gemh-"+k} cx="38%" cy="28%" r="80%"><stop offset="0%" stopColor={g.lt}/><stop offset="45%" stopColor={g.hi}/><stop offset="100%" stopColor={g.c}/></radialGradient>])}</defs>
          
          <circle cx={CX} cy={CY} r={390} fill="none" stroke={GOLD} strokeWidth="0.5" strokeOpacity="0.4"/>
          <g transform={`rotate(${rot},${CX},${CY})`}>{Array.from({length:30},(_,i)=>{const [x,y]=pc(375,i*12);const jc=[BLUE,GREEN,RED][i%3];return<g key={i} transform={`translate(${x},${y}) rotate(${i*12})`}><path d="M 0,-6.5 L 4,0 L 0,6.5 L -4,0 Z" fill={jc} fillOpacity="0.95"/></g>;})}</g>
          <circle cx={CX} cy={CY} r={366} fill="none" stroke={GOLD} strokeWidth="0.35" strokeOpacity="0.2"/>
          {MODULES.map((m,i)=>{const a=(i-1.5)*360/14;const [ix,iy]=pc(PR-PH/2+8,a);const g=GRP[m.g],isH=hov===i,iS=sel===i;const [ox,oy]=pc(dispM?123:0,a);return<line key={i} x1={ox} y1={oy} x2={ix} y2={iy} stroke={g.c} strokeWidth={(isH||iS)?4:0.5} strokeOpacity={(isH||iS)?0.95:0.2} strokeLinecap="round"/>;})}
                    <circle cx={CX} cy={CY} r={115} fill="none" stroke={GOLD} strokeWidth="0.4" strokeOpacity="0.28"/>
          <circle cx={CX} cy={CY} r={141} fill="none" stroke={GOLD} strokeWidth="0.4" strokeOpacity="0.28"/>
          {Array.from({length:8},(_,i)=>(<g key={i} transform={`translate(${CX},${CY}) rotate(${i*45}) translate(0,-146)`}><path d={diamondD(30,12)} fill={[BLUE,GREEN,RED][i%3]} fillOpacity="0.9" stroke={[BLU_L,GRN_L,RED_L][i%3]} strokeWidth="0.8" strokeOpacity="0.7"/></g>))}
          {centerSVG()}
          {MODULES.map((m,i)=>{
            const a=(i-1.5)*360/14,g=GRP[m.g],isH=hov===i,iS=sel===i;
            const so=isH?1:iS?0.9:0.5;
            const long=m.ph.length>8||m.en.length>10;
            const side=Math.abs(Math.cos(a*Math.PI/180))<0.2; /* 6 and 13 sit sideways, so less vertical room */
            return(
              <g key={i} transform={`translate(${CX},${CY}) rotate(${a}) translate(0,-${PR})`} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)} onClick={()=>click(i)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();click(i);}}} tabIndex={0} role="button" aria-label={`${m.n}. ${m.title}`} style={{cursor:"pointer",outline:"none"}} onFocus={()=>setHov(i)} onBlur={()=>setHov(null)}>
                <path d={shapeD(PH,PW)} fill={`url(#${isH?"gemh":"gem"}-${m.g})`} stroke={CREAM} strokeWidth={isH||iS?1.6:0.8} strokeOpacity={so}/>
                <g clipPath="url(#btnshape)" pointerEvents="none" opacity="0.2"><g transform={`translate(0,${PR}) rotate(${-a}) translate(${-CX},${-CY})`}><rect width="800" height="800" fill="url(#btnpat)"/></g></g>
                {iS&&<path d={shapeD(PH+7,PW+7)} fill="none" stroke={CREAM} strokeWidth="0.7" strokeOpacity="0.55" strokeDasharray="3 2"/>}
                <g transform={`rotate(${-a})`}>
                  <text textAnchor="middle" y={side?-22:-29} fontFamily={SERIF} fontStyle="italic" fontSize={side?27:30} fontWeight="700" fill={g.ink} style={{fontVariantNumeric:"lining-nums",fontFeatureSettings:'"lnum" 1'}}>{m.n}</text>
                  <line x1="-38" y1={side?-14:-19} x2="38" y2={side?-14:-19} stroke={g.ink} strokeWidth="0.7" strokeOpacity="0.55"/>
                  <text textAnchor="middle" y={side?8:5} fontFamily={SERIF} fontStyle="italic" fontSize={long?21:23} fontWeight="700" fill={g.ink}>{m.ph}</text>
                  <text textAnchor="middle" y={side?26:25} fontFamily={SANS} fontSize={m.en.length>=11?14:long?15:16} fontWeight="600" fill={g.ink}>{m.en}</text>
                </g>
              </g>
            );
          })}
        </svg>
        </div>
      </div>
      {selM?contentPanel():(
        <div style={{...PANEL,padding:"18px clamp(10px, 3vw, 52px) 20px",marginTop:24}}>
          {prevM?(<div style={{textAlign:"center",padding:"4px 16px",borderTop:`4px solid ${GRP[prevM.g].c}`,paddingTop:14}}><p style={{fontFamily:SERIF,fontSize:"18pt",fontStyle:"italic",color:INK,margin:"0 0 4px"}}>{prevM.title}</p><p style={{fontSize:BODY,fontFamily:SERIF,color:INK,margin:0}}>{prevM.d}</p></div>)
          :(<div><div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:"8px clamp(14px, 3vw, 36px)"}}>{Object.entries(GRP).map(([k,g])=>(<div key={k} style={{display:"flex",alignItems:"center",gap:"clamp(4px, 1vw, 10px)",minWidth:0}}><div style={{width:"clamp(9px, 1.6vw, 14px)",height:"clamp(9px, 1.6vw, 14px)",flexShrink:0,background:g.c,border:`1px solid ${g.dk}`,borderRadius:"50%"}}/><span style={{fontSize:"clamp(11px, 2.3vw, 12pt)",color:INK}}>{g.leg.map(([en,ar],li)=><span key={li} style={{whiteSpace:"nowrap"}}>{li>0&&(li===g.leg.length-1?", & ":", ")}{en} (<i style={{fontFamily:SERIF,fontSize:"1.12em"}}>{ar}</i>)</span>)}</span></div>))}</div><p style={{fontFamily:SERIF,fontStyle:"italic",fontSize:"clamp(13px, 2.2vw, 14pt)",color:INK,textAlign:"center",margin:"12px 0 0",lineHeight:1.4}}>Click on a topic to access related practices, reflections, and readings.</p></div>)}
        </div>
      )}
      <div style={{...PANEL,marginTop:40,padding:`28px ${SIDE} 32px`}}>
        <h2 style={{fontFamily:SERIF,fontWeight:400,fontSize:"22pt",color:INK,margin:"0 0 8px"}}>Additional resources</h2>
        <InterviewsSection onTopic={openTopic}/>
        {DATA.back.map((s,i)=><Section key={"b"+i} s={s}/>)}
        <PhohSection onGo={(m,i,t)=>openAt(m,t,i)}/>
        <Glossary onTopic={openTopic}/>
        <NamesIndex onTopic={openTopic}/>
      <div style={{paddingTop:32,textAlign:"center"}}>
        <p style={{fontFamily:SERIF,fontSize:BODY,color:INK,lineHeight:1.7,fontStyle:"italic",borderTop:"0.5px solid rgba(28,10,0,0.18)",paddingTop:22,maxWidth:"52em",margin:"0 auto"}}>This resource companions the living relationship between mureed and guide.<br/>It is not a replacement for the transmission that flows between teacher and student.</p>
      </div>
      </div>
      <PdfSection/>
    </div>
  );
}

const root=ReactDOM.createRoot(document.getElementById("root"));
root.render(<App/>);

