import test from 'node:test';
import assert from 'node:assert/strict';
import {createTerminal,detectColor,plain,width,truncate} from '../src/terminal.mjs';
test('NO_COLOR, dumb terminals, forced depth, redirected output and TTY detection',()=>{
 assert.equal(detectColor({env:{NO_COLOR:'',FORCE_COLOR:'3'},isTTY:true}),'none');
 assert.equal(detectColor({env:{TERM:'dumb'},isTTY:true}),'none');
 assert.equal(detectColor({env:{FORCE_COLOR:'0'},isTTY:true}),'none');
 assert.equal(detectColor({env:{FORCE_COLOR:'3'},isTTY:false}),'truecolor');
 assert.equal(detectColor({env:{FORCE_COLOR:'2'},isTTY:false}),'256');
 assert.equal(detectColor({env:{},isTTY:false}),'none');
 assert.equal(detectColor({env:{COLORTERM:'truecolor'},isTTY:true}),'truecolor');
 assert.equal(detectColor({env:{TERM:'xterm-256color'},isTTY:true}),'256');
 assert.equal(detectColor({env:{TERM:'xterm'},isTTY:true}),'16');
});
test('rendering emits the selected depth and always resets colors',()=>{
 for (const [color,pattern] of [['truecolor',/\x1b\[38;2;/],['256',/\x1b\[38;5;/],['16',/\x1b\[35m/]]) {const ui=createTerminal({color});const output=ui.style('Inkline','accent');assert.match(output,pattern);assert.ok(output.endsWith('\x1b[0m'));}
 assert.equal(createTerminal({color:'none'}).style('Inkline','accent',{bold:true}),'Inkline');
});
test('untrusted content cannot inject controls or OSC hyperlinks',()=>{
 assert.equal(plain('\x1b[31mhello\x1b[0m\nworld'),'helloworld');
 assert.equal(plain('\x1b]8;;https://example.com\x1b\\link\x1b]8;;\x1b\\'),'link');
 assert.equal(createTerminal({color:'none'}).style('hello\x1b[2J'),'hello');
});
test('cell widths and truncation preserve wide glyphs and grapheme clusters',()=>{
 assert.equal(width('e\u0301'),1);assert.equal(width('界'),2);assert.equal(width('👩‍💻'),2);
 assert.equal(truncate('界界界',5),'界界…');assert.equal(truncate('abcdef',0),'');assert.equal(truncate('abcdef',1),'…');assert.equal(truncate('abc',3),'abc');
 assert.throws(()=>truncate('abc',-1),RangeError);
});
test('panels, tables, statuses and progress stay within narrow and wide terminals',()=>{
 for (const columns of [8,16,32,80]) for (const unicode of [true,false]) {
  const ui=createTerminal({color:'none',columns,unicode});
  for (const output of [ui.panel('Very long heading 界',["A long line 👩‍💻".repeat(8)]),ui.table(['NAME','STATE'],[['Long name 界'.repeat(8),'Working']]),ui.status('A message '.repeat(30),'warning'),ui.progress(2,4,{label:'Very long progress label'})]) {
   for (const line of output.split('\n')) assert.ok(width(line)<=columns,`${columns}: ${line} (${width(line)})`);
  }
 }
});
test('plain statuses convey meaning without relying on color',()=>{assert.equal(createTerminal({color:'none',unicode:false}).status('Done','success'),'+ SUCCESS  Done');});
test('invalid inputs fail with explicit errors',()=>{
 assert.throws(()=>createTerminal({theme:'unknown'}),RangeError);assert.throws(()=>createTerminal({color:'unknown'}),RangeError);assert.throws(()=>createTerminal({columns:1}),RangeError);
 const ui=createTerminal({color:'none'});assert.throws(()=>ui.style('x','unknown'),RangeError);assert.throws(()=>ui.progress(1,0),RangeError);assert.throws(()=>ui.table(['a'],[['a','b']]),/match/);assert.throws(()=>ui.table([],[]),/nonempty/);
});

test('ASCII fallback replaces Inkline decoration while preserving user content',()=>{const ui=createTerminal({color:'none',unicode:false,columns:32});for (const output of [ui.panel('Heading',['Plain text']),ui.status('Done','success'),ui.progress(1,2),ui.table(['Name'],[['Long text'.repeat(8)]])]) assert.match(output,/^[\x20-\x7e\n]*$/);assert.ok(ui.panel('界').includes('界'));});
