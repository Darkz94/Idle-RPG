import { cpSync, readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here=dirname(fileURLToPath(import.meta.url));
export function stageWeb(root,out,icons) {
  if(resolve(out)!==resolve(root,"mobile","www"))throw Error("Unsafe output path");
  rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
  for(const name of ["index.html","style.css","help.html","changelog.html","favicon.ico","LICENSE","dist","resources","locales","assets",...readdirSync(root).filter(x=>/^ui-[a-z-]+\.css$/.test(x))])cpSync(join(root,name),join(out,name),{recursive:true});
  cpSync(join(root,"mobile","android.css"),join(out,"android.css"));
  cpSync(join(root,"mobile","android-layout.mjs"),join(out,"android-layout.js"));
  cpSync(join(root,"mobile","android-startup.js"),join(out,"android-startup.js"));
  const font=join(out,"android-font");mkdirSync(font);
  for(const name of ["material-icons.css","material-icons.woff2","material-icons.woff"])cpSync(join(icons,"iconfont",name),join(font,name));
  cpSync(join(icons,"LICENSE"),join(font,"LICENSE"));
  const path=join(out,"index.html"),original=readFileSync(path,"utf8");
  const viewport='<meta name="viewport" content="width=device-width, initial-scale=1">';
  const modernUiScript=/<script\b(?=[^>]*\bsrc=["']resources\/js\/ui-modern\.js(?:\?[^"']*)?["'])[^>]*>\s*<\/script>/i;
  if(!original.includes(viewport)||!original.includes("https://fonts.googleapis.com/icon?family=Material+Icons")||!/<\/head>/i.test(original)||!modernUiScript.test(original)||!/<body(?=[\s>])/i.test(original))throw Error("Source anchors missing");
  const android=original.replace(viewport,'<meta name="viewport" content="width=1024, user-scalable=no">')
    .replace(modernUiScript,"")
    .replace(/<body(?=[\s>])/i,'<body class="ui-classic"')
    .replace("https://fonts.googleapis.com/icon?family=Material+Icons","android-font/material-icons.css")
    .replace(/dist\/bundle\.js\?version=[^&"']+/g,"dist/bundle.js?version=v0.5.5.30-build5")
    .replace(/<\/head>/i,'<link rel="stylesheet" href="android.css?v=13">\n<script src="android-startup.js?v=3"></script>\n<script type="module" src="android-layout.js?v=4"></script>\n<script type="module" src="android-export.js"></script>\n<script type="module" src="android-update.js"></script>\n</head>')
    .replace("https://miktaew.github.io/yet-another-idle-rpg-dev/favicon.ico","favicon.ico");
  writeFileSync(path,android);
  for(const name of ["dist/bundle.js","locales/english.js","resources/js/ui-artwork.js","assets/modern/item-manifest.json"])if(!existsSync(join(out,name)))throw Error("Missing asset: "+name);
  for(const item of JSON.parse(readFileSync(join(out,"assets/modern/item-manifest.json"),"utf8")).items)if(!/^[a-z0-9-]+\.png$/.test(item.file)||!existsSync(join(out,"assets/modern/items",item.file)))throw Error("Missing icon: "+item.file);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))stageWeb(resolve(here,".."),join(here,"www"),join(here,"node_modules/material-icons"));
