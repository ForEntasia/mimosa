import {iconNotice} from './icons.js';

const sources=[
  ['Icônes des boutons','Lucide 1.97.0, en partie issu de Feather','ISC et MIT'],
  ['Matériel et verrerie','Bioicons, SVG Repo, tikz-chemlab','CC0, CC BY 3.0, CC BY 4.0 et LPPL 1.3c, selon le dessin'],
  ['Optique','Photonics Component Library, Ray Optics Simulation','CC BY 4.0 et Apache 2.0'],
  ['Électricité','Schemdraw, janosh/diagrams','MIT'],
  ['Mécanique','Scientific TikZ images, Wikimedia Commons','CC0 et domaine public'],
  ['Molécules','PubChem (ChEDL), NCI (RDKit), ESOL (DeepChem)','Notices jointes au dépôt'],
  ['Polices des schémas de cours','Liberation Serif, DejaVu Sans','SIL OFL 1.1 et licence Bitstream Vera']
];
const row=(cells,tag='td')=>'<tr>'+cells.map(cell=>'<'+tag+'>'+cell+'</'+tag+'>').join('')+'</tr>';

export const creditsHtml='<p>Le code et les contenus propres à Mimosa sont sous licence MIT. Les ressources ci-dessous gardent leur licence. Dans la bibliothèque, « Source » donne l’auteur de chaque dessin.</p>'+
  '<table class="dialog-table">'+row(['Usage','Source','Licence'],'th')+sources.map(cells=>row(cells)).join('')+'</table>'+
  '<details><summary>Texte de la licence des icônes</summary><pre class="symbolic-result">'+iconNotice.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre></details>'+
  '<p>Le fichier LICENCES-TIERS du dépôt contient toutes les notices.</p>';
