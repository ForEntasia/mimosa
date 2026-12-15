import {chromatogram,rfValue,calibrateArea,windowMeasurement} from './chromatography.js';
import {spectralBlocks,readJcamp} from './jcamp.js';
import {systematicName} from './nomenclature.js';
import {ketohexoses,ketoseViews,furanoseToFischer,aldohexoses,sugarPattern,readFischer,openSugar,fischerDrawing,haworthDrawing,pyranoseGraph} from './carbohydrates.js';
import {infraredBands} from './infrared.js';
import {svg,spatialSvg} from './render.js';
import {dataPairs,kineticStudy,gasIsotherms,solutionCurve,solutionMeasurements,activityLog,isotopeEnvelope} from './workbench.js';
import {newmanGroups,newmanFrame,flipChair,geometry3d,chairModel,torsionEnsemble,peptideStructure,polymerNames,polymerRepeat} from './conformations.js';
import {carbonEnvironments,physicalNmr,spectrumInfo,zoneArea,nmrCandidates,correlationPeaks} from './spectral.js';

const format=(n,d=5)=>n.toLocaleString('fr-FR',{maximumSignificantDigits:d});
const colors=['#126c79','#ad3853','#3d62ab','#8b5a16','#664997','#287946'];

function node(name,text='') {
  const el=document.createElement(name);
  if(text) el.textContent=text;
  return el;
}
function table(columns,rows) {
  const root=node('table');root.className='dialog-table';
  const head=node('thead'),body=node('tbody');
  const row=(values,tag)=>{
    const tr=node('tr');
    tr.append(...values.map(t=>node(tag,String(t))));return tr;
  };
  head.append(row(columns,'th'));body.append(...rows.map(r=>row(r,'td')));root.append(head,body);return root;
}
function button(label,action) {
  const b=node('button',label);b.type='button';b.onclick=action;return b;
}
export function plot(series,{xLabel='',yLabel='',reverse=false,sticks=false,zero=false,compact=false}={}) {
  const chart=svg('svg',{viewBox:compact?'0 0 340 275':'0 0 640 275',width:'100%',role:'img','aria-label':`${yLabel} en fonction de ${xLabel}`});
  const all=series.flatMap(s=>s.points);
  if(!all.length) return chart;
  let x0=Infinity,x1=-Infinity,y0=zero||sticks?0:Infinity,y1=-Infinity;
  for(const [x,y] of all) {x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);}
  const left=65,right=compact?312:616,top=14,bottom=222;
  const x=v=>reverse?right-(v-x0)/(x1-x0||1)*(right-left):left+(v-x0)/(x1-x0||1)*(right-left);
  const y=v=>bottom-(v-y0)/(y1-y0||1)*(bottom-top);
  const line=(x1,y1,x2,y2,stroke)=>svg('line',{x1,y1,x2,y2,stroke});
  const label=(x,y,n,anchor='middle')=>svg('text',{x,y,fill:'#233747','font-size':11,'text-anchor':anchor},String(n));
  chart.append(svg('rect',{width:640,height:275,fill:'#fff'}));
  for(let i=0;i<=5;i++) {
    const xv=x0+(x1-x0)*i/5,yv=y0+(y1-y0)*i/5;
    chart.append(line(x(xv),top,x(xv),bottom,'#e1e9ee'),line(left,y(yv),right,y(yv),'#e1e9ee'),
      label(x(xv),bottom+16,format(xv,4)),label(left-6,y(yv)+4,format(yv,4),'end'));
  }
  chart.append(line(left,bottom,right,bottom,'#60798b'),line(left,top,left,bottom,'#60798b'),
    label((left+right)/2,260,xLabel),svg('text',{x:13,y:123,transform:'rotate(-90 13 123)','text-anchor':'middle',fill:'#233747','font-size':11},yLabel));
  for(const [index,s] of series.entries()) {
    const color=s.color??colors[index%colors.length];
    for(const part of s.segments??[s.points]) {
      if(s.guide) chart.append(svg('line',{x1:x(part[0][0]),y1:top,x2:x(part[0][0]),y2:bottom,stroke:color,'stroke-dasharray':'5 4'}));
      else if(sticks) for(const [X,Y] of part) chart.append(svg('line',{x1:x(X),x2:x(X),y1:y(0),y2:y(Y),stroke:color,'stroke-width':2}));
      else if(s.dots||part.length===1) for(const [X,Y] of part) chart.append(svg('circle',{cx:x(X),cy:y(Y),r:s.ring?6:3,fill:s.ring?'none':color,stroke:s.ring?color:'none','stroke-width':2}));
      else {
        const density=Math.ceil(part.length/1800),thin=[];
        for(let i=0;i<part.length;i+=density) {
          const batch=part.slice(i,i+density);
          let lo=0,hi=0;
          for(let j=1;j<batch.length;j++) {if(batch[j][1]<batch[lo][1]) lo=j;if(batch[j][1]>batch[hi][1]) hi=j;}
          if(lo===hi) thin.push(batch[lo]);
          else thin.push(batch[Math.min(lo,hi)],batch[Math.max(lo,hi)]);
        }
        chart.append(svg('polyline',{points:thin.map(([X,Y])=>`${x(X)},${y(Y)}`).join(' '),fill:'none',stroke:color,'stroke-width':2}));
      }
    }
  }
  const wrap=node('div');wrap.className='chemistry-plot';wrap.append(chart);return wrap;
}
function legend(series) {
  const note=node('div');note.className='workbench-legend';
  for(const [i,s] of series.entries()) {
    const label=node('span',s.label),swatch=node('i');
    swatch.style.background=s.color??colors[i%colors.length];label.prepend(swatch);note.append(label);
  }
  return note;
}

export function workbenchViews(api) {
  const {modal,body,close,download,source,insert,preview,selection,documentSource}=api;
  function form(title,fields,submit) {
    modal(title,fields,data=>{submit(data);return false;},'Calculer');
  }
  function show(title,description,nodes) {
    modal(title,'',null);
    if(description) body().append(node('p',description));
    body().append(...nodes);
  }
  const listPk=text=>text.trim().split(/[;\s]+/).filter(Boolean).map(s=>Number(s.replace(',','.')));
  const field=(title,key,value,extra='')=>`<label>${title}<input name="${key}" value="${value}" ${extra} required></label>`;
  const csvButton=(label,head,rows)=>button(label,()=>download([head,...rows].map(row=>row.join(';')).join('\n'),'csv','text/csv;charset=utf-8'));

  function instruments() {
    modal('Analyses instrumentales',`
      <p class="muted">Une fiche par mesure. Calcule puis enregistre la fiche JSON avant de fermer. Le dessin reste indépendant.</p>
      <label>Reprendre une fiche<input type="file" id="instrumentFile" accept=".json,application/json"></label>
      <div class="instrument-grid">
        <label>Échantillon<input name="sample" required maxlength="100"></label>
        <label>Date de mesure<input type="date" name="date" required></label>
      </div>
      <label>Mesure<select name="method"><option value="tlc">CCM · rapport frontal</option><option value="chrom">Chromatogramme · aire</option><option value="mass">Motif isotopique mesuré</option></select></label>
      <div data-method="tlc" class="instrument-grid">
        <label>Dépôt (mm)<input name="deposit" inputmode="decimal"></label>
        <label>Front (mm)<input name="front" inputmode="decimal"></label>
        <label>Centre de la tache (mm)<input name="center" inputmode="decimal"></label>
      </div>
      <div data-method="chrom">
        <label>Trace brute · temps (min) ; signal<textarea name="raw" maxlength="500000" rows="5"></textarea></label>
        <div class="instrument-grid">
          <label>Début (min)<input name="from" inputmode="decimal"></label>
          <label>Fin (min)<input name="to" inputmode="decimal"></label>
        </div>
        <label>Fond<select name="background"><option value="linear">Soustraire la droite des extrémités</option><option value="zero">Garder le signal brut</option></select></label>
        <label>Étalons facultatifs · concentration (mg/L) ; aire<textarea name="standards" maxlength="500000" rows="3"></textarea></label>
        <p class="muted">Utilise le même fond et la même fenêtre pour les étalons. Un couple par ligne.</p>
      </div>
      <div data-method="mass"><label>Pics mesurés · m/z ; intensité (un couple par ligne)<textarea name="pattern" maxlength="500000" rows="5"></textarea></label></div>
      <label>Annotation de la tache, de la fenêtre ou du motif<textarea name="note" rows="2" maxlength="2000"></textarea></label>
      <div class="spectral-actions" id="instrumentActions"></div>
      <div id="instrumentResult" aria-live="polite"></div>`,()=>{
        const record=Object.fromEntries(fields.map(f=>[f.name,f.value]));
        if(!record.sample.trim()) throw Error('Indique un échantillon.');
        render(record);
        history.splice(cursor+1);
        history.push(record);
        if(history.length>30) history.shift();
        cursor=history.length-1;
        controls();
        output.scrollIntoView({block:'nearest'});
        return false;
      },'Calculer');
    const root=body(),output=root.querySelector('#instrumentResult'),file=root.querySelector('#instrumentFile');
    root.closest('dialog').classList.add('chemistry-dialog');
    const fields=[...root.querySelectorAll('[name]')],method=root.querySelector('[name=method]');
    const history=[];
    let cursor=-1;
    const undo=button('Annuler le calcul',()=>restore(history[--cursor]));
    const redo=button('Rétablir le calcul',()=>restore(history[++cursor]));
    const save=button('Enregistrer la fiche',()=>download(JSON.stringify({format:'mimosa-instrument-1',record:history[cursor]},null,2),'json','application/json'));
    root.querySelector('#instrumentActions').append(undo,redo,save);
    function controls() {
      undo.disabled=cursor<1;
      redo.disabled=cursor+1>=history.length;
      save.disabled=cursor<0||fields.some(f=>f.value!==history[cursor][f.name]);
      for(const div of root.querySelectorAll('[data-method]')) div.hidden=div.dataset.method!==method.value;
    }
    function restore(record) {
      for(const f of fields) f.value=record[f.name];
      root.querySelector('.form-error')?.remove();
      render(record);
      controls();
    }
    for(const f of fields) f.oninput=()=>{
      root.querySelector('.form-error')?.remove();
      output.replaceChildren();
      controls();
    };
    controls();
    file.onchange=async()=>{
      const selected=file.files[0];
      if(!selected) return;
      try {
        if(selected.size>10000000) throw Error('Fiche trop volumineuse.');
        const {format,record}=JSON.parse(await selected.text());
        if(!root.contains(file)) return;
        if(format!=='mimosa-instrument-1'||fields.some(f=>{
          const copy=f.cloneNode(true);
          if(typeof record?.[f.name]!=='string') return true;
          copy.value=record[f.name];
          return copy.value!==record[f.name]||!copy.checkValidity();
        })||!record.sample.trim()) throw Error('Fiche invalide.');
        render(record);
        history.splice(0,history.length,record);cursor=0;
        for(const f of fields) f.value=record[f.name];
        controls();
      } catch(error) {output.textContent='Lecture impossible. '+error.message;}
      finally {file.value='';}
    };
    function render(r) {
      const nodes=[node('h3',r.sample+' · '+r.date)];
      if(r.method==='tlc') {
        const rf=rfValue(r.deposit,r.front,r.center);
        nodes.push(node('p','Rf = '+format(rf)+(rf<0||rf>1?' · Tache hors du trajet de migration.':'')));
        const plate=svg('svg',{viewBox:'0 0 360 112',width:'100%',role:'img','aria-label':'Position relative de la tache'});
        const lo=Math.min(0,rf),hi=Math.max(1,rf);
        const x=v=>42+276*(v-lo)/(hi-lo);
        plate.append(svg('rect',{x:16,y:24,width:328,height:64,rx:4,fill:'#f2f6f7',stroke:'#758493'}));
        for(const [v,title,y] of [[0,'Dépôt',17],[1,'Front',105]]) {
          plate.append(svg('line',{x1:x(v),x2:x(v),y1:24,y2:88,stroke:'#758493','stroke-dasharray':v?'4 3':'none'}),
            svg('text',{x:x(v),y,'text-anchor':'middle',fill:'currentColor','font-size':12},title));
        }
        plate.append(svg('ellipse',{cx:x(rf),cy:56,rx:7,ry:12,fill:'#126c79'}));
        nodes.push(plate);
      } else if(r.method==='chrom') {
        const points=dataPairs(r.raw);
        const bound=v=>v.trim()?Number(v.replace(',','.')):NaN;
        const a=bound(r.from),b=bound(r.to);
        const m=windowMeasurement(points,a,b,r.background);
        nodes.push(node('p','Aire signée = '+format(m.area)+' signal·min · '+m.peaks.length+' maximum(s) dans la fenêtre.'));
        if(m.unresolved) nodes.push(node('p','Pics non séparés ou résolution indéterminée. Aire globale uniquement.'));
        if(r.standards.trim()) {
          const c=calibrateArea(dataPairs(r.standards),m.area);
          nodes.push(node('p','Concentration = '+format(c.value)+' mg/L'+(c.outside?' · Extrapolation hors gamme.':'')),
            node('p','Aire = '+format(c.slope)+' × concentration + ('+format(c.offset)+')'));
        }
        const series=[{label:'Brut',points},{label:'Après traitement',points:m.corrected}];
        const ys=m.corrected.map(p=>p[1]);
        for(const x of [a,b]) series.push({label:x+' min',points:[[x,Math.min(...ys)],[x,Math.max(...ys)]],color:'#758493'});
        nodes.push(plot(series,{xLabel:'Temps (min)',yLabel:'Signal'}),legend(series));
      } else {
        const points=dataPairs(r.pattern),max=Math.max(...points.map(p=>p[1]));
        if(max<=0||points.some(([x,y],i)=>x<=0||y<0||i&&x===points[i-1][0])) throw Error('Vérifie les masses et les intensités du motif.');
        nodes.push(plot([{points}],{sticks:true,xLabel:'m/z',yLabel:'Intensité'}),
          table(['m/z','Intensité brute','% du maximum'],points.map(([x,y])=>[x,y,format(100*y/max)])));
      }
      nodes.push(node('p',r.note));
      output.replaceChildren(...nodes);
    }
  }

  function chromatography() {
    form('Analyse chromatographique',`
      <label>Technique<select name="technique"><option value="HPLC">HPLC</option><option value="GC">GC</option></select></label>
      <label>Importer un CSV<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" id="chromFile"></label>
      <label>Temps (min) et signal, deux colonnes<textarea name="trace" id="chromTrace" rows="7" required></textarea></label>
      <label>Trace de comparaison (facultative, mêmes unités)<textarea name="reference" rows="3"></textarea></label>
      <label>Ligne de base<select name="baseline"><option value="linear">Droite entre les extrémités</option><option value="zero">Signal déjà corrigé (zéro)</option></select></label>
      ${field('Hauteur minimale du pic (unité du signal)','minimum','0,1')}
      <label>Temps mort tₘ (min, facultatif)<input name="deadTime" inputmode="decimal"></label>
      <p class="muted">Un point par ligne. Séparateur « ; » recommandé. Les pics sont séparés au minimum entre deux maxima retenus.</p>`,data=>{
      const points=dataPairs(data.get('trace')),overlay=data.get('reference')?.trim(),deadTime=data.get('deadTime')?.trim();
      const results=chromatogram(points,{minimum:data.get('minimum'),baseline:data.get('baseline'),deadTime:deadTime||null});
      const technique=data.get('technique');
      const series=[{label:'Signal '+technique,points},{label:'Ligne de base',points:results.baseline,color:'#758493'},
        ...(overlay?[{label:'Comparaison',points:dataPairs(overlay)}]:[])];
      const columns=['tR (min)','Hauteur','Aire (signal·min)','Largeur à mi-hauteur (min)','k','N','Rs','α','Début (min)','Fin (min)'];
      const values=results.peaks.map(p=>[p.time,p.height,p.area,p.width,p.k,p.plates,p.resolution,p.selectivity,p.from,p.to]);
      show('Résultats chromatographiques',results.peaks.length?
        `${results.peaks.length} pic(s). Aire positive par trapèzes après correction de la ligne de base. La largeur à mi-hauteur est renseignée si les deux croisements se trouvent dans le segment du pic. Rs et α sont relatifs au pic précédent.`:
        'Aucun pic intérieur au-dessus du seuil choisi.',[
        plot(series,{xLabel:'Temps (min)',yLabel:'Signal'}),legend(series),
        table(columns,values.map(r=>r.map(v=>v===null?'—':format(v)))),
        csvButton('Exporter les pics',columns,values),
        button('Analyser une autre trace',chromatography)
      ]);
    });
    const input=body().querySelector('#chromFile'),trace=body().querySelector('#chromTrace');
    if(!input||!trace) return;
    input.onchange=async()=>{
      const file=input.files[0];
      if(!file) return;
      if(file.size>500000) {input.setCustomValidity('Le fichier dépasse 500 ko.');input.reportValidity();return;}
      try {trace.value=await file.text();input.setCustomValidity('');}
      catch {input.setCustomValidity('Lecture du fichier impossible.');input.reportValidity();}
    };
  }

  function kinetics() {studyPanel(false);}
  function isotherms() {studyPanel(true);}

  function studyPanel(gas) {
    const title=gas?'Diagramme d’état · isothermes du gaz parfait':'Ajustement cinétique';
    const settings=gas?`
      ${field('Quantité (mol)','moles','1')}
      ${field('Températures (K) séparées par ;','temperatures','300; 450; 600')}
      ${field('Volume minimal (L)','min','10')}
      ${field('Volume maximal (L)','max','50')}`:`
      <label>Modèle<select name="order"><option value="auto">Comparer les trois ordres</option>
      <option value="0">Ordre 0</option><option value="1">Ordre 1</option><option value="2">Ordre 2</option></select></label>
      <label>Temps<select name="time"><option>s</option><option>min</option><option>h</option></select></label>
      <label>Concentration<select name="concentration"><option>mol/L</option><option>mmol/L</option></select></label>
      <label>Début (facultatif)<input name="start" inputmode="decimal"></label>
      <label>Fin (facultative)<input name="end" inputmode="decimal"></label>`;
    form(title,`<div class="solution-grid">${settings}</div>
      ${gas?'<p>États d’équilibre · pV = nRT avec R ≈ 8,314 kPa·L/(mol·K). Le volume est en abscisse, sans évolution temporelle.</p>':
      `<label>Mesures · temps ; concentration<textarea name="pairs" rows="5" required>0;1
1;0,5
2;0,25</textarea></label>
      <p class="muted">Au moins trois mesures dans la plage, bornes incluses. Les unités décrivent les valeurs saisies sans les convertir. Les bornes vides utilisent toute la série.</p>`}
      <div id="studyActions" class="spectral-actions"></div>
      <div id="studyResult" aria-live="polite"></div>
      <p class="muted">Les calculs restent dans cette fenêtre. Exporte les données avant de fermer.</p>`,()=>{
      const record=Object.fromEntries(inputs.map(f=>[f.name,f.value]));
      display(record);
      history.splice(cursor+1);
      history.push(record);
      if(history.length>30) history.shift();
      cursor=history.length-1;
      controls();
      output.scrollIntoView({block:'start'});
    });
    const root=body(),inputs=[...root.querySelectorAll('[name]')],output=root.querySelector('#studyResult');
    root.closest('dialog').classList.add('chemistry-dialog');
    const history=[];
    let cursor=-1;
    const undo=button('Annuler le calcul',()=>restore(--cursor));
    const redo=button('Rétablir le calcul',()=>restore(++cursor));
    root.querySelector('#studyActions').append(undo,redo);
    function controls() {
      undo.disabled=cursor<1;
      redo.disabled=cursor+1>=history.length;
    }
    function restore(i) {
      for(const f of inputs) f.value=history[i][f.name];
      root.querySelector('.form-error')?.remove();
      display(history[i]);
      controls();
    }
    for(const f of inputs) f.oninput=()=>{
      root.querySelector('.form-error')?.remove();
      output.replaceChildren();
    };
    controls();
    function display(r) {
      const decimal=v=>v.trim()?Number(v.replace(',','.')):null;
      const compact=root.clientWidth<520;
      if(gas) {
        const curves=gasIsotherms(decimal(r.moles),listPk(r.temperatures),decimal(r.min),decimal(r.max));
        const series=curves.map(c=>({label:c.temperature+' K',points:c.points}));
        output.replaceChildren(node('h3','Pression calculée · '+r.moles+' mol'),
          plot(series,{xLabel:'Volume (L)',yLabel:'Pression (kPa)',compact,zero:true}),legend(series),
          csvButton('Exporter les isothermes',['Modèle','n (mol)','T (K)','V (L)','p (kPa)'],
            curves.flatMap(c=>c.points.map(([v,p])=>['Gaz parfait',decimal(r.moles),c.temperature,v,p]))));
        return;
      }
      const {time,concentration}=r;
      const study=kineticStudy(dataPairs(r.pairs),{time,concentration,start:decimal(r.start),end:decimal(r.end),
        order:r.order==='auto'?'auto':Number(r.order)});
      const {used,excluded,fit,fits,units,curve,unit}=study;
      const xLabel='Temps ('+time+')',yLabel='Concentration ('+concentration+')';
      const law=['c = c₀ − kt','c = c₀ exp(−kt)','c = 1/(1/c₀ + kt)'][fit.order];
      const series=[{label:'Ordre '+fit.order+' · calcul',points:curve},
        {label:'Mesures retenues',points:used,dots:true,ring:true,color:'#ad3853'}];
      if(excluded.length) series.push({label:'Mesures exclues',points:excluded,dots:true,color:'#77818e'});
      const range=used[0][0]+' à '+used.at(-1)[0]+' '+time;
      const residualLabel='Résidu ('+concentration+')';
      const residuals=[{points:[[used[0][0],0],[used.at(-1)[0],0]],color:'#77818e'},
        {points:fit.residuals,dots:true,color:'#ad3853'}];
      const actions=node('div');
      actions.className='spectral-actions';
      const original=[...used,...excluded].sort((a,b)=>a.line-b.line);
      actions.append(csvButton('Exporter les mesures originales',['Ligne','Saisie','Incluse'],original.map(row=>[row.line,row.raw,used.includes(row)?'oui':'non'])));
      if(excluded.some(row=>row[1]===0)) actions.append(node('p','Les valeurs nulles hors plage ou incompatibles avec ln(c) et 1/c sont exclues.'));
      if(used.some(row=>row[1]===0)) actions.append(node('p','Concentration nulle · seul le modèle d’ordre zéro reste défini.'));
      actions.append(csvButton('Exporter les résidus',[xLabel,'Mesure ('+concentration+')','Calcul ('+concentration+')',residualLabel,'Ordre','k ('+unit+')','c₀ ('+concentration+')'],
        used.map(([t,c],i)=>[t,c,fit.predicted[i][1],fit.residuals[i][1],fit.order,fit.k,fit.initial])),
        csvButton('Exporter la loi intégrée',[xLabel,yLabel,'Ordre','k ('+unit+')'],curve.map(([t,c])=>[t,c,fit.order,fit.k])));
      output.replaceChildren(node('h3','Ordre '+fit.order+' · k = '+format(fit.k,7)+' '+unit),
        node('p',law+' · c₀ ajustée = '+format(fit.initial,7)+' '+concentration+'. '+used.length+' mesures de '+range+'.'),
        node('p',(r.order==='auto'?'Modèle retenu par erreur quadratique moyenne minimale. ':'Ordre choisi manuellement. ')+
          'Régression linéaire de '+['c','ln(c)','1/c'][fit.order]+' en fonction du temps, sans décalage. Un bon ajustement ne démontre pas un mécanisme.'),
        plot(series,{xLabel,yLabel,compact,zero:true}),legend(series),
        table(['Ordre','k ajusté','c₀ ('+concentration+')','RMSE ('+concentration+')'],
          fits.map(f=>[f.order,format(f.k,7)+' '+units[f.order],format(f.initial,7),format(f.rmse,5)])),
        node('h3','Résidus · mesure − calcul'),
        plot(residuals,{xLabel,yLabel:residualLabel,compact,zero:true}),actions);
    }
  }

  function distribution() {solutionPanel('distribution');}
  function titration() {solutionPanel('titration');}
  function nernst() {solutionPanel('redox');}

  function solutionPanel(kind) {
    const titrating=kind==='titration',redox=kind==='redox';
    const title=titrating?'Courbe de titrage':redox?'Potentiel de Nernst':'Distribution acide–base';
    const xLabel=titrating?'Volume de NaOH (mL)':redox?'log₁₀ Q':'pH';
    const yLabel=titrating?'pH':redox?'E (V)':'Fraction (%)';
    const numberField=(label,key,value)=>field(label,key,value,'inputmode="decimal"');
    const pk=field('pKa successifs (séparateur « ; »)','pka',titrating?'4,76':'2,15; 7,20; 12,35');
    const settings=titrating?`
      <p>Neutralisation par NaOH, dilution et autoprotolyse incluses. Modèle idéal · 1 à 5 pKa croissants entre −5 et 25, concentrations ≤ 10 mol/L.</p>
      <label>Acide<select name="model"><option value="strong">HCl · acide fort</option><option value="weak">Acide faible ou polyacide</option></select></label>
      ${pk}
      ${numberField('Volume initial (mL)','va','10')}
      ${numberField('Acide (mol/L)','ca','0,10')}
      ${numberField('Titrant NaOH (mol/L)','cb','0,10')}
      ${numberField('pKe à cette température','pkw','14')}
      ${numberField('Repère · NaOH versé (mL)','marker','10')}`:
      (redox?`
      ${numberField('E° de réduction (V)','standard','0,77')}
      ${numberField('Électrons échangés','n','1')}
      <label>Convention du repère<select name="inputKind"><option value="log">log₁₀ Q</option><option value="ratio">Q (strictement positif)</option></select></label>
      ${numberField('Valeur du repère','marker','1')}`:
      pk+numberField('Repère · pH','marker','7'))+
      numberField(xLabel+' minimum','min',redox?'-3':'0')+numberField(xLabel+' maximum','max',redox?'3':'14');
    const assumptions=redox?
      'Bornes croissantes de log Q, température au-dessus de −273,15 °C et n entier positif. Réduction Ox + n e⁻ → Red. Q = a(Red)/a(Ox), activités sans dimension. E et E° utilisent la même électrode de référence. E = E° − RT ln(Q)/(nF).':
      titrating?'Volumes additifs, NaOH entièrement dissocié. Le pH est obtenu par électroneutralité, en tenant compte de la dilution et de l’autoprotolyse de l’eau.':
      'De 1 à 5 pKa croissants, pKa et pH entre −5 et 25. Chaque espèce correspond au nombre de protons perdus depuis la forme entièrement protonée. La somme des fractions vaut 100 %.';
    const temperature=redox?'E°':titrating?'pKe et, si nécessaire, les pKa':'les pKa';
    const history=[];
    let cursor=-1;
    form(title,`
      <div class="solution-grid">${settings}${numberField('Température (°C)','temp','25')}</div>
      <p class="muted">${assumptions} ${redox?'':'Solution idéale, activités assimilées aux concentrations rapportées à 1 mol/L.'} Renseigne ${temperature} à la température choisie, sans correction automatique.</p>
      <label>Mesures facultatives · ${xLabel} ; ${yLabel}${!redox&&!titrating?' de la forme entièrement protonée':''}<textarea name="measures" rows="2" maxlength="100000" placeholder="Un couple par ligne"></textarea></label>
      <div class="spectral-actions" id="solutionActions"></div>
      <div id="solutionResult" aria-live="polite"></div>
      <p class="muted">Les réglages et mesures restent dans cette fenêtre. Exporte les données avant de fermer.</p>`,()=>{
      const record=Object.fromEntries(inputs.map(input=>[input.name,input.value]));
      display(record);
      history.splice(cursor+1);
      history.push(record);
      if(history.length>30) history.shift();
      cursor=history.length-1;
      controls();
      result.scrollIntoView({block:'nearest'});
    });
    const root=body(),inputs=[...root.querySelectorAll('[name]')],result=root.querySelector('#solutionResult');
    root.closest('dialog').classList.add('chemistry-dialog');
    const undo=button('Annuler le calcul',()=>restore(--cursor));
    const redo=button('Rétablir le calcul',()=>restore(++cursor));
    root.querySelector('#solutionActions').append(undo,redo);
    function controls() {
      if(titrating) {
        const pka=root.querySelector('[name=pka]');
        pka.disabled=root.querySelector('[name=model]').value==='strong';
        pka.parentElement.hidden=pka.disabled;
      }
      undo.disabled=cursor<1;
      redo.disabled=cursor+1>=history.length;
    }
    function restore(i) {
      for(const input of inputs) input.value=history[i][input.name];
      root.querySelector('.form-error')?.remove();
      controls();
      display(history[i]);
    }
    for(const input of inputs) input.oninput=()=>{
      root.querySelector('.form-error')?.remove();
      result.replaceChildren();
      controls();
    };
    controls();
    function display(record) {
      const model=record.model??kind;
      const options={model};
      for(const input of inputs) {
        if(input.disabled||input.tagName!=='INPUT') continue;
        const key=input.name,value=record[key].trim();
        if(!value) throw Error('Paramètre manquant · '+input.parentElement.textContent);
        options[key]=key==='pka'?listPk(value):Number(value.replace(',','.'));
      }
      if(record.inputKind==='ratio') options.marker=activityLog(options.marker);
      const measured=solutionMeasurements(record.measures,model);
      const {rows,at,equivalents}=solutionCurve(options);
      const labels=at.map((_,j)=>titrating?'pH calculé':redox?'Potentiel calculé (V)':
        (j===0?'Forme protonée':j+' H⁺ perdu'+(j===1?'':'s'))+' (%)');
      const series=labels.map((label,j)=>({label,points:rows.map(row=>[row[0],row[j+1]])}));
      const marker=options.marker;
      series.push({label:'Repère',points:[[marker,at[0]]],color:'#67558c',guide:true});
      series.push({label:'Calcul au repère',points:at.map(y=>[marker,y]),dots:true,color:'#193447'});
      if(measured.length) series.push({label:'Mesures saisies',points:measured,dots:true,ring:true,color:'#ce5012'});
      const heading=node('h3',xLabel+' = '+format(marker,7)+' · '+format(options.temp)+' °C');
      const chart=plot(series,{xLabel,yLabel,zero:model==='distribution',compact:root.clientWidth<520});
      const values=table(['Au repère','Valeur calculée'],labels.map((label,i)=>[label,format(at[i],7)]));
      const actions=node('div');
      actions.className='spectral-actions';
      const exportData=(name,origin,columns,data)=>csvButton(name,['Provenance',...columns],data.map(row=>[origin,...row]));
      actions.append(exportData('Exporter les calculs','Calcul · '+title+' · '+options.temp+' °C · '+(redox?'Nernst, quotient d’activités sans dimension':'Solution idéale'),[xLabel,...labels],rows));
      if(measured.length) actions.append(exportData('Exporter les mesures','Mesure saisie',[xLabel,model==='distribution'?labels[0]:yLabel],measured));
      result.replaceChildren(heading,chart,legend(series),values);
      if(titrating) {
        const {ca,va,cb}=options;
        const left=ca*va,right=cb*marker;
        result.append(node('p','Acide initial · '+format(left)+' mmol. NaOH ajouté · '+format(right)+' mmol. Volume total · '+format(va+marker)+' mL.'),
          node('p',model==='strong'?'HCl totalement dissocié. [H₃O⁺] − [OH⁻] = (Ca Va − Cb Vb) / (Va + Vb).':
            'Acide initialement neutre. [H₃O⁺] + [Na⁺] = [OH⁻] + Σ j [Aⱼ], où j compte les protons perdus.'),
          table(['Équivalence','NaOH (mL)','pH calculé'],equivalents.map((v,i)=>[i+1,format(v,7),format(rows.find(row=>row[0]===v)[1],7)])));
      }
      if(redox) result.append(node('p','T = '+format(options.temp+273.15,7)+' K. Q = 1 correspond à E = E°.'));
      result.append(actions);
    }
  }
  function isotopes() {
    const d=source();
    if(!d) return;
    form('Masse et enveloppe isotopique',
      '<label>Adduit<select name="adduct"><option value="neutral">Molécule ou ion dessiné</option><option value="proton">[M+H]⁺</option><option value="deprotonated">[M−H]⁻</option><option value="sodium">[M+Na]⁺</option></select></label>',data=>{
      const r=isotopeEnvelope(d,data.get('adduct'));
      const axis=r.charge?'m/z':'Masse (Da)';
      show('Enveloppe isotopique',`${r.label} · Pics regroupés par nombre de masse. Les positions sont les barycentres des contributions isotopiques du groupe.`,[
        plot([{points:r.peaks.map(p=>[p.mz,p.relative])}],{xLabel:axis,yLabel:'Intensité relative (%)',sticks:true}),
        table(['Décalage',axis,'Intensité relative (%)'],r.peaks.map(p=>[p.shift,p.mz.toFixed(5),format(p.relative)])),
        csvButton('Exporter les pics',['decalage','masse_ou_mz','intensite_relative'],r.peaks.map(p=>[p.shift,p.mz,p.relative]))
      ]);
    });
  }
  function spectrum() {
    form('Importer des points spectraux',`<label>Type de spectre<select name="kind"><option value="auto">Auto (JCAMP-DX avec unités)</option><option value="ir">IR · transmittance</option><option value="absorbance">IR · absorbance</option><option value="nmr">RMN · intensité</option><option value="ms">Spectrométrie de masse</option></select></label>
      <label>Noyau pour les candidats RMN<select name="nucleus"><option value="">Non précisé</option><option value="H">¹H</option><option value="C">¹³C</option></select></label>
      <p class="muted">Pour un CSV, précise le type. Utilise des cm⁻¹ en IR ou des ppm en RMN. Les en-têtes CSV ne servent pas à convertir les unités.</p>
      <label>Deux colonnes (CSV/TSV) ou texte JCAMP-DX<textarea name="points" rows="8"></textarea></label>
      <label>Ou charger un fichier CSV, TSV ou JCAMP-DX<input name="spectralFile" type="file" accept=".csv,.tsv,.txt,.dx,.jdx,.jcamp,text/csv,text/plain"></label>
      <label>Bloc JCAMP-DX (nº à partir de 1)<input type="number" name="block" min="1" value="1"></label>
      <label>Proéminence minimale (% de l’amplitude)<input type="number" name="threshold" min="0" max="100" step="any" value="2"></label>
      <label>Maximum de pics détectés<input type="number" name="limit" min="1" max="2000" value="30"></label>
      <label>Deuxième série à superposer (facultative)<textarea name="comparison" rows="4"></textarea></label>`,data=>{
      const file=data.get('spectralFile'),text=data.get('points').trim(),kind=data.get('kind'),extra=data.get('comparison').trim();
      const display=input=>{
        const parse=t=>/^\s*(?:\$\$[^\n]*\n\s*)*##/m.test(t)?readJcamp(t):{points:dataPairs(t)};
        const blocks=spectralBlocks(input),index=Number(data.get('block')||1)-1;
        if(!blocks[index]) throw Error('Choisir un bloc entre 1 et '+blocks.length);
        const raw=parse(blocks[index]),{points}=raw,info=spectrumInfo(raw,kind,{limit:Number(data.get('limit')||30),minimum:Number(data.get('threshold')||2)/100});
        const {type,x,y,peaks,origin,label,warning}=info;
        const nucleus=data.get('nucleus'),nmr=type==='nmr',ir=type==='ir'||type==='absorbance';
        const technique=nmr?label+(nucleus==='H'?' ¹H':nucleus==='C'?' ¹³C':''):label;
        const series=[{label:raw.title||'Spectre 1',points,segments:info.segments,dots:raw.peakTable},
          {label:'Pics du spectre 1',points:peaks.map(p=>[p.x,p.y]),dots:true,color:'#ad3853'}];
        let comparisonWarning='';
        if(extra) {
          const second=parse(extra),other=spectrumInfo(second,kind);
          if(type!==other.type||y!==other.y) throw Error('Superposition impossible. Vérifie les unités et les ordonnées.');
          if(other.warning) comparisonWarning='Deuxième série · '+other.warning;
          series.push({label:second.title||'Spectre 2',points:second.points,segments:other.segments,dots:second.peakTable});
        }
        const doc=documentSource();
        const candidates=ir?infraredBands(doc):nmr&&nucleus?nmrCandidates(doc,nucleus):[];
        const assigned=(lo,hi)=>candidates.filter(g=>g.lo<=hi&&g.hi>=lo).map(g=>g.label).join(' · ')||'—';
        const plotBox=node('div'),direction=node('p'),controls=node('div');
        let reverse=info.reverse;
        function redraw() {
          direction.textContent='Axe horizontal '+(reverse?'décroissant':'croissant')+' · '+x+' · '+y;
          plotBox.replaceChildren(plot(series,{xLabel:x,yLabel:y,reverse}));
        }
        redraw();
        controls.className='spectral-actions';
        const metadata=[origin,technique,warning];
        const headers=['Provenance','Technique','Réserves'];
        const exportRows=(title,columns,rows)=>button(title,()=>{
          const cell=v=>typeof v==='number'?v:'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
          const csv=[columns,...rows()].map(row=>row.map(cell).join(';')).join('\n');
          download(csv,'csv','text/csv;charset=utf-8');
        });
        controls.append(button('Inverser l’axe',()=>{reverse=!reverse;redraw();}));
        if(nmr&&candidates.length) controls.append(exportRows('Prévisions RMN',['Site et motif','Estimation (ppm)','Borne basse','Borne haute'],()=>candidates.map(g=>[g.label,g.ppm,g.lo,g.hi])));
        if(peaks.length) controls.append(exportRows('Exporter les extrema',[...headers,x,y,'Candidats estimés'],
          ()=>peaks.map(p=>[...metadata,p.x,p.y,assigned(p.x,p.x)])));
        const notes=[origin+' · '+technique+' · bloc '+(index+1)+'/'+blocks.length+' · '+points.length+' points source. Tracé continu réduit par extrema au-delà de 1 800 points par segment. Calculs sur les points importés.',warning,
          raw.peakTable?'Liste de pics fournie, sans courbe continue.':'Extrema indicatifs · '+info.discarded+' candidats écartés par le plafond.',
          extra?'Les analyses portent sur la première série.':'',comparisonWarning,
          nmr?'Aucun multiplet déduit. '+(nucleus?'Les candidats sont les déplacements approximatifs des groupes carbonés du dessin.':'Choisis un noyau à l’import pour rechercher les groupes carbonés.'):'',
          ir?'Plusieurs bandes du dessin peuvent convenir à une même zone.':'',
          'Les zones restent dans cette fenêtre. Exporte-les avant de fermer.'].filter(Boolean).join(' ');
        show('Spectre importé',notes,[direction,plotBox,legend(series),controls]);
        body().closest('dialog').classList.add('chemistry-dialog');
        const integrate=nmr&&!raw.peakTable&&!(raw.samples>points.length);
        const zones=[],output=node('div'),message=node('p'),formRow=node('div');
        formRow.className='spectral-actions';
        message.setAttribute('role','status');
        const inputField=(name,text)=>{
          const field=node('label',text),input=node('input');
          input.name=name;input.maxLength=120;
          field.append(input);formRow.append(field);return input;
        };
        const left=inputField('zoneStart','De'),right=inputField('zoneEnd','À'),note=inputField('annotation','Annotation');
        left.inputMode=right.inputMode='decimal';
        const columns=['Début · '+x,'Fin · '+x,'Groupes candidats estimés','Annotation',
          ...(integrate?['Aire · intensité × ppm','Rapport à la première zone']:[])];
        function zoneRows() {
          return zones.map(z=>[z.lo,z.hi,assigned(z.lo,z.hi),z.note,
            ...(integrate?[z.area,zones[0].area?z.area/zones[0].area:'—']:[])]);
        }
        output.className='property-table';
        function refresh() {
          output.replaceChildren();
          if(!zones.length) return;
          output.append(table(columns,zoneRows().map(row=>row.map(v=>typeof v==='number'?format(v):v))),
            button('Retirer la dernière zone',()=>{zones.pop();refresh();}),
            exportRows('Exporter les zones',[...headers,'Ordonnée',...columns],()=>zoneRows().map(row=>[...metadata,y,...row])));
        }
        formRow.append(button('Ajouter la zone',()=>{
          const value=input=>input.value.trim()?Number(input.value.replace(',','.')):NaN;
          const a=value(left),b=value(right),lo=Math.min(a,b),hi=Math.max(a,b);
          if(!(lo<hi&&lo>=points[0][0]&&hi<=points.at(-1)[0])) {
            message.textContent='Choisis deux bornes distinctes dans la première série.';return;
          }
          zones.push({lo,hi,note:note.value,area:integrate?zoneArea(points,lo,hi):null});
          note.value='';message.textContent='';refresh();
        }));
        body().append(node('h3','Zones du spectre 1'));
        if(nmr) body().append(node('p',integrate?
          'Aire signée par trapèzes, ligne de base supposée nulle. Le rapport dépend des bornes et du chevauchement des signaux.':
          'Intégration indisponible sans trace continue.'));
        body().append(formRow,message,output);
        if(!peaks.length) {body().append(node('p','Aucun extremum détecté.'));return;}
        const list=node('div');list.className='property-table';
        const shown=peaks.slice(0,30);
        const rows=table([x,y,'Groupes candidats estimés','Zone'],shown.map(p=>[format(p.x),format(p.y),assigned(p.x,p.x)]));
        shown.forEach((p,i)=>{
          const cell=node('td');
          cell.append(button('Centrer',()=>{
            const radius=ir?30:nmr?(nucleus==='C'?5:.2):(points.at(-1)[0]-points[0][0])/50;
            left.value=String(Math.max(points[0][0],Number((p.x-radius).toPrecision(12))));
            right.value=String(Math.min(points.at(-1)[0],Number((p.x+radius).toPrecision(12))));
            left.focus();
            message.textContent='Bornes proposées autour de '+format(p.x)+'. Ajuste-les avant validation.';
          }));
          rows.tBodies[0].rows[i].append(cell);
        });
        list.append(rows);
        body().append(node('h3','Pics · '+shown.length+' sur '+peaks.length),list);
      };
      if(text) display(text);
      else if(file?.size) {
        if(file.size>2000000) throw Error('Fichier de 2 Mo au maximum.');
        file.text().then(display).catch(error=>show('Import spectral impossible',error.message,[]));
      } else throw Error('Colle les données ou sélectionne un fichier.');
    });
  }
  function nmr2d() {
    form('Carte de corrélations RMN 2D',`<label>Expérience<select name="kind"><option>COSY</option><option>HSQC</option><option>HMBC</option></select></label>
      <label>Pics F2 ; F1 ; intensité ; attribution (les deux derniers champs sont facultatifs)
      <textarea name="data" rows="8" required placeholder="F2;F1;intensité;attribution&#10;3,9;1,4;10;Hₐ / Hᵦ"></textarea></label>`,data=>{
      const points=correlationPeaks(data.get('data')),kind=data.get('kind');
      const max=Math.max(1,...points.map(p=>Math.abs(p.intensity)));
      let xlo=Math.min(...points.map(p=>p.x)),xhi=Math.max(...points.map(p=>p.x)),
        ylo=Math.min(...points.map(p=>p.y)),yhi=Math.max(...points.map(p=>p.y));
      const dx=(xhi-xlo||1)*.07,dy=(yhi-ylo||1)*.07;
      xlo-=dx;xhi+=dx;ylo-=dy;yhi+=dy;
      const x=n=>570-(n-xlo)/(xhi-xlo)*500,y=n=>28+(n-ylo)/(yhi-ylo)*315;
      const canvas=svg('svg',{viewBox:'0 0 640 405',width:'100%',role:'img','aria-label':'Carte '+kind});
      canvas.append(svg('rect',{width:640,height:405,fill:'white'}));
      for(let i=0;i<=5;i++) {
        const xv=xlo+(xhi-xlo)*i/5,yv=ylo+(yhi-ylo)*i/5;
        canvas.append(svg('line',{x1:x(xv),x2:x(xv),y1:28,y2:343,stroke:'#e1e9ee'}),
          svg('line',{x1:70,x2:570,y1:y(yv),y2:y(yv),stroke:'#e1e9ee'}),
          svg('text',{x:x(xv),y:361,'text-anchor':'middle','font-size':11,fill:'#233747'},format(xv,4)),
          svg('text',{x:63,y:y(yv)+4,'text-anchor':'end','font-size':11,fill:'#233747'},format(yv,4)));
      }
      canvas.append(svg('text',{x:320,y:389,'text-anchor':'middle','font-size':13,fill:'#233747'},'F2 · ¹H (ppm)'),
        svg('text',{x:17,y:186,transform:'rotate(-90 17 186)','text-anchor':'middle','font-size':13,fill:'#233747'},`F1 · ${kind==='COSY'?'¹H':'¹³C'} (ppm)`));
      const detail=node('p','Clique sur un pic pour lire ou modifier son attribution.');
      const markerList=[];
      const attribution=node('input');attribution.type='text';attribution.maxLength=120;attribution.setAttribute('aria-label','Attribution du pic actif');
      const molecule=documentSource();
      const sites=[1,2].map(n=>{
        const list=node('select');list.setAttribute('aria-label','Site '+n);
        list.add(new Option('Site '+n,''));
        molecule.atoms.forEach((a,i)=>list.add(new Option(a.el+' · '+(i+1)+(a.map?' (carte '+a.map+')':''),a.id)));
        return list;
      });
      const linkStatus=node('p','');
      let active=null;
      function choose(index) {
        if(active!==null) markerList[active].setAttribute('stroke','none');
        active=index;
        const p=points[index];
        const assignment=molecule.nmrLinks?.find(q=>q.x===p.x&&q.y===p.y&&q.kind===kind);
        sites.forEach((list,i)=>{list.value=assignment?.sites[i]??'';});
        linkStatus.textContent=assignment?(sites.every(l=>l.value)?'Attribution enregistrée':'Un site a été supprimé. Réattribuer le pic.'):'';
        attribution.value=p.label;
        detail.textContent=`F2 = ${format(p.x)} ppm · F1 = ${format(p.y)} ppm · intensité ${format(p.intensity)}`;
        markerList[index].setAttribute('stroke','#142233');
      }
      for(const [i,p] of points.entries()) {
        const marker=svg('circle',{cx:x(p.x),cy:y(p.y),r:3+5*Math.sqrt(Math.abs(p.intensity)/max),fill:p.intensity<0?'#ab3a5b':'#176d82',
          'fill-opacity':.75,tabindex:0,role:'button','aria-label':`Pic ${i+1}, ${p.x} et ${p.y} ppm`});
        marker.onclick=()=>choose(i);
        marker.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i);}});
        canvas.append(marker);markerList.push(marker);
      }
      attribution.oninput=()=>{if(active!==null) points[active].label=attribution.value.slice(0,120);};
      const box=node('div');box.className='chemistry-plot';box.append(canvas);
      show(`Carte ${kind}`,'Carte des pics fournis, en ppm. Les attributions saisies sont exportables avec leurs coordonnées.',[
        box,detail,attribution,...sites,button('Lier aux deux sites',()=>{
          if(!sites.every(l=>l.value)) {linkStatus.textContent='Choisir deux sites.';return;}
          api.linkPeak(points[active],kind,sites.map(l=>l.value));choose(active);
        }),linkStatus,button('Exporter les attributions',()=>download(
          ['F2;F1;Intensité;Attribution manuelle;Site F2;Site F1',...points.map(p=>{
            const ids=molecule.nmrLinks?.find(q=>q.x===p.x&&q.y===p.y&&q.kind===kind)?.sites??['',''];
            return [p.x,p.y,p.intensity,p.label.replace(/[;\r\n]/g,' ').replace(/^(\s*[=+@-])/,"'$1"),...ids.map(id=>'"'+id.replaceAll('"','""')+'"')].join(';');})].join('\n'),'csv','text/csv;charset=utf-8'))
      ]);
      choose(0);
    });
  }
  function dept() {
    const d=source();
    if(!d) return;
    const rows=physicalNmr(d);
    let topology;
    try{topology=table(['Environnement topologique','Sites compatibles'],carbonEnvironments(d).map((sites,i)=>[i+1,sites.map(s=>'C·'+s.index).join(', ')]));}
    catch(e){topology=node('p',e.message);}
    show('RMN ¹³C et DEPT', 'Repérage selon le nombre d’hydrogènes liés à chaque carbone. Les déplacements chimiques restent indicatifs et aucune équivalence expérimentale n’est déduite.',[
      topology,node('p','Symétries du graphe, hors stéréochimie et dynamique. Fenêtres indicatives autour des estimations locales, ±8 ppm pour C et ±0,4 ppm pour H.'),
      table(['Carbone','Groupe','DEPT-90','DEPT-135'],rows.map(r=>[r.label,r.type,r.h===1?'+':'—',r.h===2?'−':r.h===1||r.h===3?'+':'—']))
    ]);
  }
  function newman() {
    const d=documentSource(),ids=selection(),index=new Map(d.atoms.map((a,i)=>[a.id,i+1]));
    const carbon=new Set(d.atoms.filter(a=>a.el==='C'&&!a.charge&&!a.radical).map(a=>a.id));
    for(const b of d.bonds) if(b.order!==1){carbon.delete(b.a);carbon.delete(b.b);}
    const choices=d.bonds.filter(b=>carbon.has(b.a)&&carbon.has(b.b));
    if(!choices.length) throw Error('Aucun axe C–C tétraédrique disponible.');
    const selected=choices.find(b=>ids.has(b.id))??choices.find(b=>ids.has(b.a)&&ids.has(b.b));
    const degree=new Map();
    for(const b of choices) for(const id of [b.a,b.b]) degree.set(id,(degree.get(id)??0)+1);
    const initial=selected??choices.find(b=>degree.get(b.a)>1&&degree.get(b.b)>1)??choices[0];
    const tag=id=>'C·'+index.get(id);
    const select=node('select'),axisLabel=node('label','Liaison observée');
    select.id='newmanAxis';
    for(const b of choices){
      const o=node('option',tag(b.a)+' — '+tag(b.b));o.value=b.id;select.append(o);
    }
    select.value=initial.id;axisLabel.append(select);
    let reversed=false,axis;
    const caption=node('p'),note=node('p'),plots=node('div'),board=node('div'),space=node('div');
    plots.className='torsion-views';board.className='chemistry-plot';plots.append(board,space);
    const controls=node('div'),label=node('label','Dièdre signé'),range=node('input'),readout=node('output');
    range.id='newmanAngle';range.type='range';range.min='-180';range.max='180';range.step='any';
    label.append(range,readout);controls.className='small-actions';
    const reverse=button('Inverser la visée',()=>{reversed=!reversed;draw();});
    reverse.id='newmanReverse';controls.append(reverse);
    for(const [text,value] of [['Anti 180°',180],['Gauche +60°',60],['Gauche −60°',-60],['Éclipsée 0°',0]])
      controls.append(button(text,()=>{range.value=value;draw();}));
    controls.append(button('Position initiale',()=>{range.value=axis.dihedral;draw();}));
    show('Projection de Newman','',[axisLabel,caption,label,controls,plots,note]);
    body().closest('dialog')?.classList.add('chemistry-dialog');
    function change(){
      reversed=false;
      try {axis=newmanGroups(d,select.value);}
      catch(error){
        caption.textContent=error.message;note.textContent='';
        for(const el of [label,controls,plots]) el.hidden=true;
        return;
      }
      for(const el of [label,controls,plots]) el.hidden=false;
      range.value=axis.dihedral;draw();
    }
    function draw(){
      const angle=Number(range.value),frame=newmanFrame(axis,angle,reversed),[front,back]=frame.centers;
      const name=a=>a.label+(a.id?'·'+index.get(a.id):'');
      caption.textContent='Avant '+tag(front)+' → arrière '+tag(back)+'   •   '+[name(frame.groups[0][0]),tag(front),tag(back),name(frame.groups[1][0])].join(' — ');
      readout.textContent=(angle>0?'+':'')+format(angle,5)+'°';
      note.textContent=(axis.measured?'Dièdre initial mesuré sur les coordonnées XYZ.':'Position initiale idéalisée, sans mesure XYZ complète.')+
        ' Le dièdre va du groupe avant au groupe arrière, positif dans le sens horaire. Fragment local illustratif, sans minimisation d’énergie ni modification du dessin.';
      const field=svg('svg',{viewBox:'0 0 360 260',width:'100%',role:'img','aria-label':'Projection de Newman interactive'});
      for(const side of [1,0]){
        const color=side?'#2764a5':'#152b36';
        if(!side) field.append(svg('circle',{cx:180,cy:127,r:31,fill:'white',stroke:'#2764a5','stroke-width':2.5}));
        for(const [i,a] of frame.groups[side].entries()){
          const t=a.angle*Math.PI/180,u=Math.sin(t),v=-Math.cos(t),r=side?31:0,end=side?87:57;
          field.append(svg('line',{x1:180+r*u,y1:127+r*v,x2:180+end*u,y2:127+end*v,stroke:color,'stroke-width':i?2:3}),
            svg('text',{x:180+(end+14)*u,y:127+(end+14)*v,'text-anchor':'middle','dominant-baseline':'central',
            fill:color,'font-size':14,'font-weight':i?450:750,stroke:'white','stroke-width':4,'paint-order':'stroke'},name(a)));
        }
      }
      field.append(svg('circle',{cx:180,cy:127,r:4,fill:'#152b36'}));
      board.replaceChildren(field);space.replaceChildren(spatialSvg(frame.doc,.52,.52).board);
    }
    range.oninput=draw;select.onchange=change;change();
  }
  function measure3d() {
    const d=documentSource(),ids=[...selection()].filter(id=>d.atoms.some(a=>a.id===id)),r=geometry3d(d,ids);
    show('Mesure 3D','Les atomes sont lus dans l’ordre où ils ont été sélectionnés.',[node('p',`${format(r.value,6)} ${r.unit}`)]);
  }
  function chair() {
    const position=node('select'),configuration=node('select'),plot=node('div'),detail=node('p');
    position.id='chairPosition';configuration.id='chairConfig';
    for(const i of [1,2,3,4]){
      const option=node('option',i===1?'Méthylcyclohexane':'1,'+i+'-diméthylcyclohexane');
      option.value=String(i);position.append(option);
    }
    for(const value of ['cis','trans']) configuration.append(node('option',value));
    position.setAttribute('aria-label','Substitution');configuration.setAttribute('aria-label','Configuration');
    const actions=node('div');actions.className='small-actions';
    let current;
    function draw(){
      const {doc,kinds,faces}=current;
      detail.textContent=kinds.map((kind,i)=>'C'+(i?current.position:1)+' · '+kind+' · '+faces[i]).join('   /   ');
      plot.replaceChildren(spatialSvg(doc,-1.16,.22).board);
    }
    function reset(){
      configuration.hidden=position.value==='1';
      current=chairModel(Number(position.value),configuration.value==='cis');draw();
    }
    const flip=button('Basculer la chaise',()=>{current=flipChair(current);draw();});
    flip.id='chairFlip';actions.append(flip,button('Insérer le modèle',()=>{insert(current.doc);close();}));
    show('Chaises du cyclohexane','Modèle 3D illustratif sans minimisation d’énergie. Le basculement conserve la face de chaque méthyle.',[position,configuration,detail,plot,actions]);
    position.onchange=configuration.onchange=reset;reset();
  }
  function peptide() {
    form('Éditeur de peptide',field('Séquence standard en code à une lettre','sequence','GAS'),data=>{
      const {doc,sequence,mass}=peptideStructure(data.get('sequence'));
      show('Peptide '+sequence,`Masse molaire moyenne calculée ${format(mass)} g/mol pour la chaîne linéaire et ses extrémités libres.`,[
        preview(doc),button('Insérer le peptide',()=>{insert(doc);close();})
      ]);
    });
  }
  function polymer() {
    form('Motif polymère',`<label>Polymère<select name="key">${Object.entries(polymerNames).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`,data=>{
      const d=polymerRepeat(data.get('key'));
      show(d.title,'Les crochets et l’indice n sont des objets éditables.',[preview(d),button('Insérer le motif',()=>{insert(d);close();})]);
    });
  }
  function conformers() {
    const d=documentSource(),ids=selection(),b=d.bonds.find(x=>ids.has(x.id));
    if(!b) throw Error('Sélectionne une liaison simple de la structure 3D.');
    const forms=torsionEnsemble(d,b.id),list=node('select'),board=node('div'),detail=node('p');
    list.setAttribute('aria-label','Angle de torsion');board.className='chemistry-plot';
    for(const [index,f] of forms.entries()) {
      const option=node('option',`Rotation de ${f.angle}° · score ${format(f.score)}`);option.value=index;list.append(option);
    }
    show('Conformères par rotation autour d’une liaison', 'Les rotations sont classées par proximité stérique. Ce score géométrique ne représente pas une énergie de champ de force.',[
      list,board,detail,button('Insérer le conformère',()=>{insert(forms[Number(list.value)].doc);close();})
    ]);
    list.value='0';
    list.onchange=()=>{
      const f=forms[Number(list.value)];
      board.replaceChildren(spatialSvg(f.doc,.35,.30).board);
      detail.textContent=`Rotation de ${f.angle}° · score de contacts ${format(f.score)}`;
    };
    list.onchange();
  }
  function frontierOrbitals() {
    const mode=(sites,k)=>Array.from({length:sites},(_,i)=>Math.sqrt(2/(sites+1))*Math.sin((i+1)*k*Math.PI/(sites+1)));
    const build=(frontier)=>{
      const diagram=svg('svg',{viewBox:'0 0 640 215',width:'100%',role:'img','aria-label':'Diagramme schématique des phases orbitalaires de Diels–Alder'});
      diagram.append(svg('rect',{width:640,height:215,fill:'#fff'}));
      const draw=(name,values,y)=>{
        diagram.append(svg('text',{x:18,y:y+4,fill:'#233747','font-size':14},name));
        const first=238,last=538;
        diagram.append(svg('line',{x1:first,y1:y,x2:last,y2:y,stroke:'#6f8290'}));
        for(const [i,c] of values.entries()) {
          const x=first+(last-first)*i/(values.length-1),r=8+Math.abs(c)*14;
          for(const [j,sign] of [1,-1].entries()) {
            const cy=y+(j?1:-1)*r,positive=c*sign>0;
            diagram.append(svg('ellipse',{cx:x,cy,rx:r*.64,ry:r,fill:positive?'#267a8a':'#aa3c57','fill-opacity':.88}),
              svg('text',{x,y:cy+4,fill:'#fff','font-size':11,'text-anchor':'middle'},positive?'+':'−'));
          }
          diagram.append(svg('circle',{cx:x,cy:y,r:2.4,fill:'#172a39'}));
        }
      };
      draw(frontier?'Diène · BV π₃':'Diène · HO π₂',mode(4,frontier?3:2),62);
      draw(frontier?'Diènophile · HO π₁':'Diènophile · BV π₂',mode(2,frontier?1:2),149);
      for(const x of [238,538]) diagram.append(svg('line',{x1:x,y1:84,x2:x,y2:124,stroke:'#60798b','stroke-dasharray':'3 4'}));
      return diagram;
    };
    modal('Orbitales frontières de Diels–Alder','',null);
    const target=body(),board=node('div'),detail=node('p');
    board.className='chemistry-plot';
    const normal=button('Demande normale',()=>draw(false)),inverse=button('Demande inverse',()=>draw(true));
    target.append(node('p','Orbitales π d’un diène à quatre centres et d’un alcène à deux centres, dans le modèle de Hückel.'),normal,inverse,board,detail);
    function draw(isInverse) {
      normal.setAttribute('aria-pressed',String(!isInverse));inverse.setAttribute('aria-pressed',String(isInverse));
      board.replaceChildren(build(isInverse));
      detail.textContent=isInverse?
        'Compare la HO du diènophile à la BV du diène. Les signes relatifs aux deux extrémités autorisent deux recouvrements constructifs simultanés.' :
        'Compare la HO du diène à la BV du diènophile. Un choix de phase globale rend les deux recouvrements terminaux constructifs simultanément.';
    }
    draw(false);
  }
  function sugars() {
    form('Projections de Fischer et de Haworth',`<label>Hexose<select name="sugar">
      <option value="drawn">Lire la chaîne ouverte dessinée</option>${Object.keys(aldohexoses).map(name=>`<option value="${name}" ${name==='glucose'?'selected':''}>${name}</option>`).join('')}
      <optgroup label="Cétohexoses · furanoses">${Object.keys(ketohexoses).map(n=>'<option>'+n+'</option>').join('')}</optgroup></select></label><label>Série du modèle<select name="series"><option>D</option><option>L</option></select></label>
      <label>Anomère<select name="anomer"><option value="alpha">α</option><option value="beta">β</option></select></label>`,data=>{
      const choice=data.get('sugar'),anomer=data.get('anomer');
      const d=choice==='drawn'?source():null;
      if(choice==='drawn'&&!d) throw Error('Sélectionne un aldohexose ouvert.');
      if(Object.hasOwn(ketohexoses,choice)){
        const views=ketoseViews(choice,data.get('series'),anomer),back=furanoseToFischer(views);
        const boards=node('div');boards.className='oxidation-layout';
        for(const [title,part] of [['Fischer',views.fischer],['Haworth · furanose',views.haworth]]){
          const pane=node('div');pane.append(node('h3',title),preview(part),button('Insérer le schéma',()=>{insert(part);close();}));boards.append(pane);
        }
        show(choice+' · série '+data.get('series'),'C2 anomérique · '+back.anomer+' · fermeture C2–O5. Retour en Fischer depuis le cycle, OH de C3 à C5 · '+[...back.pattern].map(v=>v==='R'?'droite':'gauche').join(', ')+'.',[boards]);
        return;
      }
      const pattern=d?readFischer(d):sugarPattern(choice,data.get('series'));
      const series=pattern[3]==='R'?'D':'L';
      const fischer=fischerDrawing(pattern),haworth=haworthDrawing(pattern,anomer),ring=pyranoseGraph(pattern,anomer);
      const boards=node('div');boards.className='oxidation-layout';
      for(const [title,part] of [['Chaîne ouverte · Fischer',fischer],['Cycle pyranose · Haworth',haworth]]) {
        const pane=node('div');pane.append(node('h3',title),preview(part),
          button('Insérer le schéma',()=>{insert(part);close();}));
        boards.append(pane);
      }
      show('Fischer et Haworth · série '+series,
        'C1 se trouve en haut de Fischer. Dans la convention de Haworth affichée, les OH de C2 à C4 placés à droite en Fischer passent sous le plan. L’anomère α est opposé au groupe CH₂OH de référence.',
        [boards,table(['Carbone','OH en Fischer'],pattern.map((side,i)=>['C'+(i+2),side==='R'?'Droite':'Gauche'])),
          button('Insérer la chaîne moléculaire',()=>{insert(d??openSugar(pattern));close();}),
          button('Insérer le graphe cyclique stéréochimique',()=>{insert(ring);close();})]);
    });
  }
  function names() {
    const d=source();
    if(!d) return;
    const r=systematicName(d);
    const list=r.chain.map((a,i)=>[i+1,`${a.el}·${d.atoms.findIndex(b=>b.id===a.id)+1}`]);
    const note=`Chaîne mère de ${r.chain.length} carbone${r.chain.length===1?'':'s'} · fonction ${r.principal}${r.locant?` · indice ${r.locant}`:''}.`;
    show(r.name,note,[table(['Position dans le nom','Atome dans le dessin'],list),
      ...(r.substituents.length?[table(['Substituant','Position(s)'],r.substituents.map(s=>[s.name,s.positions.join(', ')]))]:[]),
      button('Télécharger le nom',()=>download(r.name+'\n','txt','text/plain;charset=utf-8'))]);
  }
  return {instruments,chromatography,kinetics,isotherms,distribution,titration,nernst,isotopes,spectrum,dept,newman,measure3d,chair,peptide,polymer,conformers,frontierOrbitals,sugars,names,nmr2d};
}
