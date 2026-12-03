// Main loop, settings events, stats and the download button

// Timer and flag used to recalculate after a change
let tmr=null, needGrid=true;

// Waits a moment before recalculating so typing stays smooth
function schedule(grid){ needGrid=needGrid||grid; clearTimeout(tmr); $("busy").hidden=false; tmr=setTimeout(run,60); }

// Redraws the current preview
function refreshView(){
  if(!S.grid) return; const G=S.grid; const col=simColors(G,S.maxK);
  if(S.view==="2d") draw2D(G,col); else update3D(G,col);
  $("zread").textContent=fmt(S.maxK*G.lay,2).replace(/0$/,"")+" mm"; renderPlan();
}

// Rebuilds the grid when needed and refreshes everything
function run(){
  try{
    if(needGrid||!S.grid){ const atTop=!S.grid||S.maxK>=S.grid.maxL; S.grid=buildGrid(); needGrid=false; if(S.autoDetect){ S.autoDetect=false; detectColors(); }
      const zs=$("zslider"); zs.max=S.grid.maxL; if(atTop||S.maxK>S.grid.maxL) S.maxK=S.grid.maxL; zs.value=S.maxK; zs.step=1; }
    checkFils(); refreshView(); stats();
  } finally { $("busy").hidden=true; }
}

// Shows the size, the weight and the triangle count
function stats(){
  const G=S.grid; let vol=0, inside=0; for(let i=0;i<G.L.length;i++){ if(G.L[i]){ vol+=G.L[i]*G.lay; inside++; } }
  vol*=G.px*G.px/1000;
  $("sSize").textContent=`${Math.round(G.wmm)}×${Math.round(G.hmm)}×${fmt(G.maxL*G.lay)}`;
  $("sGr").textContent=Math.round(vol*1.24)+" g";
  let C=0; for(let y=0;y<G.H-1;y++) for(let x=0;x<G.W-1;x++){ const a=y*G.W+x; if(G.L[a]&&G.L[a+1]&&G.L[a+G.W]&&G.L[a+G.W+1]) C++; }
  $("sTri").textContent=(Math.round(C*4.05/1e4)/100).toString().replace(".",",")+" M";
}

// Layer slider under the preview
let zt=null; $("zslider").oninput=e=>{ S.maxK=+e.target.value; $("zread").textContent=fmt(S.maxK*L(),2).replace(/0$/,"")+" mm"; clearTimeout(zt); zt=setTimeout(refreshView,30); };

// Settings that change the shape of the model
["width","res","base","top","smooth","frameW","frameR"].forEach(id=>$(id).addEventListener("change",()=>schedule(true)));
$("layer").addEventListener("change",()=>{ autoHeights(); renderFils(); schedule(true); });
$("gamma").addEventListener("input",()=>{ $("gammav").textContent=fmt(+$("gamma").value,2); schedule(true); });
$("invert").addEventListener("change",()=>{ S.fil.reverse(); S.fil.forEach(f=>{ if(f.hex==="#FFFFFF") f.a=$("invert").checked?1:.33; if(f.hex==="#000000") f.a=$("invert").checked?.85:1; }); autoHeights(); renderFils(); schedule(true); });
$("frameOn").addEventListener("change",()=>{ $("frameOpts").hidden=!$("frameOn").checked; schedule(true); });

// Builds the zip with the 3MF, STL, instructions and preview, then saves it
$("export").onclick=async()=>{
  const btn=$("export"), msg=$("expmsg");
  const name=($("name").value||t("defname")).toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"")||"mi_relieve";
  if(!window.JSZip){ msg.className="msg warn"; msg.textContent=t("e_zip"); return; }
  btn.disabled=true; msg.className="msg"; msg.textContent=t("e_gen");
  await new Promise(r=>setTimeout(r,30));
  try{
    if(needGrid) run();
    const G=S.grid, M=buildMesh(G);
    const tmf=new JSZip();
    tmf.file("[Content_Types].xml",'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>');
    tmf.file("_rels/.rels",'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>');
    tmf.file("3D/3dmodel.model",modelXml(M,name));
    tmf.file("Metadata/custom_gcode_per_layer.xml",gcodeXml());
    const tmfBlob=await tmf.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:6}});
    const z=new JSZip();
    z.file(name+".3mf",tmfBlob,{compression:"STORE"});
    z.file(name+".stl",stlBlob(M,name));
    z.file(name+"_instrucciones.txt",instructions(G,name,"es"));
    z.file(name+"_print_instructions.txt",instructions(G,name,"en"));
    z.file(name+"_preview.png",await previewPng(G),{compression:"STORE"});
    const blob=await z.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:6}});
    const mb=fmt(blob.size/1048576,1);
    const dl=window.claude?.use ? await window.claude.use("downloads") : null;
    if(dl){
      try{ await dl.save({filename:name+".zip",data:blob}); msg.className="msg ok"; msg.textContent=t("e_ok")(name+".zip",mb); }
      catch(e){ msg.className="msg warn"; msg.textContent = t(e?.code==="declined" ? "e_declined" : e?.code==="rate_limited" ? "e_rate" : e?.code==="host_unavailable" ? "e_host" : "e_save"); }
    } else {
      const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name+".zip"; document.body.append(a); a.click(); a.remove();
      msg.className="msg ok"; msg.textContent=t("e_started")(name+".zip",mb);
    }
  }catch(e){ msg.className="msg warn"; msg.textContent=t("e_fail"); console.error(e); }
  finally{ btn.disabled=false; }
};

// Starts the app
applyLang(); setPreset("rojos"); run();
