/** Native DOM components. Import web.css and tokens.css; wrap the page in .il-root. */
let sequence = 0;
const id = prefix => `il-${prefix}-${++sequence}`;
const statuses = new Set(['success','warning','error','info']);
function status(value) {if (!statuses.has(value)) throw new RangeError(`Unknown status: ${value}`);return value;}
function element(tag, className, text) {const node = document.createElement(tag);node.className = className;if (text !== undefined) node.textContent = String(text);return node;}
const buttonVariants = new Set(['primary','secondary','surface','subtle','outline','ghost','plain','danger']);
export function createButton({label, variant = 'primary', size = 'md', disabled = false, type = 'button', onClick} = {}) {
  if (!buttonVariants.has(variant)) throw new RangeError(`Unknown button variant: ${variant}`);
  if (!['sm','md'].includes(size)) throw new RangeError(`Unknown button size: ${size}`);
  const button = element('button',`il-button il-button--${variant}${size === 'sm' ? ' il-button--sm' : ''}`,label ?? 'Continue');
  button.type = type;button.disabled = disabled;
  if (onClick) button.addEventListener('click',onClick);
  return button;
}
export function createKbd(keys) {
  const label = Array.isArray(keys) ? keys.join(' ') : String(keys ?? '');
  return element('kbd','il-kbd',label);
}
export function createField({label, name, type = 'text', value = '', help = '', required = false, disabled = false, placeholder = ''} = {}) {
  if (!label) throw new Error('Fields require a visible label.');
  const root = element('div','il-field');
  const input = element('input','il-input');input.id = id('field');input.name = name ?? input.id;input.type = type;input.value = value;input.required = required;input.disabled = disabled;input.placeholder = placeholder;
  const labelNode = element('label','il-label',label);labelNode.htmlFor = input.id;
  const helpNode = element('p','il-help',help);helpNode.id = `${input.id}-help`;helpNode.hidden = !help;
  const errorNode = element('p','il-help il-error');errorNode.id = `${input.id}-error`;errorNode.hidden = true;errorNode.setAttribute('aria-live','polite');
  root.append(labelNode,input,helpNode,errorNode);
  function describe(error) {const refs = [help && helpNode.id,error && errorNode.id].filter(Boolean);if (refs.length) input.setAttribute('aria-describedby',refs.join(' '));else input.removeAttribute('aria-describedby');}
  describe(false);
  return {element:root,input,setError(message = '') {errorNode.textContent = message;errorNode.hidden = !message;input.setAttribute('aria-invalid',String(Boolean(message)));input.setCustomValidity(message);describe(Boolean(message));}};
}
export function createBadge({label, tone = 'info'} = {}) {return element('span',`il-badge il-status--${status(tone)}`,label ?? tone);}
export function createAlert({title, message, tone = 'info', live = false} = {}) {
  const node = element('div',`il-alert il-status--${status(tone)}`);
  if (live) node.setAttribute('role',tone === 'error' ? 'alert' : 'status');
  if (title) node.append(element('strong','',title));
  if (message) node.append(element('p','',message));
  return node;
}
/** Automatic activation, horizontal arrows, Home/End. Each content is a DOM node or string. */
export function createTabs(items, {label = 'Sections'} = {}) {
  if (!items?.length) throw new Error('Tabs require at least one item.');
  const root = element('div','il-tabs');const list = element('div','il-tablist');list.setAttribute('role','tablist');list.setAttribute('aria-label',label);root.append(list);
  const buttons = [], panels = [];
  function activate(index, focus = false) {
    buttons.forEach((button,i) => {button.setAttribute('aria-selected',String(i === index));button.tabIndex = i === index ? 0 : -1;panels[i].hidden = i !== index;});
    if (focus) buttons[index].focus();
  }
  items.forEach((item,i) => {
    const button = element('button','il-tab',item.label);button.type = 'button';button.id = id('tab');button.setAttribute('role','tab');
    const panel = element('div','il-tabpanel');panel.id = id('panel');panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.tabIndex = 0;
    button.setAttribute('aria-controls',panel.id);
    if (typeof item.content === 'string') panel.textContent = item.content;else if (item.content) panel.append(item.content);
    button.addEventListener('click',()=>activate(i));
    button.addEventListener('keydown',event=> {
      const next = {'ArrowRight':(i+1)%items.length,'ArrowLeft':(i+items.length-1)%items.length,'Home':0,'End':items.length-1}[event.key];
      if (next !== undefined) {event.preventDefault();activate(next,true);}
    });
    buttons.push(button);panels.push(panel);list.append(button);root.append(panel);
  });
  activate(0);return root;
}
/** Append element to the document before calling open. Native dialog handles focus trap/Escape. */
export function createDialog({title, content, confirmLabel = 'Continue', onConfirm} = {}) {
  if (!title) throw new Error('Dialogs require a title.');
  const dialog = element('dialog','il-dialog il-root');const heading = element('h2','',title);heading.id = id('dialog-title');dialog.setAttribute('aria-labelledby',heading.id);dialog.append(heading);
  const body = element('div','');if (typeof content === 'string') body.textContent = content;else if (content) body.append(content);dialog.append(body);
  let opener, cycle = 0;
  const actions = element('div','il-dialog-actions');
  const cancel = createButton({label:'Cancel',variant:'secondary',onClick:()=>dialog.close('cancel')});cancel.autofocus = true;
  const confirm = createButton({label:confirmLabel,onClick:async()=> {
    const attempt = cycle;
    confirm.disabled = true;confirm.setAttribute('aria-busy','true');error.textContent = '';
    try {const result = await onConfirm?.();if (cycle === attempt && dialog.open && result !== false) dialog.close('confirm');} catch {if (cycle === attempt) error.textContent = 'The action could not be completed. Please try again.';}
    finally {if (cycle === attempt) {confirm.disabled = false;confirm.removeAttribute('aria-busy');}}
  }});
  const error = element('p','il-help il-error');error.setAttribute('role','alert');dialog.append(error);actions.append(cancel,confirm);dialog.append(actions);
  dialog.addEventListener('close',()=>{cycle++;if (opener?.isConnected) opener.focus();});
  return {element:dialog,open() {if (dialog.open) return;cycle++;confirm.disabled = false;confirm.removeAttribute('aria-busy');error.textContent = '';opener = document.activeElement;dialog.showModal();},close(value) {dialog.close(value);}};
}
/** Dense selectable rows. Hover carries the affordance; selection uses the accent text color. */
export function createList(items, {label = 'Items'} = {}) {
  if (!items?.length) throw new Error('Lists require at least one item.');
  const root = element('div','il-list');root.setAttribute('role','listbox');root.setAttribute('aria-label',label);
  const options = [];
  function select(index, focus = false) {
    options.forEach((option,i) => {option.setAttribute('aria-selected',String(i === index));option.tabIndex = i === index ? 0 : -1;});
    if (focus) options[index].focus();
  }
  items.forEach((item,i) => {
    const option = element('button','il-list-item');option.type = 'button';option.setAttribute('role','option');
    option.append(element('span','il-list-label',item.label ?? 'Item'));
    if (item.meta) option.append(element('span','il-list-meta',item.meta));
    if (item.kbd) option.append(createKbd(item.kbd));
    option.addEventListener('click',()=>{select(i);item.onSelect?.(item,i);});
    option.addEventListener('keydown',event => {
      const next = {'ArrowDown':Math.min(items.length-1,i+1),'ArrowUp':Math.max(0,i-1),'Home':0,'End':items.length-1}[event.key];
      if (next !== undefined) {event.preventDefault();select(next,true);}
    });
    options.push(option);root.append(option);
  });
  const initial = items.findIndex(item => item.selected);
  select(initial >= 0 ? initial : 0);
  return root;
}
/** One explanation and one next action. Pass a button node as action. */
export function createEmptyState({title, message = '', action} = {}) {
  if (!title) throw new Error('Empty states require a title.');
  const root = element('div','il-empty');
  root.append(element('h3','',title));
  if (message) root.append(element('p','',message));
  if (action) root.append(action);
  return root;
}
/** Button-triggered menu. Escape returns focus to the trigger. */
export function createMenu({label = 'Actions', items = []} = {}) {
  if (!items.length) throw new Error('Menus require at least one item.');
  const root = element('div','il-menu');
  const trigger = createButton({label,variant:'secondary',size:'sm'});
  trigger.setAttribute('aria-haspopup','menu');trigger.setAttribute('aria-expanded','false');
  const menu = element('div','il-menu-list');menu.setAttribute('role','menu');menu.hidden = true;
  const entries = [];
  function close(focusTrigger = false) {menu.hidden = true;trigger.setAttribute('aria-expanded','false');if (focusTrigger) trigger.focus();}
  function open() {menu.hidden = false;trigger.setAttribute('aria-expanded','true');entries[0]?.focus();}
  items.forEach((item,i) => {
    const entry = element('button','il-menu-item');entry.type = 'button';entry.setAttribute('role','menuitem');
    entry.append(element('span','il-list-label',item.label ?? 'Action'));
    if (item.kbd) entry.append(createKbd(item.kbd));
    entry.addEventListener('click',()=>{close(false);item.onSelect?.(item,i);});
    entry.addEventListener('keydown',event => {
      const next = {'ArrowDown':(i+1)%items.length,'ArrowUp':(i+items.length-1)%items.length,'Home':0,'End':items.length-1}[event.key];
      if (next !== undefined) {event.preventDefault();entries[next].focus();}
      if (event.key === 'Escape') {event.preventDefault();close(true);}
    });
    entries.push(entry);menu.append(entry);
  });
  trigger.addEventListener('click',()=>{if (menu.hidden) open();else close();});
  trigger.addEventListener('keydown',event => {if (event.key === 'ArrowDown') {event.preventDefault();open();}});
  root.append(trigger,menu);
  return {element:root,close,open};
}
/** Fixed live region for transient outcomes. */
export function createToaster() {
  const region = element('div','il-toasts');region.setAttribute('aria-live','polite');
  return {element:region,push({title, message, tone = 'info'} = {}) {const node = createAlert({title,message,tone});node.classList.add('il-toast');region.append(node);return node;}};
}
