// Image loading, color detection and the height grid

// Draws the sample sunset picture shown before an image is uploaded
function sampleImage(){
  const c=document.createElement("canvas"); c.width=900; c.height=520; const x=c.getContext("2d");
  const sky=x.createLinearGradient(0,0,0,520); sky.addColorStop(0,"#1b1030"); sky.addColorStop(.55,"#c0506a"); sky.addColorStop(1,"#f6c08a");
  x.fillStyle=sky; x.fillRect(0,0,900,520);
  const sun=x.createRadialGradient(610,250,10,610,250,150); sun.addColorStop(0,"#fff6dc"); sun.addColorStop(.45,"#ffd28a"); sun.addColorStop(1,"rgba(255,180,120,0)");
  x.fillStyle=sun; x.beginPath(); x.arc(610,250,150,0,7); x.fill();
  const ridge=(y0,amp,col,seed)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(0,520);
    for(let i=0;i<=900;i+=6){ const y=y0+Math.sin(i*.011+seed)*amp+Math.sin(i*.037+seed*2)*amp*.35; x.lineTo(i,y); } x.lineTo(900,520); x.fill(); };
  ridge(330,40,"#6b2a4a",1); ridge(380,32,"#3a1631",3); ridge(440,22,"#14080f",5);
  x.fillStyle="#14080f"; for(let i=0;i<14;i++){ const px=40+i*62, py=430-((i*37)%40); x.beginPath(); x.moveTo(px,py-70); x.lineTo(px-18,py); x.lineTo(px+18,py); x.fill(); }
  return c;
}

// Loads the image the user picked
function loadFile(file){
  if(!file || !file.type.startsWith("image/")){ imgInfo={k:"notimg"}; showImgInfo(); return; }
  const url=URL.createObjectURL(file); const im=new Image();
  im.onload=()=>{ S.img=im; S.imgName=file.name; S.autoDetect=true;
    imgInfo={k:"file",name:file.name,w:im.naturalWidth,h:im.naturalHeight}; showImgInfo();
    const base=file.name.replace(/\.[^.]+$/,"").toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40);
    if(base) $("name").value=base; schedule(true); };
  im.onerror=()=>{ imgInfo={k:"badimg"}; showImgInfo(); };
  im.src=url;
}

// Upload box with click, drag and drop and paste support
const drop=$("drop");
drop.onclick=()=>$("file").click();
drop.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); $("file").click(); } };
$("file").onchange=e=>loadFile(e.target.files[0]);
drop.ondragover=e=>{ e.preventDefault(); drop.classList.add("over"); };
drop.ondragleave=()=>drop.classList.remove("over");
drop.ondrop=e=>{ e.preventDefault(); drop.classList.remove("over"); loadFile(e.dataTransfer.files[0]); };
document.addEventListener("paste",e=>{ const it=[...(e.clipboardData?.items||[])].find(i=>i.type.startsWith("image/")); if(it) loadFile(it.getAsFile()); });

// Turns red, green and blue values into a hex color
function rgbHex(r,g,b){ return "#"+[r,g,b].map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,"0")).join("").toUpperCase(); }

// Gives an approximate color name in Spanish and English
function colorNames(r,g,b){
  r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn;
  const sat=d===0?0:d/(1-Math.abs(2*l-1));
  if(l<.1) return ["Negro","Black"]; if(l>.93&&sat<.5) return ["Blanco","White"];
  if(sat<.14) return l<.35?["Gris oscuro","Dark gray"]:l<.65?["Gris","Gray"]:["Gris claro","Light gray"];
  let h=0; if(mx===r) h=((g-b)/d)%6; else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4; h=(h*60+360)%360;
  let n;
  if(h<15||h>=345) n=["Rojo","Red"]; else if(h<40) n=l<.45?["Marrón","Brown"]:["Naranja","Orange"]; else if(h<65) n=l<.4?["Oliva","Olive"]:["Amarillo","Yellow"];
  else if(h<160) n=["Verde","Green"]; else if(h<195) n=["Turquesa","Teal"]; else if(h<250) n=["Azul","Blue"]; else if(h<290) n=["Morado","Purple"];
  else n=l>.6?["Rosa","Pink"]:["Magenta","Magenta"];
  if(n[0]==="Rojo"&&l>.7) n=["Rosa","Pink"];
  if(l<.3 && !["Marrón","Oliva"].includes(n[0])) n=[n[0]+" oscuro","Dark "+n[1].toLowerCase()];
  else if(l>.75 && n[0]!=="Rosa") n=[n[0]+" claro","Light "+n[1].toLowerCase()];
  return n;
}

// Finds the main colors in the image and fills the filament list with them
function detectColors(){
  const k=+$("ncol").value, src=S.img||sampleImage();
  const iw=src.naturalWidth||src.width, ih=src.naturalHeight||src.height, w=Math.min(200,iw), h=Math.max(1,Math.round(ih*w/iw));
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.drawImage(src,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data, P=[];
  for(let i=0;i<w*h;i++) if(d[i*4+3]>127) P.push(d[i*4],d[i*4+1],d[i*4+2]);
  const n=P.length/3; if(n<k) return;

  // Groups similar pixels together, always with the same seed so results repeat
  let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const C=[]; let pi=Math.floor(rnd()*n); C.push([P[pi*3],P[pi*3+1],P[pi*3+2]]);
  const D=new Float64Array(n);
  while(C.length<k){ let sum=0;
    for(let i=0;i<n;i++){ let best=1e18; for(const q of C){ const dr=P[i*3]-q[0],dg=P[i*3+1]-q[1],db=P[i*3+2]-q[2]; const v=dr*dr*.3+dg*dg*.59+db*db*.11; if(v<best) best=v; } D[i]=best; sum+=best; }
    let r=rnd()*sum, j=0; for(;j<n-1;j++){ r-=D[j]; if(r<=0) break; } C.push([P[j*3],P[j*3+1],P[j*3+2]]); }
  const A=new Int32Array(n), cnt=new Int32Array(k);
  for(let it=0;it<15;it++){
    const acc=new Float64Array(k*3); cnt.fill(0);
    for(let i=0;i<n;i++){ let best=1e18,bi=0; for(let c2=0;c2<k;c2++){ const q=C[c2]; const dr=P[i*3]-q[0],dg=P[i*3+1]-q[1],db=P[i*3+2]-q[2]; const v=dr*dr*.3+dg*dg*.59+db*db*.11; if(v<best){best=v;bi=c2;} }
      A[i]=bi; cnt[bi]++; acc[bi*3]+=P[i*3]; acc[bi*3+1]+=P[i*3+1]; acc[bi*3+2]+=P[i*3+2]; }
    for(let c2=0;c2<k;c2++) if(cnt[c2]) C[c2]=[acc[c2*3]/cnt[c2],acc[c2*3+1]/cnt[c2],acc[c2*3+2]/cnt[c2]];
  }
  const inv=$("invert").checked;
  let cl=C.map((q,i)=>({q,cnt:cnt[i],y:(.299*q[0]+.587*q[1]+.114*q[2])/255})).filter(o=>o.cnt>n*.004);
  cl.sort((a,b)=>a.y-b.y);

  // Joins colors that are almost equally bright because height cannot separate them
  const merged=[]; for(const o of cl){ const last=merged[merged.length-1]; if(last && Math.abs(o.y-last.y)<.035){ if(o.cnt>last.cnt){ o.cnt+=last.cnt; merged[merged.length-1]=o; } else last.cnt+=o.cnt; } else merged.push(o); }
  cl=merged; if(inv) cl.reverse();
  const G=S.grid||buildGrid(), lay=L(), base=+$("base").value, top=+$("top").value, gam=+$("gamma").value;
  const hOf=y=>{ let v=Math.min(1,Math.max(0,(y-G.lo)/(G.hi-G.lo))); v=Math.pow(v,gam); if(inv) v=1-v; return base+v*(top-base); };
  let prev=0; const used={};
  S.fil=cl.map((o,i)=>{
    let [r,g,b]=o.q; if(o.y<.09){r=g=b=0;} if(o.y>.94){r=g=b=255;}
    const nm=colorNames(r,g,b); used[nm[0]]=(used[nm[0]]||0)+1; const cN=used[nm[0]]; if(cN>1){ nm[0]+=" "+cN; nm[1]+=" "+cN; } PNAMES[nm[0]]=nm[1];
    const a=i===0?1:+Math.min(1,Math.max(.3,1-o.y*.72)).toFixed(2);
    let st=0;
    if(i>0){ const yb=(cl[i-1].y+o.y)/2; st=Math.ceil(hOf(yb)/lay-1e-6)*lay; st=Math.max(st,prev+lay,lay); st=+st.toFixed(2); prev=st; }
    return {n:pname(nm[0]),hex:rgbHex(r,g,b),a,s:st};
  });
  renderFils();
  $("filmsg").className="msg ok"; $("filmsg").textContent=t("detected")(S.fil.length);
}

// Removes small noise by taking the middle value around each pixel
function median3(src,w,h){
  const out=new Float32Array(src.length), v=new Float32Array(9);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    let k=0; for(let dy=-1;dy<=1;dy++){ const yy=Math.min(h-1,Math.max(0,y+dy)); for(let dx=-1;dx<=1;dx++){ const xx=Math.min(w-1,Math.max(0,x+dx)); v[k++]=src[yy*w+xx]; } }
    v.sort(); out[y*w+x]=v[4];
  } return out;
}

// Softens the image a little
function blur(src,w,h,sig){
  if(sig<=0) return src; const r=Math.ceil(sig*2.5), k=[]; let s=0;
  for(let i=-r;i<=r;i++){ const v=Math.exp(-i*i/(2*sig*sig)); k.push(v); s+=v; } k.forEach((v,i)=>k[i]=v/s);
  const tmp=new Float32Array(src.length), out=new Float32Array(src.length);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let a=0; for(let i=-r;i<=r;i++) a+=src[y*w+Math.min(w-1,Math.max(0,x+i))]*k[i+r]; tmp[y*w+x]=a; }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let a=0; for(let i=-r;i<=r;i++) a+=tmp[Math.min(h-1,Math.max(0,y+i))*w+x]*k[i+r]; out[y*w+x]=a; }
  return out;
}

// Turns the image into a grid of layer counts
function buildGrid(){
  const src=S.img||sampleImage();
  const iw=src.naturalWidth||src.width, ih=src.naturalHeight||src.height;
  const px=+$("res").value, lay=L(), wmm=Math.min(250,Math.max(30,+$("width").value||148));
  const w=Math.max(20,Math.round(wmm/px)), h=Math.max(10,Math.round(ih*w/iw));
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d");
  x.imageSmoothingEnabled=true; x.imageSmoothingQuality="high"; x.drawImage(src,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data; let g=new Float32Array(w*h);
  for(let i=0;i<w*h;i++) g[i]=(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255;
  const sm=+$("smooth").value;
  if(sm>=1) g=median3(g,w,h);
  g=blur(g,w,h,sm===0?0:sm===1?.6:1.1);
  const hist=new Uint32Array(1001); g.forEach(v=>hist[Math.round(Math.min(1,Math.max(0,v))*1000)]++);
  const pct=p=>{ let acc=0, t=p*g.length; for(let i=0;i<=1000;i++){ acc+=hist[i]; if(acc>=t) return i/1000; } return 1; };
  const lo=pct(.01), hi=Math.max(lo+.01,pct(.995)), gam=+$("gamma").value, inv=$("invert").checked;
  const baseL=Math.max(1,Math.round(+$("base").value/lay)), topL=Math.max(baseL+1,topLayers()), nlev=topL-baseL;
  let lev=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){ let v=Math.min(1,Math.max(0,(g[i]-lo)/(hi-lo))); v=Math.pow(v,gam); if(inv) v=1-v; lev[i]=Math.round(v*nlev); }
  for(let p=0;p<sm;p++) lev=median3(lev,w,h);

  // Adds the frame and cuts the round corners
  const fOn=$("frameOn").checked, f=fOn?Math.round((+$("frameW").value||6)/px):0;
  const W=w+2*f, H=h+2*f, frameL=topL+Math.max(1,Math.round(.4/lay));
  const Lg=new Uint16Array(W*H), R=fOn?Math.max(0,+$("frameR").value||0):0, Wm=(W-1)*px, Hm=(H-1)*px;
  for(let y=0;y<H;y++) for(let xx=0;xx<W;xx++){
    const X=xx*px, Y=y*px, cx=Math.min(Wm-R,Math.max(R,X)), cy=Math.min(Hm-R,Math.max(R,Y));
    if(R>0 && (X-cx)**2+(Y-cy)**2>R*R+1e-9) continue;
    const ix=xx-f, iy=y-f;
    Lg[y*W+xx]=(ix>=0&&iy>=0&&ix<w&&iy<h)? baseL+lev[iy*w+ix] : frameL;
  }
  return {W,H,px,lay,L:Lg,maxL:fOn?frameL:topL,wmm:Wm,hmm:Hm,lo,hi};
}

// Returns the filament used at a given layer
function filForLayer(k){ const z=k*L()+1e-6; let f=S.fil[0]; for(const x of S.fil) if(x.s<=z) f=x; return f; }

// Simulates the final colors by mixing the translucent layers
function simColors(G,maxK){
  const LC=[]; for(let k=1;k<=G.maxL;k++){ const f=filForLayer(k); LC[k]=[...hexRgb(f.hex),f.a]; }
  const out=new Float32Array(G.W*G.H*3);
  for(let i=0;i<G.W*G.H;i++){ const n=Math.min(G.L[i],maxK); let r=0,g=0,b=0;
    for(let k=1;k<=n;k++){ const c=LC[k], a=c[3]; r=r*(1-a)+c[0]*a; g=g*(1-a)+c[1]*a; b=b*(1-a)+c[2]*a; }
    out[i*3]=r; out[i*3+1]=g; out[i*3+2]=b; }
  return out;
}
