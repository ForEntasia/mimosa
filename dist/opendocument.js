import {getBounds,validateDoc} from './model.js';
import {paint,svg} from './render.js';

export const drawingMime='application/vnd.oasis.opendocument.graphics';
export const writerMime='application/vnd.oasis.opendocument.text';
const orbitalEntry='Orbital/document.orbital';
const maxOrbitalBytes=8e6;
const namespaces={
  office:'urn:oasis:names:tc:opendocument:xmlns:office:1.0',
  draw:'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',
  style:'urn:oasis:names:tc:opendocument:xmlns:style:1.0',
  text:'urn:oasis:names:tc:opendocument:xmlns:text:1.0',
  fo:'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',
  svg:'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0',
  xlink:'http://www.w3.org/1999/xlink'
};
const header='<?xml version="1.0" encoding="UTF-8"?>';
const esc=value=>String(value).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'})[c]);
const attrs=values=>Object.entries(values).map(([k,v])=>` ${k}="${esc(v)}"`).join('');
const tag=(name,values={},body='')=>body?`<${name}${attrs(values)}>${body}</${name}>`:`<${name}${attrs(values)}/>`;
const docXml=(root,body)=>header+tag('office:'+root,{'office:version':'1.3',...Object.fromEntries(Object.entries(namespaces).map(([k,v])=>['xmlns:'+k,v]))},body);

const encoder=new TextEncoder();
const crcTable=Uint32Array.from({length:256},(_,i)=>{
  for(let n=0;n<8;n++) i=i&1?0xedb88320^(i>>>1):i>>>1;
  return i;
});
function crc32(bytes) {
  let n=0xffffffff;
  for(const byte of bytes) n=crcTable[(n^byte)&255]^(n>>>8);
  return (n^0xffffffff)>>>0;
}

// OpenDocument uses an uncompressed mimetype as the first entry.
function zip(files) {
  const local=[],central=[];
  let offset=0,centralSize=0;
  for(const [name,value] of files) {
    const path=encoder.encode(name),data=typeof value==='string'?encoder.encode(value):value;
    const crc=crc32(data);
    const head=new Uint8Array(30+path.length),h=new DataView(head.buffer);
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);
    h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
    h.setUint16(26,path.length,true);head.set(path,30);
    const dir=new Uint8Array(46+path.length),d=new DataView(dir.buffer);
    d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(14,33,true);
    d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);
    d.setUint16(28,path.length,true);d.setUint32(42,offset,true);dir.set(path,46);
    local.push(head,data);central.push(dir);offset+=head.length+data.length;centralSize+=dir.length;
  }
  const end=new Uint8Array(22),e=new DataView(end.buffer);
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);
  e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
  return [...local,...central,end];
}

function manifest(mime,files) {
  const root='urn:oasis:names:tc:opendocument:xmlns:manifest:1.0';
  const entries=[['/',mime],...files].map(([path,type])=>tag('manifest:file-entry',{
    'manifest:full-path':path,'manifest:media-type':type,...(path==='/'||type===drawingMime?{'manifest:version':'1.3'}:{})
  })).join('');
  return header+tag('manifest:manifest',{'xmlns:manifest':root,'manifest:version':'1.3'},entries);
}
const xmlMime='text/xml';
const xlink=href=>({'xlink:href':href,'xlink:type':'simple','xlink:show':'embed','xlink:actuate':'onLoad'});
const num=value=>Number(value??0);
const rounded=n=>Math.round(n*1000)/1000;
const length=25.4/96;
const mm=n=>`${rounded(n)}mm`;
const pt=n=>`${rounded(n)}pt`;
const noPaint=value=>!value||value==='none'||value==='transparent';
const pathTokens=/[MLHVQCZmlhvqcz]|[+-]?(?:\d*\.\d+|\d+\.?)(?:e[+-]?\d+)?/gi;

// Convert the renderer's quadratic curves to cubic curves used by Draw.
export function svgPathSegments(path) {
  const tokens=path.match(pathTokens)??[],result=[];
  let i=0,x=0,y=0,startX=0,startY=0;
  const segment=(command,...points)=>result.push({command,points});
  while(i<tokens.length) {
    const command=tokens[i++],relative=command===command.toLowerCase();
    const nx=()=>num(tokens[i++])+(relative?x:0),ny=()=>num(tokens[i++])+(relative?y:0);
    switch(command.toUpperCase()) {
      case 'M': case 'L': {
        const a=nx(),b=ny();x=a;y=b;
        if(command.toUpperCase()==='M') {startX=x;startY=y;}
        segment(command.toUpperCase(),[x,y]);break;
      }
      case 'H': x=nx();segment('L',[x,y]);break;
      case 'V': y=ny();segment('L',[x,y]);break;
      case 'Q': {
        const a=nx(),b=ny(),c=nx(),d=ny();
        segment('C',[(x+2*a)/3,(y+2*b)/3],[(c+2*a)/3,(d+2*b)/3],[c,d]);
        x=c;y=d;break;
      }
      case 'C': {
        const a=nx(),b=ny(),c=nx(),d=ny(),e=nx(),f=ny();
        segment('C',[a,b],[c,d],[e,f]);x=e;y=f;break;
      }
      case 'Z': x=startX;y=startY;segment('Z');break;
      default: throw Error('Tracé vectoriel LibreOffice non reconnu.');
    }
  }
  return result;
}

function drawingParts(doc,options) {
  if(!doc.atoms.length&&!doc.items.length) throw Error('Le document est vide.');
  const b=getBounds(doc,20),k=Math.min(length,170/b.w,245/b.h);
  const width=Math.max(2,b.w*k),height=Math.max(2,b.h*k);
  const root=svg('svg',{viewBox:`${b.x} ${b.y} ${b.w} ${b.h}`,width:Math.ceil(b.w),height:Math.ceil(b.h),'font-family':'Arial, sans-serif'});
  paint(root,doc,{...options,interactive:false,ink:'#172620',paper:'#ffffff',dark:false});
  const styles=new Map(),assets=[];
  function register(family,properties) {
    const key=family+JSON.stringify(properties);
    if(!styles.has(key)) styles.set(key,{name:'S'+(styles.size+1),family,properties});
    return styles.get(key).name;
  }
  const box=(x,y,w,h)=>({'svg:x':mm((x-b.x)*k),'svg:y':mm((y-b.y)*k),'svg:width':mm(Math.max(.01,w*k)),'svg:height':mm(Math.max(.01,h*k))});
  const geom=(name,style,coords,body='')=>tag('draw:'+name,{'draw:style-name':style,...coords},body);
  function pointGeometry(points) {
    let x=Infinity,y=Infinity,right=-Infinity,bottom=-Infinity;
    for(const [a,b] of points) {
      x=Math.min(x,a);y=Math.min(y,b);right=Math.max(right,a);bottom=Math.max(bottom,b);
    }
    const w=right-x,h=bottom-y;
    return {
      coords:{...box(x,y,w,h),'svg:viewBox':`0 0 ${Math.max(1,rounded(w*k*100))} ${Math.max(1,rounded(h*k*100))}`},
      point:([a,b])=>[rounded((a-x)*k*100),rounded((b-y)*k*100)]
    };
  }
  const paintKeys=['fill','stroke','stroke-width','stroke-dasharray','fill-opacity','font-size','font-weight','font-family','font-style','text-decoration','text-anchor','dominant-baseline'];
  function traverse(node,parent={}) {
    const kind=node.localName??node.tag,style={...parent};
    for(const key of paintKeys) {
      const value=node.getAttribute(key);
      if(value!==null) style[key]=value;
    }
    const a=key=>num(node.getAttribute(key));
    const rotationFrame=node.getAttribute('data-rotation-frame');
    if(rotationFrame) {
      const [x,y,w,h]=rotationFrame.split(' ').map(Number),path=`Pictures/rotation-${assets.length+1}.svg`;
      const content=new XMLSerializer().serializeToString(node);
      assets.push([path,new TextEncoder().encode(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${rotationFrame}" width="${w}" height="${h}">${content}</svg>`),'image/svg+xml']);
      return tag('draw:frame',box(x,y,w,h),tag('draw:image',xlink(path)));
    }
    if(kind==='desc') return tag('svg:desc',{},esc(node.textContent));
    if(kind==='g'||kind==='svg'||kind==='#fragment') {
      const contents=[...(node.childNodes??node.children)].map(c=>c.getAttribute?traverse(c,style):'').join('');
      return kind==='g'&&contents?tag('draw:g',{},contents):contents;
    }
    if(kind==='text') {
      const text=node.textContent;
      if(!text) return '';
      const font=Number(style['font-size']??16),anchor=style['text-anchor']??'start';
      const w=Math.max(font*1.1,text.length*font*.82+5),x=a('x')-(anchor==='middle'?w/2:anchor==='end'?w:0);
      const y=a('y')-font*(style['dominant-baseline']==='central'?.61:1);
      const ts=register('paragraph',{
        'style:paragraph-properties':{'fo:text-align':anchor==='middle'?'center':anchor==='end'?'end':'start','fo:margin':'0mm'},
        'style:text-properties':{'fo:color':style.fill??'#172620','fo:font-size':pt(font*k*72/25.4),
          'fo:font-family':(style['font-family']??'Arial').split(',')[0],'fo:font-weight':Number(style['font-weight'])>=600?'bold':'normal',
          ...(style['font-style']==='italic'?{'fo:font-style':'italic'}:{}),
          ...(style['text-decoration']==='underline'?{'style:text-underline-style':'solid'}:{})}
      });
      const gs=register('graphic',{'style:graphic-properties':{'draw:stroke':'none','draw:fill':'none',
        'draw:auto-grow-width':'false','draw:auto-grow-height':'true','fo:padding':'0mm'}});
      return geom('frame',gs,box(x,y,w,font*1.4),tag('draw:text-box',{},tag('text:p',{'text:style-name':ts},esc(text))));
    }
    if(kind==='image') {
      const href=node.getAttribute('href')??'';
      const match=/^data:(image\/(?:png|jpeg|gif|webp));base64,([A-Za-z0-9+/=\s]+)$/i.exec(href);
      if(!match) throw Error('Image incorporée dans un format non pris en charge.');
      const mime=match[1].toLowerCase(),path=`Pictures/image-${assets.length+1}.${mime.split('/')[1]}`;
      assets.push([path,Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0)),mime]);
      return tag('draw:frame',box(a('x'),a('y'),a('width'),a('height')),tag('draw:image',xlink(path)));
    }
    if(!['line','rect','circle','ellipse','path','polygon','polyline'].includes(kind)) return '';
    const stroked=!noPaint(style.stroke),filled=kind!=='line'&&!noPaint(style.fill);
    if(!stroked&&!filled) return '';
    const gs=register('graphic',{'style:graphic-properties':{
      'draw:stroke':stroked?(style['stroke-dasharray']?'dash':'solid'):'none',
      ...(stroked?{'svg:stroke-color':style.stroke,'svg:stroke-width':mm(num(style['stroke-width']??1)*k),'svg:stroke-linecap':'round'}:{}),
      ...(stroked&&style['stroke-dasharray']?{'draw:stroke-dash':'Dashed'}:{}),
      'draw:fill':filled?'solid':'none',...(filled?{'draw:fill-color':style.fill,...(style['fill-opacity']?{'draw:opacity':(num(style['fill-opacity'])*100)+'%'}:{})}:{})
    }});
    if(kind==='line') return geom('line',gs,Object.fromEntries(['x1','y1','x2','y2'].map(key=>['svg:'+key,mm((a(key)-(key[0]==='x'?b.x:b.y))*k)])));
    if(kind==='rect') return geom('rect',gs,{...box(a('x'),a('y'),a('width'),a('height')),...(a('rx')?{'draw:corner-radius':mm(a('rx')*k)}:{})});
    if(kind==='circle'||kind==='ellipse') {
      const rx=a(kind==='circle'?'r':'rx'),ry=a(kind==='circle'?'r':'ry');
      return geom('ellipse',gs,box(a('cx')-rx,a('cy')-ry,2*rx,2*ry));
    }
    if(kind==='path') {
      const segments=svgPathSegments(node.getAttribute('d'));
      const {coords,point}=pointGeometry(segments.flatMap(s=>s.points));
      const d=segments.map(segment=>[segment.command,...segment.points.flatMap(point)].join(' ')).join(' ');
      return geom('path',gs,{...coords,'svg:d':d});
    }
    const values=node.getAttribute('points').trim().split(/[ ,]+/).map(Number);
    const points=[];
    for(let i=0;i<values.length;i+=2) points.push([values[i],values[i+1]]);
    const {coords,point}=pointGeometry(points);
    return geom(kind,gs,{...coords,'draw:points':points.map(p=>point(p).join(',')).join(' ')});
  }
  const content=[...(root.childNodes??root.children)].filter(n=>n.getAttribute).map(n=>traverse(n)).join('');
  const automatic=[...styles.values()].map(({name,family,properties})=>tag('style:style',{'style:name':name,'style:family':family},
    Object.entries(properties).map(([n,p])=>tag(n,p)).join(''))).join('');
  const page=tag('draw:page',{'draw:name':doc.title,'draw:master-page-name':'Page'},content);
  const layout=tag('style:page-layout',{'style:name':'Layout'},tag('style:page-layout-properties',
    {'fo:page-width':mm(width),'fo:page-height':mm(height),'fo:margin':'0mm','style:print-orientation':width>height?'landscape':'portrait'}));
  const embeddedSvg=new XMLSerializer().serializeToString(root);
  return {
    width,height,assets,embeddedSvg,
    content:docXml('document-content',tag('office:automatic-styles',{},automatic)+tag('office:body',{},tag('office:drawing',{},page))),
    styles:docXml('document-styles',tag('office:styles',{},tag('draw:stroke-dash',{'draw:name':'Dashed','draw:style':'rect',
      'draw:dots1':'1','draw:dots1-length':'1mm','draw:distance':'.8mm'}))+tag('office:automatic-styles',{},layout)+
      tag('office:master-styles',{},tag('style:master-page',{'style:name':'Page','style:page-layout-name':'Layout'})))
  };
}

export function exportOpenDocument(doc,format,options={}) {
  const draw=drawingParts(doc,options);
  const writer=format==='odt',mime=writer?writerMime:drawingMime,prefix=writer?'Object 1/':'';
  const files=[['mimetype',mime]];
  const manifestEntries=[];
  const add=(path,data,type)=>{
    files.push([path,data]);manifestEntries.push([path,type]);
  };
  if(writer) {
    manifestEntries.push([prefix,drawingMime]);
    const preview='ObjectReplacements/orbital.svg';
    const frame=tag('draw:frame',{'draw:name':'Schéma Orbital Studio','draw:style-name':'ObjectFrame','text:anchor-type':'as-char',
      'svg:width':mm(draw.width),'svg:height':mm(draw.height)},tag('draw:object',xlink('./Object 1'))+tag('draw:image',xlink(preview)));
    const frameStyle=tag('style:style',{'style:name':'ObjectFrame','style:family':'graphic'},tag('style:graphic-properties',
      {'style:vertical-pos':'top','style:vertical-rel':'baseline','draw:ole-draw-aspect':'1',
        'draw:visible-area-left':'0mm','draw:visible-area-top':'0mm','draw:visible-area-width':mm(draw.width),'draw:visible-area-height':mm(draw.height)}));
    add('content.xml',docXml('document-content',tag('office:automatic-styles',{},frameStyle)+
      tag('office:body',{},tag('office:text',{},tag('text:p',{},frame)))),xmlMime);
    add(preview,draw.embeddedSvg,'image/svg+xml');
  }
  add(prefix+'content.xml',draw.content,xmlMime);
  add(prefix+'styles.xml',draw.styles,xmlMime);
  for(const [path,data,type] of draw.assets) add(prefix+path,data,type);
  const source=encoder.encode(JSON.stringify(doc));
  if(source.length<=maxOrbitalBytes) add(orbitalEntry,source,'application/json');
  files.push(['META-INF/manifest.xml',manifest(mime,manifestEntries)]);
  return new Blob(zip(files),{type:mime});
}

// Read the Orbital entry by its exact archive path. Other members are never extracted.
export const importOpenDocument = async bytes=>{
  const invalid=()=>Error('Archive OpenDocument illisible ou endommagée.');
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true);
  const utf8=new TextDecoder('utf-8',{fatal:true});
  if(bytes.length<22) throw invalid();
  let end=bytes.length-22;
  const min=Math.max(0,end-65535);
  while(end>=min&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==bytes.length)) end--;
  if(end<min||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10)) throw invalid();
  const count=u16(end+10),directory=u32(end+16),length=u32(end+12);
  if(directory+length!==end||count*46>length) throw invalid();
  const wanted=encoder.encode(orbitalEntry);
  const matching=(start,size)=>size===wanted.length&&wanted.every((b,i)=>bytes[start+i]===b);
  let candidate=null;
  for(let i=0,at=directory;i<count;i++) {
    if(at+46>end||u32(at)!==0x02014b50) throw invalid();
    const nameSize=u16(at+28),next=at+46+nameSize+u16(at+30)+u16(at+32);
    if(next>end) throw invalid();
    if(matching(at+46,nameSize)) {
      if(candidate!==null) throw invalid();
      candidate=at;
    }
    at=next;
  }
  if(candidate===null) throw Error('Aucun document Orbital incorporé. Utilise un fichier exporté par Orbital Studio 17 ou version ultérieure.');
  const at=candidate,flags=u16(at+8),method=u16(at+10),compressed=u32(at+20),size=u32(at+24),local=u32(at+42);
  if(flags&1||![0,8].includes(method)||size>maxOrbitalBytes||local+30>directory||u32(local)!==0x04034b50) throw invalid();
  const nameSize=u16(local+26),start=local+30+nameSize+u16(local+28);
  if(start+compressed>directory||!matching(local+30,nameSize)||method!==u16(local+8)) throw invalid();
  const packed=bytes.subarray(start,start+compressed);
  let content=packed;
  if(method===8) {
    if(typeof DecompressionStream!=='function') throw Error('Ce navigateur ne prend pas en charge les archives compressées.');
    const chunks=[];
    const reader=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let offset=0;
    for(;;) {
      const {value,done}=await reader.read();
      if(done) break;
      offset+=value.length;
      if(offset>size) {await reader.cancel();throw invalid();}
      chunks.push(value);
    }
    content=new Uint8Array(offset);
    offset=0;
    for(const chunk of chunks) {content.set(chunk,offset);offset+=chunk.length;}
  }
  if(content.length!==size||crc32(content)!==u32(at+16)) throw invalid();
  return validateDoc(JSON.parse(utf8.decode(content)));
};
