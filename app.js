'use strict';
const $=id=>document.getElementById(id);
const months=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const regions=['Sudeste','Sul','Nordeste','Centro-Oeste','Norte'];
const cats=['Eletrônicos','Casa','Moda','Esportes'];
const channels=['E-commerce','Loja física','Marketplace'];
const colors=['#3864dd','#13a58b','#e9a23b','#9464d7','#e36e81','#547b9d','#7d9950','#c46e45'];
const weights=[.39,.24,.17,.12,.08], catW=[.38,.28,.21,.13], chanW=[.52,.30,.18];
let dataYear=2025;
const records=[];
for(let m=0;m<12;m++) for(let r=0;r<5;r++) for(let c=0;c<4;c++) for(let h=0;h<3;h++){
  const season=[.83,.86,.91,.88,1,1.04,.96,1.08,1.11,1.15,1.40,1.31][m];
  const noise=1+.075*Math.sin((m+1)*7+r*3+c*5+h*2);
  const orders=Math.round(8500*season*weights[r]*catW[c]*chanW[h]*noise);
  const ticket=[520,310,190,240][c]*(1+r*.018+h*.025+m*.004);
  const revenue=Math.round(orders*ticket);
  const target=Math.round(revenue/(.92+.14*Math.sin(m*.8+r*.18+c*.1)+.05));
  const profit=Math.round(revenue*[.23,.31,.38,.29][c]);
  records.push({m,region:regions[r],cat:cats[c],channel:channels[h],orders,revenue,target,profit});
}
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const num=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:0});
const pct=n=>(n*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';
const compact=n=>n>=1e6?(n/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':n>=1000?(n/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':num(n);
function sum(a){return a.reduce((v,r)=>{for(const k of ['orders','revenue','target','profit'])v[k]+=r[k];return v},{orders:0,revenue:0,target:0,profit:0})}
function group(a,key,values){return values.map(v=>({label:v,...sum(a.filter(r=>r[key]===v))}))}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const tip=s=>' data-tip="'+esc(s)+'" tabindex="0"';
const svg=(w,h,body,label)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+body+'</svg>';
const txt=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(s)+'</text>';
const line=(x,y,X,Y,stroke='var(--grid)',extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+stroke+'" '+extra+'/>';
function axes(w,h,max,labels,format){
  const L=55,R=15,T=14,B=32,W=w-L-R,H=h-T-B;
  let s='';
  for(let i=0;i<=4;i++){let y=T+H*i/4;s+=line(L,y,w-R,y)+txt(L-7,y+4,format(max*(1-i/4)),'end')}
  const xs=labels.map((_,i)=>L+(labels.length===1?W/2:W*i/(labels.length-1)));
  labels.forEach((l,i)=>{if(labels.length<=8||i%2===0||i===labels.length-1)s+=txt(xs[i],h-9,l)});
  return {s,xs,y:v=>T+H-H*v/max,L,W,T,H};
}
function trend(a,ms){
 const w=720,h=260,max=Math.ceil(Math.max(...a.flatMap(r=>[r.revenue,r.target]))/100000)*100000;
 let z=axes(w,h,max,ms.map(m=>months[m]),compact),s=z.s;
 const points=k=>a.map((r,i)=>z.xs[i]+','+z.y(r[k])).join(' ');
 s+='<defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3864dd" stop-opacity=".23"/><stop offset="1" stop-color="#3864dd" stop-opacity=".02"/></linearGradient></defs>';
 s+='<polygon fill="url(#area)" points="'+z.xs[0]+','+z.y(0)+' '+points('revenue')+' '+z.xs.at(-1)+','+z.y(0)+'"/>';
 s+='<polyline points="'+points('target')+'" fill="none" stroke="var(--mutedline)" stroke-width="2" stroke-dasharray="5 5"/>';
 s+='<polyline points="'+points('revenue')+'" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>';
 a.forEach((r,i)=>s+='<circle cx="'+z.xs[i]+'" cy="'+z.y(r.revenue)+'" r="5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"'+tip(months[ms[i]]+' · '+money(r.revenue))+'/>');
 $('trend').innerHTML=svg(w,h,s,'Receita e meta por mês');
}
function donut(a){
 const total=a.reduce((s,r)=>s+r.revenue,0);let offset=0;
 let circles='<circle cx="90" cy="90" r="66" fill="none" stroke="var(--grid)" stroke-width="24"/>';
 a.forEach((r,i)=>{let len=r.revenue/total*414.69;circles+='<circle cx="90" cy="90" r="66" fill="none" stroke="'+colors[i%colors.length]+'" stroke-width="24" stroke-dasharray="'+len+' '+(414.69-len)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 90 90)"'+tip(r.label+' · '+money(r.revenue))+'/>';offset+=len});
 circles+='<text x="90" y="87" text-anchor="middle" style="font-size:17px;font-weight:700;fill:var(--ink)">'+compact(total)+'</text>'+txt(90,104,'Receita');
 $('donut').innerHTML='<div class="donutwrap">'+svg(180,180,circles,'Receita por categoria')+'<div class="keys">'+a.map((r,i)=>'<div class="key"><i style="--c:'+colors[i%colors.length]+'"></i>'+r.label+'<b>'+pct(r.revenue/total)+'</b></div>').join('')+'</div></div>';
}
function horizontal(id,a,key,format,max){
 const w=410,L=102,R=60,row=36,W=w-L-R;
 const min=Math.min(0,...a.map(r=>r[key])),scale=v=>L+W*(v-min)/(max-min),zero=scale(0);
 let s='';
 a.forEach((r,i)=>{
  const y=10+i*row,v=r[key],end=scale(v),left=Math.min(zero,end);
  s+=txt(L-8,y+17,r.label,'end')+'<rect x="'+L+'" y="'+y+'" width="'+W+'" height="23" rx="5" fill="var(--grid)"/><rect x="'+left+'" y="'+y+'" width="'+Math.max(0,Math.abs(end-zero))+'" height="23" rx="5" fill="'+colors[i%colors.length]+'"'+tip(r.label+' · '+format(v))+'/>'+txt(Math.max(L+3,end+5),y+16,format(v),'start');
 });
 $(id).innerHTML=svg(w,Math.max(50,a.length*row+8),s,id);
}
function bars(a,ms){
 const w=410,h=210,max=Math.ceil(Math.max(...a.map(r=>r.orders))/500)*500,L=45,R=10,T=12,B=29,W=w-L-R,H=h-T-B;
 let s='';for(let i=0;i<=4;i++){let y=T+H*i/4;s+=line(L,y,w-R,y)+txt(L-5,y+4,compact(max*(1-i/4)),'end')}
 const step=W/a.length;
 a.forEach((r,i)=>{let x=L+step*i+step*.16,bh=H*r.orders/max;s+='<rect x="'+x+'" y="'+(T+H-bh)+'" width="'+step*.68+'" height="'+bh+'" rx="3" fill="var(--accent)"'+tip(months[ms[i]]+' · '+num(r.orders)+' pedidos')+'/>';if(a.length<=6||i%2===0)s+=txt(x+step*.34,h-8,months[ms[i]])});
 $('orders').innerHTML=svg(w,h,s,'Pedidos por mês');
}
function scatter(a,ms){
 const w=720,h=245,L=75,R=30,T=15,B=40,W=w-L-R,H=h-T-B;
 const maxX=Math.ceil(Math.max(...a.map(r=>r.orders))/500)*500;
 const maxY=Math.ceil(Math.max(...a.map(r=>r.revenue/r.orders))/100)*100;
 let s='';for(let i=0;i<=4;i++){let y=T+H*i/4,x=L+W*i/4;s+=line(L,y,w-R,y)+txt(L-8,y+4,compact(maxY*(1-i/4)),'end')+txt(x,h-19,compact(maxX*i/4))}
 a.forEach((r,i)=>{let x=L+W*r.orders/maxX,y=T+H-H*(r.revenue/r.orders)/maxY;s+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="var(--accent)" fill-opacity=".8" stroke="var(--surface)" stroke-width="2"'+tip(months[ms[i]]+' · '+num(r.orders)+' pedidos · '+money(r.revenue/r.orders))+'/>'});
 s+=txt(L+W/2,h-2,'Pedidos');$('scatter').innerHTML=svg(w,h,s,'Relação entre pedidos e ticket médio em reais');
}
function heat(a,ms){
 const w=720,h=35+cats.length*33,L=94,T=8,step=(w-L-8)/ms.length,rh=33;
 let max=Math.max(...a.flat().map(r=>r.revenue)),s='';
 a.forEach((row,j)=>{s+=txt(L-8,T+j*rh+20,cats[j],'end');row.forEach((r,i)=>{let x=L+i*step,y=T+j*rh;s+='<rect x="'+(x+2)+'" y="'+y+'" width="'+(step-4)+'" height="27" rx="4" fill="#3864dd" fill-opacity="'+(.12+.88*r.revenue/max)+'"'+tip(cats[j]+' · '+months[ms[i]]+' · '+money(r.revenue))+'/>'})});
 ms.forEach((m,i)=>s+=txt(L+step*(i+.5),h-8,months[m]));
 $('heat').innerHTML=svg(w,h,s,'Mapa de calor da receita por categoria e mês');
}
function render(){
 const n=Number($('period').value),reg=$('region').value;
 const ms=[...new Set(records.filter(r=>reg==='all'||r.region===reg).map(r=>r.m))].sort((a,b)=>a-b).slice(-n);
 const a=records.filter(r=>ms.includes(r.m)&&(reg==='all'||r.region===reg));
 const total=sum(a),monthly=group(a,'m',ms),byCat=group(a,'cat',cats),byReg=group(a,'region',regions),byChan=group(a,'channel',channels);
 $('kpis').innerHTML=[['Receita total',money(total.revenue),'No período selecionado'],['Pedidos',num(total.orders),'Quantidade de pedidos'],['Ticket médio',money(total.revenue/total.orders),'Receita por pedido'],['Meta atingida',pct(total.revenue/total.target),'Meta '+money(total.target)]].map(([l,v,d])=>'<div class="kpi"><div class="label">'+l+'</div><div class="value">'+v+'</div><div class="sub">'+d+'</div></div>').join('');
 trend(monthly,ms);donut(byCat);
 const activeReg=reg==='all'?byReg:byReg.filter(r=>r.label===reg);
 horizontal('regions',activeReg,'revenue',compact,Math.max(...activeReg.map(r=>r.revenue))*1.12);
 bars(monthly,ms);
 horizontal('margin',byCat.map(r=>({...r,margin:r.revenue?r.profit/r.revenue:0})),'margin',pct,Math.max(.45,...byCat.map(r=>r.revenue?r.profit/r.revenue:0)));
 horizontal('channels',byChan.map(r=>({...r,share:r.revenue/total.revenue})),'share',pct,Math.max(.65,...byChan.map(r=>r.revenue/total.revenue)));
 scatter(monthly,ms);
 heat(cats.map(c=>group(a.filter(r=>r.cat===c),'m',ms)),ms);
 $('rows').innerHTML=monthly.map((r,i)=>'<tr><td>'+months[ms[i]]+' '+dataYear+'</td><td>'+money(r.revenue)+'</td><td>'+money(r.target)+'</td><td>'+num(r.orders)+'</td><td>'+money(r.revenue/r.orders)+'</td><td><span class="badge">'+pct(r.revenue/r.target)+'</span></td></tr>').join('');
 return {monthly,ms};
}
$('period').addEventListener('change',render);$('region').addEventListener('change',render);
$('reset').onclick=()=>{$('period').value='12';$('region').value='all';render()};
$('theme').onclick=()=>{const dark=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=dark?'light':'dark';try{localStorage.setItem('atlas-theme',dark?'light':'dark')}catch(e){}};
try{document.documentElement.dataset.theme=localStorage.getItem('atlas-theme')||'light'}catch(e){}
$('export').onclick=()=>{
 const {monthly,ms}=render();
 const csv='Mês;Receita;Meta;Pedidos;Ticket médio\n'+monthly.map((r,i)=>[months[ms[i]]+' '+dataYear,r.revenue,r.target,r.orders,(r.revenue/r.orders).toFixed(2)].join(';')).join('\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='atlas-vendas.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
const tipEl=$('tip');
function showTip(el,x,y){tipEl.textContent=el.dataset.tip;tipEl.hidden=false;tipEl.style.left=Math.max(8,Math.min(x+12,window.innerWidth-tipEl.offsetWidth-8))+'px';tipEl.style.top=Math.max(8,Math.min(y+12,window.innerHeight-tipEl.offsetHeight-8))+'px'}
document.addEventListener('pointermove',e=>{let el=e.target.closest('[data-tip]');if(el)showTip(el,e.clientX,e.clientY);else tipEl.hidden=true});
document.addEventListener('focusin',e=>{let el=e.target.closest('[data-tip]');if(el){let b=el.getBoundingClientRect();showTip(el,b.left,b.bottom)}});
document.addEventListener('focusout',()=>tipEl.hidden=true);
render();

