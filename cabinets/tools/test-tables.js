// Run: node tools/test-tables.js   Any thrown error means a kitchen table would not fit together.
require('../engine.js');require('../tables.js');require('../prices.js');require('../library.js');require('../shopping.js');const C=Cab,S={...C.DEF},R=Math.random,pick=a=>a[R()*a.length|0];
const eq=(a,b,m)=>{if(Math.abs(a-b)>1e-6)throw Error(m+': '+a+' vs '+b)};
// ---------- kitchen tables ----------
// Checked with plain geometry, apart from the code that makes the shapes: is this point inside this piece of wood?
{const poly=(p,u,v)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)c=!c}return c};
const inP=(q,x,y,z)=>{const[a,b,c,w,h,d]=q,s=q.s;if(x<a||y<b||z<c||x>a+w||y>b+h||z>c+d)return false;if(!s)return true;if(s.k==='x')return poly(s.p,z,y);if(s.k==='z')return poly(s.p,x,y);
 if(s.k==='lathe'){let r=0;s.p.forEach(([v,R],i)=>{const n=s.p[i+1];if(n&&y>=v&&y<=n[0])r=R+(n[1]-R)*(n[0]>v?(y-v)/(n[0]-v):0)});return Math.hypot(x-s.c[0],z-s.c[1])<r}
 const t=(y-b)/h;return poly(s.b.map((p,i)=>[p[0]+(s.t[i][0]-p[0])*t,p[1]+(s.t[i][1]-p[1])*t]),x,z)};
// Where wood is meant to pass through wood: half laps, wedged tenons, and rails let into a turned post
const joins=[/^X leg\|X leg$/,/foot\|(Short )?foot$/i,/top arm\|(Short )?top arm$/i,/^Post\|Long rail$/,/^Long rail\|Wedge$/];
const spans=b=>b.parts.flatMap(p=>p.boxes.flatMap(q=>(q.multi||[q]).map(x=>[p.name,x,q])));
let nt=0,pairs=0,refused=0;const fits=(c,b,n=5)=>{const bs=spans(b);nt++;const top=C.topShape(b.spec);
 for(const[nm,x]of bs){const D=b.spec.D;if(x[0]<-1e-6||x[1]<-1e-6||x[2]<-1e-6||x[0]+x[3]>c.W+1e-6||x[1]+x[4]>c.H+1e-6||x[2]+x[5]>D+1e-6||x.slice(3).some(v=>!(v>0)))throw Error('table envelope '+nm+' '+x+JSON.stringify(c))}
 for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const[A,a,qa]=bs[i],[B,d,qb]=bs[j];if(qa===qb)continue;if(joins.some(r=>r.test([A,B].join('|'))||r.test([B,A].join('|'))))continue;
  const lo=[0,1,2].map(k=>Math.max(a[k],d[k])+.02),hi=[0,1,2].map(k=>Math.min(a[k]+a[k+3],d[k]+d[k+3])-.02);if(lo.some((v,k)=>v>=hi[k]))continue;pairs++;
  for(let u=0;u<=n;u++)for(let v=0;v<=n;v++)for(let w=0;w<=n;w++){const p=[u,v,w].map((t,k)=>lo[k]+(hi[k]-lo[k])*t/n);if([-.02,.02].every(e=>inP(a,p[0]+e,p[1],p[2])&&inP(d,p[0]+e,p[1],p[2])&&inP(a,p[0],p[1]+e,p[2])&&inP(d,p[0],p[1]+e,p[2])&&inP(a,p[0],p[1],p[2]+e)&&inP(d,p[0],p[1],p[2]+e)))throw Error('table overlap '+A+' x '+B+' at '+p.map(v=>v.toFixed(2))+' '+JSON.stringify(c))}}
 // the top covers its own outline once: every spot inside is covered by exactly one board
 const tops=bs.filter(([n])=>/board$|end$/.test(n)&&/Top|Leaf|Breadboard/.test(n));for(let i=0;i<60;i++){const x=R()*c.W,z=R()*b.spec.D,y=c.H-.01,k=new Set(tops.filter(t=>inP(t[1],x,y,z)).map(t=>t[2])).size,ins=top.inside(x,z);if(ins&&k!==1&&!tops.some(([,q])=>[q[2],q[2]+q[5]].some(e=>Math.abs(z-e)<.02)||[q[0],q[0]+q[3]].some(e=>Math.abs(x-e)<.02))&&top.inside(x,z,.1)||!ins&&k)throw Error('top board gap '+[x,z,k,ins]+JSON.stringify(c))}
 // every board bought is big enough for the finished piece, and the glued-up blanks are thick enough
 b.parts.forEach(p=>{if(!(p.L>0&&p.W>0&&p.qty>0)||/undefined|NaN/.test(p.note+p.name))throw Error('table part '+p.name+JSON.stringify(c))});
 b.legs.forEach(l=>{const p=b.parts.find(p=>p.name===l.name),m=p.m,use=m.kind==='stick'?m.t-S.millT:m.t;if(l.n*use<l.t-1e-6||p.qty!==l.qty*l.n||p.L<l.L)throw Error('blank too small '+l.name+JSON.stringify(c));if(!b.warn.length&&(m.kind==='stick'?m.W-S.millW:p.W)<l.w-1e-6)throw Error('blank too narrow '+l.name+JSON.stringify(c));
  const q=p.boxes[0].multi||[p.boxes[0]],h=Math.max(...q.map(x=>x[1]+x[4]))-Math.min(...q.map(x=>x[1])),w=Math.max(...q.map(x=>x[0]+x[3]))-Math.min(...q.map(x=>x[0])),d=Math.max(...q.map(x=>x[2]+x[5]))-Math.min(...q.map(x=>x[2]));if(l.L>Math.hypot(h,w,d)+1e-6)throw Error('piece longer than drawn '+l.name);if(l.L<Math.max(h,w,d)-l.w-1e-6)throw Error('piece shorter than drawn '+l.name+' '+l.L+' '+[w,h,d])});
 // the top boards add up to the width of the table
 const tb=b.parts.find(p=>p.name==='Top board'),lf=b.parts.find(p=>p.name==='Leaf board');eq(tb.boxes.reduce((a,q)=>a+q[5],0)+(lf?lf.boxes.reduce((a,q)=>a+q[5],0):0),b.spec.D,'top width '+c.name)};
const T=C.LIB.filter(l=>l.tbl);if(T.length<35||new Set(T.map(l=>l.tbl)).size!==Object.keys(C.BASES).length||!Object.keys(C.SHAPES).every(k=>T.some(l=>(l.shape||'rect')===k)))throw Error('the table library should use every base and every shape');
for(const l of T){const b=C.build({...l,qty:1},S);if(b.bad||b.warn.length)throw Error(l.name+': '+b.warn);fits(l,b,8);if(/undefined|NaN/.test(b.facts.join()))throw Error('facts '+l.name);
 if(!C.basesFor(l.shape||'rect').includes(l.tbl))throw Error('base does not suit the shape '+l.name);const bench=/bench/i.test(l.name),kids=/kids/i.test(l.name),n=C.seatsOf(l);
 if(!bench&&!kids&&b.knee<24)throw Error('no knee room '+l.name+' '+b.knee);if(bench&&!(l.H<=24&&l.D<=16))throw Error('bench size '+l.name);if(l.work?n!==0:!(n>=2))throw Error('seats '+l.name+' '+n);
 // room for each person: 21 inches of edge or more
 if(!l.work&&!bench){const s=b.spec,edge=s.shape==='round'?Math.PI*l.W:s.shape==='oval'?Math.PI*Math.sqrt((l.W*l.W+s.D*s.D)/2):(s.D<23?1:2)*l.W+(s.D>=28?2*s.D:0);if(edge/n<22)throw Error('seats squeezed in '+l.name+' '+edge/n)}
 if((l.wood||'pine')==='pine'&&b.parts.some(p=>p.m&&p.m.kind==='stick'&&p.L>96))throw Error('longer than a pine board '+l.name)}
const J=(l,o)=>C.all({S,cabs:[{...l,...o,id:'t',qty:2}],walls:[]});for(const l of T){const r=J(l);if(!(r.mat>0)||r.mats.some(m=>m.pack&&m.pack.big.length))throw Error('price '+l.name);r.rows.forEach(x=>{if(x.name==='Hairpin leg')throw Error('bought legs in the cut list')})}
eq(J(T.find(l=>l.tbl==='hairpin')).hw.hair,2,'hairpin sets');const dl=J(T.find(l=>l.name==='Drop-leaf table')).hw;eq(dl.leaf,4,'leaf hinges');eq(dl.sup,4,'leaf supports');
for(let i=0;i<4000;i++){const shape=pick(Object.keys(C.SHAPES)),W=24+R()*96|0,o={type:'desk',name:'Random',tbl:pick(C.basesFor(shape)),shape,W,D:shape==='round'?W:12+R()*40|0,H:pick([14,18,24,29.25,30,36,42]),wood:pick(Object.keys(C.WOODS)),base:pick(Object.keys(C.WOODS)),topT:pick([4,6,8]),edge:pick(['square','eased','bevel']),bread:pick([true,false]),low:pick(['none','box','h','shelf']),col:pick(['turned','square']),leaf:pick([0,0,8,12]),posts:pick([1,2]),legS:pick([undefined,undefined,2,3,4,6]),apH:pick([undefined,undefined,3,6]),oh:pick([undefined,0,2,5]),ohEnd:pick([undefined,0,2,8,16]),cr:pick([undefined,1,6]),qty:1},b=C.build(o,S);if(b.bad){refused++;if(!b.warn[0])throw Error('refused without a reason');continue}
 if(b.warn.some(w=>/stick/.test(w)))continue;fits(o,b,3)}
console.log('tables ok',T.length,'in the library,',nt,'checked,',pairs,'pairs of parts,',refused,'refused')}
