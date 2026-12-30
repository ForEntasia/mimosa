const fields='input,textarea,select,[contenteditable]:not([contenteditable=false])';
const isWriting=target=>Boolean(target?.closest?.(fields));

export function createKeyboard() {
  const windows=[],quiet=[],everywhere=new Map();
  const opened=e=>windows.find(w=>w.open(e));
  return {
    window(entry) {windows.push(entry);},
    onEscape(action) {quiet.push(action);},
    always(key,action) {everywhere.set(key,action);},
    before(e) {
      const action=everywhere.get(e.key);
      if(action&&!e.ctrlKey&&!e.metaKey&&!e.altKey) {
        const top=opened(e);
        if(!top||top.sheet||top.project) {e.preventDefault();e.stopPropagation();action(e);}
        return;
      }
      if(e.key!=='Escape'||e.isComposing) return;
      for(const action of quiet) action();
      const top=opened(e);
      if(!top?.close) return;
      e.preventDefault();e.stopPropagation();top.close(e);
    },
    press(e,{project,sheet}) {
      if(e.defaultPrevented||e.isComposing||isWriting(e.target)) return;
      const mod=Boolean(e.ctrlKey||e.metaKey),top=opened(e);
      if(mod&&e.altKey) return;
      if(top&&!top.sheet&&!(mod&&top.project)) return;
      const action=mod&&project(e);
      if(action) {e.preventDefault();action();return;}
      if(!top||top.sheet) sheet(e,mod);
    }
  };
}
export const keyboard=createKeyboard();
