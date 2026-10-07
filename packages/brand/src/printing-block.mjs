/** Printing-block A, traced against the selected concept's original contours. */
export const printingColors = Object.freeze({ evergreen: '#193f37', apricot: '#f2bf79', seam: '#276154' });

// Coordinates refer to the original concept sheet; the wrapper centers them in 128 units.
const silhouette = '<path d="M124 103 398 86Q403 86 406 94L502 316Q506 324 502 331L468 380Q464 387 456 388L170 424Q149 427 143 405L113 289Q112 286 115 283C134 260 132 230 113 216Q104 209 96 210Q93 211 92 206L80 163Q78 155 83 149Z"/>';
const face = '<path d="M124 103 397 86Q403 86 406 94L502 316Q504 321 504 325L228 355Q219 357 216 348Z"/>';
const seam = '<path d="M162 423 211 356 218 358 171 423Z"/>';
const carving = '<path d="M257 144Q262 143 263 148L265 154Q266 158 262 159C249 161 244 166 246 177C247 186 254 200 254 210Q255 223 246 230C263 237 269 247 273 264C277 284 282 298 302 297Q307 296 308 301L311 309Q313 313 308 314C277 318 255 303 248 280L242 260C238 246 232 239 222 239Q217 240 216 235L214 230Q213 226 218 224C229 220 229 212 226 200C221 185 216 172 223 160C229 150 242 145 257 144Z"/><path d="M332 140C359 137 377 150 384 171L390 188C396 202 402 207 413 209Q418 209 419 214L421 218Q422 222 417 223C407 225 409 237 413 250C419 266 427 283 421 295C416 304 403 308 385 309Q381 309 381 305L380 299Q378 293 384 292C395 290 398 284 395 273C392 262 386 248 384 237Q382 226 391 218C373 211 367 200 363 186C358 166 352 156 337 157Q332 158 331 153L329 146Q327 140 332 140Z"/><path d="M297 191 320 189Q325 188 327 194L348 256Q350 261 344 262L321 263Q315 264 313 258L291 198Q289 192 297 191Z"/>';

export function printingBlockArt(variant = 'color') {
 const art = variant === 'mono'
  ? `<defs><mask id="cut" maskUnits="userSpaceOnUse" x="64" y="24" width="456" height="456"><g fill="white">${silhouette}</g><g fill="black">${carving}</g></mask></defs><g fill="currentColor" mask="url(#cut)">${silhouette}</g>`
  : `<g fill="${printingColors.evergreen}">${silhouette}</g><g fill="${printingColors.seam}">${seam}</g><g fill="${printingColors.apricot}">${face}</g><g fill="${printingColors.evergreen}">${carving}</g>`;
 return `<g transform="scale(${128 / 456}) translate(-64 -24)">${art}</g>`;
}
