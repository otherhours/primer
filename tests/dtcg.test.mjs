import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve, flatten, colorHex, pointerParts} from '../scripts/dtcg.mjs';
import {compile} from '../scripts/tokens/index.mjs';
const color = {$type:'color',$value:{colorSpace:'srgb',components:[.25,.5,.75],alpha:1}};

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
 assert.throws(()=>resolve({a:{$type:'gradient',$value:{}}}),/Unsupported/);
 assert.throws(()=>flatten({a:{$extends:'#/b'}}),/inheritance/);
});
test('typed shadows preserve dimensions and translucent color without weakening standalone color rules',()=>{
 const shadow={color:{...color.$value,alpha:.15},offsetX:{value:0,unit:'px'},offsetY:{value:2,unit:'px'},blur:{value:12,unit:'px'},spread:{value:0,unit:'px'}};
 assert.deepEqual(resolve({elevation:{$type:'shadow',$value:shadow}}).elevation.$value,shadow);
 assert.deepEqual(resolve({elevation:{$type:'shadow',$value:[shadow,{...shadow,inset:true}]}}).elevation.$value,[shadow,{...shadow,inset:true}]);
 for(const value of [{...shadow,blur:{value:-1,unit:'px'}},{...shadow,color:{...shadow.color,alpha:2}},{...shadow,color:{...shadow.color,alpha:null}},{...shadow,inset:'yes'},{...shadow,spread:undefined},{...shadow,unknown:0}]) assert.throws(()=>resolve({elevation:{$type:'shadow',$value:value}}),/blur|alpha|inset|dimension|Unknown/);
 assert.throws(()=>resolve({a:{$type:'color',$value:shadow.color}}),/opaque/);
});
test('group names, legacy token nodes and ambiguous token structures are rejected',()=>{
 assert.throws(()=>flatten({'a.b':{$type:'number',$value:1}}),/name/);
 assert.throws(()=>flatten({a:{type:'number',value:1}}),/DTCG object/);
 assert.throws(()=>flatten({a:{$type:'number',$value:1,$ref:'#/b/$value'}}),/both/);
 const grouped=flatten({a:{$type:'number',$value:1,b:{$value:2}}});assert.equal(grouped.a.$value,1);assert.equal(grouped['a.b'].$value,2);
 assert.throws(()=>flatten({$themes:[]}),/Unknown/);
});
test('the DTCG export resolves to the YAML model values',()=>{
 const {model,files}=compile();
 const resolved=resolve(JSON.parse(files['dist/tokens.dtcg.json']));
 for (const token of model.tokens) {
  const set=token.themed?'dark':'global';
  const got=resolved[`${set}.${token.path}`];
  assert.ok(got, token.path);
  assert.equal(got.$type, token.resolved.dark.type);
  if (token.type === 'letterSpacing' && token.resolved.dark.value?.unit === '%') {
   const size = model.byPath.get(token.tracks).resolved.dark.value;
   const px = (size.unit === 'px' ? size.value : size.value * 16) * token.resolved.dark.value.value / 100;
   assert.deepEqual(got.$value, {value: Math.round(px * 1000) / 1000, unit: 'px'});
  } else assert.deepEqual(got.$value, token.resolved.dark.value);
  if (got.$type==='color') assert.equal(colorHex(got.$value), token.json.dark);
 }
});
