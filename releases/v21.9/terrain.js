// Fictional game terrain, metres. All city buildings and bridges remain at grade.
export const HILL_PROFILE=Object.freeze([[340,0],[350,.6],[360,2.0],[370,3.8],[380,5.2],[390,6],[395,6],[420,3],[438,0],[444,0],[456,0],[462,0],[480,2.2],[500,2.2],[530,9.4],[550,9.4],[575,8],[580,7.72]].map(Object.freeze));
export function groundHeight(x,z=0){if(!Number.isFinite(x)||!Number.isFinite(z)||x<=340||x>580||Math.abs(z)>100)return 0;for(let i=1;i<HILL_PROFILE.length;i++){const [b,hb]=HILL_PROFILE[i],[a,ha]=HILL_PROFILE[i-1];if(x<=b)return ha+(hb-ha)*(x-a)/(b-a);}return 6;}
export function groundGrade(x,z=0,span=2){const half=Math.max(.05,span/2);return (groundHeight(x+half,z)-groundHeight(x-half,z))/(2*half);}
export function headingGrade(x,z,yaw){return -Math.sin(yaw)*groundGrade(x,z);}
// Split exactly at each profile breakpoint: surface vertices and groundHeight agree.
export function surfaceStrips(x,z,w,d,y){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;const xs=[a,...HILL_PROFILE.map(p=>p[0]).filter(v=>v>a&&v<b),b];return xs.slice(0,-1).map((l,i)=>{const r=xs[i+1],hl=groundHeight(l,z)+y,hr=groundHeight(r,z)+y;return [l,hl,c,l,hl,e,r,hr,c,r,hr,c,l,hl,e,r,hr,e];});}
export function terrainSpeed(v,input,vehicle,dt,grade){if(!Number.isFinite(grade)||input>0||Math.abs(v)<.02)return v;const sign=Math.sign(v);const max=sign<0?5:vehicle.max;return sign*Math.max(0,Math.min(max,Math.abs(v)-sign*grade*6*Math.min(.1,Math.max(0,dt))));}
export function alignVehicle(root){const {x,z}=root.position,yaw=root.rotation.y;const g=groundGrade(x,z);root.position.y=groundHeight(x,z);root.rotation.order='YXZ';root.rotation.x=-Math.atan(g*Math.sin(yaw));root.rotation.z=Math.atan(g*Math.cos(yaw));}
