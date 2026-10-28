import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { printingBlockArt, printingColors } from '../src/printing-block.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const palette = { charcoal:'#202a2c', slate:'#354345', facet:'#4a5858', paper:'#f6f3e9', gold:'#bc9a50', rust:'#b65e41', ink:'#71639a', primer:'#193f37', evergreen:printingColors.evergreen, apricot:printingColors.apricot };
const products = [ { id:'hyugin', name:'Hyugin', role:'Earlier raven study', accent:palette.gold }, {id:'tally',name:'Tally',role:'Daily planning',accent:'#F1BC75'}, {id:'wick',name:'Wick',role:'Terminal launcher',accent:palette.apricot}, {id:'primer',name:'Primer',role:'Shared design language',accent:palette.primer} ];
// Imported product masters retain their original paths and colors.
const reference = {};
for (const name of ['tally', 'wick', 'wick-mono']) {
 const source = await fs.readFile(path.join(root, 'src/reference', `${name}.svg`), 'utf8');
 reference[name] = source.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<(title|desc)\b[^>]*>[\s\S]*?<\/\1>/g, '');
}
const body = '<path d="M18 108V78L37 48L49 28Q54 22 61 22H86V98L65 108Z"/><path d="M86 28Q106 28 118 44L86 52Z"/>';
const key = '<circle cx="72" cy="37" r="8"/><path d="M66 43L47 62M51 58L55 62M56 53L60 57"/>';
const motifs = {hyugin:'<path d="M52 79L74 96H52Z"/>', tally:'<path d="M51 77V96M59 77V96M67 77V96M75 77V96M47 94L79 79" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', ink:'<path d="M63 74C60 80 53 86 53 91A10 10 0 0 0 73 91C73 86 66 80 63 74Z"/>', primer:'<rect x="51" y="77" width="9" height="9" rx="1"/><rect x="65" y="77" width="9" height="9" rx="1"/><rect x="51" y="91" width="9" height="9" rx="1"/><rect x="65" y="91" width="9" height="9" rx="1"/>'};
function art(p,variant='color',micro=false) {
 if(p.id==='primer') return printingBlockArt(variant,micro);
 if(p.id==='tally') {
  const source = variant === 'mono' ? reference.tally.replace(/fill="#[0-9a-f]+"/gi, 'fill="currentColor"') : reference.tally;
  return `<g transform="scale(.5)">${source}</g>`;
 }
 if(p.id==='wick') return `<g transform="translate(12.8 0) scale(.4)">${reference[variant === 'mono' ? 'wick-mono' : 'wick']}</g>`;
 if(variant==='mono')return `<defs><mask id="cut"><rect width="128" height="128" fill="white"/><g fill="none" stroke="black" stroke-width="4">${key}</g>${micro?'':`<g fill="black" color="black">${motifs[p.id]}</g>`}</mask></defs><g fill="currentColor" mask="url(#cut)">${body}</g>`;
 return `<g fill="${palette.charcoal}">${body}</g><path d="M18 78L49 28V69Z" fill="${palette.slate}"/><path d="M18 78L49 69V108H18Z" fill="${palette.facet}"/><path d="M86 28Q106 28 118 44L86 39Z" fill="${palette.rust}"/><path d="M49 69H86V98L65 108L49 94Z" fill="${p.accent}" opacity=".22"/><g fill="none" stroke="${palette.gold}" stroke-width="4" stroke-linecap="square">${key}</g>${micro?'':`<g fill="${p.accent}" color="${p.accent}">${motifs[p.id]}</g>`}`;
}
function svg(p,variant='color',micro=false) {
 const label = p.id==='primer'?'printing plate':p.id==='tally'?'sun and cloud':p.id==='wick'?'lantern':'keyed raven study';
 const content = art(p,variant,micro);
 // Catalog specimens reference Primer's mark through an external SVG fragment.
 const mark = p.id==='primer' ? `<g id="mark">${content}</g>` : content;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="${p.name} ${label}${micro?' small-size':''} mark">${mark}</svg>\n`;
}
function tile(p,dark=false,micro=false){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img" aria-label="${p.name} app icon"><rect width="128" height="128" rx="28" fill="${dark?'#131b1d':palette.paper}"/>${dark?`<rect x="6" y="6" width="116" height="116" rx="23" fill="${palette.paper}"/>`:''}<g transform="translate(4 4) scale(.9375)">${art(p,'color',micro)}</g></svg>\n`;}
function lockup(p,dark=false){let fg=dark?palette.paper:palette.charcoal;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 128" role="img" aria-label="${p.name} logo"><rect width="400" height="128" rx="16" fill="${dark?'#131b1d':palette.paper}"/><g transform="translate(12 8) scale(.875)">${dark?`<rect width="128" height="128" rx="20" fill="${palette.paper}"/>`:''}${art(p)}</g><text x="142" y="81" font-family="Inter, Arial, sans-serif" font-size="48" font-weight="600" letter-spacing="-1.8" fill="${fg}">${p.name}</text></svg>\n`;}
const manifest={version:'0.1.0',status:'draft',reference:'https://github.com/hyugin',palette,products:{}};
for(const p of products){let dir=path.join(root,'assets',p.id);await fs.mkdir(dir,{recursive:true});let files={'mark.svg':svg(p),'mark-mono.svg':svg(p,'mono'),'mark-micro.svg':svg(p,'color',true),'icon-light.svg':tile(p),'icon-dark.svg':tile(p,true),'favicon.svg':tile(p,false,true),'lockup-light.svg':lockup(p),'lockup-dark.svg':lockup(p,true)};for(const [name,data]of Object.entries(files))await fs.writeFile(path.join(dir,name),data);manifest.products[p.id]={name:p.name,role:p.role,accent:p.accent,files:Object.fromEntries(Object.keys(files).map(n=>[n.slice(0,-4),`assets/${p.id}/${n}`]))};}
await fs.writeFile(path.join(root,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
await fs.writeFile(path.join(root,'src/colors.css'),`:root {\n${Object.entries(palette).map(([k,v])=>`  --brand-${k}: ${v};`).join('\n')}\n}\n`);
// Preview uses the same source artwork, with unique mask ids for embedded monochrome marks.
const cards=products.slice(1).map((p,i)=>`<g transform="translate(${40+i*400} 188)"><rect width="376" height="452" rx="22" fill="#f6f3e9"/><g transform="translate(104 36) scale(1.32)">${art(p)}</g><text x="188" y="248" text-anchor="middle" font-size="36" font-weight="600" fill="#202a2c">${p.name}</text><text x="188" y="279" text-anchor="middle" font-size="14" fill="#596565">${p.role}</text><line x1="32" y1="306" x2="344" y2="306" stroke="#deddd4"/><g transform="translate(42 331) scale(.6)" color="#202a2c">${art(p,'mono').replaceAll('cut',`cut-${i}`)}</g><g transform="translate(152 331) scale(.6)">${art(p,'color',true)}</g><g transform="translate(268 344) scale(.375)">${art(p)}</g><text x="80" y="419" text-anchor="middle" fill="#596565" font-size="11">ONE COLOR</text><text x="190" y="419" text-anchor="middle" fill="#596565" font-size="11">SMALL SIZE</text><text x="292" y="419" text-anchor="middle" fill="#596565" font-size="11">48 PX</text></g>`).join('');
const sheet=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 800"><rect width="1240" height="800" fill="#131b1d"/><g font-family="Inter, Arial, sans-serif"><text x="40" y="49" fill="#bc9a50" font-size="12" letter-spacing="3">HYUGIN / SHARED BRAND ASSETS / DRAFT 01</text><text x="40" y="105" fill="#f6f3e9" font-size="40" font-weight="600">Shared character. Distinct tools.</text><text x="40" y="142" fill="#aab5b3" font-size="16">Tally’s dawn, Wick’s terminal lantern, and Primer’s shared printing master.</text>${cards}<text x="40" y="700" fill="#f6f3e9" font-size="15">REFERENCE DNA</text><text x="40" y="729" fill="#aab5b3" font-size="14">Evergreen · apricot · warm paper · restrained rust</text>${Object.entries(palette).filter(([n])=>['evergreen','apricot','rust','paper'].includes(n)).map(([n,c],i)=>`<rect x="${560+i*79}" y="684" width="58" height="32" rx="5" fill="${c}"/><text x="${560+i*79}" y="736" fill="#aab5b3" font-size="10">${n}</text>`).join('')}<text x="40" y="777" fill="#6f8280" font-size="11">Primer: selected front-facing printing plate. Tally and Wick: existing repository masters.</text></g></svg>`;
await fs.writeFile(path.join(root,'preview.svg'),sheet);
await fs.writeFile(path.join(root,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Hyugin brand assets</title><style>body{background:#131b1d;color:#f6f3e9;font:16px system-ui;margin:0 auto;padding:32px;max-width:1240px}img{width:100%;height:auto}a{color:#bc9a50}.row{display:flex;gap:24px;flex-wrap:wrap}h1{font-size:24px}</style><img src="preview.svg" alt="Tally sun and cloud, Wick terminal lantern, and Primer printing-plate logos"><h1>Shared assets · draft 0.1</h1><p>Primer uses the selected front-facing printing plate. Tally and Wick use their existing repository logos; Hyugin remains a labeled study.</p><div class="row">${products.map(p=>`<a href="assets/${p.id}/mark.svg">${p.name} vector</a>`).join('')}<a href="manifest.json">Manifest</a><a href="README.md">Usage guide</a></div></html>`);
console.log('Built SVG assets, palette, manifest and preview.');

const tokens = {$description:'Brand illustration palette; separate from interface semantic colors.'};
for(const [name,hex] of Object.entries(palette))tokens[name]={$type:'color',$value:{colorSpace:'srgb',components:[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),alpha:1,hex}};
await fs.writeFile(path.join(root,'tokens.json'),JSON.stringify(tokens,null,2)+'\n');
for(const p of products)await fs.writeFile(path.join(root,'assets',p.id,'banner.txt'),`${p.name}\n${p.role}\n`);

// Root-level logo aliases use the same canonical geometry as package exports.
const primer = products.find(p => p.id === 'primer');
const aliasDir = path.resolve(root, '../../assets/brand');
await fs.mkdir(aliasDir, {recursive:true});
for (const [name, data] of Object.entries({
 'printing-block.svg': svg(primer),
 'primer-mark.svg': svg(primer),
 'primer-mark-light.svg': svg(primer),
 'primer-mark-dark.svg': svg(primer),
 'printing-block-mono.svg': svg(primer,'mono'),
 'favicon.svg': tile(primer,false,true),
 'primer-lockup-light.svg': lockup(primer),
 'primer-lockup-dark.svg': lockup(primer,true),
})) await fs.writeFile(path.join(aliasDir,name),data);
