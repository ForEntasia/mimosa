import {mountSvgExport} from './mountview.js';
import {svgPathSegments} from './opendocument.js';

const mathSymbols={
  α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'varepsilon',ζ:'zeta',η:'eta',θ:'theta',
  ι:'iota',κ:'kappa',λ:'lambda',μ:'mu',ν:'nu',ξ:'xi',π:'pi',ρ:'rho',σ:'sigma',τ:'tau',
  υ:'upsilon',φ:'varphi',χ:'chi',ψ:'psi',ω:'omega',Γ:'Gamma',Δ:'Delta',Θ:'Theta',
  Λ:'Lambda',Ξ:'Xi',Π:'Pi',Σ:'Sigma',Υ:'Upsilon',Φ:'Phi',Ψ:'Psi',Ω:'Omega',
  '−':'minus','×':'times','°':'circ','→':'to','←':'leftarrow','′':'prime','∞':'infty'
};
const texChars={'\\':'textbackslash{}','{':'{','}':'}','#':'#','%':'%','$':'$','&':'&','_':'_',
  '^':'textasciicircum{}','~':'textasciitilde{}'};
const scripts=['⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾','₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎'];
const asciiScript='0123456789+-=()';
const bs=String.fromCharCode(92);

function texLabel(text) {
  // Coalesce consecutive SVG superscript and subscript glyphs.
  let output='',script=-1,digits='';
  const flush=()=>{if(digits) output+=bs+'ensuremath{{}'+(script?'_':'^')+'{'+digits+'}}';digits='';};
  for(const char of text.normalize('NFC')) {
    const index=scripts.findIndex(set=>set.includes(char));
    if(index>=0) {
      if(script!==index) flush();
      script=index;digits+=asciiScript[scripts[index].indexOf(char)];
      continue;
    }
    flush();
    if(Object.hasOwn(texChars,char)) output+=bs+texChars[char];
    else if(char==='−') output+=bs+'ensuremath{-}';
    else if(char==='°') output+=bs+'ensuremath{{}^{'+bs+'circ}}';
    else if(Object.hasOwn(mathSymbols,char)) output+=bs+'ensuremath{'+bs+mathSymbols[char]+'}';
    else output+=char.replace(/[\u0000-\u001f]/g,' ');
  }
  flush();return output;
}

const number=value=>Number(Number(value).toFixed(4));
const namedColors={white:'ffffff',black:'000000',gray:'808080',grey:'808080'};
function colorHex(value) {
  if(!value||value==='none'||value==='transparent') return null;
  if(Object.hasOwn(namedColors,value)) return namedColors[value];
  if(/^#[a-f0-9]{6}$/i.test(value)) return value.slice(1).toLowerCase();
  if(/^#[a-f0-9]{3}$/i.test(value)) return [...value.slice(1).toLowerCase()].map(char=>char+char).join('');
  throw Error('Couleur de dessin non prise en charge par TikZ.');
}

export function exportMountTikz(data,options={}) {
  const svg=mountSvgExport(data,options);
  const [left,top,width,height]=svg.getAttribute('viewBox').split(/\s+/).map(Number);
  const pt=Math.min(.75,440/width,600/height),point=(x,y)=>'('+number((x-left)*pt)+','+number((y-top)*pt)+')';
  const dim=value=>number(value*pt)+'pt';
  const definitions=new Set(),lines=[];
  const color=value=>{
    const hex=colorHex(value);
    if(!hex) return 'none';
    const name='Orbital'+hex.toUpperCase();
    definitions.add(hex);
    return name;
  };
  function pathCommands(d) {
    return svgPathSegments(d).map(({command,points},i)=>{
      const xy=points.map(([x,y])=>point(x,y));
      switch(command) {
        case 'M': return (i?' ':'')+xy[0];
        case 'L': return '--'+xy[0];
        case 'C': return '.. controls '+xy[0]+' and '+xy[1]+' .. '+xy[2];
        case 'Z': return '-- cycle';
      }
    }).join(' ');
  }
  function visit(node,inherited=1) {
    const kind=node.localName,attr=key=>node.getAttribute(key);
    if(attr('transform')) throw Error('Transformation non prise en charge dans l’export TikZ.');
    const opacity=inherited*Number(attr('opacity')??1);
    if(kind==='g'||kind==='svg') {
      for(const child of node.children) visit(child,opacity);
      return;
    }
    if(['desc','title','defs'].includes(kind)) return;
    let command,opts=[];
    if(kind==='text') {
      const fill=color(attr('fill')??'black'),size=dim(Number(attr('font-size')??12));
      const alignment=attr('text-anchor'),baseline=attr('dominant-baseline')==='central'?'':'base ';
      const suffix=alignment==='start'?'west':alignment==='end'?'east':'';
      const anchor=(baseline+suffix).trim()||'center';
      opts=['anchor='+anchor,'inner sep=0pt','text='+fill,'text opacity='+number(opacity)];
      const font=bs+'fontsize{'+size+'}{'+dim(Number(attr('font-size')??12)*1.2)+'}'+bs+'selectfont'+bs+'sffamily';
      const weight=Number(attr('font-weight')??400)>=600?bs+'bfseries':'';
      lines.push(bs+'node['+opts.join(', ')+'] at '+point(attr('x'),attr('y'))+
        ' {{'+font+weight+' '+texLabel(node.textContent??'')+'}};');
      return;
    }
    switch(kind) {
      case 'line': command=point(attr('x1'),attr('y1'))+' -- '+point(attr('x2'),attr('y2'));break;
      case 'path': command=pathCommands(attr('d'));break;
      case 'polyline':
      case 'polygon': {
        const points=(attr('points')??'').trim().split(/[ ,]+/).map(Number),vertices=[];
        for(let i=0;i+1<points.length;i+=2) vertices.push(point(points[i],points[i+1]));
        command=vertices.join(' -- ')+(kind==='polygon'?' -- cycle':'');break;
      }
      case 'circle':
      case 'ellipse': {
        const rx=attr(kind==='circle'?'r':'rx'),ry=attr(kind==='circle'?'r':'ry');
        command=point(attr('cx'),attr('cy'))+' ellipse [x radius='+dim(rx)+',y radius='+dim(ry)+']';break;
      }
      case 'rect': {
        const x=Number(attr('x')),y=Number(attr('y'));
        if(Number(attr('rx'))>0) opts.push('rounded corners='+dim(attr('rx')));
        command=point(x,y)+' rectangle '+point(x+Number(attr('width')),y+Number(attr('height')));break;
      }
      default: throw Error('Élément du dessin non pris en charge dans l’export TikZ.');
    }
    const stroke=color(attr('stroke')),fill=color(attr('fill')??(kind==='line'?'none':'black'));
    if(!command||stroke==='none'&&fill==='none') return;
    opts.push('draw='+stroke,'fill='+fill);
    if(stroke!=='none') {
      opts.push('line width='+dim(attr('stroke-width')??1));
      if(attr('stroke-linecap')==='round') opts.push('line cap=round');
      if(attr('stroke-linejoin')==='round') opts.push('line join=round');
      const dash=attr('stroke-dasharray');
      if(dash) {
        const sequence=dash.trim().split(/[ ,]+/).map(Number);
        if(sequence.length%2) sequence.push(...sequence);
        if(sequence.every(n=>n>0)) opts.push('dash pattern='+sequence.map((n,i)=>(i%2?'off ':'on ')+dim(n)).join(' '));
      }
      const alpha=opacity*Number(attr('stroke-opacity')??1);
      if(alpha!==1) opts.push('draw opacity='+number(alpha));
    }
    if(fill!=='none') {
      const alpha=opacity*Number(attr('fill-opacity')??1);
      if(alpha!==1) opts.push('fill opacity='+number(alpha));
    }
    lines.push(bs+'path['+opts.join(', ')+'] '+command+';');
  }
  visit(svg);
  return [
    '% Orbital Studio — montage mécanique',
    '% À insérer dans un fichier LaTeX avec '+bs+'usepackage{tikz}, de préférence sous LuaLaTeX ou XeLaTeX.',
    ...[...definitions].sort().map(hex=>bs+'definecolor{Orbital'+hex.toUpperCase()+'}{HTML}{'+hex.toUpperCase()+'}'),
    bs+'begin{tikzpicture}[x=1pt,y=-1pt]',
    ...lines,bs+'end{tikzpicture}',''
  ].join('\n');
}
