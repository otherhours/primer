import themes from '../dist/themes.json' with {type:'json'};
const roles = ['text','muted','subtle','accent','success','warning','error','info'];
const tokenRoles = {text:'color.text.base',muted:'color.text.subdued',subtle:'color.text.subtle',accent:'color.accent.base',success:'color.success.base',warning:'color.warning.base',error:'color.critical.base',info:'color.info.base'};
const symbolNames = {success:'success',warning:'warning',error:'critical',info:'info'};
const ansi16 = {text:37,muted:37,subtle:37,accent:35,success:32,warning:33,error:31,info:34};
/** Strip terminal controls from user-provided content (including OSC hyperlinks). */
export const plain = value => String(value).replace(/\x1b\][^\x07]*?(?:\x07|\x1b\\)/g,'').replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,'').replace(/[\x00-\x1f\x7f-\x9f]/g,'');
export function detectColor({env = process.env, isTTY = process.stdout.isTTY} = {}) {
  if ('NO_COLOR' in env) return 'none';
  if (env.FORCE_COLOR === '0' || env.TERM === 'dumb') return 'none';
  if ('FORCE_COLOR' in env) return ({'3':'truecolor','2':'256'})[env.FORCE_COLOR] ?? '16';
  if (!isTTY) return 'none';
  if (/truecolor|24bit/i.test(env.COLORTERM ?? '')) return 'truecolor';
  return /256color/.test(env.TERM ?? '') ? '256' : '16';
}
const segmenter = new Intl.Segmenter(undefined,{granularity:'grapheme'});
function cellWidth(segment) {
  if (/^\p{Mark}+$/u.test(segment)) return 0;
  const cp = segment.codePointAt(0);
  return /\p{Extended_Pictographic}/u.test(segment) || (cp >= 0x1100 && (cp <= 0x115f || cp >= 0x2e80 && cp <= 0xa4cf || cp >= 0xac00 && cp <= 0xd7a3 || cp >= 0xf900 && cp <= 0xfaff || cp >= 0xfe10 && cp <= 0xfe6f || cp >= 0xff01 && cp <= 0xff60 || cp >= 0x20000 && cp <= 0x3ffff)) ? 2 : 1;
}
export const width = value => [...segmenter.segment(plain(value))].reduce((sum,{segment})=>sum+cellWidth(segment),0);
export function truncate(value, columns, marker = '…') {
  if (!Number.isInteger(columns) || columns < 0) throw new RangeError('Columns must be a nonnegative integer.');
  const text = plain(value);if (width(text) <= columns) return text;
  if (width(marker) > columns) return '';
  let output = '',used = 0;const available = columns-width(marker);
  for (const {segment} of segmenter.segment(text)) {const size = cellWidth(segment);if (used+size > available) break;output += segment;used += size;}
  return output+marker;
}
export function createTerminal({theme = 'dark',color = detectColor(),unicode = /utf-?8/i.test(process.env.LC_ALL || process.env.LC_CTYPE || process.env.LANG || ''),columns = process.stdout.columns || 80} = {}) {
  if (!themes[theme]) throw new RangeError(`Unknown theme: ${theme}`);
  if (!['none','16','256','truecolor'].includes(color)) throw new RangeError(`Unknown color mode: ${color}`);
  if (!Number.isInteger(columns) || columns < 8) throw new RangeError('Terminal columns must be at least 8.');
  const tokens = themes[theme];const marker = unicode ? '…' : '~';
  const rgb = role => tokens[tokenRoles[role]].slice(1).match(/../g).map(v=>parseInt(v,16));
  function style(value, role = 'text', {bold = false} = {}) {
    if (!roles.includes(role)) throw new RangeError(`Unknown role: ${role}`);
    const text = plain(value);if (color === 'none') return text;
    const [r,g,b] = rgb(role);
    const nearest = channel => [0,95,135,175,215,255].reduce((best,v,i,values)=>Math.abs(v-channel)<Math.abs(values[best]-channel)?i:best,0);
    const cube = 16+36*nearest(r)+6*nearest(g)+nearest(b);
    const gray = Math.max(0,Math.min(23,Math.round(((r+g+b)/3-8)/10)));
    const distance = (a,b,c)=>(r-a)**2+(g-b)**2+(b-c)**2;
    const levels = [0,95,135,175,215,255];
    const index = distance(8+gray*10,8+gray*10,8+gray*10) < distance(levels[nearest(r)],levels[nearest(g)],levels[nearest(b)]) ? 232+gray : cube;
    const code = color === 'truecolor' ? `38;2;${r};${g};${b}` : color === '256' ? `38;5;${index}` : ansi16[role];
    return `\x1b[${bold ? '1;' : ''}${code}m${text}\x1b[0m`;
  }
  function status(message, tone = 'info') {
    if (!['success','warning','error','info'].includes(tone)) throw new RangeError(`Unknown status: ${tone}`);
    const symbol = unicode ? tokens[`terminal.symbols.${symbolNames[tone]}`] : {success:'+',warning:'!',error:'x',info:'i'}[tone];
    return style(truncate(`${symbol} ${tone.toUpperCase()}  ${plain(message)}`,columns,marker),tone);
  }
  function panel(title, lines = []) {
    const inner = columns-4;const horizontal = unicode ? '─' : '-';const vertical = unicode ? '│' : '|';const corner = unicode ? ['┌','┐','└','┘'] : ['+','+','+','+'];
    const row = line => {const text = truncate(line,inner,marker);return `${vertical} ${text}${' '.repeat(inner-width(text))} ${vertical}`;};
    return [corner[0]+horizontal.repeat(columns-2)+corner[1],row(title),...lines.map(row),corner[2]+horizontal.repeat(columns-2)+corner[3]].join('\n');
  }
  function table(headers, rows) {
    if (!headers.length || rows.some(row=>row.length!==headers.length)) throw new Error('Table rows must match nonempty headers.');
    const gap = tokens['terminal.space.base'];const available = columns-gap*(headers.length-1);
    if (available < headers.length) throw new RangeError('Too many table columns for terminal width.');
    const sizes = headers.map((h,i)=>Math.max(1,...[h,...rows.map(r=>r[i])].map(width)));
    while (sizes.reduce((a,b)=>a+b,0) > available) {const largest = Math.max(...sizes);sizes[sizes.indexOf(largest)]--;}
    const row = values=>values.map((value,i)=>{const text=truncate(value,sizes[i],marker);return text+' '.repeat(sizes[i]-width(text));}).join(' '.repeat(gap)).trimEnd();
    return [style(row(headers),'muted',{bold:true}),...rows.map(row)].join('\n');
  }
  function progress(current,total,{label = 'Progress'} = {}) {
    if (!Number.isFinite(current) || !Number.isFinite(total) || total <= 0) throw new RangeError('Progress requires finite values and a positive total.');
    const ratio = Math.max(0,Math.min(1,current/total));const percentage = `${Math.round(ratio*100)}%`;
    const size = Math.min(24,Math.max(0,columns-width(percentage)-5));const filled = Math.round(size*ratio);
    const bar = (unicode ? tokens['terminal.symbols.progress'] : '#').repeat(filled)+(unicode ? tokens['terminal.symbols.empty'] : '-').repeat(size-filled);
    const room = columns-size-width(percentage)-4;
    const prefix = room > 1 ? truncate(label,room-1,marker)+' ' : '';
    return style(`${prefix}[${bar}] ${percentage}`,'accent');
  }
  return {tokens,theme,color,columns,style,status,panel,table,progress};
}
