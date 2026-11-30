import {inspectGLB,compatibility,MAX_BYTES} from './model-studio-core.js';
export const FREE_CHARACTER=Object.freeze({slot:'character-mui-gio-citizen',name:'Casual Man',url:'https://models.vinish.dev/people/casual-man.glb',credit:'Casual Man — vinish.dev (https://vinish.dev/free-3d-models/people), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Normalized for Tuyên Quang City.'});
export async function fetchFreeCharacter({fetcher=globalThis.fetch,signal}={}){
 const response=await fetcher(FREE_CHARACTER.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal});
 if(!response.ok)throw Error('Không tải được GLB (HTTP '+response.status+')');
 const size=Number(response.headers?.get('content-length')||0);if(size>MAX_BYTES)throw Error('Tệp vượt 12 MB');
 let bytes;if(response.body?.getReader){const reader=response.body.getReader(),chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES)throw Error('Tệp vượt 12 MB');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}const data=new Uint8Array(total);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength;}bytes=data.buffer;}else bytes=await response.arrayBuffer();
 const info=inspectGLB(bytes),errors=compatibility(info,FREE_CHARACTER.slot);if(errors.length)throw Error(errors.join('; '));return bytes;
}
