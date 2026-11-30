// V16.2: original modular architecture, batched by existing world chunks.
const palettes=[[0xe8e4da,0x56656a,0x9c765c],[0xe2c79a,0xf5e7c9,0x94614c],[0xacc7ba,0xe9e2d2,0x557f77],[0xd5aa94,0xf3daca,0xa65b48],[0xd8d8d2,0xeee9db,0x74889c]];
const mod=(v,n)=>((v%n)+n)%n;
export function townhouseEligible(i,j,h){return Number.isFinite(h)&&h>=5&&h<=18&&!(i===2&&(j===2||j===-3));}
export function townhouseParts({x,z,height:H,i,j,shop=false}){
 if(![x,z,H,i,j].every(Number.isFinite)||!townhouseEligible(i,j,H))return [];
 const out=[];const put=(tag,color,x,y,z,w,h,d)=>out.push({tag,color,x,y,z,w,h,d});
 for(let f=0;f<4;f++){
  const at=(tag,color,u,y,v,w,h,d)=>{const a=f===0?[u,v,w,d]:f===1?[v,-u,d,w]:f===2?[-u,-v,w,d]:[-v,u,d,w];put(tag,color,x+a[0],y,z+a[1],a[2],h,a[3]);};
  const shopFace=shop&&f===(i===-1?1:3);
  for(let b=0;b<3;b++){
   const u=(b-1)*4.96,style=mod(i*11+j*7+f*3+b*2,5),[wall,trim,accent]=palettes[style];
   const entrance=f===0&&b===1,bottom=shopFace?4.05:entrance?2.2:.24;
   at('wall',wall,u,(H+bottom)/2,7.535,4.91,H-bottom,.06);
   at('column',trim,u-2.37,(H+bottom)/2,7.60,.14,H-bottom,.14);
   if(!shopFace){
    if(!entrance){const shutter=mod(i+j+b+f,3)!==0;
     at('ground-frame',accent,u,1.65,7.61,3.55,2.8,.14);
     at(shutter?'roller-door':'ground-glass',shutter?0x788382:0x52717b,u,1.65,7.70,3.23,2.51,.055);
     if(shutter)for(let k=0;k<6;k++)at('shutter-slat',0x536365,u,.57+k*.39,7.74,3.19,.038,.035);
     else {at('door-mullion',trim,u,1.65,7.75,.075,2.49,.06);at('door-transom',trim,u,2.48,7.75,3.2,.075,.06);}
     at('awning',accent,u,3.05,7.91,3.91,.16,.64);
    }else for(const s of [-1,1])at('entry-pier',wall,u+s*1.79,1.22,7.535,1.31,1.96,.06);
    at('plinth',accent,u,.29,7.60,4.86,.18,.14);
   }
   for(let y=3.2;y+1.8<=H-.25;y+=2.85){
    if(shopFace&&y<4.05)continue;
    const c=y+.91;
    at('window-reveal',accent,u,c,7.61,2.55,1.76,.14);at('window-glass',0x42626d,u,c,7.70,2.30,1.53,.045);
    at('window-mullion',trim,u,c,7.74,.075,1.53,.055);at('window-transom',trim,u,c+.43,7.74,2.30,.07,.055);
    at('sill',trim,u,y+.03,7.76,2.69,.13,.31);
    if(mod(i*7+j*3+f+b+Math.round(y*10),4)===0)for(const side of [-1,1])at('night-window',0xffc58b,u+side*.59,c-.05,7.729,1.02,.67,.012);
    if(style===1||style===2)for(const s of [-1,1])at('shutter',accent,u+s*1.48,c,7.66,.35,1.56,.12);
    if(mod(b+f+i+j,3)!==0){
     at('balcony',trim,u,y-.12,7.93,3.55,.17,.77);at('balcony-rail',0x35464a,u,y+.70,8.26,3.48,.075,.07);
     for(const k of [-1.58,-.79,0,.79,1.58])at('balcony-post',0x35464a,u+k,y+.31,8.26,.055,.75,.06);
     for(const s of [-1,1])at('balcony-side',0x35464a,u+s*1.70,y+.70,7.94,.06,.075,.65);
    }
   }
   const rh=.40+mod(i*3+j+b+f,3)*.24;
   at('parapet',accent,u,H+rh/2,7.31,4.89,rh,.32);at('roof-cap',trim,u,H+rh,7.31,4.97,.11,.48);
   if(style===0||style===4)for(const s of [-1,1])at('roof-fin',accent,u+s*1.7,H+rh+.23,7.31,.13,.49,.34);
  }
 }
 put('roof-room',0xbfc3bd,x-3,H+.83,z+1.1,2.7,1.36,2.5);put('roof-room-cap',0x657579,x-3,H+1.55,z+1.1,2.95,.16,2.75);
 put('tank-base',0x616b70,x+2.3,H+.35,z-2.8,1.1,.38,1.1);put('tank',0xa6b3b7,x+2.3,H+.91,z-2.8,1,.84,1);put('tank-cap',0x687f83,x+2.3,H+1.35,z-2.8,1.06,.12,1.06);
 return out;
}
export function buildTownhouse(part,block,night=()=>{}){const pieces=townhouseParts(block);for(const p of pieces){const args=[p.color,p.x,p.y,p.z,p.w,p.h,p.d];if(p.tag==='night-window')night(...args);else part(...args,p.tag);}return pieces.length;}
