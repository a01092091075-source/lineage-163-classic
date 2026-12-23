/* Private, user-supplied sprite sheet loader. No asset is distributed by this code. */
(function(){
 'use strict';
 const KEY='lineage.private.darkelf1125.v1';let active=null;
 const patterns=[];for(let d=0;d<8;d++){for(const [group,n] of [['w',4],['a',8],['i',7]])for(let f=0;f<n;f++)patterns.push('darkelf_'+d+'_'+group+f);}
 async function loadText(text,persist){
  if(typeof text!=='string'||text.length>1500000)throw Error('변신 그래픽 파일 용량 초과');
  const p=JSON.parse(text);
  if(p.schema!==1||p.spriteId!==1125||!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<1||p.height<1||p.width>2048||p.height>4096||typeof p.png!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(p.png)||Object.keys(p.coords||{}).length!==patterns.length)throw Error('지원하지 않는 변신 그래픽 형식');
  for(const key of patterns){
   const r=p.coords[key];if(!Array.isArray(r)||r.length!==6||!r.every(Number.isInteger)||r[0]<0||r[1]<0||r[2]<=0||r[3]<=0||r[0]+r[2]>p.width||r[1]+r[3]>p.height||Math.abs(r[4])>256||Math.abs(r[5])>256)throw Error('잘못된 애니메이션 프레임');
  }
  const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('그래픽 파일 읽기 실패'));image.src=p.png;});
  if(image.naturalWidth!==p.width||image.naturalHeight!==p.height)throw Error('스프라이트 크기 불일치');
  active={image,coords:p.coords};
  if(persist)try{localStorage.setItem(KEY,text);}catch{window.dispatchEvent(new CustomEvent('darkelf-asset-notice',{detail:'그래픽은 적용되었지만 브라우저 저장 공간 부족으로 새로고침 후 다시 선택해야 합니다.'}));}
  window.dispatchEvent(new Event('darkelf-asset-loaded'));
  return true;
 }
 async function choose(){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{if(!input.files?.[0])return;try{if(input.files[0].size>1500000)throw Error('파일 용량 초과');await loadText(await input.files[0].text(),true);}catch(e){window.dispatchEvent(new CustomEvent('darkelf-asset-notice',{detail:e.message}));}};input.click();
 }
 function draw(ctx,dir,x,y,scale=1,mode='walk',phase=0,flash=false){
  if(!active)return false;const d=(Math.floor(dir)+8)%8;
  const group=mode==='attack'?'a':mode==='idle'?'i':'w',n=group==='a'?8:group==='i'?7:4;
  const f=Math.max(0,Math.min(n-1,Math.floor(phase*n)));const r=active.coords['darkelf_'+d+'_'+group+f];
  if(!r)return false;
  const [sx,sy,w,h,ax,ay]=r;
  const dx=Math.round(x-(group==='w'?w/2:ax)*scale),dy=Math.round(y-ay*scale);
  ctx.drawImage(active.image,sx,sy,w,h,dx,dy,Math.round(w*scale),Math.round(h*scale));
  if(flash){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;ctx.drawImage(active.image,sx,sy,w,h,dx,dy,Math.round(w*scale),Math.round(h*scale));ctx.restore();}
  return true;
 }
 window.DarkElfAssets={choose,draw,loadText,ready:()=>!!active};
 try{const saved=localStorage.getItem(KEY);if(saved)loadText(saved,false).catch(()=>{});}catch{}
})();
