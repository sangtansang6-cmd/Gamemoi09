import {SKIN_TONES,HAIR_COLORS,HAIR_STYLES,ACCESSORIES,EYE_COLORS} from './character.js';
import {VEHICLE_COUNT,PAINT_COUNT} from './vehicle-limits.js';
import {normalizeStory,normalizeActivities} from './mission-system.js';
import {normalizeFrameLimit} from './quality.js';
import {normalizeTrackRecords} from './race-track.js';
import {normalizeLife} from "./city-life.js";
// Lưu và đọc dữ liệu người chơi. Không phụ thuộc DOM hay Three.js để kiểm thử được bằng Node.
// Khóa "mui-gio-3d-save" giữ nguyên để tương thích với các lần lưu cũ.
export const SAVE_KEY = 'mui-gio-3d-save';
export const BACKUP_KEY = 'mui-gio-3d-save:backup';
export const CORRUPT_KEY = 'mui-gio-3d-save:corrupt';
export const SCHEMA_VERSION = 3;

export function defaultProfile() {
  return {cash:0,raceTrack:normalizeTrackRecords(),life:normalizeLife(),activities:normalizeActivities(),owned:[0],car:0,completed:0,outfits:[0],outfit:0,story:{mission:0,stage:0,completed:[]},
    appearance:{skin:0,hair:0,hairStyle:0,accessory:0,eyes:0},vehicle:{paint:0,headlights:false,rgbByCar:{}},
    settings: {quality:'auto',frameLimit:'auto',graphics:'realistic',camera:'far',weather:'clear',worldMinutes:470,audio:true}};
}

export function normalizeVehicleRGB(value,owned,carCount=VEHICLE_COUNT){
 const out={};if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(const i of owned)if(Number.isInteger(i)&&i>=0&&i<carCount&&Object.hasOwn(value,i)&&value[i]===true)out[i]=true;
 return out;
}

const isIndex = (value, count) => Number.isInteger(value) && value >= 0 && value < count;

// Trả về {profile, status}. status: 'new' | 'ok' | 'repaired' | 'corrupt'.
// Không bao giờ làm mất tiền hoặc trang phục đã có: chỉ sửa giá trị hỏng về mặc định.
export function migrateSave(raw, carCount, outfitCount) {
  if (raw === null || raw === undefined) return {profile: defaultProfile(), status: 'new'};
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return {profile: defaultProfile(), status: 'corrupt'};
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {profile: defaultProfile(), status: 'corrupt'};
  }

  let repaired = false;
  const profile = {...data,raceTrack:normalizeTrackRecords(data.raceTrack),life:normalizeLife(data.life),activities:normalizeActivities(data.activities)};

  profile.cash = Number.isFinite(data.cash) && data.cash >= 0 ? data.cash : (repaired = true, 0);

  const owned = Array.isArray(data.owned) ? [...new Set(data.owned.filter(i => isIndex(i, carCount)))] : [];
  if (!owned.includes(0)) owned.unshift(0);
  if (owned.length !== (Array.isArray(data.owned) ? data.owned.length : -1)) repaired = true;
  profile.owned = owned;
  if(profile.life.career?.id==='taxi'&&profile.life.career.car!=null&&!owned.includes(profile.life.career.car)){
    profile.life.career.car=null;repaired=true;
  }

  if (isIndex(data.car, carCount) && owned.includes(data.car)) {
    profile.car = data.car;
  } else {
    profile.car = owned[0];
    repaired = true;
  }

  if(profile.life.housing.garage?.car!==profile.car)profile.life.housing.garage=null;

  profile.completed = Number.isInteger(data.completed) && data.completed >= 0 ? data.completed : (repaired = true, 0);

  profile.story=normalizeStory(data.story);

  const outfits = Array.isArray(data.outfits) ? [...new Set(data.outfits.filter(i => isIndex(i, outfitCount)))] : [];
  if (!outfits.includes(0)) outfits.unshift(0);
  profile.outfits = outfits;

  if (isIndex(data.outfit, outfitCount) && outfits.includes(data.outfit)) {
    profile.outfit = data.outfit;
  } else {
    profile.outfit = 0;
    repaired = true;
  }

  const appearance = data.appearance && typeof data.appearance === 'object' ? data.appearance : {};
  const appearanceCounts={skin:SKIN_TONES.length,hair:HAIR_COLORS.length,hairStyle:HAIR_STYLES.length,accessory:ACCESSORIES.length,eyes:EYE_COLORS.length};
  profile.appearance={};
  for(const [key,count] of Object.entries(appearanceCounts)){
    profile.appearance[key]=isIndex(appearance[key],count)?appearance[key]:0;
    if(appearance[key]!==undefined&&!isIndex(appearance[key],count))repaired=true;
  }

  const vehicle=data.vehicle&&typeof data.vehicle==='object'?data.vehicle:{};
  profile.vehicle={paint:isIndex(vehicle.paint,PAINT_COUNT)?vehicle.paint:0,headlights:vehicle.headlights===true,rgbByCar:normalizeVehicleRGB(vehicle.rgbByCar,owned,carCount)};
  if(data.vehicle&&(!isIndex(vehicle.paint,PAINT_COUNT)||typeof vehicle.headlights!=='boolean')) repaired=true;

  const settings = data.settings && typeof data.settings === 'object' ? data.settings : {};
  profile.settings = {
    ...settings,
    frameLimit:normalizeFrameLimit(settings.frameLimit),
    quality: settings.quality==='potato'?'low':settings.quality==='cinematic'?'ultra':['auto','low','medium','high','ultra'].includes(settings.quality)?settings.quality:'auto',
    graphics: ['realistic', 'cinematic', 'vibrant'].includes(settings.graphics) ? settings.graphics : 'realistic',
    camera: ['near', 'far', 'cockpit','first','cinematic'].includes(settings.camera) ? settings.camera : 'far',
    weather: ['clear','cloudy','rain','fog'].includes(settings.weather) ? settings.weather : 'clear',
    worldMinutes: Number.isFinite(settings.worldMinutes) ? ((settings.worldMinutes%1440)+1440)%1440 : 470,
    audio: settings.audio!==false,
  };

  return {profile, status: repaired ? 'repaired' : 'ok'};
}

export function serializeSave(profile) {
  return JSON.stringify({...profile, schema: SCHEMA_VERSION});
}
