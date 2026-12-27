// Run: node tools/test-engine.js   Any thrown error means part sizes are wrong.
require('../engine.js');require('../prices.js');require('../library.js');require('../shopping.js');const C=Cab,S={...C.DEF},R=Math.random,pick=a=>a[R()*a.length|0];
const eq=(a,b,m)=>{if(Math.abs(a-b)>1e-6)throw Error(m+': '+a+' vs '+b)},P=(b,n)=>b.parts.find(p=>p.name===n);
function check(c,gi){const b=C.build(c,{...S,grooveIn:gi||(R()<.7?.75:.375)});if(b.bad)return b;const bs=[];b.parts.forEach(p=>{if(!(p.L>0&&p.W>0))throw Error('neg');if(/rawer bottom/.test(p.name)||/panel/.test(p.name))return;p.boxes.forEach(q=>(q.multi||[q]).forEach(x=>bs.push([p.name,x])))});
 for(const[nm,x]of bs)if(x[0]<-1e-6||x[1]<-1e-6||x[2]<-1e-6||x[0]+x[3]>c.W+1e-6||x[1]+x[4]>c.H+1e-6||x[2]+x[5]>(c.corner==='ell'?c.W2:c.D+.7501)||x.slice(3).some(v=>!(v>0)))throw Error('envelope '+nm+JSON.stringify(c));
 for(let a=0;a<bs.length;a++)for(let d=a+1;d<bs.length;d++){const A=bs[a][1],B=bs[d][1],M=[0,1,2].map(k=>Math.min(A[k]+A[k+3],B[k]+B[k+3])-Math.max(A[k],B[k]));if(Math.min(...M)>.01){const n=bs[a][0]+bs[d][0];if(Math.min(...M)<=.2501&&/Bottom|Fixed|Pull-out shelf/.test(n)&&/Side|Divider|Pull-out end/.test(n))continue;if(c.corner==='ell'&&Math.min(...M)<=.2501&&/Bottom|Fixed/.test(n)&&/Back [AB]/.test(n))continue;throw Error('overlap '+bs[a][0]+' x '+bs[d][0]+' '+M+' '+JSON.stringify(c))}}return b}
for(const l of C.LIB.filter(l=>l.type!=='desk'))for(const style of['ff','fl'])for(const front of['shaker','slab'])for(const back of['flat','groove']){const b=check({...l,style,front,back,qty:1});if(b.bad||b.warn.length)console.log(l.name,style,front,b.warn)}
let ok=0,bad=0;const row=()=>{const t=pick(['drawer','false','door','open']);return{t,h:pick([0,0,5,6,8,12,20]),n:pick([1,2]),fx:pick([0,1,2]),adj:pick([0,1,2])}};
for(let i=0;i<12000;i++){const type=pick(['base','upper','tall']);const b=check({type,style:pick(['ff','fl']),front:pick(['shaker','slab']),back:pick(['flat','groove']),W:12+R()*50|0,H:type=='tall'?84:type=='upper'?15+R()*30|0:34.5,D:type=='upper'?12:24,bays:Array.from({length:1+R()*3|0},()=>({w:pick([0,0,12.5]),rows:Array.from({length:1+R()*4|0},row)}))});b.bad?bad++:ok++}
console.log('random ok',ok,'refused',bad,'library',C.LIB.length);
const b=C.build({type:'base',style:'fl',front:'slab',back:'flat',W:18,H:34.5,D:24,bays:[{w:0,rows:[{t:'drawer',h:6},{t:'drawer',h:0},{t:'drawer',h:0}]}]},S);console.log(b.units.drawers[0]);

let g=C.build({type:'upper',style:'fl',front:'slab',back:'groove',W:30,H:30,D:12,bays:[{w:0,rows:[{t:'door',h:0,n:2,fx:1,adj:0}]}]},S);
eq(P(g,'Side').W,12,'g side');eq(P(g,'Back').W,28.5+.5-.0625,'g back w');eq(P(g,'Back').L,30-.75+.25-.0625,'g back h');eq(P(g,'Bottom').W,11,'g bottom');eq(P(g,'Top').W,12,'g top');
let dk=0,db=0;const over=(c,b)=>{const bs=[];b.parts.forEach(p=>p.boxes.forEach(x=>bs.push([p.name,x])));for(const[n,x]of bs)if(x.slice(0,3).some(v=>v<-1e-6)||x[0]+x[3]>c.W+1e-6||x[1]+x[4]>c.H+1e-6||x[2]+x[5]>c.D+1e-6||x.slice(3).some(v=>!(v>0)))throw Error('desk env '+n+x+JSON.stringify(c));for(let a=0;a<bs.length;a++)for(let d=a+1;d<bs.length;d++){const A=bs[a][1],B=bs[d][1],m=Math.min(...[0,1,2].map(k=>Math.min(A[k]+A[k+3],B[k]+B[k+3])-Math.max(A[k],B[k])));if(m>.01&&!(m<=.2501&&/Unit shelf/.test(bs[a][0]+bs[d][0])))throw Error('desk overlap '+bs[a][0]+' x '+bs[d][0]+' '+m+JSON.stringify(c))}};
for(const l of C.LIB.filter(l=>l.type==='desk')){const b=C.build({...l,qty:1},S);if(b.bad||b.warn.length)console.log(l.name,b.warn);else over(l,b)}
for(let i=0;i<8000;i++){const c={type:'desk',qty:1,W:30+R()*130|0,H:pick([28,30,36]),D:pick([20,24,28,34,40]),leg:pick(Object.keys(C.LEGS)),blank:pick(['p2x4','p2x6']),topB:pick(['single','strips','ply']),topMat:'mel34',edge:pick(['solid','band']),edgeH:pick([1.5,2.5]),edgeBack:pick([true,false]),oh:pick([0,.5,2]),rails:pick(['none','back','both']),tower:pick([true,false]),towerW:pick([14,24]),towerPos:pick(['left','center','right']),tShelves:pick([1,2,3]),tBase:pick([0,3]),towerBack:pick([true,false]),ledge:pick([null,{h:16,d:4}]),mat:{case:'mel34'}};const b=C.build(c,S);if(b.bad){db++;continue}dk++;over(c,b)}
console.log('desks ok',dk,'refused',db);
const j={S,cabs:[{...C.LIB.find(l=>l.name.startsWith('Two-player desk, loop')),id:'a',qty:1},{...C.LIB[0],id:'b',qty:2,style:'ff',front:'slab',back:'flat',mat:{case:'mel34'}}],walls:[{n:'Wall 1',w:200,h:96,top:{on:true,b:'strips',m:'mel34',e:'solid',oh:1.5}}]};
const q=C.all(j);q.mats.forEach(m=>console.log(m.name,m.amount,m.cost.toFixed(2)));q.rows.forEach(r=>r.ci!==1&&console.log(r.code,r.name,r.qty,C.fmt(r.L)+' x '+C.fmt(r.W),r.mid));

j.walls[0].ledge={h:16,d:4};const q2=C.all(j);console.log('ledge');q2.rows.forEach(r=>/^T|leg rail|Unit side/i.test(r.code+r.name)&&console.log(r.code,r.name,r.qty,C.fmt(r.L)+' x '+C.fmt(r.W),r.mid));
// plumbing: nothing in a drawer box may sit in, or behind and in line with, the plumbing plus clearance
let pu=0,pl=0,pf=0,pn=0;
for(let i=0;i<12000;i++){const W=24+R()*48|0,H=pick([31.5,33,34.5]),D=pick([18,21,24]);const c={type:'base',style:pick(['ff','fl']),front:pick(['slab','shaker']),back:pick(['flat','groove']),W,H,D,bays:pick([[{w:0,rows:[{t:'drawer',h:pick([6,8,12])},{t:'drawer',h:0},{t:'drawer',h:0}]}],[{w:0,rows:[{t:'false',h:7},{t:'drawer',h:0},{t:'drawer',h:0}]},{w:12,rows:[{t:'drawer',h:6},{t:'drawer',h:0}]}]]),plumb:{on:true,x:pick([0,W/2-3,W/3]),x2:0,pw:pick([4,8,10.3]),pf:pick([8,11.4,14]),pb:pick([0,12,16.2,20]),bd:pick([0,5,7.5]),bw:pick([14,18]),bf:pick([3,6]),clr:pick([.5,1])}};
 const b=check(c);if(b.bad)continue;pn++;pf+=b.units.blocked||0;b.units.drawers.forEach(u=>{u.notch?pu++:u.low&&pl++;if(u.notch){const n=u.notch;eq(n.wl+n.wr+n.w+4*.5,u.bw,'u width');eq(n.bottom.left+n.bottom.w+(n.wr+.4375),u.bW,'bottom notch')}});
 b.parts.filter(p=>p.group==='drawer').forEach(p=>p.boxes.forEach(q=>(q.multi||[q]).forEach(x=>b.plumb.forEach(o=>{if(Math.min(x[0]+x[3],o.x1+o.c)-Math.max(x[0],o.x0-o.c)>.001&&x[1]+x[4]>o.y0-o.c+.001&&x[1]<o.y1&&x[2]<o.z+o.c-.001)throw Error('hits plumbing '+p.name+JSON.stringify(c))}))))}
console.log('vanities',pn,'U drawers',pu,'lowered',pl,'refused drawers',pf);
const vv=C.build({...C.LIB.find(l=>l.name==='Vanity, all drawers'),style:'fl',front:'slab',back:'flat',qty:1},S);vv.units.drawers.forEach(u=>console.log(JSON.stringify(u)));vv.parts.filter(p=>p.group==='drawer').forEach(p=>console.log(p.name,p.qty,C.fmt(p.L),'x',C.fmt(p.W),p.note));
for(const st of['ff','fl'])for(const l of C.LIB.filter(l=>/Vessel/.test(l.name))){const b=check({...l,style:st,front:'slab',back:'flat',qty:1});console.log(l.name,st,b.bad,b.warn,b.units.drawers.map(u=>[C.fmt(u.fh),u.bh,u.notch&&u.notch.w+'x'+u.notch.d]+''))}

// already built: boxes must come out the same as a new cabinet with that opening, and clear the opening on all sides
let bt=0;for(let i=0;i<6000;i++){const st=pick(['ff','fl']);const c={type:pick(['base','tall','upper']),style:st,front:'slab',back:'flat',qty:1,built:true,rails:pick([true,false]),open:{w:7+R()*30|0,h:16+R()*30|0,d:pick([14,19.5,23]),f:pick([.75,4.75,5.5])},bays:[{w:0,rows:pick([[{t:'drawer',h:0},{t:'drawer',h:0}],[{t:'pull',h:0,sh:pick([0,1,2]),cl:pick([0,3])}],[{t:'drawer',h:6},{t:'pull',h:0,sh:1}],[{t:'door',h:0,n:1,fx:1,adj:1}]])}]};
 Object.assign(c,C.outer(c,S));const o=C.openingOf(c,S);eq(o.w,c.open.w,'w');eq(o.h,c.open.h,'h');eq(o.d,c.open.d,'d');const b=check(c);if(b.bad)continue;bt++;
 const x0=(c.W-c.open.w)/2,y0=C.openingOf(c,S).f;if(b.parts.some(p=>!p.skip&&(p.group==='frame'||/^(Side|Bottom|Back|Top)/.test(p.name))))throw Error('case part kept');
 b.parts.filter(p=>p.group==='drawer').forEach(p=>p.boxes.forEach(q=>(q.multi||[q]).forEach(x=>{if(x[0]<x0+.499||x[0]+x[3]>x0+c.open.w-.499||x[1]<y0+.2||x[1]+x[4]>y0+c.open.h-.2||x[2]<c.D-c.open.d+.2)throw Error('tight '+p.name+JSON.stringify(c)+x)})))}
console.log('built ok',bt);

// ---------- inset doors and drawer fronts ----------
const box=p=>p.boxes.flatMap(q=>q.multi||[q]),near=(a,b)=>Math.abs(a-b)<1e-6;
// Worked out by hand: 30 wide frame, 1 1/2 stiles and rails, 3/32 all around
{const c={type:'base',style:'ff',front:'slab',back:'flat',fit:'inset',W:30,H:34.5,D:24,bays:[{w:0,rows:[{t:'drawer',h:6},{t:'door',h:0,n:2,fx:1,adj:1}]}]},b=check(c),f=P(b,'Drawer front'),d=P(b,'Door');
 eq(f.L,26.8125,'inset drawer w');eq(f.W,6,'inset drawer h');eq(d.W,13.3125,'inset pair w');eq(d.L,19.625,'inset door h');eq(P(b,'Drawer side').L,22,'inset slide');eq(b.units.drawers[0].bw,26,'inset box w');
 const k=C.build({...c,style:'fl'},S);eq(P(k,'Drawer front').L,28.3125,'fl inset drawer w');eq(P(k,'Door').W,14.0625,'fl inset pair w');eq(P(k,'Fixed shelf').W,23,'fl inset shelf depth');eq(P(k,'Adjustable shelf').W,21.75,'fl inset adj depth')}
let ins=0,ib=0;
for(let i=0;i<9000;i++){const type=pick(['base','upper','tall']),c={type,fit:'inset',style:pick(['ff','fl']),front:pick(['shaker','slab']),back:pick(['flat','groove']),W:14+R()*48|0,H:type=='tall'?84:type=='upper'?18+R()*27|0:34.5,D:type=='upper'?12:24,bays:Array.from({length:1+R()*3|0},()=>({w:0,rows:Array.from({length:1+R()*4|0},()=>({t:pick(['drawer','false','door','open','pull']),h:pick([0,0,5,6,8,12]),n:pick([1,2]),fx:pick([0,1,2]),adj:pick([0,1,2]),sh:pick([0,1])}))}))};
 const b=check(c);if(b.bad){ib++;continue}ins++;
 const fr=b.parts.filter(p=>p.group==='front').flatMap(p=>box(p).map(x=>[p.name,x])),solid=b.parts.filter(p=>p.group==='frame'||p.group==='case'&&!/Adjustable|Back|Nailer/.test(p.name)).flatMap(p=>box(p).map(x=>[p.name,x]));
 for(const[n,x]of fr){if(!/panel/.test(n)&&!near(x[2]+x[5],24*(c.D>12)+12*(c.D==12)))throw Error('inset not flush '+n+JSON.stringify(c));
  // nothing beside a front, at the face of the cabinet, may come closer than the gap
  for(const[m,y]of solid)if(y[2]+y[5]>c.D-.01&&x[0]<y[0]+y[3]+.0937&&x[0]+x[3]>y[0]-.0937&&x[1]<y[1]+y[4]+.0937&&x[1]+x[4]>y[1]-.0937)throw Error('inset tight '+n+' '+m+' '+x+' / '+y+JSON.stringify(c))}}
console.log('inset ok',ins,'refused',ib);

// ---------- blind corners ----------
// By hand: 45 wide, neighbor 24 deep, 3 filler: opening is 45 - 27 - 1 1/2 = 16 1/2, door laps 1/2 each side
{const c={...C.LIB.find(l=>l.name==='Blind corner base'),style:'ff',front:'slab',back:'flat',qty:1},b=check(c);eq(P(b,'Door').W,17.5,'blind door');eq(P(b,'Blind cover').W,22.5,'blind cover');eq(P(b,'Frame corner stile').W,3,'blind stile');eq(P(b,'Corner filler').W,3,'filler');eq(P(b,'Frame rail').L,42,'blind rail');
 const ex=box(P(b,'Door'))[0];eq(ex[0],1,'blind door x');const l=C.build({...c,side:'left'},S);eq(box(P(l,'Door'))[0][0],26.5,'left blind door x');if(C.build({...c,bays:[{w:0,rows:[{t:'drawer',h:0}]}]},S).bad!==true)throw Error('blind drawer allowed')}
let bk=0,bb=0;
for(let i=0;i<6000;i++){const up=R()<.4,nb=up?12:pick([21,24]),fill=pick([1.5,2,3,4]),c={type:up?'upper':'base',corner:'blind',side:pick(['left','right']),nb,fill,fit:pick(['over','inset']),style:pick(['ff','fl']),front:pick(['shaker','slab']),back:pick(['flat','groove']),W:nb+fill+7+R()*20|0,H:up?30:34.5,D:up?12:24,qty:1,bays:[{w:0,rows:pick([[{t:'door',h:0,n:pick([1,2]),fx:pick([0,1,2]),adj:pick([0,1,2])}],[{t:'false',h:6},{t:'door',h:0,n:1,fx:1,adj:0}],[{t:'door',h:12,n:1,fx:0,adj:0},{t:'open',h:0,fx:1,adj:0}]])}]};
 const b=check(c);if(b.bad){bb++;continue}bk++;const cover=nb+fill;
 // no door may reach the part the next cabinet hides, or the first inch beside it
 b.parts.filter(p=>p.group==='front').flatMap(box).forEach(x=>{const a=c.side==='left'?x[0]:c.W-x[0]-x[3];if(a<nb+fill-.51)throw Error('blind door in the corner '+JSON.stringify(c))});
 // the face is closed from the wall to the door
 const face=b.parts.filter(p=>/Blind cover|Frame|Side/.test(p.name)).flatMap(box).filter(x=>x[2]+x[5]>c.D-.01&&x[1]<c.H/2&&x[1]+x[4]>c.H/2).map(x=>c.side==='left'?[x[0],x[0]+x[3]]:[c.W-x[0]-x[3],c.W-x[0]]).sort((a,d)=>a[0]-d[0]);let to=0;face.forEach(q=>{if(q[0]<=to+1e-6)to=Math.max(to,q[1])});if(to<cover-1e-6)throw Error('blind face open at '+to+JSON.stringify(c))}
console.log('blind corners ok',bk,'refused',bb);

// ---------- L-shaped corners ----------
// By hand, 36 x 36 x 24 with a face frame: bottom 36 - 1 1/2 + 1/2 = 35 square, corner cut out 35 1/2 - 23 1/4 = 12 1/4
{const c={...C.LIB.find(l=>l.name==='L-shaped corner base'),style:'ff',front:'slab',back:'flat',qty:1},b=check(c),q=P(b,'Bottom');eq(q.L,35,'ell bottom');eq(q.W,35,'ell bottom');if(!q.note.includes('12 1/4 along the length × 12 1/4 along'))throw Error(q.note);eq(P(b,'Top').L,34.5,'ell top');eq(P(b,'Back A').W,35.25,'ell back a');eq(P(b,'Back B').W,34.5,'ell back b');eq(P(b,'Side').W,23.25,'ell side');
 const d=b.parts.filter(p=>p.name==='Door').map(p=>p.W);eq(d[0],10.125,'ell door a');eq(d[1],11,'ell door b');eq(P(b,'Door').L,28.5,'ell door h');const r=b.parts.filter(p=>p.name==='Frame rail').map(p=>p.L);eq(r[0],11.25,'ell rail a');eq(r[1],10.5,'ell rail b')}
let ek=0,eb2=0;
for(let i=0;i<8000;i++){const up=R()<.4,D=up?pick([12,13]):pick([21,24]),W=D+8+R()*14|0,W2=D+8+R()*14|0,c={type:up?'upper':'base',corner:'ell',side:pick(['left','right']),W,W2,D,H:up?pick([30,42]):pick([33,34.5]),fit:pick(['over','inset']),style:pick(['ff','fl']),front:pick(['shaker','slab']),back:pick(['flat','groove']),qty:1,bays:[{w:0,rows:[{t:pick(['door','door','open']),h:0,n:1,fx:pick([0,1,2]),adj:pick([0,1,2])}]}]};
 const b=check(c);if(b.bad){eb2++;continue}ek++;const flip=x=>c.side==='left'?x:[c.W-x[0]-x[3],...x.slice(1)];
 // nothing but toe kicks, frame and fronts may stand in the open inside corner of the L
 b.parts.forEach(p=>box(p).map(flip).forEach(x=>{if(x[0]+x[3]>D+.7501&&x[2]+x[5]>D+.7501&&x[0]>D-1e-6&&x[2]>D-1e-6)throw Error('in the way '+p.name+x+JSON.stringify(c))}));
 // the L pieces really are the size on the cut list, less the corner that is cut out
 b.parts.filter(p=>/^(Bottom|Top|Fixed shelf|Adjustable shelf)$/.test(p.name)).forEach(p=>{const m=box(p),x0=Math.min(...m.map(x=>x[0])),x1=Math.max(...m.map(x=>x[0]+x[3])),z0=Math.min(...m.map(x=>x[2])),z1=Math.max(...m.map(x=>x[2]+x[5]));eq(Math.max(x1-x0,z1-z0),p.L,'ell L');eq(Math.min(x1-x0,z1-z0),p.W,'ell W');
  const n=p.note.match(/then cut ([\d /]+) along the length × ([\d /]+) along the width/),cut=C.parse(n[1])*C.parse(n[2]),area=m.reduce((t,x)=>t+x[3]*x[5],0);if(Math.abs(p.L*p.W-cut-area)>1.5)throw Error('ell cutout '+p.note+p.L+' '+p.W+' '+area)});
 if(c.bays[0].rows[0].t==='door'){const h=b.parts.filter(p=>/^Door( stile)?$/.test(p.name));if(!h.length&&!b.warn.length)throw Error('ell doors')}}
console.log('L corners ok',ek,'refused',eb2);

// ---------- corners on the walls, and worktops that meet there ----------
{const cab=(n,o)=>({...C.LIB.find(l=>l.name===n),style:'ff',front:'slab',back:'flat',qty:1,id:n+R(),...o}),top={on:true,b:'strips',m:'mel34',e:'solid',oh:1.5},wall=(w,o)=>({n:'W',w,h:96,top,...o});
 for(const[name,len]of[['L-shaped corner base',36],['Blind corner base',27]]){
  const right={S:{...S},walls:[wall(120),wall(110)],cabs:[cab(name),cab('Three drawers',{wall:0}),cab('Three drawers',{wall:1})]};C.arrange(right.cabs);if(!right.cabs[1].corner&&!right.cabs[2].corner)throw Error('arrange');
  const a=C.place(right,0),b=C.place(right,1),k=a.out.find(o=>o.c.corner);eq(k.x+k.c.W,120,'corner at the end');eq(b.out[0].x,len,'next wall starts past the corner');eq(b.floor,len+18,'next wall used');
  const t=C.tops(right).filter(x=>x.wall===1);eq(t.length,1,'one top');eq(t[0].x,25.5,'top starts where the other stops');eq(t[0].W,len+18-25.5,'top length');if(!t[0].buttL)throw Error('butt');
  const tb=C.build(t[0],S),edges=P(tb,'Top edge, end');eq(edges.qty,1,'no edging at the butt');eq(P(tb,'Top').L,t[0].W-.75,'butt core');over(t[0],tb);
  const left={S:{...S},walls:[wall(120),wall(110)],cabs:[cab(name,{side:'left',wall:1}),cab('Three drawers',{wall:0})]},l0=C.place(left,0),l1=C.place(left,1);eq(l1.out[0].x,0,'left corner x');eq(l0.floor,len+18,'left corner claims the wall before');
  C.all(right);C.all(left)}
 const led={S:{...S},walls:[wall(120,{ledge:{h:16,d:4}}),wall(110)],cabs:[cab('L-shaped corner base'),cab('Three drawers',{wall:1})]};eq(C.place(led,1).out[0].x,40,'ledge pushes the corner out');
 const alone={S:{...S},walls:[wall(120),wall(110)],cabs:[cab('L-shaped corner base')]},ta=C.tops(alone);eq(ta.length,2,'arm gets its own top');eq(ta[1].W,10.5,'arm top')}
console.log('corner walls ok');

// ---------- units ----------
C.setUnit('mm');
for(const[v,m]of[[.75,'19'],[24,'609.5'],[23.5,'597'],[34.5,'876.5'],[0,'0'],[-1,'-25.5'],[26.8125,'681']])if(C.fmt(v)!==m)throw Error('mm '+v+' '+C.fmt(v));
eq(C.parse('610'),610/25.4,'mm typed');eq(C.parse('23 1/2'),23.5,'fraction in mm');eq(C.parse('24"'),24,'inch mark in mm');eq(C.parse('10\' 6"'),126,'feet in mm');if(C.val(.09375)!=='2.4')throw Error('val');
for(let i=0;i<3000;i++){const v=R()*200;if(Math.abs(C.fmt(v)/25.4-v)>.25/25.4+1e-6)throw Error('mm rounding '+v);if(Math.abs(C.parse(C.val(v))-v)>.05/25.4+1e-6)throw Error('mm box '+v)}
// switching units must not move a single part
for(const l of C.LIB){const c={...l,style:'ff',front:'shaker',back:'flat',fit:'inset',qty:1},size=()=>JSON.stringify(C.build(c,S).parts.map(p=>[p.name,p.L,p.W,p.boxes]));C.setUnit('mm');const a=size();C.setUnit('in');if(a!==size())throw Error('unit changed '+l.name)}
C.setUnit('in');
for(const[t,v]of[['23 1/2',23.5],['10\'',120],['10\' 6"',126],['10\'-6 1/2"',126.5],['10 ft 6 in',126],['8.5ft',102],['610mm',610/25.4],['34.5"',34.5],["24''",24]])eq(C.parse(t),v,'typed '+t);
for(const t of['','abc','10\' x','-4'])if(!Number.isNaN(C.parse(t)))throw Error('should not read '+t+C.parse(t));
for(const[v,t]of[[120,"10'"],[126.5,"10' 6 1/2\""],[96,"8'"],[18,'18']])if(C.feet(v)!==t)throw Error('feet '+C.feet(v));for(let i=0;i<2000;i++){const v=24+R()*400;if(Math.abs(C.parse(C.feet(v))-v)>1/64+1e-6)throw Error('feet round trip '+v)}
console.log('units ok');
// library: every build, in every style, must fit together and come up without a warning
{const names=new Set();let n=0;const okWarn=(c,w)=>c.corner==='blind'&&c.type==='base'&&/sag/.test(w),clean=(c,b)=>{const w=b.warn.filter(w=>!okWarn(c,w));if(b.bad||w.length)throw Error('library '+c.name+' '+[c.style,c.front,c.fit,c.back]+': '+w)};
const looks=['ff','fl'].flatMap(style=>['shaker','slab'].flatMap(front=>['over','inset'].map(fit=>({style,front,fit}))));
for(const l of C.LIB){if(names.has(l.name))throw Error('two builds named '+l.name);names.add(l.name);if(!C.CATS.includes(l.cat))throw Error('no category '+l.cat);if(/\d\d|\d *(\/|in|mm|")/.test((l.note||'')+(l.tip||'')))throw Error('size written into text: '+l.name);
 if(l.type==='desk'){const b=C.build({...l,qty:1},S);clean(l,b);over(l,b);n++;continue}
 for(const k of looks)for(const back of['flat','groove']){const c={...l,...k,back,qty:1};for(const gi of[.75,.375])clean(c,check(c,gi));n++}}
for(const s of C.SETS)for(const k of looks){const cabs=C.arrange(C.expand(s,k,0).map((c,i)=>({...c,id:'s'+i}))),job={S,cabs,walls:s.w.map(w=>({n:'W',w,h:96,top:s.top?{on:true,m:'mel34',b:'strips',e:'solid',solid:'pine34',oh:1.5}:undefined}))};
 cabs.forEach(c=>{clean(c,check(c));n++});C.tops(job).forEach(t=>clean(t,C.build(t,S)));
 s.w.forEach((w,i)=>{const p=C.place(job,i);if(Math.abs(p.floor-w)>.01||p.upper>w+.01)throw Error('set does not fill its wall '+s.name+' '+i+' '+p.floor+' '+p.upper);p.out.forEach((a,x)=>p.out.forEach((b,y)=>{if(y>x&&Math.min(a.x+a.c.W,b.x+b.c.W)-Math.max(a.x,b.x)>.01&&Math.min(a.y+a.c.H,b.y+b.c.H)-Math.max(a.y,b.y)>.01)throw Error('set overlaps '+s.name)}));
  p.out.forEach(o=>{if(o.y+o.c.H>96)throw Error('set too tall '+s.name)})})}
console.log('library ok',C.LIB.length,'builds',C.SETS.length,'walls',n,'checked')}
// a worktop that runs over an open space, and one that stops at it
{const u=(gap,over,W=24)=>({...C.LIB.find(l=>l.name==='Three drawers'),style:'ff',front:'slab',back:'flat',qty:1,W,gap,over}),t=(cabs,w=120)=>C.tops({S,cabs,walls:[{n:'W',w,h:96,top:{on:true,m:'mel34',b:'strips',e:'solid',oh:1.5}}]}).map(q=>[q.x,q.W,q.span]+'');
const is=(a,b)=>{if(a.join('|')!==b)throw Error('worktop '+a.join('|')+' not '+b)};
is(t([u(0),u(24,true),u(0)]),'0,96,24');is(t([u(0),u(24,false),u(0)]),'0,24,0|48,48,0');is(t([u(24,true),u(0)]),'0,72,24');is(t([u(0),{...u(24,true),H:30}]),'0,24,0|48,24,0');is(t([u(0),{...u(24,true),qty:2}]),'0,96,24');
if(!C.build(C.tops({S,cabs:[u(0),u(48,true)],walls:[{n:'W',w:120,h:96,top:{on:true,m:'mel34',b:'strips',e:'solid',oh:1.5}}]})[0],S).warn.length)throw Error('no span warning')}
// no toe kick: no notch and no kick board
{let k=0;for(let i=0;i<3000;i++){const c={type:pick(['base','tall']),style:pick(['ff','fl']),front:'slab',back:pick(['flat','groove']),fit:pick(['over','inset']),W:14+R()*40|0,H:16+R()*40|0,D:14+R()*10|0,toeH:pick([0,2,3,6]),bays:Array.from({length:1+R()*2|0},()=>({w:0,rows:[row()]}))},b=check(c);if(b.bad)continue;k++;if(!c.toeH!==!P(b,'Toe kick')||!c.toeH&&/Notch front bottom/.test(P(b,'Side').note))throw Error('toe '+JSON.stringify(c));eq(P(b,'Side').L,c.H,'side with toe')}console.log('toe kicks ok',k)}
// closet rods, hooks and casters
{const b=C.build({type:'tall',style:'fl',front:'slab',fit:'over',back:'flat',qty:1,W:36,H:84,D:24,hooks:3,casters:4,toeH:0,bays:[{w:0,rows:[{t:'open',h:40,rod:1},{t:'door',h:0,n:2,rod:1}]}]},S);
eq(b.units.rods.length,2,'rods');eq(b.units.rods[0].len,34.5-.125,'rod length');eq(b.units.rods[0].y,84-.75-2.5,'rod height');eq(b.hw.rod,2*34.375/12,'rod feet');eq(b.hw.cup,2,'cups');eq(b.hw.hook,3,'hooks');eq(b.hw.caster,4,'casters');if(b.warn.length)throw Error(b.warn+'');
const w=o=>C.build({type:'tall',style:'fl',front:'slab',back:'flat',qty:1,W:36,H:84,D:24,...o,bays:[{w:0,rows:[{t:'door',h:0,n:2,rod:1,...o.row}]}]},S);
for(const[o,re]of[[{row:{fx:1}},/no shelves/],[{D:16},/hangers/],[{W:60},/center support/],[{casters:4},/toe kick/]])if(!re.test(w(o).warn+''))throw Error('no warning '+re);if(w({row:{fx:1}}).hw.rod)throw Error('rod counted with shelves');
// rods stay inside their opening and never touch another part
let k=0;for(const l of C.LIB)for(const style of['ff','fl'])for(const fit of['over','inset'])for(const back of['flat','groove']){const c={...l,style,fit,back,front:'shaker',qty:1};if(c.type==='desk')continue;const b=C.build(c,S);(b.units.rods||[]).forEach(u=>{k++;b.parts.forEach(p=>p.boxes.forEach(q=>(q.multi||[q]).forEach(x=>{if(Math.min(...[[u.x,u.len],[u.y-.65,1.3],[u.z-.65,1.3]].map(([a,n],i)=>Math.min(a+n,x[i]+x[i+3])-Math.max(a,x[i])))>.01)throw Error('rod hits '+p.name+' in '+l.name)})))})}
const job={S,cabs:[{...C.LIB.find(l=>l.name==='Double hang'),id:'a',qty:2,style:'fl',front:'slab',back:'flat'},{...C.LIB.find(l=>l.name==='Rolling shop cart'),id:'b',qty:1,style:'fl',front:'slab',back:'flat'},{...C.LIB.find(l=>l.name==='Two lockers'),id:'c',qty:1,style:'fl',front:'slab',back:'flat'}],walls:[{n:'W',w:200,h:96}]},h=Object.fromEntries(C.all(job).hard.map(r=>[r.name,r.n]));
eq(h['Closet rod, feet'],12,'job rod');eq(h['Rod end cups, pairs'],4,'job cups');eq(h['Casters'],4,'job casters');eq(h['Coat hooks'],4,'job hooks');
const o=n=>{const c=JSON.parse(JSON.stringify(C.LIB.find(l=>l.name===n)));c.bays.forEach(q=>q.rows.forEach(r=>delete r.rod));delete c.casters;c.tip='Add it. They are not in the hardware list.';return c};
const u=C.upgrade(o('Double hang')),v=C.upgrade(o('Rolling shop cart')),x=C.upgrade({...o('Double hang'),name:'Mine'});if(u.tip||!u.bays[0].rows.every(r=>r.rod)||v.casters!==4||/hardware/.test(v.tip)||!x.tip)throw Error('older reminder not swapped');
console.log('rods, hooks, casters ok',k)}
// file rails and the hook board
{const f=(W,D,h,o)=>C.build({type:'base',style:'fl',front:'slab',back:'flat',qty:1,W,H:31,D,...o,bays:[{w:0,rows:[{t:'drawer',h,file:1},{t:'drawer',h:0}]}]},S);
let b=f(18,24,13),u=b.units.drawers[0];if(b.warn.length||u.file.wide||b.hw.file!==1||b.units.drawers[1].file)throw Error('file '+b.warn);eq(u.file.len,u.len-1,'file rail length');
b=f(36,22,13);u=b.units.drawers[0];if(b.warn.length||!u.file.wide)throw Error('lateral '+b.warn);eq(u.file.len,u.iw,'lateral rail length');
for(const[x,re]of[[f(18,24,8),/hanging files need/],[f(14,24,13),/wider/],[f(36,14,13),/deeper/]])if(!re.test(x.warn+''))throw Error('no file warning '+re);
const hb={type:'upper',style:'ff',front:'slab',back:'flat',qty:1,W:60,H:14,D:14,hooks:6,board:true,bays:[{w:0,rows:[{t:'open',h:0}]}]};b=C.build(hb,S);u=P(b,'Hook board');eq(u.L,60,'board');eq(u.W,5.5,'board width');eq(b.units.board.at[0],5,'first hook');eq(b.units.board.at[5],55,'last hook');
if(P(C.build({...hb,type:'base',H:34.5},S),'Hook board')||!/no hooks/.test(C.build({...hb,hooks:0},S).warn+''))throw Error('hook board');
if(!C.cutlist({S,cabs:[{...hb,id:'q'}],walls:[{n:'W',w:100,h:96}]}).rows.some(r=>r.name==='Hook board'&&r.mid==='hard'))throw Error('hook board not in the cut list');
eq(C.all({S,cabs:[{...C.LIB.find(l=>l.name==='Lateral file'),id:'z',qty:2,style:'ff',front:'slab',back:'flat'}],walls:[{n:'W',w:100,h:96}]}).hard.find(r=>r.name==='File rails, pairs').n,4,'job file rails');
const o=JSON.parse(JSON.stringify(C.LIB.find(l=>l.name==='Lateral file')));o.bays[0].rows.forEach(r=>delete r.file);o.tip='Add hanging file rails, and check';C.upgrade(o);if(!o.bays[0].rows.every(r=>r.file)||/^Add/.test(o.tip))throw Error('older file drawer');
const q=C.upgrade({...hb,board:undefined,tip:'The board is not in the cut list.'});if(!q.board||q.tip)throw Error('older hook board');console.log('file rails, hook board ok')}

// store prices: everything has one, old guesses move once, the owner's own prices stay
{const{PRICES:Q,DEF:D}=C,cl=o=>JSON.parse(JSON.stringify(o)),L=(s,id)=>s.lib.find(m=>m.id===id);
D.lib.forEach(m=>{const p=Q.lib[m.id];if(!p||!(p.price>0)||m.price!==p.price||!p.store||p.was.includes(p.price))throw Error('store price '+m.id)});
for(const k of['pHinge','pSlide','pPull','pPin','pDom','pClip','pRod','pCup','pHook','pCaster','pFile','pBand']){const p=Q.hw[k];if(!p||D[k]!==p.price||!(p.price>0)||p.was.includes(p.price))throw Error('store price '+k)}
eq(Q.lib.hard.price,8.5,'poplar');eq(Q.hw.pSlide.price,14.05,'slides');
const o=cl(D);delete o.priced;o.lib.forEach(m=>m.price=Q.lib[m.id].was[0]);for(const k in Q.hw)o[k]=Q.hw[k].was[0];
L(o,'birch34').price=61;o.pHinge=2.25;Object.assign(L(o,'mdf34'),{name:'Walnut sheet'});o.lib.push({id:'mine',kind:'sheet',name:'Mine',t:.75,L:96,W:48,price:75});
C.freshPrices(o,undefined);eq(L(o,'birch34').price,61,'own sheet');eq(o.pHinge,2.25,'own hinge');eq(L(o,'mdf34').price,42,'renamed');eq(L(o,'mine').price,75,'added');eq(L(o,'maple34').price,Q.lib.maple34.price,'moved');eq(o.pSlide,14.05,'moved slides');
eq(C.ownPrices(o).length,2,'own count');o.pSlide=18;C.freshPrices(o,o.priced);eq(o.pSlide,18,'moves only once');C.useStore(o);eq(C.ownPrices(o).length,0,'back to store');eq(L(o,'mine').price,75,'added kept');eq(L(o,'mdf34').price,42,'renamed kept');console.log('store prices ok')}

// shopping list: every kind of hardware adds up to the job's own count, packs always cover it, and nothing is over-bought by a whole pack
{const J=(cabs,o)=>({S:{...C.DEF,...o},cabs:cabs.map((c,i)=>({mat:{},...c,id:'s'+i})),walls:[]}),sl=(j,R=C.all(j))=>[C.shopping(j,R),R],all=(L,k)=>L.items.filter(x=>x.key.split('|')[0]===k),need=(L,k)=>all(L,k).reduce((a,x)=>a+x.need,0);
let nl=0;for(const l of C.LIB)for(const style of['ff','fl'])for(const fit of['over','inset']){const[L,R]=sl(J([{...l,style,fit,front:'slab',back:'flat',qty:3}])),h=R.hw;nl++;
 for(const[k,n]of[['pHinge',h.hinge],['pSlide',h.slide],['pPull',h.pull],['pPin',h.pin],['pDom',h.dom],['pClip',h.clip],['pCup',h.cup],['pHook',h.hook],['pCaster',h.caster],['pFile',h.file]])eq(need(L,k),n||0,l.name+' '+k);
 L.items.forEach(x=>{const p=C.PRICES.hw[x.key.split('|')[0]];if(!(x.covers>=x.need)||p&&x.key!=='pRod'&&x.covers-x.need>=p.per||!(x.cost>0)||!x.store||!x.buy)throw Error('shopping '+l.name+JSON.stringify(x))});
 eq(L.stores.reduce((a,g)=>a+g.cost,0),L.total,'store totals');R.mats.forEach(m=>{const x=L.items.find(x=>x.key==='m-'+m.id);if(!x)throw Error('left off '+l.name+m.id);if(m.kind!=='solid'){const area=m.rows.reduce((a,r)=>a+r.qty*r.L*(m.sheet?r.W:1),0);if(!m.pack.big.length)eq(x.need,m.n,'sheets');else if(x.need<Math.max(1,m.n)||x.need*m.L*(m.sheet?m.W:1)<area)throw Error('too few sheets '+l.name)}else if(x.need*5.5*96/144<m.bf-1e-6)throw Error('short of boards '+l.name)})}
const dr=(n,D=24)=>({type:'base',style:'fl',front:'slab',back:'flat',W:18,H:34.5,D,qty:1,bays:[{w:0,rows:Array.from({length:n},()=>({t:'drawer',h:0}))}]}),slides=(n,o)=>all(sl(J([dr(n)],o))[0],'pSlide')[0];
eq(slides(1).cost,21,'one pair');eq(slides(2).cost,42,'two pairs');eq(slides(3).cost,56.2,'three pairs: the pack is cheaper');eq(slides(4).cost,56.2,'four');eq(slides(5).cost,77.2,'pack and a pair');if(slides(5).buy!=='1 pack of 4 + 1 single pair')throw Error(slides(5).buy);eq(slides(5,{pSlide:10}).cost,50,'own price');
eq(all(sl(J([dr(2),dr(2,18)]))[0],'pSlide').length,2,'slide lengths kept apart');
const j=J([dr(4)]);j.got={pPull:10};let L=sl(j)[0];if(!all(L,'pPull')[0].got)throw Error('tick');eq(L.total-L.left,25.15,'left');j.cabs[0].qty=3;if(all(sl(j)[0],'pPull')[0].got)throw Error('tick kept after the job grew');
const f=J([dr(1)]);f.S.lib=f.S.lib.map(m=>m.id==='birch34'?{...m,name:'Mine'}:m);if(!sl(f)[0].stores.some(g=>g.name==='No store yet'))throw Error('no store');console.log('shopping lists ok',nl)}
{const j={S:{...C.DEF},cabs:[{...C.LIB.find(l=>l.name==='Wardrobe, hang and shelves'),id:'m',mat:{},style:'ff',front:'slab',back:'flat',qty:1}],walls:[]},t=u=>{C.setUnit(u);const L=C.shopping(j,C.all(j));C.setUnit('in');return L.items.map(x=>x.name+(x.key==='pRod'?'':x.uses)+x.note+x.buy).join()};if(t('in')!==t('mm'))throw Error('store sizes changed with the unit');console.log('shopping in inches ok')}
// parts bigger than a sheet or board are in the price
{const one=(W,H,o={})=>C.all({S:{...C.DEF,...o},cabs:[{id:'w',mat:{},type:'tall',style:'fl',front:'slab',back:'flat',W,H,D:14,qty:1,bays:[{w:0,rows:[{t:'open',h:0,fx:1,adj:0}]}]}],walls:[]}),bk=R=>R.mats.find(m=>m.id==='birch14');
let m=bk(one(60,80));if(m.pack.big.length)throw Error('back not split');eq(m.n,2,'two pieces 30 wide, one to a sheet');eq(m.cost,2*m.price,'cost');eq(bk(one(90,80)).n,2,'two pieces 45 wide');eq(bk(one(100,80)).n,3,'three pieces');eq(bk(one(40,80)).n,1,'fits');eq(bk(one(60,80,{grain:false})).n,2,'no grain');
const sd=one(20,80,{lib:C.DEF.lib.map(m=>m.id==='birch34'?{...m,L:60}:m)}).mats.find(m=>m.id==='birch34');if(!sd.pack.big.length||!(sd.n>sd.pack.sheets.length)||sd.n*60*48<sd.rows.reduce((a,r)=>a+r.qty*r.L*r.W,0))throw Error('oversized sides');
const S2={...C.DEF,lib:C.DEF.lib.map(m=>m.kind==='stick'?{...m,L:20}:m)},d=C.all({S:S2,cabs:[{...C.LIB.find(l=>l.name.startsWith('Two-player desk, loop')),id:'d',mat:{},qty:1}],walls:[]}).mats.find(m=>m.kind==='stick');
if(!d.pack.big.length||!(d.n>d.pack.boards.length)||d.n*20<d.rows.reduce((a,r)=>a+r.qty*r.L,0))throw Error('2x boards');eq(d.cost,d.n*d.price,'2x cost');console.log('oversized parts priced ok')}

// ---------- backs too big for one sheet ----------
{let split=0,whole=0,tips=0;const bs=b=>b.parts.filter(p=>/^Back/.test(p.name)&&!p.skip),near=(a,b)=>Math.abs(a-b)<1e-6;
const chk=(c,o={})=>{const S={...C.DEF,...o},b=C.build({mat:{},...c},S);if(b.bad||c.corner==='ell')return b;const p=bs(b),m=S.lib.find(m=>m.id==='birch14'),UL=m.L-2*S.trim,UW=m.W-2*S.trim,g=S.grain&&m.grain,T=.75;
 p.forEach(q=>{if(!(q.L<=UL+1e-6&&q.W<=UW+1e-6||!g&&q.W<=UL+1e-6&&q.L<=UW+1e-6))throw Error('piece too big '+q.L+'x'+q.W+JSON.stringify(c))});
 if(!b.units.seam){if(p.length!==1||p[0].name!=='Back')throw Error('back');whole++;return b}
 split++;const sm=b.units.seam;if(p.length!==sm.n||p.length<2)throw Error('count');
 const grv=c.back==='groove',full=c.type!=='base',y0=c.type==='upper'?0:c.toeH===undefined?S.toeH:c.toeH,Hf=c.H-y0,W=grv?c.W-1.5+2*S.groove-.0625:c.W+S.backOver,L=grv?Hf-(full?T-S.groove+.0625:0):Hf+S.backOver;
 const row=p.slice(0,p.length/(sm.rows.length+1)),col=p.filter((q,i)=>i%row.length===0);eq(row.reduce((a,q)=>a+q.W,0),W,'widths add up');eq(col.reduce((a,q)=>a+q.L,0),L,'heights add up');
 const x=row.map(q=>q.boxes[0]);x.slice(1).forEach((q,i)=>eq(q[0],x[i][0]+x[i][3],'boxes meet'));const play=grv?.03125:0,in0=grv?T-S.groove:0;eq(x[0][0],in0+play,'left');eq(x[x.length-1][0]+x[x.length-1][3],c.W-in0-play,'right');
 const d=b.parts.find(q=>q.name==='Divider'),mids=d?d.boxes.map(q=>(q.multi||[q])[0]).map(q=>q[0]+q[3]/2):[];sm.at.forEach((s,i)=>{eq(s.x,x[i+1][0],'seam place');if(s.solid&&!mids.some(m=>Math.abs(m-s.x)<.07))throw Error('seam is off the divider '+s.x+' '+mids)});
 if(sm.trim){tips++;const n=C.build({mat:{},...c,W:c.W-sm.trim},S);if(!n.bad&&n.units.seam)throw Error('narrower tip is wrong '+c.W+' '+sm.trim);if(sm.groove&&C.build({mat:{},...c,back:'groove'},S).units.seam)throw Error('groove tip is wrong')}return b};
for(const l of C.LIB.filter(l=>l.type!=='desk'))for(const style of['ff','fl'])for(const back of['flat','groove']){const b=chk({...l,style,back,front:'slab',qty:1});if(b.units.seam&&b.units.seam.loose)throw Error('library seam with nothing behind it '+l.name)}
const lib=(L,W,grain)=>({lib:C.DEF.lib.map(m=>m.id==='birch14'?{...m,L,W,grain}:m)});
for(let i=0;i<5000;i++){const type=pick(['base','upper','tall']);chk({type,style:pick(['ff','fl']),front:'slab',back:pick(['flat','groove']),W:30+R()*110|0,H:type==='tall'?80+R()*30|0:type==='upper'?15+R()*40|0:34.5,D:type==='upper'?12:24,qty:1,bays:Array.from({length:1+R()*5|0},()=>({w:0,rows:[{t:'open',h:0,fx:1}]}))},pick([{},{grain:false},lib(60,60,false),lib(96,48,false)]))}
const c0={type:'tall',style:'fl',front:'slab',back:'flat',W:48,H:84,D:14,qty:1,bays:[{w:0,rows:[{t:'open'}]},{w:0,rows:[{t:'open'}]}]};let b=chk(c0);eq(b.units.seam.at[0].x,24,'seam on the divider');eq(b.units.seam.trim,.5,'tip');eq(P(b,'Back, left piece').W,24.125,'piece');
b=chk({...c0,W:90,bays:[c0.bays[0],c0.bays[0],c0.bays[0]]});eq(b.units.seam.n,3,'both dividers');b=chk({...c0,W:60,bays:[c0.bays[0]]});if(!b.units.seam.loose)throw Error('no divider');
b=chk({...c0,W:92,bays:Array(4).fill(c0.bays[0])});eq(b.units.seam.n,2,'middle divider only');console.log('split backs ok',split,'in one piece',whole,'tips',tips)}

// ---------- where builds belong ----------
{const home=new Map();C.SHELF.forEach(s=>{if(!s.items.length||new Set(s.items).size!==s.items.length)throw Error('listed twice in one section '+s.room+' '+s.name);s.items.forEach(l=>home.has(l)||home.set(l,s))});
C.LIB.forEach(l=>{const h=home.get(l);if(!h)throw Error('not on any shelf: '+l.name);if(l.cat!==h.room||l.sec!==h.name)throw Error('wrong home '+l.name)});if(home.size!==C.LIB.length)throw Error('shelf count');
C.CATS.forEach(r=>{if(new Set(C.SHELF.filter(s=>s.room===r).flatMap(s=>s.items)).size!==C.SHELF.filter(s=>s.room===r).flatMap(s=>s.items).length)throw Error('listed twice in '+r)});C.SETS.forEach(s=>{if(!C.CATS.includes(s.cat))throw Error('whole wall in no room '+s.name)});
const must=[[/wall cabinets/i,l=>l.type==='upper'],[/^On the wall$/,l=>l.type==='upper'],[/Drawer bases|Sink bases|^Base cabinets$/,l=>l.type==='base'],[/Corner/,l=>!!l.corner],[/tables$|^Desks$|Dining tables/i,l=>l.type==='desk'||/End table/.test(l.name)]];C.SHELF.forEach(s=>must.forEach(([re,ok])=>re.test(s.name)&&s.items.forEach(l=>{if(!ok(l))throw Error(l.name+' does not belong in '+s.name)})));
for(const l of C.LIB)if(l.type==='upper'&&!C.SHELF.some(s=>s.items.includes(l)&&/wall|hall|hutch|Corner/i.test(s.name)))throw Error('wall cabinet filed with floor cabinets '+l.name);
// tables people sit at need room for knees under the rails, and benches need to slide under
let n=0;C.SHELF.find(s=>s.name==='Kitchen tables').items.forEach(l=>{const b=C.build({...l,qty:1},S),r=b.parts.filter(p=>p.name==='Support rail').flatMap(p=>p.boxes);if(b.bad||b.warn.length||!r.length)throw Error('table '+l.name+b.warn);const k=Math.min(...r.map(q=>q[1]));if(k<24)throw Error('no knee room '+l.name+' '+k);n++});console.log('shelves ok',C.CATS.length,'rooms',C.SHELF.length,'sections',home.size,'builds,',n,'tables')}
{const l=C.LIB.find(l=>l.name==='Trestle table, large'),x=o=>C.build({...l,...o,qty:1},S),leg=b=>b.parts.filter(p=>p.name==='Leg post board')[0].boxes;const b=x({}),q=leg(b);eq(q[0][0],10,'end overhang');eq(q[1][0]+q[1][3],l.W-10,'other end');const mid=q[0][2]+q[0][5]/2;if(Math.abs(mid-l.D/2)>.5)throw Error('posts are off center '+mid);eq(leg(x({ohEnd:undefined,oh:2}))[0][0],2,'old desks keep one overhang')}
