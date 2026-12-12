'use strict';
// Stylized, not empirical: each vector follows the seven axes in values.js.
const PROFILES = [
  ['Liberal conservative','Limited executive power, market competition, civic citizenship and incremental reform, with a modest public safety net.',[-50,-65,-35,-45,-35,-65,15]],
  ['One-nation conservative','Gradual reform and civic cohesion, with public services and protections meant to reinforce social stability.',[-25,5,20,-35,-25,-75,65]],
  ['Christian democrat','A social-market economy and strong public obligations, alongside an emphasis on families and religiously informed social values.',[-40,-5,45,-30,-45,-60,75]],
  ['Market libertarian','Strong limits on the executive, broad private choice and a preference for private markets over public provision.',[-90,-90,-90,-65,20,-20,-90]],
  ['Traditionalist conservative','Inherited social norms and gradual institutional change, with economic policy secondary to continuity and community.',[-10,15,75,35,0,-80,35]],
  ['National conservative','Cultural integration requirements and domestic industrial protection, with a more restrained role for alliances abroad.',[30,60,50,75,45,15,35]],
  ['Right-wing populist','A strong executive, economic protection and a willingness to replace institutions seen as blocking the majority’s agenda.',[65,58,25,63,37,75,48]],
  ['Authoritarian nationalist','Strong executive control, enforced social norms, restrictive national membership and broad state direction of industry.',[95,80,85,90,45,45,45]],
  ['Atlanticist conservative','Strong defense alliances, market economics and gradual reform within existing institutions.',[-25,-70,10,-30,-90,-45,10]],
  ['Social liberal','Civil liberties and private choice alongside competitive markets, a strong public safety net and civic citizenship.',[-65,-30,-85,-65,-30,-50,75]],
  ['Social democrat','Broad public services, social freedom and civic inclusion, with a greater role for government in economic life.',[-40,30,-70,-65,-35,-50,95]]
];
function matchProfiles(scores) {
  const measured = scores.map((s,i)=>[i,s]).filter(([,s])=>Number.isFinite(s.balance) && s.n>=3);
  if (measured.length<5 || measured.reduce((sum,[,s])=>sum+s.n,0)<21) return {state:'insufficient'};
  const magnitude=Math.sqrt(measured.reduce((sum,[,s])=>sum+s.balance**2,0)/measured.length);
  if(magnitude<18) return {state:'centered'};
  const ranked=PROFILES.map(([name,description,vector])=>({
    name,description,distance:Math.sqrt(measured.reduce((sum,[i,s])=>sum+(s.balance-vector[i])**2,0)/measured.length)
  })).sort((a,b)=>a.distance-b.distance || a.name.localeCompare(b.name));
  return {state:ranked[0].distance>53?'distant':ranked[1].distance-ranked[0].distance<7?'close':'clear',ranked:ranked.slice(0,3)};
}
globalThis.matchProfiles=matchProfiles;
if(typeof module!=='undefined') module.exports={matchProfiles,PROFILES};
