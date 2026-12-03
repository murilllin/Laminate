// Shared helpers, preset palettes and the app state used by every other file

"use strict";

// Short way to get an element by its id
const $ = id => document.getElementById(id);

// Formats a number with a comma in Spanish and a dot in English
const fmt = (v, d=1) => LANG==="es" ? v.toFixed(d).replace(".", ",") : v.toFixed(d);

// Formats a number the Spanish way, used for the Spanish instructions
const fmtEs = (v, d=1) => v.toFixed(d).replace(".", ",");

// Ready made filament palettes with name, color and opacity
const PRESETS = {
  rojos:     [["Negro","#000000",1],["Vino","#7A1F2B",.6],["Rojo","#BB3D43",.55],["Lila","#C8A2D8",.42],["Rosa","#E8AFCF",.4],["Blanco","#FFFFFF",.33]],
  grises:    [["Negro","#000000",1],["Gris oscuro","#555555",.6],["Gris claro","#A9A9A9",.45],["Blanco","#FFFFFF",.33]],
  clasica:   [["Negro","#000000",1],["Rojo","#BB3D43",.55],["Gris","#757575",.5],["Plata","#C0C0C0",.42],["Dorado","#FFD700",.4],["Blanco","#FFFFFF",.33]],
  atardecer: [["Negro","#000000",1],["Morado","#5B2A86",.6],["Naranja","#E8702A",.5],["Amarillo","#F6C945",.42],["Blanco","#FFFFFF",.33]],
  oceano:    [["Negro","#000000",1],["Azul marino","#1F3A68",.6],["Azul","#3B7DD8",.5],["Celeste","#56B7E6",.42],["Blanco","#FFFFFF",.33]],
};

// Current state of the app
const S = { img:null, imgName:null, fil:[], grid:null, view:"2d", maxK:0 };

// Turns a hex color into red, green and blue values from 0 to 1
const hexRgb = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

// Returns how bright a hex color looks
const lum = h => { const [r,g,b]=hexRgb(h); return .2126*r+.7152*g+.0722*b; };

// Returns the chosen layer height in mm
function L(){ return +$("layer").value; }

// Returns how many layers fit in the max height
function topLayers(){ return Math.round(+$("top").value/L()); }
