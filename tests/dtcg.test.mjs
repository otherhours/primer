import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve, flatten, colorHex, pointerParts} from '../scripts/dtcg.mjs';
import {compile} from '../scripts/build.mjs';
const color = {$type:'color',$value:{colorSpace:'srgb',components:[.25,.5,.75],alpha:1}};
const source=JSON.parse(await readFile(new URL('../tokens/source.json',import.meta.url),'utf8'));

test('DTCG group types, alias type inference and chained aliases resolve',()=>{
 const values=resolve({palette:{$type:'color',primary:{$value:color.$value}},accent:{$value:'{palette.primary}'},focus:{$value:'{accent}'}});
 assert.equal(values.focus.$type,'color');assert.deepEqual(values.focus.$value,color.$value);
});
test('root tokens coexist with children and support aliases',()=>{
 const values=resolve({color:{$type:'color',$root:{$value:color.$value},accent:{$value:'{color.$root}'}}});assert.deepEqual(values['color.accent'].$value,color.$value);
});
test('JSON Pointers resolve whole tokens, properties and escaped keys',()=>{
 const values=resolve({palette:{blue:color},accent:{$ref:'#/palette/blue/$value'},red:{$type:'number',$ref:'#/palette/blue/$value/components/0'},'a/b~c':{$type:'number',$value:2},copied:{$type:'number',$ref:'#/a~1b~0c/$value'}});
 assert.deepEqual(values.accent.$value,color.$value);assert.equal(values.accent.$type,'color');assert.equal(values.red.$value,.25);assert.equal(values.copied.$value,2);
 assert.deepEqual(pointerParts('#/a~1b~0c/$value'),['a/b~c','$value']);
});
test('property references resolve inside dimension and color values',()=>{
 const values=resolve({n:{$type:'number',$value:8},space:{$type:'dimension',$value:{value:{$ref:'#/n/$value'},unit:'px'}},red:{$type:'number',$value:.5},shade:{$type:'color',$value:{colorSpace:'srgb',components:[{$ref:'#/red/$value'},0,1]}}});
 assert.deepEqual(values.space.$value,{value:8,unit:'px'});assert.deepEqual(values.shade.$value.components,[.5,0,1]);
});
test('JSON Pointer cycles, missing paths and invalid escapes are rejected',()=>{
 assert.throws(()=>resolve({a:{$type:'number',$ref:'#/b/$value'},b:{$type:'number',$ref:'#/a/$value'}}),/Circular/);
 assert.throws(()=>resolve({a:{$type:'number',$ref:'#/a/$value'}}),/Circular/);
 assert.throws(()=>resolve({a:{$type:'number',$ref:'#/nope'}}),/Missing/);
 assert.throws(()=>pointerParts('#/a~2b'),/escape/);
 assert.throws(()=>pointerParts('https://example.com/tokens.json#/a'),/local/);
});
test('structured colors reject legacy hex, bad components and stale fallback',()=>{
 for (const value of ['#ffffff',{colorSpace:'srgb',components:[1,2,0]},{colorSpace:'srgb',components:[1,0]},{colorSpace:'srgb',components:['1',0,0]},{colorSpace:'srgb',components:[1,0,0],hex:'#000000'}]) assert.throws(()=>resolve({a:{$type:'color',$value:value}}),/sRGB|fallback/);
 assert.equal(colorHex(color.$value),'#4080bf');
 assert.deepEqual(resolve({a:{$type:'color',$value:{colorSpace:'srgb',components:[1,0,0],hex:'#ff0000'}}}).a.$value.components,[1,0,0]);
});
test('unsupported gamut/alpha/types fail explicitly rather than silently approximating',()=>{
 assert.throws(()=>resolve({a:{$type:'color',$value:{colorSpace:'display-p3',components:[1,0,0]}}}),/sRGB/);
 assert.throws(()=>resolve({a:{$type:'color',$value:{colorSpace:'srgb',components:[1,0,0],alpha:.5}}}),/opaque/);
 assert.throws(()=>resolve({a:{$type:'shadow',$value:{}}}),/Unsupported/);
 assert.throws(()=>flatten({a:{$extends:'#/b'}}),/inheritance/);
});
test('group names, legacy token nodes and ambiguous token structures are rejected',()=>{
 assert.throws(()=>flatten({'a.b':{$type:'number',$value:1}}),/name/);
 assert.throws(()=>flatten({a:{type:'number',value:1}}),/DTCG object/);
 assert.throws(()=>flatten({a:{$type:'number',$value:1,$ref:'#/b/$value'}}),/both/);
 assert.throws(()=>flatten({a:{$type:'number',$value:1,b:{}}}),/children/);
 assert.throws(()=>flatten({$themes:[]}),/Unknown/);
});
test('unit values, font stacks and named weights translate to CSS and legacy output',()=>{
 const changed=structuredClone(source);
 changed.global.space['1'].$value={value:.25,unit:'rem'};
 changed.global.motion.fast.$value={value:.12,unit:'s'};
 changed.global.font.weight.bold.$value='bold';
 changed.global.font.body.$value=['A Font','system-ui'];
 const output=compile(changed),theme=JSON.parse(output['dist/themes.json']).dark;
 assert.equal(theme['space.1'],'.25rem'.replace(/^\./,'0.'));assert.equal(theme['motion.fast'],'0.12s');assert.equal(theme['font.weight.bold'],700);assert.equal(theme['font.body'],'"A Font", system-ui');
 assert.match(output['dist/tokens.css'],/--primer-space-1: 0.25rem/);
});
test('missing themes, invalid cell values and CSS-name collisions are rejected',()=>{
 const missing=structuredClone(source);delete missing.light;assert.throws(()=>compile(missing),/Missing token set/);
 const cells=structuredClone(source);cells.global.terminal.space.medium.$value=1.5;assert.throws(()=>compile(cells),/positive integer/);
 const collision=structuredClone(source);collision.dark.color['accent-strong']=structuredClone(source.dark.color.accentStrong);assert.throws(()=>compile(collision),/collision/);
});
test('property pointers survive canonical export and resolve in Tokens Studio output',()=>{
 const changed=structuredClone(source);changed.global.space['1'].$value.value={$ref:'#/global/terminal/space/large/$value'};
 const output=compile(changed);assert.equal(JSON.parse(output['dist/tokens-studio.json']).global.space['1'].value,'4px');assert.deepEqual(JSON.parse(output['dist/tokens.dtcg.json']),changed);
});

test('root tokens and unusual valid names generate safe CSS and preserve data keys',()=>{
 const changed=structuredClone(source);
 changed.global.extra={$type:'number',$root:{$value:1},'a/b':{$value:2}};
 changed.global.safety=JSON.parse('{"__proto__":{"$type":"number","$value":3}}');
 const output=compile(changed);
 assert.match(output['dist/tokens.css'],/--primer-extra: 1/);
 assert.match(output['dist/tokens.css'],/--primer-extra-a-u2f-b: 2/);
 assert.equal(JSON.parse(output['dist/themes.json']).dark['safety.__proto__'],3);
 assert.equal(JSON.parse(output['dist/tokens-studio.json']).global.safety.__proto__.value,3);
 assert.equal(Object.prototype.value,undefined);
});
