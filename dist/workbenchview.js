import {infraredBands} from './infrared.js';
import {svg,spatialSvg} from './render.js';
import {dataPairs,kineticsFit,protonFractions,titrationCurve,nernstPotential,isotopeEnvelope} from './workbench.js';
import {newmanGroups,geometry3d,chairModel,torsionEnsemble,peptideStructure,polymerNames,polymerRepeat} from './conformations.js';
import {physicalNmr,tracePeaks} from './spectral.js';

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
function plot(series,{xLabel='',yLabel='',reverse=false,sticks=false,zero=false}={}) {
  const chart=svg('svg',{viewBox:'0 0 640 275',width:'100%',role:'img','aria-label':`${yLabel} en fonction de ${xLabel}`});
  const all=series.flatMap(s=>s.points);
  if(!all.length) return chart;
  const x0=Math.min(...all.map(([x])=>x)),x1=Math.max(...all.map(([x])=>x));
  const y0=Math.min(...all.map(([,y])=>y),...(zero||sticks?[0]:[])),y1=Math.max(...all.map(([,y])=>y));
  const left=65,right=616,top=14,bottom=222;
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
    if(sticks) for(const [X,Y] of s.points) chart.append(svg('line',{x1:x(X),x2:x(X),y1:y(0),y2:y(Y),stroke:color,'stroke-width':2}));
    else if(s.dots) for(const [X,Y] of s.points) chart.append(svg('circle',{cx:x(X),cy:y(Y),r:3,fill:color}));
    else chart.append(svg('polyline',{points:s.points.map(([X,Y])=>`${x(X)},${y(Y)}`).join(' '),fill:'none',stroke:color,'stroke-width':2}));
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

  function kinetics() {
    form('Ajustement cinétique',`<label>Temps (s) et concentration (mol/L), deux colonnes<textarea name="pairs" rows="7" required>t;c
0;0,100
30;0,0741
60;0,0549
90;0,0407
120;0,0301</textarea></label>`,data=>{
      const points=dataPairs(data.get('pairs')),fits=kineticsFit(points);
      if(!fits.length) throw Error('Aucun modèle de décroissance compatible avec ces données.');
      const series=[{label:'Mesures',points,dots:true},...fits.map(f=>({label:'Ordre '+f.order,points:f.predicted}))];
      const residual=fits[0],units=['mol·L⁻¹·s⁻¹','s⁻¹','L·mol⁻¹·s⁻¹'];
      show('Ajustement cinétique',
        `Plus faible erreur sur les concentrations mesurées pour l’ordre ${residual.order}. Les modèles sont ajustés par linéarisation et comparés dans les unités d’origine.`,[
          plot(series,{xLabel:'Temps (s)',yLabel:'Concentration (mol/L)',zero:true}),legend(series),
          table(['Ordre','k','C₀ (mol/L)','RMSE (mol/L)'],fits.map(f=>[f.order,`${format(f.k)} ${units[f.order]}`,format(f.initial),format(f.rmse)])),
          plot([{points:residual.residuals,dots:true}],{xLabel:'Temps (s)',yLabel:'Résidu (mol/L)',zero:true}),
          csvButton('Exporter les résidus','temps_s;concentration;modele;residu'.split(';'),
            points.map(([t,c],i)=>[t,c,residual.predicted[i][1],residual.residuals[i][1]]))
        ]);
    });
  }
  function distribution() {
    form('Distribution acide–base',field('pKa successifs séparés par des points-virgules','pka','2,15; 7,20; 12,35')+
      field('pH du calcul','ph','7'),data=>{
      const pka=listPk(data.get('pka')),ph=Number(data.get('ph').replace(',','.')),fractions=protonFractions(pka,ph);
      const grid=Array.from({length:141},(_,i)=>i/10);
      const series=fractions.map((_,j)=>({label:`${j} proton${j===1?'':'s'} perdu${j===1?'':'s'}`,points:grid.map(x=>[x,protonFractions(pka,x)[j]*100])}));
      show('Distribution et domaines de prédominance',`Fractions pour pH = ${format(ph)}. Modèle en solution idéale, selon les pKa fournis.`,[
        plot(series,{xLabel:'pH',yLabel:'Fraction (%)',zero:true}),legend(series),
        table(['Espèce','Fraction (%)'],fractions.map((f,i)=>[series[i].label,format(f*100)])),
        csvButton('Exporter les fractions',['pH',...series.map(s=>s.label)],grid.map(x=>[x,...protonFractions(pka,x)]))
      ]);
    });
  }
  function titration() {
    form('Titrage d’un acide par une base forte',field('pKa successifs','pka','4,76')+
      field('Concentration de l’acide (mol/L)','ca','0,10')+field('Volume prélevé (mL)','va','20')+
      field('Concentration de la base (mol/L)','cb','0,10')+field('pKe','pkw','14'),data=>{
      const n=k=>Number(data.get(k).replace(',','.'));
      const r=titrationCurve(listPk(data.get('pka')),n('ca'),n('va'),n('cb'),n('pkw'));
      show('Courbe de titrage','Modèle idéal par conservation des espèces et électroneutralité. Les volumes équivalents sont stœchiométriques.',[
        plot([{points:r.points}],{xLabel:'Volume de base (mL)',yLabel:'pH'}),
        table(['Équivalence','Volume (mL)'],r.equivalents.map((v,i)=>[i+1,format(v)])),
        csvButton('Exporter la courbe',['volume_mL','pH'],r.points)
      ]);
    });
  }
  function nernst() {
    form('Potentiel de Nernst',field('Potentiel standard E° (V)','standard','0,77')+
      field('Nombre d’électrons n','n','1')+field('log₁₀ Q','q','1')+field('Température (K)','t','298,15'),data=>{
      const n=k=>Number(data.get(k).replace(',','.'));
      const e=nernstPotential(n('standard'),n('n'),n('q'),n('t'));
      show('Potentiel de Nernst','Pour une demi-équation écrite dans le sens de la réduction, Q est le quotient d’activités associé.',[
        node('p',`E = E° − RT ln(10) × log₁₀(Q) / (nF) = ${format(e,6)} V`)
      ]);
    });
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
    form('Importer des points spectraux',`<label>Type de spectre<select name="kind"><option value="ir">IR · transmittance</option><option value="absorbance">IR · absorbance</option><option value="nmr">RMN · intensité</option><option value="ms">Spectrométrie de masse</option></select></label>
      <label>Deux colonnes, avec « ; » ou tabulation<textarea name="points" rows="8"></textarea></label>
      <label>Ou charger un CSV / TSV<input name="spectralFile" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain"></label>
      <label>Deuxième série à superposer (facultative)<textarea name="comparison" rows="4"></textarea></label>`,data=>{
      const file=data.get('spectralFile'),text=data.get('points').trim(),kind=data.get('kind'),extra=data.get('comparison').trim();
      const display=input=>{
        const points=dataPairs(input),x=kind==='nmr'?'Déplacement (ppm)':kind==='ms'?'m/z':'Nombre d’onde (cm⁻¹)';
        const peaks=tracePeaks(points,kind==='ir');const y=kind==='ir'?'Transmittance':'Intensité';
        const series=[{label:'Spectre 1',points},{label:'Extrema du spectre 1',points:peaks.map(p=>[p.x,p.y]),dots:true,color:'#ad3853'}];
        if(extra) series.push({label:'Spectre 2',points:dataPairs(extra)});
        const drawn=documentSource();
        const bands=(kind==='ir'||kind==='absorbance')&&drawn.atoms.length?infraredBands(drawn):[];
        const assigned=p=>bands.filter(b=>p.x>=b.lo&&p.x<=b.hi).map(b=>b.label).join(' · ')||'—';
        show('Spectre expérimental','La colonne de droite donne les bandes indicatives compatibles avec la structure dessinée. Plusieurs attributions peuvent coïncider.',[
          plot(series,{xLabel:x,yLabel:y,reverse:kind==='nmr'||kind==='ir'||kind==='absorbance'}),legend(series),
          table([x,y,...(bands.length?['Attributions indicatives']:[])],peaks.slice(0,20).map(p=>[format(p.x),format(p.y),...(bands.length?[assigned(p)]:[])])),
          csvButton('Exporter les extrema',[x,y],peaks.map(p=>[p.x,p.y]))
        ]);
      };
      if(text) display(text);
      else if(file?.size) {
        if(file.size>250000) throw Error('Fichier de 250 ko au maximum.');
        file.text().then(display).catch(error=>show('Import spectral impossible',error.message,[]));
      } else throw Error('Colle les données ou sélectionne un fichier.');
    });
  }
  function dept() {
    const d=source();
    if(!d) return;
    const rows=physicalNmr(d);
    show('RMN ¹³C et DEPT', 'Repérage selon le nombre d’hydrogènes liés à chaque carbone. Les déplacements chimiques restent indicatifs et aucune équivalence expérimentale n’est déduite.',[
      table(['Carbone','Groupe','DEPT-90','DEPT-135'],rows.map(r=>[r.label,r.type,r.h===1?'+':'—',r.h===2?'−':r.h===1||r.h===3?'+':'—']))
    ]);
  }
  function newman() {
    const d=documentSource(),ids=selection(),bond=d.bonds.find(b=>ids.has(b.id));
    if(!bond) throw Error('Sélectionne la liaison C–C à observer par projection de Newman.');
    const {groups,coordinates}=newmanGroups(d,bond.id);
    modal('Projection de Newman','',null);
    const description=node('p',coordinates?'La position initiale reprend les coordonnées 3D explicites.':'La position initiale est une projection idéalisée. Le curseur fait tourner le carbone arrière.');
    const board=node('div');board.className='chemistry-plot';
    const label=node('label','Rotation du carbone arrière'),range=node('input'),readout=node('output');
    range.type='range';range.min='0';range.max='360';range.step='1';range.value='0';
    range.setAttribute('aria-label','Angle de rotation');
    label.append(range,readout);
    body().append(description,label,board);
    function draw() {
      const field=svg('svg',{viewBox:'0 0 440 250',width:'100%',height:250,role:'img','aria-label':'Projection de Newman interactive'});
      const delta=Number(range.value);
      function arms(list,back) {
        for(const [i,group] of list.entries()) {
          const t=(group.angle+(back?delta:0)-90)*Math.PI/180,u=Math.cos(t),v=Math.sin(t),r=back?30:0;
          const color=back?'#487099':'#172a39';
          field.append(svg('line',{x1:220+r*u,y1:125+r*v,x2:220+72*u,y2:125+72*v,stroke:color,'stroke-width':2.6}));
          field.append(svg('text',{x:220+88*u,y:125+88*v,'text-anchor':'middle','dominant-baseline':'central',fill:color,'font-size':13},
            group.label+(group.id?`·${d.atoms.findIndex(a=>a.id===group.id)+1}`:'')));
        }
      }
      arms(groups[1],true);
      field.append(svg('circle',{cx:220,cy:125,r:30,fill:'white',stroke:'#487099','stroke-width':2.4}));
      arms(groups[0],false);
      field.append(svg('circle',{cx:220,cy:125,r:3,fill:'#172a39'}));
      readout.textContent=`${delta}°`;
      board.replaceChildren(field);
    }
    range.oninput=draw;draw();
  }
  function measure3d() {
    const d=documentSource(),ids=[...selection()].filter(id=>d.atoms.some(a=>a.id===id)),r=geometry3d(d,ids);
    show('Mesure 3D','Les atomes sont lus dans l’ordre où ils ont été sélectionnés.',[node('p',`${format(r.value,6)} ${r.unit}`)]);
  }
  function chair() {
    form('Chaises de cyclohexane','<label>Diméthylcyclohexane<select name="position"><option value="2">1,2</option><option value="3">1,3</option><option value="4">1,4</option></select></label><label>Configuration<select name="configuration"><option>cis</option><option>trans</option></select></label>',data=>{
      const position=Number(data.get('position')),cis=data.get('configuration')==='cis';
      const modes=[chairModel(position,cis),chairModel(position,cis,true)];
      show('Basculement de la chaise','Le basculement échange axial et équatorial sur chaque site et conserve la relation cis/trans.',modes.map(({doc,kinds},i)=>{
        const pane=node('div');pane.className='chemistry-plot';
        pane.append(node('h3',`Chaise ${i+1} · ${kinds.join(' / ')}`),spatialSvg(doc,.35,.30),button('Insérer le modèle',()=>{insert(doc);close();}));
        return pane;
      }));
    });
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
      board.replaceChildren(spatialSvg(f.doc,.35,.30));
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
  return {kinetics,distribution,titration,nernst,isotopes,spectrum,dept,newman,measure3d,chair,peptide,polymer,conformers,frontierOrbitals};
}
