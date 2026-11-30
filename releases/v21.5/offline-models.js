import {HOME_MODEL_PATH} from './imported-home.js';
export const OFFLINE_MODELS=Object.freeze(['assets/vehicles/ab160-v18-mobile.glb','assets/vehicles/lamborghini-aventador.glb','assets/vehicles/ferrari-laferrari.glb','assets/vehicles/bugatti-eisenberg.glb',HOME_MODEL_PATH]);
export function validGLBHeader(header,size){if(!(header instanceof ArrayBuffer)||header.byteLength<12||!Number.isSafeInteger(size)||size<20)return false;const d=new DataView(header);return d.getUint32(0,true)===0x46546c67&&d.getUint32(4,true)===2&&d.getUint32(8,true)===size;}
