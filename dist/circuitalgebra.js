// Sparse polynomials with integer coefficients. Monomials store one variable ID per factor.
export const zero=new Map();
export const constant=n=>n?new Map([['',BigInt(n)]]):zero;
export const one=constant(1);
export const variable=id=>new Map([[String(id),1n]]);
const factors=key=>key?key.split(',').map(Number):[];
export class AlgebraLimit extends Error {}
function accumulate(target,key,n) {
  n+=(target.get(key)??0n);
  if(n) target.set(key,n);else target.delete(key);
}
export function add(a,b,sign=1n) {
  const result=new Map(a);
  for(const [key,n] of b) accumulate(result,key,n*sign);
  return result;
}
export function multiply(a,b) {
  const result=new Map();
  if(a.size*b.size>20000) throw new AlgebraLimit();
  for(const [x,m] of a) for(const [y,n] of b) {
    const key=[...factors(x),...factors(y)].sort((u,v)=>u-v).join(',');
    accumulate(result,key,m*n);
  }
  if(result.size>600) throw new AlgebraLimit();
  return result;
}
function compare(a,b) {
  if(a.length!==b.length) return a.length-b.length;
  for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return b[i]-a[i];
  return 0;
}
function leading(poly) {
  let best=null;
  for(const [key,n] of poly) {
    const items=factors(key);
    if(!best||compare(items,best.items)>0) best={key,n,items};
  }
  return best;
}
function removeFactors(from,subset) {
  const remaining=[];
  let i=0;
  for(const term of from) {
    if(term===subset[i]) i++;
    else remaining.push(term);
  }
  return i===subset.length?remaining:null;
}
function exactDivide(numerator,denominator) {
  const divisor=leading(denominator);
  let remainder=numerator;
  const quotient=new Map();
  while(remainder.size) {
    const term=leading(remainder);
    const x=removeFactors(term.items,divisor.items);
    if(!x||term.n%divisor.n!==0n) throw Error('Division symbolique non exacte.');
    const key=x.join(','),n=term.n/divisor.n;
    quotient.set(key,n);
    if(quotient.size>600) throw new AlgebraLimit();
    remainder=add(remainder,multiply(denominator,new Map([[key,n]])),-1n);
  }
  return quotient;
}

export function fractionFreeSolve(a,b) {
  const n=a.length;
  if(n>24) throw new AlgebraLimit();
  const work=a.map((row,i)=>[...row,b[i]]);
  let previous=one;
  for(let k=0;k<n-1;k++) {
    const pivot=work.findIndex((row,i)=>i>=k&&row[k].size);
    if(pivot<0) return null;
    [work[k],work[pivot]]=[work[pivot],work[k]];
    for(let i=k+1;i<n;i++) {
      for(let j=k+1;j<=n;j++) {
        const value=add(multiply(work[i][j],work[k][k]),multiply(work[i][k],work[k][j]),-1n);
        work[i][j]=exactDivide(value,previous);
      }
      work[i][k]=zero;
    }
    previous=work[k][k];
  }
  const denominator=work[n-1][n-1];
  if(!denominator.size) return null;
  const numerators=Array(n);
  for(let i=n-1;i>=0;i--) {
    let value=multiply(work[i][n],denominator);
    for(let j=i+1;j<n;j++) value=add(value,multiply(work[i][j],numerators[j]),-1n);
    numerators[i]=exactDivide(value,work[i][i]);
  }
  return {denominator,numerators};
}

export function polynomialText(poly,symbols) {
  if(!poly.size) return '0';
  return [...poly].sort(([x],[y])=>compare(factors(y),factors(x))).map(([key,n],i)=>{
    const product=[];
    for(const factor of factors(key)) {
      if(product.at(-1)?.factor===factor) product.at(-1).power++;
      else product.push({factor,power:1});
    }
    const magnitude=n<0n?-n:n;
    const value=[...(!key||magnitude!==1n?[String(magnitude)]:[]),...product.map(({factor,power})=>
      symbols[factor]+(power===1?'':power===2?'²':power===3?'³':'^'+power))].join('·');
    return (n<0n?(i?' − ':'−'):(i?' + ':''))+value;
  }).join('');
}
function gcd(a,b) {
  a=a<0n?-a:a;b=b<0n?-b:b;
  while(b) [a,b]=[b,a%b];
  return a;
}
export function fractionText(numerator,denominator,symbols) {
  if(!numerator.size) return '0';
  const terms=[...numerator,...denominator];
  let shared=factors(terms[0][0]),common=0n;
  for(const [key,n] of terms) {
    const remaining=factors(key);
    shared=shared.filter(term=>{
      const index=remaining.indexOf(term);
      if(index<0) return false;
      remaining.splice(index,1);
      return true;
    });
    common=gcd(common,n);
  }
  if(leading(denominator).n<0n) common=-common;
  const reduce=poly=>new Map([...poly].map(([key,n])=>[removeFactors(factors(key),shared).join(','),n/common]));
  const a=reduce(numerator),b=reduce(denominator);
  try {return polynomialText(exactDivide(a,b),symbols);}
  catch(error) {
    if(error instanceof AlgebraLimit) throw error;
  }
  const display=poly=>{
    const value=polynomialText(poly,symbols);
    return poly.size>1?'('+value+')':value;
  };
  return display(a)+' / '+display(b);
}

// A missing pivot in the square system need not imply inconsistent constraints.
// Continue over the remaining columns of the augmented matrix to compare ranks.
export function singularReason(matrix,rhs,symbols) {
  const rows=matrix.map((row,i)=>[...row,rhs[i]]);
  let rank=0,previous=one;
  for(let col=0;col<rows.length;col++) {
    const pivot=rows.findIndex((r,i)=>i>=rank&&r[col].size);
    if(pivot<0) continue;
    [rows[rank],rows[pivot]]=[rows[pivot],rows[rank]];
    const p=rows[rank][col];
    for(let i=rank+1;i<rows.length;i++){
      for(let j=col+1;j<=rows.length;j++){
        const v=add(multiply(rows[i][j],p),multiply(rows[i][col],rows[rank][j]),-1n);
        rows[i][j]=exactDivide(v,previous);
      }
    }
    previous=p;rank++;
  }
  const conflict=rows.slice(rank).find(row=>row.at(-1).size);
  return conflict?'Contradiction pour des paramètres indépendants. Condition nécessaire · 0 = '+polynomialText(conflict.at(-1),symbols):
    'Indétermination · '+(rows.length-rank)+' degré(s) de liberté. Vérifier les réseaux flottants et les branches redondantes.';
}

// Scaled pivoting on the real block matrix of a complex linear system.
// Keep the exact polynomial solver above independent of numerical tolerances.
export function solveRealMatrix(rows){
  const n=rows.length;
  const scales=rows.map(r=>Math.max(...Array.from(r).slice(0,n).map(Math.abs)));
  const singular=()=>Error('Système indéterminé ou mal conditionné. Vérifier la masse, les bornes flottantes et les sources idéales.');
  for(let k=0;k<n;k++){
    let p=k;
    const score=i=>Math.abs(rows[i][k])/(scales[i]||1);
    for(let i=k+1;i<n;i++) if(score(i)>score(p)) p=i;
    if(!(score(p)>1e-14)) throw singular();
    [rows[p],rows[k]]=[rows[k],rows[p]];
    [scales[p],scales[k]]=[scales[k],scales[p]];
    for(let i=k+1;i<n;i++){
      const factor=rows[i][k]/rows[k][k];
      if(factor) for(let j=k+1;j<=n;j++) rows[i][j]-=factor*rows[k][j];
    }
  }
  const x=new Float64Array(n);
  for(let i=n-1;i>=0;i--){
    let v=rows[i][n];
    for(let j=i+1;j<n;j++) v-=rows[i][j]*x[j];
    x[i]=v/rows[i][i];
    if(!Number.isFinite(x[i])) throw singular();
  }
  return x;
}

// Ascending real coefficients. Laguerre iteration with real linear or
// conjugate quadratic deflation. Check the reconstructed polynomial before use.
export function polynomialRoots(coefficients){
  const addC=([x,y],[a,b])=>[x+a,y+b];
  const mul=([x,y],[a,b])=>[x*a-y*b,x*b+y*a];
  const scale=([x,y],k)=>[x*k,y*k];
  const mag=z=>Math.hypot(...z);
  const inverse=([x,y])=>[x/(x*x+y*y),-y/(x*x+y*y)];
  const sqrt=([x,y])=>{
    const r=Math.hypot(x,y);
    return [Math.sqrt(Math.max(0,(r+x)/2)),(y<0?-1:1)*Math.sqrt(Math.max(0,(r-x)/2))];
  };
  const failed=()=>{throw Error('Factorisation numérique mal conditionnée.');};
  const roots=[],original=coefficients.slice();
  while(original.length>1&&!original.at(-1)) original.pop();
  if(!original[0]&&original.length===1) return [];
  while(!original[0]) {original.shift();roots.push({re:0,im:0});}
  const degree=original.length-1;
  if(!degree) return roots;
  if(degree>16) throw Error('Factorisation limitée au degré 16.');
  const unit=Math.exp((Math.log(Math.abs(original[0]))-Math.log(Math.abs(original.at(-1))))/degree);
  const normalized=original.map((v,i)=>v*unit**i/original[0]);
  if(!normalized.every(Number.isFinite)||!normalized.at(-1)) failed();
  let c=normalized.slice(),rebuilt=[1];
  while(c.length>1){
    const n=c.length-1;
    let z=[0,0];
    for(let k=0;k<100;k++){
      let p=[c[n],0],d=[0,0],half=[0,0],bound=Math.abs(c[n]);
      for(let j=n-1;j>=0;j--){
        half=addC(mul(half,z),d);d=addC(mul(d,z),p);
        p=addC(mul(p,z),[c[j],0]);bound=bound*mag(z)+Math.abs(c[j]);
      }
      if(mag(p)<=2e-14*bound) break;
      const g=mul(d,inverse(p)),g2=mul(g,g);
      const h=addC(g2,scale(mul(half,inverse(p)),-2));
      const delta=sqrt(scale(addC(scale(h,n),scale(g2,-1)),n-1));
      const plus=addC(g,delta),minus=addC(g,scale(delta,-1));
      const den=mag(plus)>mag(minus)?plus:minus;
      z=mag(den)?addC(z,scale(inverse(den),-n)):[Math.cos(k+1),Math.sin(k+1)];
    }
    const [x,y]=z;
    const pair=n>1&&Math.abs(y)>1e-8*mag(z);
    const factor=pair?[x*x+y*y,-2*x,1]:[-x,1];
    if(!factor[0]||!factor.every(Number.isFinite)) failed();
    roots.push({re:x*unit,im:pair?Math.abs(y)*unit:0});
    if(pair) roots.push({re:x*unit,im:-Math.abs(y)*unit});
    const q=Array(n+2-factor.length).fill(0);
    for(let i=q.length-1;i>=0;i--){
      q[i]=c[i+factor.length-1];
      factor.forEach((v,j)=>{c[i+j]-=q[i]*v;});
    }
    c=q;
    const product=Array(rebuilt.length+factor.length-1).fill(0);
    rebuilt.forEach((v,i)=>factor.forEach((w,j)=>{product[i+j]+=v*w;}));
    rebuilt=product;
  }
  if(rebuilt.some((v,i)=>!Number.isFinite(v)||Math.abs(v*c[0]-normalized[i])>1e-6*Math.max(1,Math.abs(normalized[i])))) failed();
  return roots;
}
