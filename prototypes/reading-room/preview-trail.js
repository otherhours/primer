/* A preview's history is independent of the document's route and editing state. */
globalThis.CommonplacePreviewTrail = class PreviewTrail {
  constructor(rootId) { this.rootId=rootId;this.entries=[];this.index=-1; }
  get current() { return this.entries[this.index]||null; }
  get canBack() { return this.index>0; }
  get canForward() { return this.index<this.entries.length-1; }
  visit(id,context={}) {
    if(id===this.rootId)return false;
    this.entries.splice(this.index+1);
    this.entries.push({id,...context,scrollTop:0});
    this.index=this.entries.length-1;
    return true;
  }
  move(delta) { return this.go(this.index+delta); }
  go(index) {
    if(!Number.isInteger(index)||index<0||index>=this.entries.length)return false;
    this.index=index;return true;
  }
};
