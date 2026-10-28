/** Front-facing printing plate, preserving the original carved braces and token. */
export const printingColors = Object.freeze({ evergreen: '#193f37', apricot: '#f2bf79' });

const plate = '<rect x="14" y="14" width="100" height="100" rx="4"/>';
// The original carving uses the concept sheet's coordinates. Invert the face's
// affine basis to straighten it into the selected 100-unit, front-facing plate.
const determinant = 273 * 252 + 17 * 104;
const a = 100 * 252 / determinant;
const b = 100 * 17 / determinant;
const c = -100 * 104 / determinant;
const d = 100 * 273 / determinant;
const carvingTransform = `matrix(${a} ${b} ${c} ${d} ${14 - a * 124 - c * 103} ${14 - b * 124 - d * 103})`;
const carving = '<path d="M257 144Q262 143 263 148L265 154Q266 158 262 159C249 161 244 166 246 177C247 186 254 200 254 210Q255 223 246 230C263 237 269 247 273 264C277 284 282 298 302 297Q307 296 308 301L311 309Q313 313 308 314C277 318 255 303 248 280L242 260C238 246 232 239 222 239Q217 240 216 235L214 230Q213 226 218 224C229 220 229 212 226 200C221 185 216 172 223 160C229 150 242 145 257 144Z"/><path d="M332 140C359 137 377 150 384 171L390 188C396 202 402 207 413 209Q418 209 419 214L421 218Q422 222 417 223C407 225 409 237 413 250C419 266 427 283 421 295C416 304 403 308 385 309Q381 309 381 305L380 299Q378 293 384 292C395 290 398 284 395 273C392 262 386 248 384 237Q382 226 391 218C373 211 367 200 363 186C358 166 352 156 337 157Q332 158 331 153L329 146Q327 140 332 140Z"/><path d="M297 191 320 189Q325 188 327 194L348 256Q350 261 344 262L321 263Q315 264 313 258L291 198Q289 192 297 191Z"/>';

export function printingBlockArt(variant = 'color') {
 if (variant === 'mono') {
  return `<defs><mask id="primer-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128"><g fill="white">${plate}</g><g fill="black" transform="${carvingTransform}">${carving}</g></mask></defs><g fill="currentColor" mask="url(#primer-cut)">${plate}</g>`;
 }
 return `<g fill="${printingColors.apricot}">${plate}</g><g fill="${printingColors.evergreen}" transform="${carvingTransform}">${carving}</g>`;
}
