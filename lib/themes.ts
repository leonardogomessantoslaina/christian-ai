export interface Theme { id: string; name: string; bg: string; surface: string; text: string; muted: string; accent: string; border: string; dark: boolean }
export const THEMES: Theme[] = [
  { id:"pergaminho", name:"Pergaminho", bg:"#f7f1de", surface:"#fffdf6", text:"#23201a", muted:"#6b6455", accent:"#1d2a4a", border:"#e3d9c2", dark:false },
  { id:"branco", name:"Branco", bg:"#ffffff", surface:"#fafafa", text:"#1a1a1a", muted:"#666666", accent:"#1d2a4a", border:"#e5e5e5", dark:false },
  { id:"areia", name:"Areia", bg:"#f3e5cf", surface:"#fdf6e9", text:"#3a2c1a", muted:"#7d6a4f", accent:"#8a5a12", border:"#e0cda6", dark:false },
  { id:"oliva-claro", name:"Oliva claro", bg:"#eef2e2", surface:"#fbfdf4", text:"#26301a", muted:"#66704f", accent:"#4a5d23", border:"#d5dec0", dark:false },
  { id:"ceu", name:"Céu", bg:"#e6f0fa", surface:"#f7fbff", text:"#16283c", muted:"#5a7089", accent:"#14508c", border:"#c6d9ee", dark:false },
  { id:"rosa", name:"Rosa suave", bg:"#fbeef2", surface:"#fff8fa", text:"#3a1f2a", muted:"#8a6373", accent:"#9c2b4f", border:"#f0d3de", dark:false },
  { id:"noite-azul", name:"Noite Azul", bg:"#10182e", surface:"#18223f", text:"#f2ecdc", muted:"#b6ad97", accent:"#7fd1c0", border:"#2b385c", dark:true },
  { id:"preto", name:"Preto", bg:"#000000", surface:"#141414", text:"#f5f5f5", muted:"#a8a8a8", accent:"#d4a017", border:"#2c2c2c", dark:true },
  { id:"grafite", name:"Grafite", bg:"#1e2126", surface:"#2a2f36", text:"#eceff3", muted:"#a7b0ba", accent:"#7fb2e5", border:"#3a414b", dark:true },
  { id:"vinho", name:"Vinho", bg:"#2a1218", surface:"#3a1a22", text:"#f7e8ec", muted:"#c4a3ad", accent:"#e5a0b4", border:"#552b36", dark:true },
  { id:"floresta", name:"Floresta", bg:"#0f2018", surface:"#183024", text:"#e9f4ec", muted:"#a9c2b2", accent:"#8fd6a8", border:"#274737", dark:true },
];
export const LOGO_VARIANTS = [
  { id:"noite", name:"Noite e ouro", bg:"#1d2a4a", cross:"#d4a017", circuit:"#7fd1c0" },
  { id:"vinho", name:"Vinho", bg:"#4a1220", cross:"#f0c75e", circuit:"#e5a0b4" },
  { id:"floresta", name:"Floresta", bg:"#123524", cross:"#f0c75e", circuit:"#8fd6a8" },
  { id:"preto", name:"Preto e ouro", bg:"#111111", cross:"#d4a017", circuit:"#d4a017" },
  { id:"azul", name:"Azul céu", bg:"#14508c", cross:"#ffffff", circuit:"#bfe0ff" },
];
export const HIGHLIGHT_COLORS = ["#ffe082","#a5d6a7","#90caf9","#f48fb1","#ce93d8","#ffab91","#80cbc4","#e6ee9c"];
export const READ_COLORS = ["#d4a017","#e53935","#fb8c00","#fdd835","#43a047","#00acc1","#1e88e5","#5e35b1","#d81b60","#6d4c41","#546e7a","#8e24aa"];
