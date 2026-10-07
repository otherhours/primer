import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {compile,flatten,resolve} from '../scripts/build.mjs';
const source = JSON.parse(await readFile(new URL('../tokens/source.json',import.meta.url),'utf8'));
const output = compile(source);const themes=JSON.parse(output['dist/themes.json']);
const luminance = hex => hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast = (a,b) => {const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (values[0]+.05)/(values[1]+.05);};
test('both themes resolve the same semantic contract',()=>{assert.deepEqual(Object.keys(themes.dark).sort(),Object.keys(themes.light).sort());assert.ok(Object.keys(themes.dark).length>=70);});
<<<<<<< Updated upstream
test('palette edits propagate through semantic aliases and all generated themes',()=>{const changed=structuredClone(source);changed.global.palette.brown['300'].$value={colorSpace:'srgb',components:[238/255,238/255,1],alpha:1};const built=compile(changed);assert.equal(JSON.parse(built['dist/themes.json']).dark['color.accent'],'#eeeeff');assert.match(built['dist/tokens.css'],/--primer-palette-brown-300: #eeeeff/);assert.equal(JSON.parse(built['dist/tokens-studio.json']).global.palette.brown['300'].value,'#eeeeff');});
=======
test('palette edits propagate through semantic aliases and all generated themes',()=>{const changed=structuredClone(source);changed.global.palette.violet['300'].$value={colorSpace:'srgb',components:[238/255,238/255,1],alpha:1};const built=compile(changed);assert.equal(JSON.parse(built['dist/themes.json']).dark['color.accent'],'#eeeeff');assert.match(built['dist/tokens.css'],/--primer-palette-violet-300: #eeeeff/);assert.equal(JSON.parse(built['dist/tokens-studio.json']).global.palette.violet['300'].value,'#eeeeff');});
>>>>>>> Stashed changes
test('resolver rejects missing, circular, malformed and mismatched references',()=>{
 assert.throws(()=>resolve({a:{$type:'color',$value:'{b}'}}),/Missing/);
 assert.throws(()=>resolve({a:{$type:'color',$value:'{b}'},b:{$type:'color',$value:'{a}'}}),/Circular/);
 assert.throws(()=>resolve({a:{$type:'color',$value:'{b}'},b:{$type:'number',$value:1}}),/Type mismatch/);
 assert.throws(()=>resolve({a:{$type:'color',$value:'#fff'}}),/structured sRGB/);
 assert.throws(()=>resolve({a:{$type:'dimension',$value:'4px'}}),/structured dimension/);
 assert.throws(()=>resolve({a:{$type:'number',$value:'2'}}),/number/);
 assert.throws(()=>resolve({a:{$type:'cubicBezier',$value:[2,0,1,1]}}),/easing/);
});
for (const [name,t] of Object.entries(themes)) {
 test(`${name}: all readable foreground roles meet 4.5:1 on all three surfaces`,()=>{
  for (const foreground of ['text','muted','subtle','accent','success','warning','error','info']) for (const background of ['canvas','surface','raised']) {
   const ratio=contrast(t[`color.${foreground}`],t[`color.${background}`]);assert.ok(ratio>=4.5,`${foreground} on ${background}: ${ratio.toFixed(2)}`);
  }
 });
 test(`${name}: button foreground and control boundaries meet contrast thresholds`,()=>{
  for (const foreground of ['accent','accentStrong']) for (const background of ['canvas','surface','raised']) assert.ok(contrast(t[`color.${foreground}`],t[`color.${background}`])>=4.5,`${foreground} on ${background}`);
  for (const bg of ['accentFill','accentFillHover','dangerFill']) assert.ok(contrast(t['color.onAccent'],t[`color.${bg}`])>=4.5,bg);
  for (const bg of ['canvas','surface','raised']) for (const role of ['border','focus']) assert.ok(contrast(t[`color.${role}`],t[`color.${bg}`])>=3,`${role} on ${bg}`);
 });
}
<<<<<<< Updated upstream
test('Supernova export preserves aliases, token sets and themes',()=>{const data=JSON.parse(output['dist/tokens-studio.json']);assert.equal(data.dark.color.accent.value,'{palette.brown.300}');assert.equal(data.dark.color.accentFill.value,'{palette.brown.600}');assert.deepEqual(data.$metadata.tokenSetOrder,['global','dark','light']);assert.equal(data.$themes.length,2);});
test('DTCG dimensions use structured units and aliases point to their global group',()=>{const dtcg=JSON.parse(output['dist/tokens.dtcg.json']);assert.deepEqual(dtcg.global.space['1'].$value,{value:4,unit:'px'});assert.equal(dtcg.dark.color.accent.$value,'{global.palette.brown.300}');assert.ok(dtcg.$extensions['io.primer.terminalSymbols']);assert.equal(dtcg.global.font.body.$type,'fontFamily');assert.deepEqual(dtcg.global.font.body.$value,['Outfit','ui-sans-serif','system-ui','sans-serif']);assert.equal(dtcg.global.layout.sidebar.$value.value,240);assert.equal(dtcg.global.layout.rail.$value.value,320);});
=======
test('Supernova export preserves aliases, token sets and themes',()=>{const data=JSON.parse(output['dist/tokens-studio.json']);assert.equal(data.dark.color.accent.value,'{palette.violet.300}');assert.deepEqual(data.$metadata.tokenSetOrder,['global','dark','light']);assert.equal(data.$themes.length,2);});
test('DTCG dimensions use structured units and aliases point to their global group',()=>{const dtcg=JSON.parse(output['dist/tokens.dtcg.json']);assert.deepEqual(dtcg.global.space['1'].$value,{value:4,unit:'px'});assert.equal(dtcg.dark.color.accent.$value,'{global.palette.violet.300}');assert.ok(dtcg.$extensions['io.primer.terminalSymbols']);assert.equal(dtcg.global.font.body.$type,'fontFamily');assert.deepEqual(dtcg.global.font.body.$value,['Inter','ui-sans-serif','system-ui','sans-serif']);});
>>>>>>> Stashed changes
test('all artifacts on disk match the compiler output',async()=>{for (const [name,content] of Object.entries(output)) assert.equal(await readFile(new URL('../'+name,import.meta.url),'utf8'),content,name);});

test('DTCG is the source of truth and its export preserves all metadata',()=>{
 const exported=JSON.parse(output['dist/tokens.dtcg.json']);assert.deepEqual(exported,source);
 assert.deepEqual(source.global.palette.white.$value,{colorSpace:'srgb',components:[1,1,1],alpha:1});
 assert.equal(source.dark.color.accent.$value,'{global.palette.brown.300}');
 assert.equal(source.dark.color.accentFill.$value,'{global.palette.brown.600}');
 for (const token of Object.values(flatten(source))) {assert.ok('$value' in token || '$ref' in token);assert.ok(!('type' in token));assert.ok(!('value' in token));}
 const changed=structuredClone(source);changed.$extensions['example.vendor']={custom:'preserve me'};
 assert.deepEqual(JSON.parse(compile(changed)['dist/tokens.dtcg.json']).$extensions['example.vendor'],{custom:'preserve me'});
});
test('migration fixture preserves all legacy values without locking future palette edits',async()=>{
 const fixture=JSON.parse(await readFile(new URL('./fixtures/tokens-v0.1.dtcg.json',import.meta.url),'utf8'));
 const baseline=JSON.parse(await readFile(new URL('./fixtures/themes-v0.1.json',import.meta.url),'utf8'));
 assert.deepEqual(JSON.parse(compile(fixture)['dist/themes.json']),baseline);
 for (const key of ['color.canvas','color.text','color.accent','color.onAccent','layout.sidebar']) assert.ok(key in themes.dark,key);
});
