// Immutable spatial index for static map colliders; dynamic actors remain separate.
export function createCityCollision(solids,cell=15){
 const cells=new Map();const key=(x,z)=>`${x}:${z}`;
 for(const s of solids){const [x,z,w,d]=s;if(![x,z,w,d].every(Number.isFinite)||w<0||d<0)throw Error('Invalid static collider');
  for(let i=Math.floor((x-w)/cell);i<=Math.floor((x+w)/cell);i++)for(let j=Math.floor((z-d)/cell);j<=Math.floor((z+d)/cell);j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s);}}
 const overlaps=(x,z,r,s)=>Math.abs(x-s[0])<s[2]+r&&Math.abs(z-s[1])<s[3]+r;
 return {get count(){return solids.length;},get cells(){return cells.size;},blocked(x,z,r=0){if(![x,z,r].every(Number.isFinite)||r<0)return true;
  for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){const items=cells.get(key(i,j));if(items?.some(s=>overlaps(x,z,r,s)))return true;}return false;}};
}
