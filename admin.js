(() => {
const KEY='ranod_admin_v1', PASS='1234';
const FIELDS={'hero-badge':'ป้ายกำกับ','hero-updated':'วันที่อัปเดต','hero-title-main':'หัวข้อหลัก','hero-title-sub':'หัวข้อรอง','hero-subtitle':'คำโปรย','heritage-heading':'หัวข้อรากเหง้า','heritage-quote':'คำคม','heritage-p1':'ย่อหน้า 1','heritage-p2':'ย่อหน้า 2','heritage-note':'หมายเหตุบุญสารท'};
const el=(tag,props)=>Object.assign(document.createElement(tag),props);
const byId=id=>document.getElementById(id);
let data={};
try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}

function setImage(box,src,cls){box.replaceChildren(el('img',{src,className:cls,alt:''}))}
function apply(){
  for(const id in FIELDS) if(data[id]) byId(id).textContent=data[id];
  if(data.hero) setImage(byId('hero-svg-container'),data.hero,'w-full h-full object-cover');
  if(data.logo) setImage(byId('site-logo-wrap'),data.logo,'w-8 h-8 rounded-full object-cover');
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(data));return true}
  catch(e){alert('บันทึกไม่สำเร็จ รูปอาจใหญ่เกินไป');return false}
}
function shrink(file,max,done){
  const img=new Image(), url=URL.createObjectURL(file);
  img.onload=()=>{
    const r=Math.min(1,max/img.width), c=el('canvas',{width:img.width*r,height:img.height*r});
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    URL.revokeObjectURL(url);done(c.toDataURL('image/png'.includes(file.type)&&max<400?'image/png':'image/jpeg',0.8));
  };
  img.onerror=()=>alert('อ่านไฟล์รูปไม่ได้');
  img.src=url;
}

const panel=el('dialog',{});
panel.style.cssText='width:92%;max-width:32rem;border:1px solid #DDD5C7;border-radius:16px;padding:16px';
const inputs={}, files={};
panel.append(el('h3',{textContent:'แก้ไขเนื้อหา (บันทึกเฉพาะเครื่องนี้)'}));
function row(label,input){
  const l=el('label',{textContent:label});
  l.style.cssText='display:block;margin-top:8px';
  input.style.cssText='display:block;width:100%;border:1px solid #DDD5C7;border-radius:8px;padding:6px';
  l.append(input);panel.append(l);
}
for(const id in FIELDS) row(FIELDS[id],inputs[id]=el('textarea',{rows:2}));
panel.append(el('h3',{textContent:'รูปหน้าปกและโลโก้'}));
row('รูปหน้าปก',files.hero=el('input',{type:'file',accept:'image/*'}));
row('โลโก้',files.logo=el('input',{type:'file',accept:'image/*'}));
for(const [k,max] of [['hero',1200],['logo',256]])
  files[k].onchange=()=>files[k].files[0]&&shrink(files[k].files[0],max,src=>{data[k]=src;if(save())apply()});

panel.append(el('h3',{textContent:'รูปของไส้และร้าน'}));
const cards=()=>document.querySelectorAll('#flavor-cards article, #directory-list article');
const names=[...cards()].map(a=>a.querySelector('h3').textContent);
function cardImages(){
  cards().forEach(a=>{
    const src=data['img:'+a.querySelector('h3').textContent], old=a.querySelector('img');
    if(!src||(old&&old.getAttribute('src')===src))return;
    if(old)old.src=src;else a.prepend(el('img',{src,alt:'',className:'w-full h-36 object-cover rounded-xl mb-3'}));
  });
}
for(const n of names){
  const input=el('input',{type:'file',accept:'image/*'});row('รูป '+n,input);
  input.onchange=()=>input.files[0]&&shrink(input.files[0],600,src=>{data['img:'+n]=src;if(save()){cardImages();alert('ใส่รูป '+n+' แล้ว')}});
}
new MutationObserver(cardImages).observe(byId('flavor-cards'),{childList:true});

function button(text,fn){
  const b=el('button',{type:'button',textContent:text,onclick:fn,className:'px-4 py-2 mt-3 mr-2 rounded-xl border border-hairline text-sm'});
  panel.append(b);
}
button('บันทึก',()=>{for(const id in FIELDS)data[id]=inputs[id].value.trim();if(save()){apply();panel.close()}});
button('รีเซ็ต',()=>{if(confirm('ล้างการแก้ไขทั้งหมด?')){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}});
button('ปิด',()=>panel.close());
document.body.append(panel);

const open=el('button',{type:'button',textContent:'ผู้ดูแลระบบ',className:'px-3 py-1.5 rounded-full border border-palm/40 bg-surface text-xs sm:text-sm text-palm font-medium'});
open.onclick=()=>{
  if(prompt('รหัสผู้ดูแล')!==PASS) return alert('รหัสไม่ถูกต้อง');
  for(const id in FIELDS)inputs[id].value=byId(id).textContent;
  panel.showModal();panel.scrollTop=0;
};
document.querySelector('header button[onclick="sharePage()"]').before(open);
document.head.append(el('style',{textContent:'@media (max-width:420px){header a .font-serif{font-size:13px}header button{padding-left:8px;padding-right:8px;white-space:nowrap}}'}));
apply();cardImages();
})();
