import test from 'node:test';
import assert from 'node:assert/strict';
import {previewRoles} from '../catalog/src/data/palette-preview.mjs';
import {icorColors} from '../catalog/src/data/color-collections.mjs';
const luminance = hex => hex.slice(1).match(/../g).map(value => parseInt(value,16)/255).map(value => value <= .04045 ? value/12.92 : ((value+.055)/1.055)**2.4).reduce((sum,value,index) => sum+value*[.2126,.7152,.0722][index],0);
const contrast = (a,b) => {const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (values[0]+.05)/(values[1]+.05);};

test('ICOR preview roles use candidate primitives and cover both appearances', () => {
  const candidates = new Set(icorColors.flatMap(color => color.variants.map(variant => variant.hex)));
  assert.deepEqual(Object.keys(previewRoles.dark).sort(),Object.keys(previewRoles.light).sort());
  for (const roles of Object.values(previewRoles)) for (const hex of Object.values(roles)) assert.ok(candidates.has(hex),hex);
});
for (const [mode,roles] of Object.entries(previewRoles)) {
  test(`${mode}: ICOR preview reading, links, and primary controls have sufficient contrast`, () => {
    for (const foreground of ['text','muted','subtle','accent','accentStrong','info']) for (const background of ['canvas','surface','raised']) {
      assert.ok(contrast(roles[foreground],roles[background]) >= 4.5,`${foreground} on ${background}`);
    }
    for (const fill of ['accentFill','accentFillHover']) assert.ok(contrast(roles.onAccent,roles[fill]) >= 4.5,fill);
    for (const background of ['canvas','surface','raised']) for (const role of ['focus','border']) assert.ok(contrast(roles[role],roles[background]) >= 3,`${role} on ${background}`);
  });
}
