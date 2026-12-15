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
