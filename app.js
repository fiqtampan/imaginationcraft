const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// --- background tanah Minecraft (digenerate, tanpa file gambar)
const rnd=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;f(x);return c}
document.body.style.backgroundImage=`url(${mk(16,16,x=>{for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=`hsl(28,40%,${28+rnd()*14}%)`;x.fillRect(i,j,1,1)}}).toDataURL()})`;
// --- zip writer (tanpa library)
const crcT=(()=>{let t=[],c;for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=-1;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^-1)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
for(const[p,d]of Object.entries(files)){const n=enc.encode(p),c=crc(d),h=new DataView(new ArrayBuffer(30));
h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
parts.push(new Uint8Array(h.buffer),n,d);const e=new DataView(new ArrayBuffer(46));
e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);
cen.push(new Uint8Array(e.buffer),n);off+=30+n.length+d.length}
const cs=cen.reduce((a,b)=>a+b.length,0),end=new DataView(new ArrayBuffer(22));
end.setUint32(0,0x06054b50,true);end.setUint16(8,cen.length/2,true);end.setUint16(10,cen.length/2,true);end.setUint32(12,cs,true);end.setUint32(16,off,true);
return new Blob([...parts,...cen,end.buffer])}
// --- helper
const T=s=>new TextEncoder().encode(s),J=o=>T(JSON.stringify(o,null,2)),uid=()=>crypto.randomUUID();
const slug=s=>(s||'x').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')||'x';
const png=cv=>new Promise(r=>cv.toBlob(b=>b.arrayBuffer().then(a=>r(new Uint8Array(a)))));
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()};
const mix=(a,b)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round((v+y[i])/2).toString(16).padStart(2,'0')).join('')};
const shade=(h,v)=>{const n=parseInt(h.slice(1),16),f=c=>Math.max(0,Math.min(255,c+v));return`rgb(${f(n>>16)},${f((n>>8)&255)},${f(n&255)})`};
const ICON={};
function loadImg(e,k){const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>ICON[k]=i;i.src=URL.createObjectURL(f)}
$('#tpIcon').onchange=e=>loadImg(e,'tp');$('#adIcon').onchange=e=>loadImg(e,'ad');
const iconCv=(k,n,c)=>mk(128,128,x=>{if(ICON[k])x.drawImage(ICON[k],0,0,128,128);else{x.fillStyle=c;x.fillRect(0,0,128,128);x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(rnd()<.4)x.fillRect(i*8,j*8,8,8);x.fillStyle='#fff';x.font='bold 60px monospace';x.textAlign='center';x.fillText((n||'?')[0].toUpperCase(),64,88)}});
// --- tab
function tab(t){$$('section,nav button').forEach(e=>e.classList.remove('on'));$('#'+t).classList.add('on');$(`nav [data-t=${t}]`).classList.add('on')}
$$('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.t));
// --- texture pack
const tex=c=>mk(16,16,x=>{for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=shade(c,Math.floor((rnd()-.5)*50));x.fillRect(i,j,1,1)}});
$('#goTP').onclick=async()=>{const n=$('#tpName').value.trim()||'ImaginationPack',d=$('#tpDesc').value||'Dibuat dengan ImaginationCraft',c=$('#tpColor').value,java=$('#tpFmt').value==='java',F={};
const B={stone:['#7d7d7d','stone'],dirt:['#8b5a2b','dirt'],cobblestone:['#6b6b6b','cobblestone'],oak_planks:['#b8945f',java?'oak_planks':'planks_oak'],sand:['#dbcf9b','sand'],diamond_block:['#4ae0d0','diamond_block']};
for(const[,[nat,f]]of Object.entries(B))F[(java?'assets/minecraft/textures/block/':'textures/blocks/')+f+'.png']=await png(tex(mix(c,nat)));
const ic=await png(iconCv('tp',n,c));
if(java){F['pack.mcmeta']=J({pack:{pack_format:46,description:d}});F['pack.png']=ic}
else{F['pack_icon.png']=ic;F['manifest.json']=J({format_version:2,header:{name:n,description:d,uuid:uid(),version:[1,0,0],min_engine_version:[1,21,0]},modules:[{type:'resources',uuid:uid(),version:[1,0,0]}]})}
dl(zip(F),slug(n)+(java?'.zip':'.mcpack'))};
// --- addon pedang
const sword=c=>mk(16,16,x=>{const P=(k,a,b)=>{x.fillStyle=k;x.fillRect(a,b,1,1)},l=mix(c,'#ffffff');
for(let i=0;i<10;i++){P(c,14-i,1+i);P(l,13-i,1+i)}for(let k=-2;k<=2;k++)P('#555',4+k,11+k);[[3,12],[2,13],[1,14]].forEach(p=>P('#6b3f1d',...p));P('#c9a227',0,15)});
const drawSw=()=>{const cv=$('#swPv');cv.getContext('2d').clearRect(0,0,16,16);cv.getContext('2d').drawImage(sword($('#adColor').value),0,0)};
$('#adColor').oninput=drawSw;drawSw();
$$('[data-p]').forEach(b=>b.onclick=()=>$('#adPower').value=b.dataset.p);
$('#goAD').onclick=async()=>{const n=$('#adName').value.trim()||'Pedang Imajinasi',d=$('#adDesc').value||'Dibuat dengan ImaginationCraft',c=$('#adColor').value;
const p=Math.min(9999999,Math.max(1,parseInt($('#adPower').value)||1));$('#adPower').value=p;
const id=slug(n),B=id+'_BP/',R=id+'_RP/',rp=uid(),F={},ic=await png(iconCv('ad',n,c)),v=[1,0,0],mv=[1,21,0];
F[B+'manifest.json']=J({format_version:2,header:{name:n+' BP',description:d,uuid:uid(),version:v,min_engine_version:mv},modules:[{type:'data',uuid:uid(),version:v}],dependencies:[{uuid:rp,version:v}]});
F[R+'manifest.json']=J({format_version:2,header:{name:n+' RP',description:d,uuid:rp,version:v,min_engine_version:mv},modules:[{type:'resources',uuid:uid(),version:v}]});
F[B+'pack_icon.png']=ic;F[R+'pack_icon.png']=ic;
F[B+`items/${id}.json`]=J({format_version:'1.21.0','minecraft:item':{description:{identifier:`imagcraft:${id}`,menu_category:{category:'equipment',group:'itemGroup.name.sword'}},components:{'minecraft:display_name':{value:n},'minecraft:icon':{textures:{default:id}},'minecraft:max_stack_size':1,'minecraft:hand_equipped':true,'minecraft:damage':p,'minecraft:durability':{max_durability:2031}}}});
F[R+'textures/item_texture.json']=J({resource_pack_name:id,texture_name:'atlas.items',texture_data:{[id]:{textures:'textures/items/'+id}}});
F[R+`textures/items/${id}.png`]=await png(sword(c));
dl(zip(F),id+'.mcaddon')};
// --- skin
function skinCv(){const g=i=>$('#'+i).value;return mk(64,64,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
R(g('skSkin'),0,0,32,16);R(g('skHair'),8,0,16,8);R(g('skHair'),0,8,32,3);R(g('skHair'),24,8,8,8);R(g('skHair'),8,8,8,2);
R('#fff',9,12,2,1);R('#fff',13,12,2,1);R('#3b3bd6',10,12,1,1);R('#3b3bd6',13,12,1,1);R('#a0522d',11,14,2,1);
R(g('skShirt'),16,16,24,16);R(g('skSkin'),40,16,16,16);R(g('skShirt'),40,16,16,10);R(g('skSkin'),32,48,16,16);R(g('skShirt'),32,48,16,10);
R(g('skPants'),0,16,16,16);R(g('skShoe'),0,29,16,3);R(g('skPants'),16,48,16,16);R(g('skShoe'),16,61,16,3)})}
function drawSk(){const s=skinCv(),x=$('#skPv').getContext('2d');x.clearRect(0,0,16,32);
[[8,8,8,8,4,0],[20,20,8,12,4,8],[44,20,4,12,0,8],[36,52,4,12,12,8],[4,20,4,12,4,20],[20,52,4,12,8,20]].forEach(([a,b,w,h,dx,dy])=>x.drawImage(s,a,b,w,h,dx,dy,w,h))}
$$('#sk input').forEach(i=>i.oninput=drawSk);drawSk();
$('#goSK').onclick=async()=>dl(new Blob([await png(skinCv())],{type:'image/png'}),slug($('#skName').value||'skin')+'.png');
// --- AI ImaginationCraft (lokal, berbasis aturan - tanpa server/API key)
const COL={api:'#e8541a',merah:'#d62828',es:'#5ec8ff',biru:'#2f6bff',emas:'#f2c230',hijau:'#3ab54a',ungu:'#8e44ad',hitam:'#222222',pink:'#ff6fb5',putih:'#f0f0f0',diamond:'#4ae0d0',petir:'#ffe94a',racun:'#6fbf2f'};
const say=(t,c)=>{const d=document.createElement('div');d.className='m '+c;d.textContent=(c=='u'?'Kamu: ':'AI: ')+t;$('#log').append(d);$('#log').scrollTop=1e9};
function ai(q){const t=q.toLowerCase();
const type=/skin/.test(t)?'sk':/texture|tekstur|resource/.test(t)?'tp':/pedang|addon|sword|senjata|mod/.test(t)?'ad':null;
const m=q.match(/(?:nama(?:nya)?|bernama|named)\s+(.+)/i),name=m?m[1].split(/\s+(?:kekuatan|power|damage|dmg|warna|dengan|dan|yang)\b/i)[0].replace(/["']/g,'').trim():'';
const pw=t.match(/(?:kekuatan|power|damage|dmg)\s*(?:nya)?\s*(\d[\d.]*)/),color=Object.keys(COL).find(k=>t.includes(k));
if(/cara|install|pasang|import/.test(t))return say('Bedrock: buka file .mcpack/.mcaddon (Minecraft akan import otomatis). Java: taruh .zip di folder resourcepacks. Skin: Ganti skin > pilih file .png.','b');
if(!type)return say('Coba: "buatin pedang api nama Blaze kekuatan 5000", "buat texture pack hijau nama Forest", atau "buat skin biru nama Budi".','b');
const c=color?COL[color]:null,nm=name;
if(type=='ad'){if(nm)$('#adName').value=nm;if(pw)$('#adPower').value=Math.min(9999999,parseInt(pw[1].replace(/\./g,'')));if(c){$('#adColor').value=c;drawSw()}}
if(type=='tp'){if(nm)$('#tpName').value=nm;if(c)$('#tpColor').value=c}
if(type=='sk'){if(nm)$('#skName').value=nm;if(c){$('#skShirt').value=c;drawSk()}}
tab(type);say('Siap! Form sudah aku isi'+(nm?` (nama: ${nm})`:'')+'. Cek lalu tekan tombol Download.','b')}
$('#send').onclick=()=>{const q=$('#q').value.trim();if(!q)return;say(q,'u');$('#q').value='';ai(q)};
$('#q').onkeydown=e=>{if(e.key==='Enter')$('#send').click()};
say('Halo! Aku AI ImaginationCraft. Minta aku bikin pedang, texture pack, atau skin.','b');
