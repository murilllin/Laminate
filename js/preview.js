// 2D and 3D previews and the list of layers

// Draws the 2D color preview
function draw2D(G,col){
  const c=$("c2d"); c.width=G.W; c.height=G.H; const x=c.getContext("2d"); const im=x.createImageData(G.W,G.H);
  for(let i=0;i<G.W*G.H;i++){ const o=i*4; if(!G.L[i]){ im.data[o+3]=0; continue; }
    im.data[o]=col[i*3]*255; im.data[o+1]=col[i*3+1]*255; im.data[o+2]=col[i*3+2]*255; im.data[o+3]=255; }
  x.putImageData(im,0,0);
}

// Objects used by the 3D viewer
let R3=null;

// Creates the 3D viewer the first time it is needed
function init3D(){
  if(R3||!window.THREE||!THREE.OrbitControls) return R3;
  const cv=$("c3d"); const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(35,1,1,3000);
  const ctl=new THREE.OrbitControls(cam,cv); ctl.enableDamping=true; ctl.maxPolarAngle=Math.PI*.49;
  scene.add(new THREE.HemisphereLight(0xffffff,0x444444,.55)); const sun=new THREE.DirectionalLight(0xffffff,.75); sun.position.set(-120,160,220); scene.add(sun);
  R3={renderer,scene,cam,ctl,mesh:null,key:""};
  const loop=()=>{ if(S.view==="3d"){ ctl.update(); renderer.render(scene,cam); } requestAnimationFrame(loop); }; loop();
  new ResizeObserver(size3D).observe($("stage")); theme3D();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change",theme3D);
  new MutationObserver(theme3D).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  return R3;
}

// Matches the 3D background to the page theme
function theme3D(){ if(R3) R3.scene.background=new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--stage").trim()||"#e0e0e0"); }

// Resizes the 3D viewer to fit its box
function size3D(){ if(!R3) return; const r=$("stage").getBoundingClientRect(); R3.renderer.setSize(r.width,r.height,false); R3.cam.aspect=r.width/Math.max(1,r.height); R3.cam.updateProjectionMatrix(); }

// Updates the heights and colors of the 3D model
function update3D(G,col){
  if(!init3D()) return;
  const key=G.W+"x"+G.H+"|"+G.px;
  if(R3.key!==key||!R3.mesh){
    if(R3.mesh){ R3.scene.remove(R3.mesh); R3.mesh.geometry.dispose(); }
    const geo=new THREE.PlaneGeometry(G.wmm,G.hmm,G.W-1,G.H-1);
    geo.setAttribute("color",new THREE.BufferAttribute(new Float32Array(G.W*G.H*3),3));
    R3.mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));
    R3.mesh.rotation.x=-Math.PI/2; R3.scene.add(R3.mesh); R3.key=key;
    const d=Math.max(G.wmm,G.hmm); R3.cam.position.set(-.7*d,.86*d,1.1*d); R3.ctl.target.set(0,0,0); R3.ctl.update(); size3D();
  }
  const geo=R3.mesh.geometry, pos=geo.attributes.position.array, ca=geo.attributes.color.array, ex=2;
  for(let i=0;i<G.W*G.H;i++){ pos[i*3+2]=Math.min(G.L[i],S.maxK)*G.lay*ex; ca[i*3]=col[i*3]; ca[i*3+1]=col[i*3+1]; ca[i*3+2]=col[i*3+2]; }
  const ix=[]; for(let y=0;y<G.H-1;y++) for(let x=0;x<G.W-1;x++){ const a=y*G.W+x,b=a+1,c=a+G.W,d=c+1; if(G.L[a]&&G.L[b]&&G.L[c]&&G.L[d]) ix.push(a,c,b,c,d,b); }
  geo.setIndex(ix); geo.attributes.position.needsUpdate=true; geo.attributes.color.needsUpdate=true; geo.computeVertexNormals();
}

// Switches between the 2D and 3D preview
function setView(v){ S.view=v; $("t2d").setAttribute("aria-pressed",v==="2d"); $("t3d").setAttribute("aria-pressed",v==="3d");
  $("c2d").hidden=v!=="2d"; $("c3d").hidden=v!=="3d"; $("hint").hidden=v!=="3d"; if(v==="3d"){ size3D(); refreshView(); } }

// Preview tabs
$("t2d").onclick=()=>setView("2d"); $("t3d").onclick=()=>{ if(!init3D()){ $("hint").hidden=false; $("hint").textContent=t("no3d"); return; } setView("3d"); };

// Lists the filaments and highlights the one in use at the chosen layer
function renderPlan(){
  const ol=$("plan"); ol.textContent=""; const z=(S.maxK||1)*L()+1e-6;
  S.fil.forEach((f,i)=>{ const li=document.createElement("li"); const nx=S.fil[i+1];
    const active=f.s<=z && (!nx||nx.s>z); li.className=active?"on":(f.s>z?"off":"");
    const sw=document.createElement("span"); sw.className="sw"; sw.style.background=f.hex;
    const n=document.createElement("span"); n.textContent=f.n;
    const zz=document.createElement("span"); zz.className="z"; zz.textContent=i?(t("layer")+" "+fmt(f.s,2).replace(/0$/,"")+" mm"):t("start");
    li.append(sw,n,zz); ol.append(li); });
}
