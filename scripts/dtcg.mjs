/** DTCG 2025.10 subset used by Primer; unsupported features fail explicitly. */
const types = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'duration', 'cubicBezier', 'number', 'shadow']);
const own = (object, key) => Object.hasOwn(object, key);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = value => typeof value === 'number' && Number.isFinite(value);
const metadata = new Set(['$type', '$description', '$extensions', '$deprecated']);

export function flatten(document, prefix = '', result = Object.create(null), inheritedType) {
  if (!object(document)) throw new Error(`Expected DTCG object: ${prefix || 'root'}`);
  const type = document.$type ?? inheritedType;
  for (const key of Object.keys(document)) {
    if (key === '$extends') throw new Error(`Group inheritance ($extends) is not supported by Primer: ${prefix}`);
    if (key.startsWith('$') && !metadata.has(key) && !['$value', '$ref', '$root'].includes(key)) throw new Error(`Unknown DTCG property ${key}: ${prefix}`);
  }
  if (document.$type !== undefined && !types.has(document.$type)) throw new Error(`Unsupported DTCG type ${document.$type}: ${prefix}`);
  if (document.$extensions !== undefined && !object(document.$extensions)) throw new Error(`Invalid $extensions: ${prefix}`);
  if (document.$description !== undefined && typeof document.$description !== 'string') throw new Error(`Invalid $description: ${prefix}`);
  if (document.$deprecated !== undefined && typeof document.$deprecated !== 'boolean' && typeof document.$deprecated !== 'string') throw new Error(`Invalid $deprecated: ${prefix}`);
  if (own(document, '$value') || own(document, '$ref')) {
    if (own(document, '$value') && own(document, '$ref')) throw new Error(`Token has both $value and $ref: ${prefix}`);
    if (!prefix) throw new Error('The document root must be a group.');
    const token = Object.create(null);
    for (const [key, value] of Object.entries(document)) if (key.startsWith('$')) token[key] = value;
    if (type) token.$type = type;
    result[prefix] = token;
    for (const [key, value] of Object.entries(document)) {
      if (key.startsWith('$')) continue;
      if (/[{}.]/.test(key) || !key) throw new Error(`Invalid DTCG name: ${key}`);
      flatten(value, `${prefix}.${key}`, result, type);
    }
    return result;
  }
  for (const [key, value] of Object.entries(document)) {
    if (key.startsWith('$') && key !== '$root') continue;
    if (/[{}.]/.test(key) || !key || key.startsWith('$') && key !== '$root') throw new Error(`Invalid DTCG name: ${key}`);
    flatten(value, prefix ? `${prefix}.${key}` : key, result, type);
  }
  return result;
}

export function pointerParts(reference) {
  if (typeof reference !== 'string' || !reference.startsWith('#/')) throw new Error(`Only local JSON Pointer references are supported: ${reference}`);
  let pointer;
  try {pointer = decodeURIComponent(reference.slice(2));} catch {throw new Error(`Invalid JSON Pointer: ${reference}`);}
  return pointer.split('/').map(part => {
    if (/~(?![01])/.test(part)) throw new Error(`Invalid JSON Pointer escape: ${reference}`);
    return part.replaceAll('~1', '/').replaceAll('~0', '~');
  });
}
export const tokenReference = value => typeof value === 'string' ? value.match(/^\{([^{}]+)\}$/)?.[1] : undefined;

export function validateValue(type, value, name) {
  const error = message => {throw new Error(`${message}: ${name}`);};
  if (!types.has(type)) error(`Unsupported or missing DTCG type ${type}`);
  if (type === 'shadow') {
    const shadows = Array.isArray(value) ? value : [value];
    if (!shadows.length) error('Expected at least one shadow');
    for (const shadow of shadows) {
      if (!object(shadow)) error('Expected a structured shadow');
      const allowed = new Set(['color', 'offsetX', 'offsetY', 'blur', 'spread', 'inset']);
      if (Object.keys(shadow).some(key => !allowed.has(key))) error('Unknown shadow property');
      if (!object(shadow.color)) error('Expected a structured shadow color');
      const alpha = shadow.color.alpha === undefined ? 1 : shadow.color.alpha;
      if (!finite(alpha) || alpha < 0 || alpha > 1) error('Shadow alpha must be from 0 to 1');
      validateValue('color', {...shadow.color, alpha: 1}, `${name}.color`);
      for (const key of ['offsetX', 'offsetY', 'blur', 'spread']) validateValue('dimension', shadow[key], `${name}.${key}`);
      if (shadow.blur.value < 0) error('Shadow blur must be nonnegative');
      if (shadow.inset !== undefined && typeof shadow.inset !== 'boolean') error('Shadow inset must be boolean');
    }
  } else if (type === 'color') {
    if (!object(value) || value.colorSpace !== 'srgb') error('Primer requires structured sRGB color values');
    if (!Array.isArray(value.components) || value.components.length !== 3 || value.components.some(v => !finite(v) || v < 0 || v > 1)) error('sRGB components must be three numbers from 0 to 1');
    if (value.alpha !== undefined && value.alpha !== 1) error('Primer terminal themes require opaque colors (alpha 1)');
    if (value.hex !== undefined && (!/^#[\da-f]{6}$/i.test(value.hex) || value.hex.toLowerCase() !== colorHex(value))) error('Color hex fallback must match sRGB components');
  } else if (type === 'dimension' || type === 'duration') {
    if (!object(value) || !finite(value.value) || !(type === 'dimension' ? ['px','rem'] : ['ms','s']).includes(value.unit)) error(`Invalid structured ${type} value/unit`);
    if (type === 'duration' && value.value < 0) error('Duration must be nonnegative');
  } else if (type === 'fontFamily') {
    const names = Array.isArray(value) ? value : [value];
    if (!names.length || names.some(v => typeof v !== 'string' || !v.trim() || /[;{}\n\r]/.test(v))) error('Font family must be a name or a nonempty array of names');
  } else if (type === 'fontWeight') {
    if (!(finite(value) && value >= 1 && value <= 1000) && !own(fontWeights,value)) error('Invalid font weight');
  } else if (type === 'number' && !finite(value)) error('Expected finite number');
  else if (type === 'cubicBezier' && (!Array.isArray(value) || value.length !== 4 || value.some(v => !finite(v)) || value[0] < 0 || value[0] > 1 || value[2] < 0 || value[2] > 1)) error('Invalid cubicBezier easing');
}
export const colorHex = value => '#' + value.components.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
export const fontWeights = {thin:100, hairline:100, 'extra-light':200, 'ultra-light':200, light:300, normal:400, regular:400, book:400, medium:500, 'semi-bold':600, 'demi-bold':600, bold:700, 'extra-bold':800, 'ultra-bold':800, black:900, heavy:900, 'extra-black':950, 'ultra-black':950};

/** Resolve types/aliases, nested references and local JSON Pointers without losing source metadata. */
export function resolve(document) {
  const tokens = flatten(document);
  const resolved = Object.create(null);
  function cycle(key, stack) {if (stack.includes(key)) throw new Error(`Circular reference: ${[...stack,key].join(' → ')}`);return [...stack,key];}
  function pointer(reference, stack) {
    const next = cycle(`ref:${reference}`, stack);
    const parts = pointerParts(reference);
    // Resolve token values before walking property-level references within them.
    for (let i = 1; i < parts.length; i++) {
      const name = parts.slice(0,i).join('.');
      if (tokens[name] && parts[i] === '$value') {
        let value = visit(name, next).$value;
        for (const key of parts.slice(i+1)) {if (value === null || typeof value !== 'object' || !own(value,key)) throw new Error(`Missing JSON Pointer: ${reference}`);value = value[key];}
        return {value, type: parts.length === i+1 ? visit(name,next).$type : undefined};
      }
    }
    let value = document;
    for (const key of parts) {if (value === null || typeof value !== 'object' || !own(value,key)) throw new Error(`Missing JSON Pointer: ${reference}`);value = value[key];}
    return {value: expand(value, next)};
  }
  function expand(value, stack) {
    const alias = tokenReference(value);
    if (alias) return visit(alias, stack).$value;
    if (Array.isArray(value)) return value.map(v => expand(v, stack));
    if (object(value)) {
      if (own(value,'$ref')) {
        if (Object.keys(value).length !== 1) throw new Error('Property references must contain only $ref.');
        return pointer(value.$ref, stack).value;
      }
      return Object.fromEntries(Object.entries(value).map(([key,v]) => [key,expand(v,stack)]));
    }
    if (typeof value === 'string' && /[{}]/.test(value)) throw new Error(`Invalid token reference: ${value}`);
    return value;
  }
  function visit(name, stack = []) {
    if (own(resolved,name)) return resolved[name];
    if (!own(tokens,name)) throw new Error(`Missing token reference: ${name}`);
    const next = cycle(name, stack);
    const token = tokens[name];
    let value, targetType;
    const alias = tokenReference(token.$value);
    if (alias) {const target = visit(alias,next);value = target.$value;targetType = target.$type;}
    else if (own(token,'$ref')) {const target = pointer(token.$ref,next);value = target.value;targetType = target.type;}
    else value = expand(token.$value,next);
    const type = token.$type ?? targetType;
    if (targetType && type !== targetType) throw new Error(`Type mismatch: ${name} (${type} vs ${targetType})`);
    validateValue(type,value,name);
    resolved[name] = {$type:type,$value:value};
    return resolved[name];
  }
  for (const name of Object.keys(tokens)) visit(name);
  return resolved;
}
