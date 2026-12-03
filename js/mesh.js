// Builds the printable model and the files inside the download

// Builds a closed mesh with a top surface, side walls and a flat bottom
function buildMesh(G){
  const W=G.W,H=G.H,N=W*H, Lp=new Uint16Array(N);

  // Flips the rows so the first row sits at the front of the print bed
  for(let r=0;r<H;r++) Lp.set(G.L.subarray((H-1-r)*W,(H-r)*W),r*W);
  const cell=(r,c)=>r>=0&&c>=0&&r<H-1&&c<W-1&&Lp[r*W+c]&&Lp[r*W+c+1]&&Lp[(r+1)*W+c]&&Lp[(r+1)*W+c+1];
  const T=[];
  for(let r=0;r<H-1;r++) for(let c=0;c<W-1;c++){ if(!cell(r,c)) continue;
    const a=r*W+c,b=a+1,cc=a+W,d=cc+1;
    T.push(a,b,d, a,d,cc, a+N,d+N,b+N, a+N,cc+N,d+N);
    const wall=(u,v)=>T.push(v,u,u+N, v,u+N,v+N);
    if(!cell(r-1,c)) wall(a,b); if(!cell(r,c+1)) wall(b,d); if(!cell(r+1,c)) wall(d,cc); if(!cell(r,c-1)) wall(cc,a);
  }
  const map=new Int32Array(2*N).fill(-1); let nv=0; for(const i of T) if(map[i]<0) map[i]=nv++;
  const V=new Float32Array(nv*3);
  for(let i=0;i<2*N;i++){ const m=map[i]; if(m<0) continue; const j=i%N; V[m*3]=(j%W)*G.px; V[m*3+1]=Math.floor(j/W)*G.px; V[m*3+2]=i<N?Lp[j]*G.lay:0; }
  const I=new Uint32Array(T.length); for(let i=0;i<T.length;i++) I[i]=map[T[i]];
  return {V,I};
}

// App version written into the files
const APPVER="1.0";

// Makes text safe to put inside XML
const xmlEsc=v=>String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// Short description saved in the 3MF metadata
function metaDesc(){ const G=S.grid; return `Layered-color relief made with Laminate ${APPVER}. ${S.fil.length} filaments, layer ${G.lay} mm: `+S.fil.map((f,i)=>(i?f.s.toFixed(2)+" mm ":"start ")+f.hex).join(", "); }

// Writes the mesh as a binary STL file
function stlBlob(M,name){
  const n=M.I.length/3, buf=new ArrayBuffer(84+50*n), dv=new DataView(buf);
  const hdr=("Laminate "+APPVER+" - "+name).slice(0,80); for(let i=0;i<hdr.length;i++) dv.setUint8(i,hdr.charCodeAt(i)&127);
  dv.setUint32(80,n,true); let o=84; const V=M.V;
  for(let t=0;t<n;t++){ const a=M.I[t*3]*3,b=M.I[t*3+1]*3,c=M.I[t*3+2]*3;
    const ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx; const l=Math.hypot(nx,ny,nz)||1;
    dv.setFloat32(o,nx/l,true); dv.setFloat32(o+4,ny/l,true); dv.setFloat32(o+8,nz/l,true); o+=12;
    for(const p of [a,b,c]){ dv.setFloat32(o,V[p],true); dv.setFloat32(o+4,V[p+1],true); dv.setFloat32(o+8,V[p+2],true); o+=12; }
    o+=2; }
  return new Blob([buf]);
}

// Writes the mesh as the 3MF model file
function modelXml(M,name){
  const parts=[`<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
 <metadata name="Application">Laminate ${APPVER}</metadata>
 <metadata name="Title">${name}</metadata>
 <metadata name="Description">${xmlEsc(metaDesc())}</metadata>
 <metadata name="CreationDate">${new Date().toISOString().slice(0,10)}</metadata>
<resources><object id="1" type="model" name="${name}"><mesh><vertices>\n`];
  const V=M.V; let chunk=[];
  for(let i=0;i<V.length;i+=3){ chunk.push(`<vertex x="${V[i].toFixed(3)}" y="${V[i+1].toFixed(3)}" z="${V[i+2].toFixed(2)}"/>`); if(chunk.length>=20000){ parts.push(chunk.join("\n")+"\n"); chunk=[]; } }
  parts.push(chunk.join("\n")+"\n</vertices><triangles>\n"); chunk=[];
  for(let i=0;i<M.I.length;i+=3){ chunk.push(`<triangle v1="${M.I[i]}" v2="${M.I[i+1]}" v3="${M.I[i+2]}"/>`); if(chunk.length>=20000){ parts.push(chunk.join("\n")+"\n"); chunk=[]; } }
  parts.push(chunk.join("\n")+`\n</triangles></mesh></object></resources><build><item objectid="1"/></build></model>`);
  return new Blob(parts);
}

// Writes the filament changes so the slicer can load them
function gcodeXml(){
  const ls=S.fil.slice(1).map(f=>`<layer top_z="${f.s.toFixed(2)}" type="0" extruder="1" color="${f.hex}" extra="" gcode="M600"/>`).join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>\n<custom_gcodes_per_layer>\n<plate>\n<plate_info id="1"/>\n${ls}\n<mode value="SingleExtruder"/>\n</plate>\n</custom_gcodes_per_layer>\n`;
}

// Writes the print instructions in Spanish or English
function instructions(G,name,lang){
  const es=lang==="es", n=x=>es?fmtEs(x,2).replace(/0$/,""):x.toFixed(2).replace(/0$/,"");
  const size=`${Math.round(G.wmm)} x ${Math.round(G.hmm)} x ${n(G.maxL*G.lay)} mm`;
  const lines=S.fil.map((f,i)=>`  ${(i?n(f.s)+" mm":(es?"inicio":"start")).padEnd(8)} -> ${nameFor(f.n,lang).toUpperCase().padEnd(16)} ${f.hex}`);
  const fr=$("frameOn").checked;
  return es?
`${name.toUpperCase()} - RELIEVE DE CAPAS DE COLOR (${S.fil.length} colores)${$("invert").checked?" - INVERTIDO":""}
Archivos: ${name}.3mf (ya trae los cambios de color) o ${name}.stl (mismo modelo)

Tamaño: ${size}${fr?", con marco":""} (imprimir en plano, relieve hacia arriba)

AJUSTES OBLIGATORIOS
- Altura de capa: ${n(G.lay)} mm (primera capa también ${n(G.lay)} mm)
- Relleno: 100 %
- Sin soportes
- Material: PLA

CAMBIOS DE FILAMENTO (capa del slicer donde EMPIEZA cada color)
${lines.join("\n")}
El último color sigue hasta el final (${n(G.maxL*G.lay)} mm).

No hace falta impresora multicolor: cambio de filamento (M600) o pausa en cada altura.

Generado con Laminate ${APPVER}.
`:
`${name.toUpperCase()} - LAYERED-COLOR RELIEF (${S.fil.length} colors)${$("invert").checked?" - INVERTED":""}
Files: ${name}.3mf (color changes already included) or ${name}.stl (same model)

Size: ${size}${fr?", with frame":""} (print flat, relief side up)

REQUIRED SETTINGS
- Layer height: ${n(G.lay)} mm (first layer also ${n(G.lay)} mm)
- Infill: 100 %
- No supports
- Material: PLA

FILAMENT CHANGES (slicer layer where each color STARTS)
${lines.join("\n")}
The last color continues to the end (${n(G.maxL*G.lay)} mm).

A multicolor printer is not required: filament change (M600) or pause at each height.

Made with Laminate ${APPVER}.
`;
}

// Saves the color preview as a PNG image
function previewPng(G){
  return new Promise(res=>{ const col=simColors(G,G.maxL); const c=document.createElement("canvas"); c.width=G.W; c.height=G.H;
    const x=c.getContext("2d"), im=x.createImageData(G.W,G.H);
    for(let i=0;i<G.W*G.H;i++){ const o=i*4; if(!G.L[i]) continue; im.data[o]=col[i*3]*255; im.data[o+1]=col[i*3+1]*255; im.data[o+2]=col[i*3+2]*255; im.data[o+3]=255; }
    x.putImageData(im,0,0); c.toBlob(res,"image/png"); });
}
