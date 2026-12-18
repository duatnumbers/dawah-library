'use strict';
importScripts('bayan-library-normalize.js');
let data=null, raw=null, folded=null;
const meta=fetch('../catalog.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data=d;data.items.forEach(i=>i.nt=norm(i.t));return d});
let bodies;
const loadParts=async()=>{const m=await fetch('../search-parts.json').then(r=>{if(!r.ok)throw Error();return r.json()});const arrs=await Promise.all(m.files.map(f=>fetch('../'+f).then(r=>{if(!r.ok)throw Error();return r.json()})));return arrs.flat()};const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(Error('timeout')),ms))]);const ensureBodies=()=>bodies??=withTimeout(loadParts(),30000).then(d=>{raw=d;folded=d.map(norm);return true}).catch(()=>{bodies=undefined;return false});
function select(message,full){
 const {q, scope,source,year,limit}=message, terms=termsFor(q), rows=[];let start=0;
 for(let ix=0;ix<data.items.length;ix++){
  const i=data.items[ix];if((scope?.startsWith('g:')&&i.c!==scope.slice(2))||(scope?.startsWith('t:')&&i.topic!==scope.slice(2))||(source&&i.s!==source)||(year&&!i.d.startsWith(year)))continue;
  const body=full?(folded?.[ix]||''):'';let score=0,at=-1,found=true;
  if(terms.length){for(const term of terms){const it=findAt(i.nt,term),ib=findAt(body,term);if(it<0&&ib<0){found=false;break}if(it>=0)score+=12;if(ib>=0){score++;if(at<0||ib<at)at=ib}}if(!found)continue;const phrase=norm(q);if(phrase&&findAt(i.nt,phrase)>=0)score+=40;if(phrase&&findAt(body,phrase)>=0)score+=10;}
  rows.push([score,ix,at]);
 }
 if(terms.length)rows.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 return {total:rows.length, hits:rows.slice(0,limit).map(([,ix,at])=>{const {t,id,c,topic,s,d,date_display}=data.items[ix];let snippet='';if(at>=0&&raw?.[ix]){const body=raw[ix],{m}=mapNorm(body);const center=m[at]||0;let left=Math.max(0,center-45),right=Math.min(body.length,center+152);while(left>0&&!/\s/u.test(body[left-1])&&center-left<90)left--; snippet=(left?'…':'')+body.slice(left,right)+(right<body.length?'…':'')}return {t,id,c:data.categories[c],topic:data.topics[topic],s:data.sources[s],d,date_display,snippet}})};
}
onmessage=async({data:m})=>{try{await meta;const textual=termsFor(m.q).length>0;if(textual&&!folded){postMessage({seq:m.seq,partial:true,...select(m,false)});const ok=await ensureBodies();postMessage({seq:m.seq,partial:false,titleOnly:!ok,...select(m,ok)});}else postMessage({seq:m.seq,partial:false,...select(m,Boolean(folded))});}catch{postMessage({seq:m.seq,error:true})}};
