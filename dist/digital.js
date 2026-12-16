const binary=(n,width)=>width?n.toString(2).padStart(width,'0'):'';
const letters='ABCDEF';
const chars=s=>[...s];
const gray=n=>Array.from({length:2**n},(_,i)=>binary(i^(i>>1),n));
const invert=a=>a==='X'?'X':String(1-Number(a));
function combine(op,a,b){
  if(op==='&'&&(a==='0'||b==='0')) return '0';
  if(op==='|'&&(a==='1'||b==='1')) return '1';
  if(a==='X'||b==='X') return 'X';
  return op==='^'?String(Number(a!==b)):a;
}

// Parse a restricted Boolean grammar. The drawing and text use the same evaluator.
function parse(text){
  const s=text.toUpperCase().replace(/\s/g,'').replace(/¬/g,'!').replace(/∧/g,'&').replace(/∨/g,'|').replace(/⊕/g,'^');
  if(!s||s.length>256) throw Error('Saisir une fonction de 1 à 256 caractères.');
  let pos=0;
  const fail=()=>{throw Error('Expression invalide au caractère '+(pos+1)+'. Utiliser A à F, 0, 1, !, &, ^, | et des parenthèses.');};
  function term(){
    const token=s[pos];
    if(token==='!'){pos++;const child=term();return row=>invert(child(row));}
    if(token==='('){
      pos++;const child=expression(0);
      if(s[pos]!==')') fail();
      pos++;return child;
    }
    if(!token||!'ABCDEF01'.includes(token)) fail();
    pos++;return row=>row[token]??token;
  }
  function expression(level){
    if(level===3) return term();
    const op='|^&'[level];
    let left=expression(level+1);
    while(s[pos]===op){
      pos++;const a=left,b=expression(level+1);
      left=row=>combine(op,a(row),b(row));
    }
    return left;
  }
  const evaluate=expression(0);
  if(pos!==s.length) fail();
  return {evaluate,vars:chars(letters).filter(v=>s.includes(v))};
}

// Enumerate cubes, then choose a cover by term count and literal count (up to 4 inputs).
function minimize(vars,rows){
  const target=rows.reduce((mask,r,i)=>mask|(r.y<<i),0);
  if(!target) return '0';
  if(target===2**rows.length-1) return '1';
  const cubes=[];
  function generate(j,mask,literals){
    if(!mask) return;
    if(j===vars.length){
      if(!(mask&~target)) cubes.push({mask,text:literals.join(' & '),cost:100+literals.length});
      return;
    }
    generate(j+1,mask,literals);
    for(const bit of ['0','1']){
      const subset=rows.reduce((m,r,i)=>r.bits[j]===bit?m|(1<<i):m,0);
      generate(j+1,mask&subset,[...literals,(bit==='0'?'!':'')+vars[j]]);
    }
  }
  generate(0,2**rows.length-1,[]);
  const memo=new Map([[0,{cost:0,terms:[]}]]);
  function cover(mask){
    if(memo.has(mask)) return memo.get(mask);
    let best={cost:Infinity};
    for(const cube of cubes){
      if(!(cube.mask&(mask&-mask))) continue;
      const rest=cover(mask&~cube.mask),cost=cube.cost+rest.cost;
      if(cost<best.cost) best={cost,terms:[cube.text,...rest.terms]};
    }
    memo.set(mask,best);return best;
  }
  return cover(target).terms.join(' | ');
}
export function logicTable(text){
  const {vars,evaluate}=parse(text),n=vars.length;
  function sample(bits){
    if(bits.length!==n||/[^01X]/.test(bits)) throw Error('Saisir '+n+' niveaux parmi 0, 1 et X.');
    return evaluate(Object.fromEntries(vars.map((v,i)=>[v,bits[i]])));
  }
  const rows=Array.from({length:2**n},(_,i)=>{
    const bits=binary(i,n);
    return {bits,y:Number(sample(bits))};
  });
  const result={vars,rows,sample};
  if(n<=4){
    const split=Math.floor(n/2),lines=gray(split),columns=gray(n-split);
    Object.assign(result,{split,lines,columns,reduced:minimize(vars,rows),
      map:lines.map(a=>columns.map(b=>Number(sample(a+b))))});
  }
  return result;
}

export function fromDrawing(d){
  const gates=new Map();
  for(const n of d.nodes){
    const match=/^(?:ec)?(and|or|xor|nand|nor|xnor|not)([2-6])?$/.exec(n.key);
    if(match) gates.set(n.id,{op:match[1],count:match[1]==='not'?1:Number(match[2]||2)});
  }
  if(!gates.size) throw Error('Ajouter des portes logiques à deux à six entrées ou une porte NON.');
  const drivers=new Map(),used=new Set();
  for(const {a,b} of d.links){
    const ga=gates.get(a.id),gb=gates.get(b.id);
    if(!ga&&!gb) continue;
    if(!ga||!gb||(a.port===ga.count)===(b.port===gb.count)) throw Error('Relier directement une sortie de porte à une entrée de porte.');
    const [src,dst]=a.port===ga.count?[a,b]:[b,a],key=dst.id+':'+dst.port;
    if(drivers.has(key)) throw Error('Entrée pilotée plusieurs fois.');
    drivers.set(key,src.id);used.add(src.id);
  }
  const sinks=[...gates.keys()].filter(k=>!used.has(k));
  if(sinks.length!==1||gates.size>32) throw Error('Prévoir un réseau sans boucle de 32 portes au plus avec une sortie unique.');
  const names=[],seen=new Set(),memo=new Map();
  function visit(id){
    if(memo.has(id)) return memo.get(id);
    if(seen.has(id)) throw Error('Boucle combinatoire détectée.');
    seen.add(id);
    const {op,count}=gates.get(id),args=[];
    for(let i=0;i<count;i++){
      const key=id+':'+i;
      if(drivers.has(key)) args.push(visit(drivers.get(key)));
      else{
        if(names.length>=6) throw Error('Six entrées libres au maximum.');
        const letter=letters[names.length];
        names.push(letter+' = '+op.toUpperCase()+' nº '+([...gates.keys()].indexOf(id)+1)+', entrée '+(i+1));
        args.push(letter);
      }
    }
    const sign=op.includes('xor')?'^':op.includes('and')?'&':'|';
    const value=(['not','nor','nand','xnor'].includes(op)?'!':'')+'('+args.join(sign)+')';
    if(value.length>256) throw Error('Expression développée trop longue.');
    memo.set(id,value);return value;
  }
  const text=visit(sinks[0]);
  if(seen.size!==gates.size) throw Error('Réseau déconnecté ou boucle.');
  return {text,names};
}

export function sequence(kind,bits,data,reset,period,delay,k=''){
  if(!['up','down','shift','d','t','jk'].includes(kind)||!Number.isInteger(bits)||bits<1||bits>8)
    throw Error('Choisir un circuit et une largeur entre 1 et 8 bits.');
  if(!Number.isFinite(period)||!Number.isFinite(delay)||period<=0||delay<0||delay>=period/2)
    throw Error('La période doit être positive et le retard compris entre zéro et une demi-période exclue.');
  if(!/^[01X]{1,32}$/.test(reset)||[data,...(kind==='jk'?[k]:[])].some(s=>s.length!==reset.length||/[^01X]/.test(s)))
    throw Error('Prévoir de 1 à 32 cycles et autant de niveaux 0, 1 ou X sur chaque ligne.');
  const width=['d','t','jk'].includes(kind)?1:bits,zero='0'.repeat(width),mod=2**width;
  let q=zero;
  return chars(reset).map((r,i)=>{
    const a=data[i],edge=(i+.5)*period;
    let next;
    if(kind==='shift') next=q.slice(1)+a;
    else if(kind==='d') next=a;
    else if(kind==='t') next=combine('^',a,q);
    else if(kind==='jk'){
      const possibilities=s=>s==='X'?['0','1']:[s];
      const states=possibilities(q).map(b=>b==='0'?a:invert(k[i]));
      next=states.every(b=>b===states[0])?states[0]:'X';
    }else next=q.includes('X')?'X'.repeat(width):binary((parseInt(q,2)+mod+(kind==='up'?1:-1))%mod,width);
    q=r==='1'?zero:r==='X'?next.replace(/1/g,'X'):next;
    return {edge,time:edge+delay,q};
  });
}

export function convert(bits,ref,input,code){
  if(!Number.isInteger(bits)||bits<1||bits>16||!Number.isFinite(ref)||ref<=0||!Number.isFinite(input)||
    !Number.isInteger(code)||code<0||code>=2**bits) throw Error('Vérifier la référence positive, la tension, les bits (1 à 16) et le code entier entre 0 et '+(2**bits-1)+'.');
  const step=ref/2**bits,adc=Math.min(2**bits-1,Math.max(0,Math.floor(input/step)));
  return {step,adc,word:binary(adc,bits),dac:code*step,restored:adc*step,clipped:input<0||input>=ref};
}

function grid(caption,headers,rows,marked=-1){
  const cell=v=>'<th scope="col">'+v+'</th>';
  return '<table><caption>'+caption+'</caption><thead><tr>'+headers.map(cell).join('')+'</tr></thead><tbody>'+
    rows.map((row,i)=>'<tr'+(i===marked?' class="chosen"':'')+'>'+row.map(v=>'<td'+(v===1?' class="high"':'')+'>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}

function timing(rows,signals,period){
  const width=rows[0].q.length,n=rows.length,step=64,w=80+step*n;
  const h=46+(signals.length+width+1)*36;
  let svg='<svg role="img" aria-label="Chronogramme en nanosecondes" width="'+w+'" height="'+h+'" style="background:white;font:13px sans-serif;fill:#22334a">';
  const x=t=>60+t/period*step;
  for(let i=0;i<=n;i++){
    const u=x(i*period);
    svg+='<path stroke="#d4dfe8" d="M'+u+' 6V'+(h-28)+'"/><text x="'+u+'" y="'+(h-9)+'" text-anchor="middle">'+Number((i*period).toPrecision(4))+'</text>';
  }
  let y=10;
  function line(label,values,times,color){
    svg+='<text x="6" y="'+(y+16)+'">'+label+'</text>';
    let prev;
    values.forEach((v,i)=>{
      const start=x(times[i]),end=x(times[i+1]??n*period),level=y+(v==='1'?0:v==='0'?22:11);
      svg+='<path fill="none" stroke="'+color+'" stroke-width="2" d="M'+start+' '+(prev??level)+'V'+level+'H'+end+'"/>';
      if(v==='X') svg+='<text fill="#9d3120" x="'+(start+6)+'" y="'+(y+10)+'">X</text>';
      prev=level;
    });
    y+=36;
  }
  line('CLK',chars('01'.repeat(n)),Array.from({length:2*n},(_,i)=>i*period/2),'#426079');
  for(const [name,values] of signals) line(name,chars(values),rows.map((_,i)=>i*period),'#075f9e');
  for(let b=0;b<width;b++) line('Q'+b,['0',...rows.map(r=>r.q[width-1-b])],[0,...rows.map(r=>r.time)],'#ad490c');
  return svg+'<text x="8" y="'+(h-9)+'">t (ns)</text></svg>';
}

export function digitalDialog(d,modal,byId){
  const options=items=>items.map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('');
  const input=(key,title,value,type='text')=>'<label>'+title+'<input id="dg'+key+'" type="'+type+'" value="'+value+'" '+(type==='number'?'step="any"':'maxlength="256"')+'></label>';
  const num=(key,title,value)=>input(key,title,value,'number');
  const examples=[
    ['A&B | A&C | B&C','Majorité à trois entrées'],['A&B','ET'],['A|B','OU'],['!A','NON'],['A^B','OU exclusif'],
    ['!(A&B)','NON-ET'],['!(A|B)','NON-OU'],['!(A^B)','Équivalence'],
    ['!C&A | C&B','Multiplexeur 2 vers 1 · C sélectionne B'],
    ['!E&!F&A | !E&F&B | E&!F&C | E&F&D','Multiplexeur 4 vers 1 · sélection EF'],
    ...['!A&!B','!A&B','A&!B','A&B'].map((s,i)=>[s,'Décodeur 2 vers 4 · sortie Y'+i])
  ];
  modal('Électronique numérique','<div class="scope-panel digital-panel">'+
    '<label>Étude<select id="dgMode">'+options([['logic','Portes, table de vérité et Karnaugh'],['seq','Bascules, registres et compteurs'],['conv','Conversion CAN et CNA']])+'</select></label>'+
    '<section id="dglogic"><div class="scope-controls"><label>Exemple<select id="dgExample">'+options(examples.map((e,i)=>[i,e[1]]))+'<option value="custom">Expression libre</option></select></label>'+
    '<div class="simulation-keys"><button type="button" id="dgRead">Lire les portes du dessin</button></div></div>'+
    '<p id="dgNames"></p><label>Fonction Y<input id="dgExpr" maxlength="256"></label>'+
    '<p>Entrées A à F. Priorité décroissante des opérateurs avec ! (NON), &amp; (ET), ^ (OU exclusif), | (OU). Parenthèses admises.</p>'+
    '<div class="scope-controls">'+input('Sample','Niveaux testés dans l’ordre alphabétique','101')+'</div></section>'+
    '<section id="dgseq" hidden><div class="scope-controls"><label>Circuit<select id="dgKind">'+
    options([['up','Compteur croissant'],['down','Décompteur'],['shift','Registre à décalage gauche'],['d','Bascule D'],['t','Bascule T'],['jk','Bascule JK']])+'</select></label>'+
    num('Bits','Largeur (bits)',2)+num('Period','Période (ns)',10)+num('Delay','Retard de Q (ns)',2)+'</div>'+
    '<div class="scope-controls">'+input('Reset','Remise à zéro','00000100')+input('Data','Donnée','10110100')+input('K','K','01001001')+'</div>'+
    '<p>Un caractère par cycle (0, 1 ou X). État initial nul, remise à zéro prioritaire au front montant. Q0 est le bit faible. Les données entrent par Q0.</p></section>'+
    '<section id="dgconv" hidden><div class="scope-controls">'+num('Resolution','Résolution (bits)',8)+num('Ref','Référence (V)',5)+num('Vin','Entrée CAN (V)',2.6)+num('Code','Code CNA (décimal)',128)+'</div>'+
    '<p>Conversion idéale unipolaire. Le CAN arrondit vers le bas et sature aux bornes. Le CNA multiplie le code par le pas.</p></section>'+
    '<p id="dgInfo" aria-live="polite"></p><div id="dgOutput"></div>'+
    '<p>Logique positive · 0 bas, 1 haut, X indéterminé. Les essais sont temporaires. Seule la lecture des portes utilise le câblage du dessin.</p></div>',null);
  const el=k=>byId('dg'+k),val=k=>el(k).value.trim(),number=k=>el(k).valueAsNumber;
  const dialog=byId('dialog'),info=el('Info'),out=el('Output');
  dialog.classList.add('scope-dialog');
  dialog.addEventListener('close',()=>dialog.classList.remove('scope-dialog'),{once:true});
  const field=(k,visible)=>el(k).parentElement.hidden=!visible;
  function render(){
    out.replaceChildren();info.textContent='';
    const mode=val('Mode');
    for(const m of ['logic','seq','conv']) el(m).hidden=m!==mode;
    try{
      if(mode==='logic'){
        const t=logicTable(val('Expr')),bits=val('Sample').toUpperCase(),names=t.vars.join('');
        const match=bits.length===names.length&&!/[^01X]/.test(bits);
        info.textContent=(match?(names||'Constante')+' '+bits+' → Y = '+t.sample(bits):'Essai · saisir '+names.length+' niveaux pour '+names)+
          (t.map?' · Forme réduite Y = '+t.reduced:' · Karnaugh disponible jusqu’à quatre entrées.');
        const truth=grid('Table de vérité',[...t.vars,'Y'],t.rows.map(r=>[...r.bits,r.y]),t.rows.findIndex(r=>r.bits===bits));
        const map=t.map?grid('Karnaugh · ordre Gray',[names.slice(0,t.split)+' / '+names.slice(t.split),...t.columns],t.map.map((row,i)=>[t.lines[i],...row])):'';
        out.innerHTML='<div class="dg-pair">'+truth+map+'</div>';
      }else if(mode==='seq'){
        const kind=val('Kind'),counter=['up','down'].includes(kind),jk=kind==='jk';
        field('Bits',counter||kind==='shift');field('Data',!counter);field('K',jk);
        const reset=val('Reset').toUpperCase(),data=counter?'0'.repeat(reset.length):val('Data').toUpperCase(),k=val('K').toUpperCase();
        const period=number('Period'),rows=sequence(kind,counter||kind==='shift'?number('Bits'):1,data,reset,period,number('Delay'),k);
        const signals=[['Reset',reset]];
        if(!counter) signals.push([jk?'J':kind==='t'?'T':'D',data]);
        if(jk) signals.push(['K',k]);
        info.textContent='Q après chaque front et retard · '+rows.map(r=>r.q).join(' → ');
        out.innerHTML=timing(rows,signals,period)+grid('États stabilisés',['Front (ns)','Sortie (ns)','Q'],rows.map(r=>[Number(r.edge.toPrecision(6)),Number(r.time.toPrecision(6)),r.q]));
      }else{
        const r=convert(number('Resolution'),number('Ref'),number('Vin'),number('Code'));
        const volts=x=>String(Number(x.toPrecision(8))).replace('.',',')+' V';
        info.textContent='Pas = '+volts(r.step)+(r.clipped?' · CAN en saturation':'');
        out.innerHTML=grid('Conversions',['Grandeur','Résultat'],[['Code CAN',r.adc],['Mot binaire',r.word],['Tension reconstruite',volts(r.restored)],['Sortie CNA indépendante',volts(r.dac)]]);
      }
    }catch(error){info.textContent=error.message;}
  }
  function load(text,names=[]){
    el('Expr').value=text;el('Names').textContent=names.join(' · ');
    el('Sample').value='0'.repeat(logicTable(text).vars.length);render();
  }
  byId('dialogBody').querySelector('.digital-panel').oninput=e=>{
    if(e.target===el('Example')&&val('Example')!=='custom') return load(examples[Number(val('Example'))][0]);
    if(e.target===el('Expr')){el('Example').value='custom';el('Names').textContent='';}
    render();
  };
  el('Read').onclick=()=>{
    try{
      const {text,names}=fromDrawing(d);
      el('Example').value='custom';load(text,names);
    }catch(error){out.replaceChildren();info.textContent=error.message;}
  };
  el('Expr').value=examples[0][0];render();
}
