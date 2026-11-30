// V18.9 — bounded, local friendship and fictional reputation. No network.
import {NPC_HOUSEHOLDS} from './npc-routines.js';
import {SIDE_MISSIONS} from './mission-system.js';
const validResident=id=>Object.hasOwn(NPC_HOUSEHOLDS,id);
export const SOCIAL_TOPICS=Object.freeze(['routine','work','local','weather','service']);
export const GIFTS=Object.freeze(['water','milk','bread','fruit','tea','snack']);
const unique=(raw,allowed,max)=>Array.isArray(raw)?[...new Set(raw.filter(v=>allowed.includes(v)))].slice(0,max):[];
export function normalizeSocial(raw){return {topics:unique(raw?.topics,SOCIAL_TOPICS,SOCIAL_TOPICS.length),gifts:unique(raw?.gifts,GIFTS,3)};}
export function learnSocial(entry,topic){if(!entry||!SOCIAL_TOPICS.includes(topic))return false;const s=normalizeSocial(entry.social);if(s.topics.includes(topic))return false;s.topics.push(topic);entry.social=s;return true;}
export function giftOptions(profile,id){if(!validResident(id))return [];const e=profile?.life?.residents?.met?.[id],inv=profile?.life?.retail?.inventory,s=normalizeSocial(e?.social);return e&&s.gifts.length<3?GIFTS.filter(k=>!s.gifts.includes(k)&&Number.isSafeInteger(inv?.[k])&&inv[k]>0):[];}
export function giveGift(profile,id,item,near){if(near!==true||!giftOptions(profile,id).includes(item))return false;const e=profile.life.residents.met[id],inv=profile.life.retail.inventory,s=normalizeSocial(e.social);s.gifts.push(item);e.social=s;if(--inv[item]===0)delete inv[item];return true;}
export function friendship(entry,missionDone=false){if(!entry||!Number.isSafeInteger(entry.count)||entry.count<=0)return 0;const s=normalizeSocial(entry.social);return Math.min(100,5+s.topics.length*5+s.gifts.length*12+(missionDone?34:0));}
export function friendshipLabel(n){return n>=60?'Bạn thân':n>=40?'Bạn bè':n>=20?'Quen biết':'Mới gặp';}
export function reputation(profile){const met=profile?.life?.residents?.met||{},completed=SIDE_MISSIONS.filter(m=>Array.isArray(profile?.activities?.completed)&&profile.activities.completed.includes(m.id));const ids=Object.keys(NPC_HOUSEHOLDS);return Math.min(100,Math.floor(ids.reduce((a,id)=>a+friendship(Object.hasOwn(met,id)?met[id]:null),0)/ids.length)+completed.length*10);}
export function retailDiscount(profile){const n=reputation(profile);return n>=60?10:n>=30?5:0;}
