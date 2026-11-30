export const SHOWROOM_CENTER = 1320;
const models = ['Mercedes-AMG GT 63 · 2.200 ₫', 'Porsche 911 GT3 RS · 2.900 ₫'];
const requests = [
  'Mình có 2.400 ₫. Trong hai mẫu trưng bày, xe nào vừa ngân sách?',
  'Mình muốn bản Arctic Track có cánh gió sau. Ngân sách của mình là 3.000 ₫.'
];
const stage = (station,label) => ({place:'carshowroom',mode:'foot',station,label});
export const SHOWROOM_JOB = {
  id:'showroom', label:'Tư vấn viên showroom', salary:550,
  stages:[stage('guest','Gặp khách cạnh cửa vào'),stage('display','Giới thiệu xe tại bục trưng bày'),stage('desk','Bàn giao hồ sơ cho anh Phúc tại quầy')]
};
export function showroomQuestion(life) {
  if (life.career?.id !== 'showroom' || life.career.stage !== 0) return null;
  const answer = life.completed.showroom % requests.length;
  return {title:'Khách xem xe', prompt:requests[answer], choices:models, answer};
}
export function showroomPoint(life,station) {
  const side = life.completed.showroom % requests.length === 0 ? -1 : 1;
  const points = {guest:[-1.8,3],display:[side*2.5,0],desk:[0,-2.1]};
  const [x,z] = points[station];
  return [SHOWROOM_CENTER+x,z];
}
