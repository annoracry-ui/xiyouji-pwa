// 生成 data/events.json。每个游戏的更新结果相互独立。
// 单个游戏失败时保留该游戏的上一版数据，并在 games 中记录失败。全部失败时保留原文件并退出 1。
// 手动适配器读取 data/manual/<游戏>.json，由人工整理活动与来源。
// 有可靠的官方接口时，可替换对应游戏的适配器。
import fs from "node:fs";
const OUT="data/events.json", GAMES=["ark","yy","ff","jx"];
// 适配器返回 {events, at}，at 是数据整理或拉取的时间。
const manual=g=>{const f=async()=>{const d=JSON.parse(fs.readFileSync(`data/manual/${g}.json`,"utf8"));return{events:d.events,at:d.updatedAt}};f.kind="manual";return f};

// 明日方舟使用社区维护的 activity_table.json。
// basicInfo 包含活动的 id、type、name、startTime、endTime 和 rewardEndTime，时间为 Unix 秒。
// 数据与客户端同步，可能存在延迟。活动内部的小阶段可能没有记录。
const ARK_URL="https://raw.githubusercontent.com/Kengxxiao/ArknightsGameData/master/zh_CN/gamedata/excel/activity_table.json";
const ARK_SRC="https://prts.wiki/w/%E6%B4%BB%E5%8A%A8%E4%B8%80%E8%A7%88";
export function parseArk(j){
  const info=j&&j.basicInfo;
  if(!info||typeof info!=="object")throw new Error("activity_table 格式异常：没有 basicInfo");
  const iso=sec=>new Date(sec*1000).toISOString(),out=[];
  for(const a of Object.values(info)){
    if(!a||typeof a.name!=="string"||!Number.isFinite(a.startTime)||!Number.isFinite(a.endTime))continue;
    // 游戏数据偶尔用 2099 年作为“尚未填写结束时间”的占位值；不要把它当成持续几十年的活动。
    if(a.endTime-a.startTime>370*86400)continue;
    if(a.type==="LOGIN_ONLY"||a.type==="UNIQUE_ONLY")continue;               // 跳过纯登录签到和一次性活动。
    if(!(a.hasStage||a.displayOnHome||a.type==="AUTOCHESS_SEASON"))continue; // 只保留有活动关卡、主界面展示或自走棋赛季的活动。
    const stages=[{title:"活动开始",time:iso(a.startTime)},{title:"活动结束",time:iso(a.endTime)}];
    if(Number.isFinite(a.rewardEndTime)&&a.rewardEndTime>a.endTime+60)stages.push({title:"奖励领取截止",time:iso(a.rewardEndTime)});
    out.push({id:"ark_"+a.id,game:"ark",title:a.name,source:ARK_SRC,stages});
  }
  if(!out.length)throw new Error("没有解析出活动");
  return out;
}
const arkAuto=async()=>{
  const r=await fetch(ARK_URL,{signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error("HTTP "+r.status);
  return{events:parseArk(await r.json()),at:new Date().toISOString()};
};
arkAuto.kind="auto";

// 燕云十六声、FF14、剑三通过 data/manual/*.json 维护。
const adapters={ark:arkAuto,yy:manual("yy"),ff:manual("ff"),jx:manual("jx")};

function validate(g,list){
  if(!Array.isArray(list)||!list.length)throw new Error("没有取到活动");
  return list.map(e=>{
    if(e.game!==g||typeof e.id!=="string"||typeof e.title!=="string")throw new Error("活动字段不完整："+e.id);
    const stages=(e.stages||[]).filter(s=>s&&Number.isFinite(Date.parse(s.time)));
    if(!stages.length)throw new Error("活动没有有效阶段："+e.id);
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
  if(!ok){console.error("四个游戏全部失败，保留原文件");return 1}
  const cutoff=now.getTime()-14*86400000; // 保留结束时间在近 14 天内或更晚的活动。
  const events=GAMES.flatMap(g=>fresh[g]).filter(e=>last(e)>=cutoff);
  fs.mkdirSync("data",{recursive:true});
  fs.writeFileSync(out+".tmp",JSON.stringify({updatedAt:now.toISOString(),games,events},null,1));
  fs.renameSync(out+".tmp",out); // 先写临时文件再替换，避免留下半写入的文件。
  console.log(GAMES.map(g=>g+":"+games[g].status).join(" "));return 0;
}
if(import.meta.url===`file://${process.argv[1]}`)process.exit(await run());
