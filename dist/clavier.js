// Le gardien du clavier : une seule écoute pour toute la page.
// Il demande, dans l’ordre : la personne écrit-elle, une fenêtre est-elle ouverte, quel atelier est actif.
// Un champ, un menu ou une liste qui a déjà répondu garde la main : il arrête l’évènement ou en annule l’effet.
const fields='input,textarea,select,[contenteditable]:not([contenteditable=false])';
export const isWriting=target=>Boolean(target?.closest?.(fields));

export function createKeyboard() {
  const windows=[],quiet=[];
  const opened=e=>windows.find(w=>w.open(e));
  return {
    // open(e) : la fenêtre est ouverte. close(e) : Échap la ferme ; sans close, elle s’en charge seule.
    // sheet : la feuille reste utilisable à côté. project : enregistrer, ouvrir, rechercher et annuler restent permis.
    window(entry) {windows.push(entry);},
    // Une bulle s’efface sur Échap sans compter pour une action.
    onEscape(action) {quiet.push(action);},
    // Avant les champs : Échap ferme la fenêtre du dessus, et rien d’autre.
    before(e) {
      if(e.key!=='Escape'||e.isComposing) return;
      for(const action of quiet) action();
      const top=opened(e);
      if(!top?.close) return;
      e.preventDefault();e.stopPropagation();top.close(e);
    },
    press(e,{project,sheet}) {
      if(e.defaultPrevented||e.isComposing||isWriting(e.target)) return;
      const mod=Boolean(e.ctrlKey||e.metaKey),top=opened(e);
      // AltGr arrive comme Ctrl + Alt sous Windows : il sert à écrire.
      if(mod&&e.altKey) return;
      if(top&&!top.sheet&&!(mod&&top.project)) return;
      const action=mod&&project(e);
      if(action) {e.preventDefault();action();return;}
      if(!top||top.sheet) sheet(e,mod);
    }
  };
}
export const keyboard=createKeyboard();
