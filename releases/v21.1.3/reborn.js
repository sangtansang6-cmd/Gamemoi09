// V10: original stylised Vietnamese street art, shared facade atlas + walking tour.
export const TOUR_STOPS=Object.freeze([
 {x:0,z:9,label:'Nhận sổ hành trình',line:'Đêm nay Thành Tuyên lên đèn. Ghé phố lồng đèn và nhận dấu kỷ niệm!',reward:40},
 {x:5.1,z:34,label:'Phố lồng đèn',line:'Những dãy đèn đỏ đã sáng. Còn một điểm đến: quảng trường lễ hội.',reward:80},
 {x:-7,z:45,label:'Quảng trường Thành Tuyên',line:'Bạn đã hoàn thành chuyến dạo phố. Hãy khám phá đoàn diễu hành hoặc dùng phần thưởng tại gara.',reward:180}
]);
export function tourProgress(value){return Number.isInteger(value)?Math.max(0,Math.min(TOUR_STOPS.length,value)):0;}
export function visitTour(progress,pos,walking){const step=tourProgress(progress),stop=TOUR_STOPS[step];if(!stop||!walking||!pos||Math.hypot(pos.x-stop.x,pos.z-stop.z)>2.6)return null;return {progress:step+1,reward:stop.reward,line:stop.line,complete:step+1===TOUR_STOPS.length};}
export function createRebornArt(T,scene,register){
 const s=256,cols=4,rows=2,canvas=()=>{const c=document.createElement('canvas');c.width=cols*s;c.height=rows*s;return c;};
 const atlas=canvas(),glow=canvas(),p=atlas.getContext('2d'),e=glow.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,atlas.width,atlas.height);
 const palettes=[['#e3bc8c','#8b4934','#304b51','#b78f6a'],['#cad9cd','#456f69','#29474a','#a0b4a6'],['#d7c7b4','#66505a','#354b59','#a79b86'],['#b9c7d1','#516678','#304657','#8299a6']];
 const labels=['CÀ PHÊ HIÊN','TIỆM BÁNH','TRÀ SEN','SÔNG LÔ','TẠP HÓA','NHÀ SÁCH','QUÀ PHỐ','THÀNH TUYÊN'];
 function rect(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
 for(let v=0;v<4;v++)for(let row=0;row<2;row++){
  const X=v*s,Y=row*s,[wall,trim,glass,shade]=palettes[v];const R=(c,x,y,w,h)=>rect(p,c,X+x,Y+y,w,h),E=(c,x,y,w,h)=>rect(e,c,X+x,Y+y,w,h);
  R(wall,0,0,s,s);let rand=(v+1)*529+row*73;for(let n=0;n<900;n++){rand=(Math.imul(rand,1664525)+1013904223)>>>0;const a=rand%256;rand=(Math.imul(rand,1664525)+1013904223)>>>0;R(n%2?'rgba(255,255,255,.07)':'rgba(37,25,16,.05)',a,rand%256,Math.min(256-a,1+rand%4),Math.min(256-rand%256,1+rand%9));}
  for(let j=0;j<4;j++){const x=j*64;R(shade,x,0,3,256);R('rgba(255,255,255,.35)',x+3,0,2,256);R(trim,x+61,0,3,256);
   if(row===0){
    // Ground store fronts: lettering, merchandise, awnings, tile plinth, reflections.
    R(trim,x+5,8,54,39);R('#edcf91',x+7,10,50,2);R('#edcf91',x+7,44,50,1);
    p.fillStyle='#fff1cf';p.font='bold 9px sans-serif';p.textAlign='center';p.fillText(labels[(v*2+j)%labels.length],X+x+32,Y+25,48);p.font='6px sans-serif';p.fillText('T U Y Ê N  Q U A N G',X+x+32,Y+37,45);
    E('#65533a',x+7,11,50,31);
    for(let k=0;k<9;k++){R(k%2?wall:trim,x+5+k*6,47,6,19);R('rgba(20,20,18,.2)',x+5+k*6,64,6,3);}
    R('#392f29',x+6,72,52,150);R(glass,x+9,75,46,143);R('#d4ae75',x+11,88,41,35);E('#ac7144',x+11,88,41,35);
    for(let k=0;k<5;k++){R(['#b45e49','#d8c19a','#749a80'][k%3],x+12+k*7,132+(k%2)*5,5,20);E('#453d2b',x+12+k*7,132+(k%2)*5,5,20);}
    R('rgba(225,245,245,.21)',x+12,77,4,134);R('#4c4037',x+32,75,3,143);R('#d5b67e',x+29,162,2,14);R(shade,x+3,222,58,34);
   }else{
    // Upper floors: deep reveals, individual shutters, curtain highlights, balcony rails.
    R(shade,x+7,30,50,154);R(trim,x+10,34,44,145);R(glass,x+13,38,38,137);const lit=(v+j)%3!==0;
    R(lit?'#b8a17c':'#597680',x+15,40,34,133);if(lit)E('#a66c3d',x+15,40,34,133);
    for(let k=0;k<5;k++)R('rgba(22,29,30,.15)',x+15,46+k*25,34,2);
    R('rgba(225,245,240,.29)',x+16,40,4,133);R(trim,x+30,38,3,137);R(trim,x+13,97,38,3);
    R('#302f2e',x+8,181,48,8);R(shade,x+5,189,54,12);R('rgba(34,29,25,.24)',x+4,201,56,8);
    if(v!==3){R(trim,x+7,150,50,3);for(let k=0;k<7;k++)R(trim,x+8+k*7,151,2,37);}
   }
  }
  R(shade,0,0,256,5);R('rgba(255,255,255,.4)',0,5,256,2);R('rgba(35,29,25,.19)',0,250,256,6);
 }
 const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t;};
 const map=tex(atlas),emissiveMap=tex(glow),mat=new T.MeshStandardMaterial({map,emissive:0xffc98a,emissiveMap,emissiveIntensity:0,roughness:.8});
 const blocks=[];
 function building(x,z,height,key,variant,storefront){const pts=[],uv=[],idx=[];function quad(face,y,h,row){const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a),base=pts.length/3;for(const [u,v] of [[-7.5,y],[7.5,y],[7.5,y+h],[-7.5,y+h]])pts.push(x+u*c+7.545*s,v,z-u*s+7.545*c);const tx=(variant+face)%4;const u0=(tx*256+1)/1024,u1=((tx+1)*256-1)/1024,v0=1-((row+1)*256-1)/512,v1=1-(row*256+1)/512;uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(base,base+1,base+2,base,base+2,base+3);}
  for(let f=0;f<4;f++){// Existing accessible shop awnings and door signs stay unchanged on their road-facing side.
   if(!(storefront&&((x<0&&f===1)||(x>0&&f===3))))quad(f,0,Math.min(3.2,height),0);
   for(let y=3.2;y<height-.1;y+=3.2)quad(f,y,Math.min(3.2,height-y),1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name='Reborn phố '+key;m.receiveShadow=true;scene.add(m);register(m,key);blocks.push(m);return m;
 }
 return {building,blocks,atlas,glow,mat,update(night){mat.emissiveIntensity=night?1.35:.04;}};
}
