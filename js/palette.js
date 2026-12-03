// Filament list with presets, start heights, editing and checks

// Loads a preset palette
function setPreset(key){
  S.fil = PRESETS[key].map(([n,hex,a])=>({n:pname(n),hex,a,s:0}));
  if ($("invert").checked) S.fil.reverse().forEach(f=>{ if(f.hex==="#FFFFFF") f.a=1; else if(f.hex==="#000000") f.a=.85; });
  autoHeights(); renderFils();
}

// Spreads the start heights evenly between the base and the max height
function autoHeights(){
  const lay=L(), base=+$("base").value, top=+$("top").value, n=S.fil.length;
  S.fil.forEach((f,i)=>{ f.s = i===0 ? 0 : +(Math.round((base+(i/n)*(top-base))/lay)*lay+lay).toFixed(2); });
}

// Draws the editable list of filaments
function renderFils(){
  const box=$("fils"); box.textContent="";
  S.fil.forEach((f,i)=>{
    const row=document.createElement("div"); row.className="fil";
    const col=document.createElement("input"); col.type="color"; col.value=f.hex; col.setAttribute("aria-label",t("a_color")+" "+(i+1));
    col.oninput=()=>{ f.hex=col.value.toUpperCase(); schedule(false); };
    const nm=document.createElement("input"); nm.type="text"; nm.value=f.n; nm.setAttribute("aria-label",t("a_name")+" "+(i+1));
    nm.oninput=()=>{ f.n=nm.value; renderPlan(); };
    const st=document.createElement("input"); st.type="number"; st.step=L(); st.min=0;
    st.setAttribute("aria-label",t("a_start")+" "+(i+1));
    if(i===0){ st.value=""; st.placeholder=t("start"); st.disabled=true; } else st.value=f.s;
    st.onchange=()=>{ f.s=Math.max(L(), Math.round((+st.value||0)/L())*L()); st.value=+f.s.toFixed(2); schedule(false); };
    const op=document.createElement("input"); op.type="number"; op.step=.05; op.min=.05; op.max=1; op.value=f.a;
    op.setAttribute("aria-label",t("a_op")+" "+(i+1));
    op.onchange=()=>{ f.a=Math.min(1,Math.max(.05,+op.value||.5)); op.value=f.a; schedule(false); };
    const mv=document.createElement("div"); mv.className="moves";
    const mk=(t,lbl,fn,dis)=>{ const b=document.createElement("button"); b.className="icon"; b.textContent=t; b.title=lbl; b.setAttribute("aria-label",lbl); b.disabled=dis; b.onclick=fn; return b; };
    mv.append(
      mk("↑",t("up"),()=>{ [S.fil[i-1],S.fil[i]]=[S.fil[i],S.fil[i-1]]; keepStarts(); },i===0),
      mk("↓",t("down"),()=>{ [S.fil[i+1],S.fil[i]]=[S.fil[i],S.fil[i+1]]; keepStarts(); },i===S.fil.length-1),
      mk("×",t("del"),()=>{ S.fil.splice(i,1); autoHeights(); renderFils(); schedule(false); },S.fil.length<=2));
    row.append(col,nm,st,op,mv); box.append(row);
  });
  checkFils(); renderPlan();
}

// Keeps the start heights in order after moving a color
function keepStarts(){ const ss=S.fil.map(f=>f.s).sort((a,b)=>a-b); S.fil.forEach((f,i)=>f.s=ss[i]); S.fil[0].s=0; renderFils(); schedule(false); }

// Shows a warning when the heights do not make sense
function checkFils(){
  const m=$("filmsg"); const top=topLayers()*L();
  for(let i=2;i<S.fil.length;i++) if(S.fil[i].s<=S.fil[i-1].s){ m.className="msg warn"; m.textContent=t("w_order")(S.fil[i].n); return; }
  const late=S.fil.find((f,i)=>i>0 && f.s>top);
  if(late){ m.className="msg warn"; m.textContent=t("w_late")(late.n); return; }
  if(m.classList.contains("warn")){ m.className="msg"; m.textContent=""; }
}

// Buttons under the filament list
$("addFil").onclick=()=>{ S.fil.push({n:t("newc"),hex:"#888888",a:.5,s:0}); autoHeights(); renderFils(); schedule(false); };
$("autoH").onclick=()=>{ autoHeights(); renderFils(); schedule(false); };
$("detect").onclick=()=>{ if(needGrid) run(); detectColors(); schedule(false); };
$("sortL").onclick=()=>{ const inv=$("invert").checked; S.fil.sort((a,b)=>inv?lum(b.hex)-lum(a.hex):lum(a.hex)-lum(b.hex)); autoHeights(); renderFils(); schedule(false); };
$("preset").onchange=e=>{ if(e.target.value){ setPreset(e.target.value); e.target.value=""; schedule(false); } };
