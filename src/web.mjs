/** Native DOM components. Import web.css and tokens.css; wrap the page in .primer-root. */
let sequence = 0;
const id = prefix => `primer-${prefix}-${++sequence}`;
const statuses = new Set(['success','warning','error','info']);
function status(value) {if (!statuses.has(value)) throw new RangeError(`Unknown status: ${value}`);return value;}
function element(tag, className, text) {const node = document.createElement(tag);node.className = className;if (text !== undefined) node.textContent = String(text);return node;}
export function createButton({label, variant = 'primary', disabled = false, type = 'button', onClick} = {}) {
  if (!['primary','secondary','ghost','danger'].includes(variant)) throw new RangeError(`Unknown button variant: ${variant}`);
  const button = element('button',`primer-button primer-button--${variant}`,label ?? 'Continue');
  button.type = type;button.disabled = disabled;
  if (onClick) button.addEventListener('click',onClick);
  return button;
}
export function createField({label, name, type = 'text', value = '', help = '', required = false, disabled = false, placeholder = ''} = {}) {
  if (!label) throw new Error('Fields require a visible label.');
  const root = element('div','primer-field');
  const input = element('input','primer-input');input.id = id('field');input.name = name ?? input.id;input.type = type;input.value = value;input.required = required;input.disabled = disabled;input.placeholder = placeholder;
  const labelNode = element('label','primer-label',label);labelNode.htmlFor = input.id;
  const helpNode = element('p','primer-help',help);helpNode.id = `${input.id}-help`;helpNode.hidden = !help;
  const errorNode = element('p','primer-help primer-error');errorNode.id = `${input.id}-error`;errorNode.hidden = true;errorNode.setAttribute('aria-live','polite');
  root.append(labelNode,input,helpNode,errorNode);
  function describe(error) {const refs = [help && helpNode.id,error && errorNode.id].filter(Boolean);if (refs.length) input.setAttribute('aria-describedby',refs.join(' '));else input.removeAttribute('aria-describedby');}
  describe(false);
  return {element:root,input,setError(message = '') {errorNode.textContent = message;errorNode.hidden = !message;input.setAttribute('aria-invalid',String(Boolean(message)));input.setCustomValidity(message);describe(Boolean(message));}};
}
export function createBadge({label, tone = 'info'} = {}) {return element('span',`primer-badge primer-status--${status(tone)}`,label ?? tone);}
export function createAlert({title, message, tone = 'info', live = false} = {}) {
  const node = element('div',`primer-alert primer-status--${status(tone)}`);
  if (live) node.setAttribute('role',tone === 'error' ? 'alert' : 'status');
  if (title) node.append(element('strong','',title));
  if (message) node.append(element('p','',message));
  return node;
}
/** Automatic activation, horizontal arrows, Home/End. Each content is a DOM node or string. */
export function createTabs(items, {label = 'Sections'} = {}) {
  if (!items?.length) throw new Error('Tabs require at least one item.');
  const root = element('div','primer-tabs');const list = element('div','primer-tablist');list.setAttribute('role','tablist');list.setAttribute('aria-label',label);root.append(list);
  const buttons = [], panels = [];
  function activate(index, focus = false) {
    buttons.forEach((button,i) => {button.setAttribute('aria-selected',String(i === index));button.tabIndex = i === index ? 0 : -1;panels[i].hidden = i !== index;});
    if (focus) buttons[index].focus();
  }
  items.forEach((item,i) => {
    const button = element('button','primer-tab',item.label);button.type = 'button';button.id = id('tab');button.setAttribute('role','tab');
    const panel = element('div','primer-tabpanel');panel.id = id('panel');panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.tabIndex = 0;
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
  const dialog = element('dialog','primer-dialog primer-root');const heading = element('h2','',title);heading.id = id('dialog-title');dialog.setAttribute('aria-labelledby',heading.id);dialog.append(heading);
  const body = element('div','');if (typeof content === 'string') body.textContent = content;else if (content) body.append(content);dialog.append(body);
  let opener, cycle = 0;
  const actions = element('div','primer-dialog-actions');
  const cancel = createButton({label:'Cancel',variant:'secondary',onClick:()=>dialog.close('cancel')});cancel.autofocus = true;
  const confirm = createButton({label:confirmLabel,onClick:async()=> {
    const attempt = cycle;
    confirm.disabled = true;confirm.setAttribute('aria-busy','true');error.textContent = '';
    try {const result = await onConfirm?.();if (cycle === attempt && dialog.open && result !== false) dialog.close('confirm');} catch {if (cycle === attempt) error.textContent = 'The action could not be completed. Please try again.';}
    finally {if (cycle === attempt) {confirm.disabled = false;confirm.removeAttribute('aria-busy');}}
  }});
  const error = element('p','primer-help primer-error');error.setAttribute('role','alert');dialog.append(error);actions.append(cancel,confirm);dialog.append(actions);
  dialog.addEventListener('close',()=>{cycle++;if (opener?.isConnected) opener.focus();});
  return {element:dialog,open() {if (dialog.open) return;cycle++;confirm.disabled = false;confirm.removeAttribute('aria-busy');error.textContent = '';opener = document.activeElement;dialog.showModal();},close(value) {dialog.close(value);}};
}
