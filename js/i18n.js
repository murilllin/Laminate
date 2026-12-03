// All the text of the app in Spanish and English, plus the language switch

// Text for each language
const T={
 es:{tagline:"Convierte cualquier imagen en un cuadro 3D de colores apilados, listo para imprimir.",
  h_img:"1 · Imagen",drop_aria:"Subir imagen",drop1:"Arrastra una imagen aquí",drop2:"o haz clic para elegirla · también puedes pegarla (Ctrl+V)",
  sample:"Mostrando una imagen de ejemplo. Sube la tuya.",notimg:"Ese archivo no es una imagen. Usa JPG, PNG o WEBP.",lowres:"resolución baja: el detalle será limitado",badimg:"No se pudo leer la imagen.",
  h_size:"2 · Tamaño y grosor",l_width:"Ancho de la imagen (mm)",l_res:"Detalle",r_low:"Bajo (rápido)",r_med:"Medio",r_high:"Alto",r_vhigh:"Muy alto (pesado)",
  l_layer:"Altura de capa (mm)",l_base:"Base sólida (mm)",l_top:"Altura máxima (mm)",l_smooth:"Suavizado",s0:"Ninguno",s1:"Normal",s2:"Fuerte",
  l_gamma:"Contraste de tonos",l_invert:"Invertir relieve (lo oscuro sobresale)",
  h_frame:"3 · Marco",l_frameOn:"Agregar marco tipo tarjeta",l_frameW:"Ancho del marco (mm)",l_frameR:"Radio de esquinas (mm)",n_frame:"El marco sobresale 0,4 mm y toma el color del último filamento.",
  h_fil:"4 · Filamentos",preset_aria:"Paleta predefinida",p_:"Paletas…",p_rojos:"Rojos y rosas",p_grises:"Blanco y negro",p_clasica:"Clásica (negro→dorado→blanco)",p_atardecer:"Atardecer",p_oceano:"Océano",
  c_name:"Nombre",c_start:"Empieza (mm)",c_op:"Opacidad",b_add:"+ Agregar color",b_auto:"Repartir alturas",b_sort:"Ordenar por tono",b_detect:"Usar colores de la imagen",l_ncol:"Cantidad de colores",n_detect:"Detecta los colores más importantes de tu imagen y calcula dónde empieza cada uno. Elige cuántos colores quieres usar.",detected:n=>`Listo: ${n} colores tomados de la imagen. Puedes ajustarlos a los filamentos que tengas.`,
  n_fil:"«Empieza» es la capa del programa de impresión donde se cambia a ese filamento. Opacidad: qué tanto tapa una capa de 0,2 mm (blanco ≈ 0,3, negro ≈ 1).",
  a_color:"Color",a_name:"Nombre del color",a_start:"Capa donde empieza el color",a_op:"Opacidad del color",start:"inicio",up:"Subir",down:"Bajar",del:"Quitar",newc:"Nuevo",
  w_order:n=>`«${n}» empieza antes o igual que el color anterior: revisa las alturas o usa «Repartir alturas».`,w_late:n=>`«${n}» empieza por encima de la altura máxima y no se va a ver.`,
  t_colors:"Colores",busy:"Calculando…",hint:"Arrastra para girar · rueda o pellizco para acercar",no3d:"No se pudo cargar el visor 3D.",
  printed:"Impreso hasta",slider_aria:"Simular impresión hasta la capa",layer:"capa",result:"Resultado",k_size:"Medidas (mm)",k_pla:"PLA aprox.",k_tri:"Triángulos",
  l_name:"Nombre del archivo",b_export:"Descargar zip (3MF + STL + instrucciones)",n_export:"El 3MF ya trae los cambios de color configurados. Ajustes al imprimir: relleno 100 %, sin soportes, PLA.",
  e_zip:"No se pudo cargar el compresor. Recarga la página.",e_gen:"Generando el modelo… puede tardar unos segundos.",e_ok:(f,m)=>`Listo: ${f} (${m} MB).`,e_started:(f,m)=>`Descarga iniciada: ${f} (${m} MB).`,
  e_declined:"Descarga cancelada.",e_rate:"Hay otra descarga pendiente. Espera un momento y vuelve a intentar.",e_host:"Esta app no puede guardar archivos. Abre la página en un navegador de computador.",e_save:"No se pudo guardar el archivo aquí.",
  e_fail:"Algo falló al generar el archivo. Prueba con menos detalle o un ancho menor.",defname:"mi_relieve"},
 en:{tagline:"Turn any image into a stacked-color 3D picture, ready to print.",
  h_img:"1 · Image",drop_aria:"Upload image",drop1:"Drop an image here",drop2:"or click to choose one · you can also paste it (Ctrl+V)",
  sample:"Showing a sample image. Upload your own.",notimg:"That file is not an image. Use JPG, PNG or WEBP.",lowres:"low resolution: detail will be limited",badimg:"The image could not be read.",
  h_size:"2 · Size and thickness",l_width:"Image width (mm)",l_res:"Detail",r_low:"Low (fast)",r_med:"Medium",r_high:"High",r_vhigh:"Very high (heavy)",
  l_layer:"Layer height (mm)",l_base:"Solid base (mm)",l_top:"Max height (mm)",l_smooth:"Smoothing",s0:"None",s1:"Normal",s2:"Strong",
  l_gamma:"Tone contrast",l_invert:"Invert relief (dark areas stick out)",
  h_frame:"3 · Frame",l_frameOn:"Add card-style frame",l_frameW:"Frame width (mm)",l_frameR:"Corner radius (mm)",n_frame:"The frame stands 0.4 mm proud and takes the last filament's color.",
  h_fil:"4 · Filaments",preset_aria:"Preset palette",p_:"Palettes…",p_rojos:"Reds and pinks",p_grises:"Black and white",p_clasica:"Classic (black→gold→white)",p_atardecer:"Sunset",p_oceano:"Ocean",
  c_name:"Name",c_start:"Starts (mm)",c_op:"Opacity",b_add:"+ Add color",b_auto:"Spread heights",b_sort:"Sort by tone",b_detect:"Use colors from the image",l_ncol:"Number of colors",n_detect:"Finds the main colors in your image and works out where each one starts. Choose how many colors to use.",detected:n=>`Done: ${n} colors taken from the image. Adjust them to the filaments you have.`,
  n_fil:"“Starts” is the slicer layer where you switch to that filament. Opacity: how much one 0.2 mm layer covers (white ≈ 0.3, black ≈ 1).",
  a_color:"Color",a_name:"Color name",a_start:"Layer where color starts",a_op:"Color opacity",start:"start",up:"Move up",down:"Move down",del:"Remove",newc:"New",
  w_order:n=>`“${n}” starts at or below the previous color: check the heights or use “Spread heights”.`,w_late:n=>`“${n}” starts above the max height and won't show.`,
  t_colors:"Colors",busy:"Working…",hint:"Drag to rotate · scroll or pinch to zoom",no3d:"The 3D viewer could not load.",
  printed:"Printed up to",slider_aria:"Simulate printing up to layer",layer:"layer",result:"Result",k_size:"Size (mm)",k_pla:"PLA approx.",k_tri:"Triangles",
  l_name:"File name",b_export:"Download zip (3MF + STL + instructions)",n_export:"The 3MF already includes the color changes. Print settings: 100% infill, no supports, PLA.",
  e_zip:"The zip library could not load. Reload the page.",e_gen:"Building the model… this can take a few seconds.",e_ok:(f,m)=>`Done: ${f} (${m} MB).`,e_started:(f,m)=>`Download started: ${f} (${m} MB).`,
  e_declined:"Download canceled.",e_rate:"Another download is pending. Wait a moment and try again.",e_host:"This app can't save files. Open the page in a desktop browser.",e_save:"The file could not be saved here.",
  e_fail:"Something went wrong building the file. Try lower detail or a smaller width.",defname:"my_relief"}
};

// Spanish color names and their English version
const PNAMES={Negro:"Black",Vino:"Wine",Rojo:"Red",Lila:"Lilac",Rosa:"Pink",Blanco:"White","Gris oscuro":"Dark gray","Gris claro":"Light gray",Gris:"Gray",Plata:"Silver",Dorado:"Gold",Morado:"Purple",Naranja:"Orange",Amarillo:"Yellow","Azul marino":"Navy",Azul:"Blue",Celeste:"Sky blue"};

// Picks the saved language or the browser language
let LANG=(()=>{ try{ const v=localStorage.getItem("rpc-lang"); if(v==="es"||v==="en") return v; }catch(e){} return (navigator.language||"es").toLowerCase().startsWith("es")?"es":"en"; })();

// Returns the text for a key in the current language
const t=k=>T[LANG][k]??T.es[k];

// Returns a color name in the current language
const pname=n=>LANG==="en"?(PNAMES[n]||n):n;

// Remembers what to show under the image box
let imgInfo={k:"sample"};

// Shows the image name and size, or a message
function showImgInfo(){ const el=$("imginfo"); if(imgInfo.k==="file") el.textContent=`${imgInfo.name} · ${imgInfo.w}×${imgInfo.h} px`+(imgInfo.w<1000?" · "+t("lowres"):""); else el.textContent=t(imgInfo.k); }

// Puts every text on the page in the current language
function applyLang(){
  document.documentElement.lang=LANG;
  document.querySelectorAll("[data-i]").forEach(el=>el.textContent=t(el.dataset.i));
  document.querySelectorAll("[data-ia]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.ia)));
  $("lang-es").setAttribute("aria-pressed",LANG==="es"); $("lang-en").setAttribute("aria-pressed",LANG==="en");
  const nm=$("name"); if(nm.value===T.es.defname||nm.value===T.en.defname) nm.value=t("defname");
  S.fil.forEach(f=>{ const es=Object.keys(PNAMES).find(k=>k===f.n||PNAMES[k]===f.n); if(es) f.n=pname(es); });
  $("gammav").textContent=fmt(+$("gamma").value,2);
  $("expmsg").textContent=""; showImgInfo(); if(S.fil.length) renderFils(); if(S.grid){ stats(); refreshView(); }
}

// Returns a color name in the language asked for
function nameFor(n,lang){ const es=Object.keys(PNAMES).find(k=>k===n||PNAMES[k]===n); return es?(lang==="en"?PNAMES[es]:es):n; }

// Changes the language and saves the choice
function setLang(l){ LANG=l; try{ localStorage.setItem("rpc-lang",l); }catch(e){} applyLang(); }

// Language buttons
$("lang-es").onclick=()=>setLang("es"); $("lang-en").onclick=()=>setLang("en");
