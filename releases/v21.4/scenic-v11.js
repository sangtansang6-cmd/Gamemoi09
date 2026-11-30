import {createWaterWorld} from './water.js';
// Original procedural scenery. No external downloads or collision changes.
export function ridgeProfile(x,layer){const phase=layer*1.83;return 14+layer*5+6*Math.sin(x*.041+phase)+4*Math.sin(x*.087+phase*2)+2.2*Math.cos(x*.17-phase);}
export function createScenicWorld(T,scene){
 const p=[],c=[],idx=[];const n=80;
 for(let layer=0;layer<3;layer++){
  const base=p.length/3,z=-119-layer*19,top=new T.Color([0x456a60,0x607c78,0x859b9c][layer]),bottom=new T.Color([0x2a4945,0x48635f,0x6e8586][layer]);
  for(let j=0;j<=n;j++){const x=-160+j*4; p.push(x,-2,z,x,ridgeProfile(x,layer),z);c.push(bottom.r,bottom.g,bottom.b,top.r,top.g,top.b);if(j<n){const k=base+j*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const ridge=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:true}));ridge.name='V11 layered mountain horizon';scene.add(ridge);
 const waterWorld=createWaterWorld(T,scene);
 function update(opts){waterWorld.update(opts);ridge.material.color.setHex(opts.night?0x647188:0xffffff);}
 return {water:waterWorld.water,ridge,update,uniforms:waterWorld.uniforms,waterWorld};
}
