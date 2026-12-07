// 逕滓� data/events.json縲よｯ丈ｸｪ貂ｸ謌丈ｸ荳ｪ騾る�蝎ｨ�御ｺ剃ｸ榊ｽｱ蜩搾ｼ
// 譟蝉ｸｪ貂ｸ謌丞､ｱ雍･ 竊 豐ｿ逕ｨ荳贋ｸ迚郁ｯ･貂ｸ謌冗噪謨ｰ謐ｮ�悟ｹｶ蝨ｨ games 驥瑚ｮｰ蠖募､ｱ雍･�帛�驛ｨ螟ｱ雍･ 竊 荳崎ｦ�尠譁�ｻｶ�碁蜃ｺ遐 1縲
// 逶ｮ蜑榊屁荳ｪ騾る�蝎ｨ驛ｽ譏ｯ窶懷濠閾ｪ蜉ｨ窶晢ｼ夊ｯｻ蜿 data/manual/<貂ｸ謌>.json�井ｺｺ蟾･謨ｴ逅�ｼ悟ｸｦ譚･貅宣得謗･�峨
// 謇ｾ蛻ｰ蜿ｯ髱逧�ｮ俶婿謗･蜿｣蜷趣ｼ悟宵髴謚雁ｯｹ蠎疲ｸｸ謌冗噪蜃ｽ謨ｰ謐｢謌千悄螳樊鞄蜿悶
import fs from "node:fs";
const OUT="data/events.json", GAMES=["ark","yy","ff","jx"];
// 騾る�蝎ｨ蜿ｯ霑泌屓豢ｻ蜉ｨ謨ｰ扈�ｼ梧� {events, at}��t = 霑呎音謨ｰ謐ｮ螳樣刔謨ｴ逅/謚灘叙逧�慮髣ｴ�
const manual=g=>{const f=async()=>{const d=JSON.parse(fs.readFileSync(`data/manual/${g}.json`,"utf8"));return{events:d.events,at:d.updatedAt}};f.kind="manual";return f};

// 譏取律譁ｹ闊滂ｼ夂､ｾ蛹ｺ扈ｴ謚､逧�ｸｸ謌乗焚謐ｮ activity_table.json��engxxiao/ArknightsGameData�勲AA 遲蛾｡ｹ逶ｮ荵溷惠逕ｨ�
// basicInfo 驥梧ｯ丈ｸｪ豢ｻ蜉ｨ譛 id/type/name/startTime/endTime/rewardEndTime��nix 遘抵ｼ峨
// 豕ｨ諢擾ｼ壽焚謐ｮ髫丞ｮ｢謌ｷ遶ｯ譖ｴ譁ｰ謇崎ｿ帑ｻ灘ｺ難ｼ悟ｮ俶婿窶憺｢�相窶晞亳谿ｵ縲∽ｻ･蜿頑ｴｻ蜉ｨ蜀�Κ逧��谿ｵ�亥ｦや懈汾譟仙�蜊｡隨ｬ莠梧ｮｵ蠑蜷ｯ窶晢ｼ芽ｿ咎㈹豐｡譛峨
const ARK_URL="https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData/master/zh_CN/gamedata/excel/activity_table.json";
const ARK_SRC="https://prts.wiki/w/%E6%B4%BB%E5%8A%A8%E4%B8%80%E8%A7%88";
export function parseArk(j){
  const info=j&&j.basicInfo;
  if(!info||typeof info!=="object")throw new Error("activity_table 譬ｼ蠑丞序莠�ｼ壽ｲ｡譛 basicInfo");
  const iso=sec=>new Date(sec*1000).toISOString(),out=[];
  for(const a of Object.values(info)){
    if(!a||typeof a.name!=="string"||!Number.isFinite(a.startTime)||!Number.isFinite(a.endTime))continue;
    if(a.type==="LOGIN_ONLY"||a.type==="UNIQUE_ONLY")continue;               // 郤ｯ遲ｾ蛻ｰ邀ｻ荳肴叛霑帶律遞
    if(!(a.hasStage||a.displayOnHome||a.type==="AUTOCHESS_SEASON"))continue; // 蜿ｪ隕∵怏蜈ｳ蜊｡/荳ｻ逡碁擇螻慕､ｺ逧�ｴｻ蜉ｨ
    const stages=[{title:"豢ｻ蜉ｨ蠑蜷ｯ",time:iso(a.startTime)},{title:"豢ｻ蜉ｨ扈捺據",time:iso(a.endTime)}];
    if(Number.isFinite(a.rewardEndTime)&&a.rewardEndTime>a.endTime+60)stages.push({title:"螂門干鬚�叙謌ｪ豁｢",time:iso(a.rewardEndTime)});
    out.push({id:"ark_"+a.id,game:"ark",title:a.name,source:ARK_SRC,stages});
  }
  if(!out.length)throw new Error("豐｡譛芽ｧ｣譫仙�豢ｻ蜉ｨ");
  return out;
}
const arkAuto=async()=>{
  const r=await fetch(ARK_URL,{signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error("HTTP "+r.status);
  return{events:parseArk(await r.json()),at:new Date().toISOString()};
};
arkAuto.kind="auto";

// 辯穂ｺ大香蜈ｭ螢ｰ / FF14 / 蜑醍ｽ台ｸ会ｼ壽ｲ｡譛画伽蛻ｰ蜿ｯ髱逧�ｻ捺桷蛹匁擂貅撰ｼ御ｿ晄戟蜊願�蜉ｨ�域焔謾ｹ data/manual/*.json�
const adapters={ark:arkAuto,yy:manual("yy"),ff:manual("ff"),jx:manual("jx")};

function validate(g,list){
  if(!Array.isArray(list)||!list.length)throw new Error("豐｡譛牙叙蛻ｰ豢ｻ蜉ｨ");
  return list.map(e=>{
    if(e.game!==g||typeof e.id!=="string"||typeof e.title!=="string")throw new Error("豢ｻ蜉ｨ蟄玲ｮｵ荳榊ｮ梧紛�"+e.id);
    const stages=(e.stages||[]).filter(s=>s&&Number.isFinite(Date.parse(s.time)));
    if(!stages.length)throw new Error("豢ｻ蜉ｨ豐｡譛画怏謨磯亳谿ｵ�"+e.id);
    return {id:e.id,game:g,title:e.title,source:e.source||"",stages:stages.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time))};
  });
}
const last=e=>Date.parse(e.stages[e.stages.length-1].time);

export async function run(now=new Date(),adapt=adapters,out=OUT){
  let prev={events:[],games:{}};
  try{const p=JSON.parse(fs.readFileSync(out,"utf8"));if(Array.isArray(p.events))prev=p}catch{}
  const games={...(prev.games||{})},fresh={};let ok=0;
  for(const g of GAMES){
    try{
      const res=await adapt[g](),list=Array.isArray(res)?res:res.events;
      fresh[g]=validate(g,list);
      games[g]={status:"ok",kind:adapt[g].kind||"auto",at:(res&&res.at)||now.toISOString()};ok++}
    catch(err){fresh[g]=prev.events.filter(e=>e.game===g);games[g]={...(games[g]||{}),status:"failed",error:String(err.message||err),failedAt:now.toISOString()}}
  }
  if(!ok){console.error("蝗帑ｸｪ貂ｸ謌丞�驛ｨ螟ｱ雍･�御ｿ晉蕗蜴滓枚莉ｶ");return 1}
  const cutoff=now.getTime()-14*86400000; // 蜿ｪ菫晉蕗霑 14 螟ｩ蜀�ｿ俶ｲ｡扈捺據逧�ｴｻ蜉ｨ�梧枚莉ｶ荳肴裏髯仙序螟ｧ
  const events=GAMES.flatMap(g=>fresh[g]).filter(e=>last(e)>=cutoff);
  fs.mkdirSync("data",{recursive:true});
  fs.writeFileSync(out+".tmp",JSON.stringify({updatedAt:now.toISOString(),games,events},null,1));
  fs.renameSync(out+".tmp",out); // 蜈亥�荳ｴ譌ｶ譁�ｻｶ蜀肴隼蜷搾ｼ御ｸ堺ｼ夂蕗荳句�莠�ｸ蜊顔噪譁�ｻｶ
  console.log(GAMES.map(g=>g+":"+games[g].status).join(" "));return 0;
}
if(import.meta.url===`file://${process.argv[1]}`)process.exit(await run());
{ｭｲﾖｭｺﾍ