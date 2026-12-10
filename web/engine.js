/* G1: entirely fictional sandbox; no historical records loaded. */
function createEngine(){
  "use strict";
  const VERSION=1,MODE="sandbox_fiction",SEASONS=["春","夏","秋","冬"],MAX_TURNS=20;
  const GOALS={career:{name:"務めを極める",skill:"writing",target:5},culture:{name:"文芸を磨く",skill:"etiquette",target:5},study:{name:"学問を深める",skill:"learning",target:5},ties:{name:"人との縁を育てる",skill:"ties",target:3},house:{name:"家の暮らしを守る",skill:"householdFunds",target:7},quiet:{name:"健やかに暮らす",skill:"rest",target:4}};
  const ROUTES={
    K01:{title:"中央実務",name:"篠の若君",role:"中央実務係（架空）",desc:"記録と文書、人脈を育てる。",duties:[["書類の整理","writing","patron"],["記録の点検","learning","clerk"]],patron:"patron",contact:["patron","clerk","messenger"],family:["family"],colleague:["clerk"],funds:false,skill:"writing"},
    K02:{title:"女房奉仕",name:"小萩",role:"女房（架空の女主人に奉仕）",desc:"奉仕、文芸、同僚との交流を重ねる。",duties:[["身辺奉仕","etiquette","lady"],["儀礼の準備","etiquette","lady"]],patron:"lady",contact:["lady","companion","messenger"],family:["family"],colleague:["companion"],funds:false,skill:"etiquette"},
    K03:{title:"地方官家",name:"遠野の若君",role:"地方官家の補助者（未任官）",desc:"家政と中央との消息を支える。",duties:[["家計帳簿","writing","family"],["家の書状整理","writing","messenger"]],patron:"family",contact:["family","messenger","patron"],family:["family"],colleague:["messenger"],funds:true,skill:"writing"}
  };
  const NPCS=[
    ["patron","松陰殿","後見者","culture"],
    ["clerk","青柳","中央の実務係","duty"],
    ["lady","藤霞の御方","女主人","duty"],
    ["companion","夕露","女房","culture"],
    ["family","楓の家人","家族・地方官家の当主","family"],
    ["messenger","渡りの使者","連絡役","family"]
  ];
  const ACTIONS={
    A11:{name:"文書を学ぶ",desc:"文書技能 +1、疲労 +1"},
    A12:{name:"礼法を学ぶ",desc:"礼法 +1、疲労 +1"},
    A13:{name:"和歌・文を贈る",desc:"文書技能2以上なら信頼 +1、疲労 +1",target:true},
    A14:{name:"訪問する",desc:"信頼・義理 +1、疲労 +1",target:true},
    A15:{name:"家計を見直す",desc:"家の資源 +1、疲労 +1"},
    A16:{name:"書物を読む",desc:"学び +1、疲労 +1"},
    A17:{name:"推薦を願う",desc:"信頼と技能が必要。推薦依頼のみ"},
    A18:{name:"休息する",desc:"疲労 −2"},
    A19:{name:"同僚を助ける",desc:"信頼 +1、疲労 +1",target:true},
    A20:{name:"家族に消息を送る",desc:"信頼 +1、家の資源 −1"},
    A21:{name:"奉仕の準備を手伝う",desc:"礼法 +1、疲労 +1"},
    A22:{name:"家の帳簿を手伝う",desc:"文書技能 +1、疲労 +1"},
    A23:{name:"縁談の紹介を頼む",desc:"新しい人物と出会う機会。結婚を約束するものではない"},
    A24:{name:"文を交わす",desc:"相手との交流 +1。相手の希望も大切にする"},
    A25:{name:"家族と過ごす",desc:"家族の時間 +1、疲労 −1"},
    A26:{name:"縁談を終える",desc:"婚姻を望まないことを伝え、交流を区切る"},
    A27:{name:"次の役割の選考を願う",desc:"推薦と技能・実績をもとに選考を受ける"},
    A28:{name:"役割を一段譲る",desc:"負担を減らす。技能や家族は失わない"}
  };
  const PERSONAS={
    patron:{temper:"慎重で風雅",wish:"若い人の成長を見守りたい",age:45},
    clerk:{temper:"勤勉で律儀",wish:"信頼される実務家になりたい",age:23},
    lady:{temper:"気品があり面倒見がよい",wish:"穏やかな邸を守りたい",age:34},
    companion:{temper:"好奇心旺盛",wish:"歌の腕を磨きたい",age:19},
    family:{temper:"堅実で家族思い",wish:"家の暮らしを安定させたい",age:42},
    messenger:{temper:"人なつこい",wish:"各地の人と縁を結びたい",age:26}
  };
  // All candidates are fictional unrelated adults outside the existing service/kin network.
  const PARTNERS={
    K01:[{id:"asagi",name:"浅葱",age:19,temper:"歌と四季を愛する",wish:"文芸を大切にした暮らし",skill:"writing"},{id:"shirabe",name:"調",age:21,temper:"穏やかで学び好き",wish:"互いの学びを支える暮らし",skill:"learning"}],
    K02:[{id:"harumichi",name:"春道",age:22,temper:"実直で静か",wish:"互いの務めを尊重する暮らし",skill:"etiquette"},{id:"akifusa",name:"秋房",age:24,temper:"書物を好む",wish:"学びのある暮らし",skill:"learning"}],
    K03:[{id:"wakana",name:"若菜",age:20,temper:"堅実で明るい",wish:"家と仕事を支え合う暮らし",skill:"writing"},{id:"kohaku",name:"琥珀",age:21,temper:"礼を重んじる",wish:"人との縁を大切にする暮らし",skill:"etiquette"}]
  };
  const blankFamily=()=>({partner:null,ended:[],child:null,shared:0});
  const familyCandidates=s=>PARTNERS[s.route].filter(x=>!s.familyLife.ended.includes(x.id));
  const partnerProfile=s=>PARTNERS[s.route].find(x=>x.id===s.familyLife.partner?.id)||null;
  const partnerReady=s=>{const p=s.familyLife.partner,c=partnerProfile(s);return !!(p&&c&&p.stage==="courtship"&&p.exchanges>=2&&s.turn-p.met>=2&&s[c.skill]>=2&&s.turn-p.lastOffer>=2);};
  function familyStatus(s){const p=s.familyLife.partner,c=partnerProfile(s);return {partner:c?{...c,age:c.age+Math.floor(s.turn/4),stage:p.stage,exchanges:p.exchanges,met:p.met,married:p.married,ready:partnerReady(s)}:null,child:s.familyLife.child?{...s.familyLife.child,age:3+Math.floor((s.turn-s.familyLife.child.joined)/4)}:null,shared:s.familyLife.shared,candidates:familyCandidates(s)};}
  // Fictional responsibilities only; never actual rank or office.
  const CAREERS={
    K01:[{name:"中央実務係"},{name:"文書取りまとめ役",duty:"文書を取りまとめる"},{name:"実務の指導役",duty:"若い実務係を指導する"}],
    K02:[{name:"女房奉仕"},{name:"儀礼の世話役",duty:"儀礼の準備を取りまとめる"},{name:"奉仕の相談役",duty:"女房たちの相談に応じる"}],
    K03:[{name:"地方官家の補助者"},{name:"家政のまとめ役",duty:"家の出納を取りまとめる"},{name:"家政の相談役",duty:"家の長期計画を調整する"}]
  };
  const blankCareer=()=>({level:0,since:0,lastReview:0,cooldown:0,history:[]});
  function careerStatus(s,reviewTurn=s.turn+1){
    const c=s.career,r=ROUTES[s.route],next=CAREERS[s.route][c.level+1],skill=s[r.skill];
    const completed=s.dutyRecords.filter(x=>x.status==="completed"&&x.turn>c.since).length;
    const trustValue=edge(s,"player",r.patron).trust;
    const endorsed=s.appointmentApplications.some(x=>x.stage==="recommendation_requested"&&x.turn>c.lastReview);
    const rival=s.npc.find(x=>x.id===r.colleague[0]);
    const merit=skill+trustValue+Math.min(3,completed);
    const rivalMerit=3+Math.min(4,rival.writing)+edge(s,r.patron,rival.id).trust+(rival.life?.level||0);
    const requirements=[
      {ok:!!next,reason:next?"次の役割がある":"現在は最上位の架空役割",hint:"今の役割や他の生き方を楽しむ",code:"level"},
      {ok:reviewTurn>=5,reason:"2年目以降の選考",hint:"まず一年間の務めを重ねる",code:"time"},
      {ok:reviewTurn>c.cooldown,reason:reviewTurn<=c.cooldown?"選考待ち期間中":"選考待ち期間なし",hint:"次の機会まで待つ",code:"cooldown"},
      {ok:skill>=3+c.level,reason:(r.skill==="etiquette"?"礼法":"文書")+" "+skill+" / "+(3+c.level),hint:"技能を磨く",code:"skill"},
      {ok:trustValue>=2,reason:"後見者への信頼 "+trustValue+" / 2",hint:"務めや訪問で信頼を深める",code:"trust"},
      {ok:completed>=3,reason:"現職の完了実績 "+completed+" / 3",hint:"現在の務めを果たす",code:"work"},
      {ok:endorsed,reason:endorsed?"推薦依頼あり":"今回の選考に向けた推薦依頼なし",hint:"推薦を願う",code:"endorsement"},
      {ok:s.dutyRecords.at(-1)?.status==="completed",reason:"直近の務めを完了",hint:"休息してから務めを果たす",code:"health"},
      {ok:s.route!=="K02"||s.serviceActive,reason:"奉仕先・家の務めが有効",hint:"奉仕を再開する",code:"service"}
    ];
    return {level:c.level,title:CAREERS[s.route][c.level].name,next:next?.name||null,stipend:c.level,completed,merit,rival:rival.name,rivalMerit,requirements,eligible:requirements.every(x=>x.ok),history:c.history};
  }
  function careerMove(s,to,reason,turn){
    const c=s.career,from=c.level;if(from===to)return;
    c.level=to;c.since=turn;c.lastReview=turn;c.cooldown=turn+1;c.history.push({turn,from,to,reason});
    if(to>from)s.milestones.push({id:"career:"+turn+":"+to,turn,label:CAREERS[s.route][to].name+"になった"});
  }
  // Independent NPC paths. No historical appointments or family claims.
  const NPC_PATHS={
    patron:{goal:"後進の育成",roles:["後見者","文芸の世話役","学びの後見役"],partner:null},
    clerk:{goal:"実務の研鑽",roles:["実務係","文書のまとめ役","実務の指導役"],partner:"千草"},
    lady:{goal:"邸の安定",roles:["女主人","邸のまとめ役","暮らしの相談役"],partner:null},
    companion:{goal:"歌と文芸",roles:["女房","歌の集いの世話役","文芸の相談役"],partner:"朝霧"},
    family:{goal:"家の安定",roles:["家の当主","家政のまとめ役","家政の相談役"],partner:null},
    messenger:{goal:"各地との交流",roles:["連絡役","消息の取りまとめ役","交流の相談役"],partner:"水瀬"}
  };
  const blankNpcLife=()=>({progress:0,level:0,since:0,partner:null,history:[],lastSeason:0});
  function npcStatus(s,id){
    const n=s.npc.find(x=>x.id===id),p=NPC_PATHS[id],l=n.life;
    return {goal:p.goal,title:p.roles[l.level],level:l.level,progress:l.progress,target:l.level===0?3:l.level===1?7:7,partner:l.partner,history:l.history};
  }
  function npcNews(s){return s.npc.filter(n=>contact(s,n.id)).flatMap(n=>n.life.history.map(h=>({...h,person:n.id,name:n.name}))).sort((a,b)=>b.turn-a.turn||a.person.localeCompare(b.person));}
  const clone=x=>JSON.parse(JSON.stringify(x));
  function age(s,id="player"){return (id==="player"?18:PERSONAS[id].age)+Math.floor(s.turn/4);}
  function bond(s,id){const a=edge(s,"player",id),b=edge(s,id,"player");return {toward:a.trust,from:b.trust,mutual:a.trust>=2&&b.trust>=2};}
  function remember(s,id,kind,detail){s.memories.push({turn:s.turn,person:id,kind,detail});}
  function recordMilestones(s,logs){
    for(const [id,label] of [["writing","文書の達人"],["etiquette","礼法の達人"],["learning","学問の達人"]]){
      if(s[id]>=5&&!s.milestones.some(x=>x.id===id)){s.milestones.push({id,turn:s.turn,label});logs.push(label+"：技能5に到達した。");}
    }
    for(const n of s.npc){const id="bond:"+n.id;if(bond(s,n.id).mutual&&!s.milestones.some(x=>x.id===id)){s.milestones.push({id,turn:s.turn,label:n.name+"との深い縁"});logs.push(n.name+"との間に深い信頼が育った。");}}
  }
  const cap=(v,max)=>Math.max(0,Math.min(max,v));
  const fail=m=>{throw new Error(m)};
  function rng(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
  function edge(s,a,b){return s.relations[a]?.[b];}
  function trust(s,a,b,delta=1){const e=edge(s,a,b);if(e)e.trust=cap(e.trust+delta,3);}
  function change(s,k,n){s[k]=k==="householdFunds"?Math.max(0,s[k]+n):cap(s[k]+n,k==="fatigue"?6:5);}
  function create(route,seed=1,mode=MODE){
    if(mode!==MODE)fail("史実確定モードは未解放です。");
    if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295)fail("シードが不正です。");
    const s={version:VERSION,mode,seed,rng:seed>>>0,turn:0,limit:4,goal:null,owedHelp:[],memories:[],milestones:[],projects:[],familyLife:blankFamily(),career:blankCareer(),route:null,player:null,fatigue:1,householdFunds:4,writing:1,etiquette:1,learning:1,rank:null,officeAssignments:[],authorityGrants:[],fictionRoles:[],fictionSlotOwner:null,appointmentApplications:[],dutyRecords:[],chronicle:[],npc:[],relations:{},serviceActive:true,pending:null,invited:[]};
    if(route==="random")route=Object.keys(ROUTES)[Math.floor(rng(s)*3)];
    if(!Object.hasOwn(ROUTES,route))fail("出自を選んでください。");
    const r=ROUTES[route];s.route=route;s.player={id:"player",name:r.name,role:r.role,alive:true};
    s.npc=NPCS.map(([id,name,role,focus])=>({id,name,role,focus,alive:true,fatigue:1,writing:1,householdFunds:4,last:"まだ消息はありません。",life:blankNpcLife()}));
    for(const a of ["player",...NPCS.map(n=>n[0])]){s.relations[a]={};for(const b of ["player",...NPCS.map(n=>n[0])])if(a!==b)s.relations[a][b]={trust:a==="player"&&b===r.patron?1:0,obligation:0,rivalry:0};}
    return s;
  }
  function contact(s,id){const r=ROUTES[s.route];return s.npc.some(n=>n.id===id&&n.alive)&&(r.contact.includes(id)||r.family.includes(id)||s.invited.includes(id));}
  function duties(s){const r=ROUTES[s.route];if(s.route==="K02"&&!s.serviceActive)return [["家族と相談する","etiquette","family"],["次の奉仕に備える","learning",null]];return s.career.level>0?[[CAREERS[s.route][s.career.level].duty,r.skill,r.patron],r.duties[1]]:r.duties;}
  function conditions(s,a,used=[],slots=2){
    const out=[],add=(ok,reason,hint,code)=>out.push({ok,reason,hint,code});
    if(!a||!Object.hasOwn(ACTIONS,a.id))return [{ok:false,reason:"不明な行動",hint:"別の行動を選ぶ",code:"unknown"}];
    const r=ROUTES[s.route],id=a.id,t=a.target||null;
    add(slots>0,"自由行動の残り "+slots+" / 2","選択済みの行動を取り消す","slots");
    add(s.player.alive,"行動できる状態","現在は行動できません","alive");
    if(["A11","A12","A13","A14","A15","A16","A19","A21","A22"].includes(id))add(s.fatigue<5,"予定後の疲労 "+s.fatigue+" / 6（4以下が必要）","休息を先に選ぶか、他の予定を取り消す","fatigue");
    if(ACTIONS[id].target)add(contact(s,t),"相手との接触が可能","接触できる相手を選ぶ","contact");
    if(id!=="A18")add(!used.includes(id+":"+(t||"")),"今季は未実行","別の行動を選ぶ","duplicate");
    if(id==="A15")add(r.funds,"家政を扱う立場","地方官家の経路で可能","role");
    if(id==="A17"){
      const name=s.npc.find(n=>n.id===r.patron)?.name||"後見者";
      add(contact(s,r.patron),name+"に接触できる","訪問できる関係を作る","contact");
      const trust=edge(s,"player",r.patron)?.trust??0;
      add(trust>=2,name+"への信頼 "+trust+" / 2","後見者への訪問や務めで信頼を育てる","trust");
      const label=r.skill==="etiquette"?"礼法":"文書";
      add(s[r.skill]>=2,label+"技能 "+s[r.skill]+" / 2",label+"を学ぶ","skill");
    }
    if(id==="A19")add(r.colleague.includes(t),"同僚である","同僚を相手に選ぶ","role");
    if(id==="A20"){add(r.family.some(x=>contact(s,x)),"家族との連絡経路","家族との接触が必要","contact");add(s.householdFunds>=1,"家の資源 "+s.householdFunds+" / 1","資源を確保する","funds");}
    if(id==="A21")add(s.route==="K02"&&s.serviceActive,"女房として有効な奉仕先がある","女房奉仕の経路で奉仕を再開する","role");
    if(id==="A22")add(s.route==="K03"&&r.funds,"地方官家の家政を担当する","地方官家の経路で可能","role");
    if(id==="A23"){add(s.turn>=1&&s.turn+3<=MAX_TURNS,"交流できる期間が残っている","まず一季を終えるか、残り期間を確認する","time");add(!s.familyLife.partner,"現在は縁談・婚姻の相手がいない","今の関係を大切にする","family");add(familyCandidates(s).length>0,"紹介可能な人物がいる","今回は他の生き方を選べます","family");}
    if(id==="A24")add(s.familyLife.partner?.stage==="courtship","交流中の相手がいる","紹介を頼む","family");
    if(id==="A26")add(s.familyLife.partner?.stage==="courtship","交流中の相手がいる","現在は必要ありません","family");
    if(id==="A25")add(s.familyLife.partner?.stage==="married"||!!s.familyLife.child,"家族がいる","現在は他の行動を選べます","family");
    if(id==="A27")out.push(...careerStatus(s).requirements);
    if(id==="A28")add(s.career.level>0,"譲る役割がある","今の暮らしを続ける","career");
    if((id==="A27"&&["A23:","A24:","A28:"].some(x=>used.includes(x)))||(["A23","A24","A28"].includes(id)&&used.includes("A27:")))add(false,"同じ季節に複数の大きな申し出はできない","片方を翌季に回す","eventConflict");
    return out;
  }
  function check(s,a,used=[]){const bad=conditions(s,a,used).find(x=>!x.ok);return bad?bad.reason+"："+bad.hint:null;}
  function setGoal(s,id){if(!Object.hasOwn(GOALS,id))fail("不明な生き方");const n=clone(s);n.goal=id;return n;}
  function goalProgress(s){const g=GOALS[s.goal];if(!g)return null;const value=g.skill==="ties"?s.npc.filter(n=>edge(s,"player",n.id).trust>=2).length:g.skill==="rest"?Math.max(0,6-s.fatigue):s[g.skill];return {name:g.name,value,target:g.target,met:value>=g.target};}
  function continueLife(s){if(s.pending||s.turn!==s.limit||s.limit>=MAX_TURNS)fail("次の年へ進める状態ではありません");const n=clone(s);n.limit=Math.min(MAX_TURNS,s.limit+4);return n;}
  function apply(s,a,used,logs){
    const error=check(s,a,used);if(error)fail(error);const r=ROUTES[s.route],id=a.id,t=a.target||null;const recipient=t||(id==="A20"?r.family[0]:null);
    switch(id){
      case "A11":change(s,"writing",1);change(s,"fatigue",1);break;
      case "A12":change(s,"etiquette",1);change(s,"fatigue",1);break;
      case "A13":if(s.writing>=2)trust(s,"player",t);change(s,"fatigue",1);break;
      case "A14":trust(s,"player",t);edge(s,"player",t).obligation=cap(edge(s,"player",t).obligation+1,3);change(s,"fatigue",1);break;
      case "A15":change(s,"householdFunds",1);change(s,"fatigue",1);break;
      case "A16":change(s,"learning",1);change(s,"fatigue",1);break;
      case "A17":s.appointmentApplications.push({turn:s.turn+1,stage:"recommendation_requested",target:r.patron});break;
      case "A18":change(s,"fatigue",-2);break;
      case "A19":trust(s,"player",t);change(s,"fatigue",1);break;
      case "A20":trust(s,"player",r.family[0]);change(s,"householdFunds",-1);break;
      case "A21":change(s,"etiquette",1);change(s,"fatigue",1);break;
      case "A22":change(s,"writing",1);change(s,"fatigue",1);break;
      case "A23":break;
      case "A24":s.familyLife.partner.exchanges++;break;
      case "A25":s.familyLife.shared++;change(s,"fatigue",-1);break;
      case "A26":s.familyLife.ended.push(s.familyLife.partner.id);s.familyLife.partner=null;break;
      case "A27":break;
      case "A28":careerMove(s,s.career.level-1,"voluntary",s.turn+1);change(s,"fatigue",-1);break;
    }
    if(recipient&&["A13","A14","A19","A20"].includes(id)){if(id!=="A13"||s.writing>=2){trust(s,recipient,"player");remember(s,recipient,id,"交流を重ねた");s.memories.at(-1).turn=s.turn+1;}}
    used.push(id+":"+(t||""));logs.push(ACTIONS[id].name+(t?"："+s.npc.find(n=>n.id===t).name:"")+(id==="A17"?"（推薦依頼を記録。任官ではない）":"")+(id==="A13"&&s.writing<2?"（練習の記録）":""));
  }
  function applyDuty(s,index,logs){
    const ds=duties(s);if(index!==0&&index!==1)fail("優先する務めを選んでください");
    const [name,skill,t]=ds[index];
    if(s.fatigue>=5){change(s,"fatigue",-1);logs.push("過労のため交代を願い、療養した。");s.dutyRecords.push({turn:s.turn+1,priority:name,status:"relief"});}
    else{change(s,"fatigue",1);change(s,skill,1);if(t){trust(s,"player",t);trust(s,t,"player");}logs.push(name+"を優先し、務めを果たした。");s.dutyRecords.push({turn:s.turn+1,priority:name,status:"completed"});}
    logs.push(ds[1-index][0]+"は通常の処理として記録。");
  }
  function preview(s,index,actions=[]){
    const next=clone(s),logs=[],used=[];if(!Array.isArray(actions)||actions.length>2)fail("任意行動は2枠まで");
    applyDuty(next,index,logs);for(const a of actions)apply(next,a,used,logs);return {state:next,logs,used};
  }
  function resolveSlots(applicants,capacity,random){
    if(!Number.isInteger(capacity)||capacity<0)return {status:"unknown",winners:[]};
    const order=[...new Set(applicants)].sort();
    if(random)for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    return {status:"resolved",winners:order.slice(0,capacity)};
  }
  function npcTurn(s,before){
    const visible=[],season=s.turn+1;
    // Every decision reads the same start-of-season snapshot. Effects are resolved once in fixed ID order.
    const plans=before.npc.filter(n=>n.alive).map(n=>{
      const choices=before.npc.filter(t=>t.alive&&t.id!==n.id);
      if(contact(before,n.id)&&edge(before,n.id,"player").trust>=1&&rng(s)<0.4)choices.push(before.player);
      const ranked=choices.map(t=>({id:t.id,weight:1+edge(before,n.id,t.id).trust}));
      let draw=rng(s)*ranked.reduce((sum,x)=>sum+x.weight,0),target=ranked.at(-1)?.id;
      for(const t of ranked){draw-=t.weight;if(draw<0){target=t.id;break;}}
      const roll=rng(s);
      let kind=n.fatigue>=4?"rest":n.life.partner&&roll<0.18?"family_time":n.focus==="duty"?(roll<0.8?"duty":"visit"):n.focus==="family"?(roll<0.55?"household":"letter"):(roll<0.55?"study":roll<0.8?"poem":"visit");
      if(kind==="letter"&&n.householdFunds<1)kind="household";
      return {id:n.id,kind,target,marryRoll:rng(s)};
    });
    const log=(n,kind,detail)=>{n.life.history.push({turn:season,kind,detail});if(contact(s,n.id))visible.push(n.name+"："+detail);};
    for(const p of plans){
      const n=s.npc.find(x=>x.id===p.id),l=n.life,path=NPC_PATHS[n.id];
      if(!n.alive||l.lastSeason>=season)continue;l.lastSeason=season;
      const t=p.target==="player"?s.player:s.npc.find(x=>x.id===p.target&&x.alive);
      let progress=false;
      if(p.kind==="rest"){n.fatigue=cap(n.fatigue-2,6);n.last="休息を取った。";}
      else if(p.kind==="family_time"){n.fatigue=cap(n.fatigue-1,6);n.last=l.partner.name+"と穏やかに過ごした。";}
      else if(p.kind==="duty"||p.kind==="study"||p.kind==="household"){
        n.fatigue=cap(n.fatigue+1,6);
        if(p.kind==="duty"||p.kind==="study")n.writing=cap(n.writing+1,5);
        if(p.kind==="household")n.householdFunds++;
        n.last=p.kind==="duty"?"自分の務めを果たした。":p.kind==="study"?"書物や歌を学んだ。":"家の暮らしを整えた。";
        progress=true;
      }else if(t){
        if(p.kind==="letter")n.householdFunds=Math.max(0,n.householdFunds-1);
        n.fatigue=cap(n.fatigue+1,6);trust(s,n.id,t.id);
        // The other party responds to contact, but this never grants an appointment.
        trust(s,t.id,n.id);
        if(t.id==="player"){remember(s,n.id,"npc","相手から交流があった");s.memories.at(-1).turn=season;}
        n.last=(p.kind==="letter"?"消息を送った。":p.kind==="poem"?"歌を贈った。":"訪問した。");
        if(contact(s,n.id)&&(t.id==="player"||contact(s,t.id)))visible.push(n.name+"から"+t.name+"へ："+n.last);
        progress=n.id==="messenger"||n.id==="patron"||n.id==="companion";
      }
      if(progress)l.progress=cap(l.progress+1,20);
      if(l.level<2&&l.progress>=(l.level===0?3:7)&&season-l.since>=3){
        l.level++;l.since=season;log(n,"role",path.roles[l.level]+"になった。");
      }
      // Unrelated off-screen fictional adults; not the player's courtship candidates or existing kin.
      if(path.partner&&!l.partner&&season>=5&&l.progress>=3&&p.marryRoll<0.22&&n.householdFunds>=2){
        l.partner={name:path.partner,turn:season};n.householdFunds--;log(n,"family",path.partner+"と互いの意思で婚姻した。");
      }
      if(contact(s,n.id)&&!["visit","poem","letter"].includes(p.kind))visible.push(n.name+"："+n.last);
    }
    return visible;
  }
  function eventOptions(id){
    return ({
      F01:{title:"後見者からの招待",text:"交流の機会が届いた。",choices:[["accept","招待を受ける"],["decline","今回は見送る"]]},
      F02:{title:"同僚の頼み",text:"「ひとりでは手が回らぬのです。少しお力を貸していただけませんか」",choices:[["help","しっかり手を貸す"],["strain","無理をしてでも手伝う"],["partial","少しだけ手伝う"],["promise","翌季に手伝う約束をする"],["decline","事情を話して断る"]]},
      F03:{title:"奉仕先の変化",text:"女主人の都合で奉仕が一時停止した。",choices:[["seek","別の奉仕先を探す"],["rest","休み、家族と相談する"]]},
      F04:{title:"架空の人事の機会",text:"架空の補助職に空きがある。正式な官職ではない。",choices:[["apply","応募する"],["decline","応募しない"]]},
      F05:{title:"地方からの消息",text:"家政に関する相談が届いた。",choices:[["advise","書状で助言する"],["decline","見守る"]]},
      F06:{title:"宮中の風聞",text:"使者が『邸で新しい文芸の集まりがあるらしい』と伝えた。真偽不明。",choices:[["note","風聞として記録する"]]},
      F07:{title:"歌の集い",text:"後見者から歌の集いへの誘いが届いた。これまでの交流が実を結びつつある。",choices:[["join","自分の歌を披露する"],["listen","聞き役として参加する"],["decline","今回は見送る"]]},
      F08:{title:"家の新しい計画",text:"家の者が、次の年に向けて暮らしを立て直す相談を持ちかけた。",choices:[["invest","資源2を使い家の計画を始める"],["advice","知恵を貸す"],["decline","今は見送る"]]},
      F09:{title:"親しい人からの文",text:"これまでの縁を大切にしたいという消息が届いた。",choices:[["reply","心をこめて返事を書く"],["visit","訪ねて語り合う"],["decline","返事を後にする"]]},
      F10:{title:"新しい縁",text:"家の者が、互いに知り合う機会を設けてくれた。まだ婚姻の約束ではない。",choices:[["meet0","一人目と知り合う"],["meet1","二人目と知り合う"],["decline","今は縁談を望まない"]]},
      F11:{title:"これからの暮らし",text:"交流を重ねた相手から、共に暮らしたいという意思が伝えられた。あなたはどう考えますか。",choices:[["marry","互いの意思で婚姻する"],["wait","まだ考える時間がほしい"],["friends","婚姻せず友人として別の道へ"]]},
      F12:{title:"家族の相談",text:"家族から、これからの暮らしの時間配分について相談された。",choices:[["together","一緒に過ごす時間を作る"],["work","今は務めを優先する"],["rest","ともに休息する"]]},
      F13:{title:"子の養育について",text:"親族から、幼い子を迎え、養育を担う相談があった。これは架空世界の家族の選択であり、出産や血縁の断定ではない。",choices:[["welcome","家族で相談し養育を引き受ける"],["defer","今は引き受けない"]]}
      ,F14:{title:"新しい役割の選考",text:"推薦を受け、あなたと別の候補の実績を比較する機会が設けられた。正式な官職ではない。",choices:[["apply","選考を受ける"],["decline","今回は見送る"]]},
      F15:{title:"務めと体調の相談",text:"二季続けて療養が必要になり、今の役割の負担について相談された。",choices:[["delegate","協力を頼み、休息する"],["stepback","役割を一段譲る"],["persist","今の役割を続ける"]]}
      ,F16:{title:"新しい門出の知らせ",text:"親しい人物の暮らしに変化があったという消息が届いた。",choices:[["celebrate","祝いの文を贈る"],["visit","訪ねて祝う"],["note","消息を心に留める"]]}
    })[id];
  }
  function makeEvent(s,forced,requested=[]){
    const choices=["F01","F02","F05","F06"];
    if(s.route==="K02"&&s.serviceActive)choices.push("F03");
    if(s.route==="K01"&&!s.fictionSlotOwner)choices.push("F04");
    const r=ROUTES[s.route],near=s.npc.find(n=>contact(s,n.id)&&bond(s,n.id).mutual);
    if(s.turn>=5&&bond(s,r.patron).mutual&&s.writing>=3)choices.push("F07");
    if(s.turn>=4&&s.turn+2<=MAX_TURNS&&s.householdFunds>=2&&!s.projects.some(p=>p.status==="active"))choices.push("F08");
    if(s.turn>=3&&near)choices.push("F09");
    if(s.turn>=2&&s.turn+2<=MAX_TURNS&&!s.familyLife.partner&&familyCandidates(s).length)choices.push("F10");
    if(partnerReady(s))choices.push("F11");
    if(s.familyLife.partner?.stage==="married"){choices.push("F12");if(!s.familyLife.child&&s.turn>=s.familyLife.partner.married+2&&s.householdFunds>=2)choices.push("F13");}
    const news=npcNews(s).find(x=>x.turn===s.turn&&bond(s,x.person).mutual);
    if(news)choices.push("F16");
    const consecutiveRelief=s.dutyRecords.slice(-2).length===2&&s.dutyRecords.slice(-2).every(x=>x.status==="relief"&&x.turn>s.career.since);
    if(careerStatus(s,s.turn).eligible)choices.push("F14");
    if(s.career.level>0&&consecutiveRelief)choices.push("F15");
    // A requested introduction or a ready partner's offer takes precedence, but never forces acceptance.
    if(forced===undefined){if(requested.includes("A23")&&choices.includes("F10"))forced="F10";else if(requested.includes("A24")&&choices.includes("F11"))forced="F11";else if(requested.includes("A27")&&choices.includes("F14"))forced="F14";else if(choices.includes("F15"))forced="F15";}
    // Introductions are opt-in: not a random event unless requested by the player.
    const last=s.chronicle.at(-1)?.event?.id;
    const pool=choices.filter(x=>x!==last&&!["F10","F14","F15"].includes(x));
    const id=forced===undefined?(rng(s)<0.15?null:pool[Math.floor(rng(s)*pool.length)]):forced;
    if(!id)return null;if(!choices.includes(id))fail("この事件は現在の立場では発生しません");
    if(id==="F03")s.serviceActive=false;
    return {id,turn:s.turn,kind:"GAME_FICTION",...eventOptions(id),capacity:1,...(id==="F09"?{person:near.id}:id==="F16"?{person:news.person,newsKind:news.kind}:{})};
  }
  function advance(s,{turn,duty,actions=[],mode=MODE}={},opts={}){
    if(mode!==MODE||s.mode!==MODE)fail("史実確定モードは未解放です");
    if(s.turn!==turn||s.turn>=s.limit)fail("この季節はすでに終了しています");
    if(s.pending)fail("先に出来事への返答を選んでください");
    const {state:n,logs}=preview(s,duty,actions);
    const due=n.owedHelp.filter(x=>x.due===s.turn+1);
    for(const p of due){const name=n.npc.find(x=>x.id===p.target)?.name||"同僚";if(n.fatigue<=4){trust(n,"player",p.target);change(n,"fatigue",1);logs.push(name+"との約束を果たした（疲労+1）。");}else if(s.turn+1<MAX_TURNS){logs.push(name+"への約束を次の季節に延ばした。");p.due++;}else{logs.push(name+"への約束を果たせなかった。");}}
    n.owedHelp=n.owedHelp.filter(x=>x.due>s.turn+1);
    const npcLogs=opts.npc===false?[]:npcTurn(n,s);
    n.turn++;
    if(n.career.level>0&&n.dutyRecords.at(-1).status==="completed"&&n.career.since<n.turn){change(n,"householdFunds",n.career.level);change(n,"fatigue",1);logs.push("役割の待遇：家の資源+"+n.career.level+"、追加負担で疲労+1。");}
    if(n.career.level>0&&n.dutyRecords.slice(-3).length===3&&n.dutyRecords.slice(-3).every(x=>x.status==="relief"&&x.turn>n.career.since)){careerMove(n,n.career.level-1,"relief",n.turn);logs.push("療養が三季続いたため役割を一段譲った。技能と人脈は維持される。");}
    for(const p of n.projects.filter(p=>p.status==="active"&&p.due<=n.turn)){p.status="complete";change(n,"householdFunds",3);logs.push("家の計画が実を結んだ（家の資源+3）。");}
    recordMilestones(n,logs);
    n.pending=opts.events===false?null:makeEvent(n,opts.event,actions.map(a=>a.id));
    n.chronicle.push({turn:n.turn,season:SEASONS[(n.turn-1)%4],duty:n.dutyRecords.at(-1).priority,actions:logs,npc:npcLogs,event:n.pending?{id:n.pending.id,text:n.pending.title+"："+n.pending.text,response:null}:null,kind:"GAME_FICTION"});
    return n;
  }
  function respond(s,choice,expectedTurn){
    if(!s.pending||s.turn!==expectedTurn||s.pending.turn!==expectedTurn)fail("この出来事は解決済みです");
    if(!s.pending.choices.some(x=>x[0]===choice))fail("返答が不正です");
    const n=clone(s),p=n.pending,r=ROUTES[n.route];let result=p.choices.find(x=>x[0]===choice)[1];
    if(p.id==="F01"&&choice==="accept"){if(!n.invited.includes(r.patron))n.invited.push(r.patron);trust(n,"player",r.patron);}
    if(p.id==="F02"){
      const target=r.colleague[0];
      if(choice==="help"){if(n.fatigue>=5)fail("疲労が高いため十分な手伝いは難しい");trust(n,"player",target);change(n,"fatigue",1);}
      if(choice==="strain"){if(n.fatigue>=6)fail("これ以上無理をすることはできません");trust(n,"player",target);change(n,"fatigue",2);result+="（疲労が増えた）";}
      if(choice==="partial"){change(n,"fatigue",1);edge(n,"player",target).obligation=cap(edge(n,"player",target).obligation+1,3);result+="（短時間の協力）";}
      if(choice==="promise"){if(n.turn>=MAX_TURNS)fail("最終季節のため次の約束はできません");if(n.owedHelp.some(x=>x.target===target))fail("すでに同じ相手との約束があります");n.owedHelp.push({target,due:n.turn+1});result+="（翌季の予定に登録）";}
    }
    if(p.id==="F03"&&choice==="seek"){n.serviceActive=true;result+="（架空の奉仕先で再開）";}else if(p.id==="F03"){change(n,"fatigue",-1);if(n.career.level>0){careerMove(n,0,"service_paused",n.turn);result+="（奉仕停止に伴い、追加の役割も終了）";}}
    if(p.id==="F04"){
      const applying=choice==="apply";
      const known=Number.isInteger(p.capacity)&&p.capacity>=0;
      const eligible=known&&p.capacity>0&&!n.fictionSlotOwner&&n.writing>=2&&edge(n,"player",r.patron).trust>=2;
      if(applying){
        n.appointmentApplications.push({turn:n.turn,stage:"application",role:"架空の補助職"});
        n.appointmentApplications.push({turn:n.turn,stage:"review",status:!known?"unknown":eligible?"eligible":"ineligible"});
      }
      if(known&&p.capacity>0&&!n.fictionSlotOwner){
        const applicants=n.npc.filter(x=>["clerk","messenger"].includes(x.id)&&x.alive&&x.fatigue<5).map(x=>x.id);
        if(applying&&eligible)applicants.push("player");
        const winners=resolveSlots(applicants,1,()=>rng(n)).winners;
        if(winners.length)n.fictionSlotOwner=winners[0];
        const win=winners.includes("player");
        if(applying&&eligible){
          n.appointmentApplications.push({turn:n.turn,stage:"decision",status:win?"selected":"not_selected",winners});
          if(win)n.fictionRoles.push("架空の補助職");
        }
        if(applying)result+=eligible?(win?"：架空の補助職に選ばれた。":"：今回は選ばれなかった。"):"：条件を満たさず見送り";
        if(n.fictionSlotOwner&&n.fictionSlotOwner!=="player")result+="（別の候補が選ばれた。）";
      }else if(applying)result+=known?"：空きなし":"：条件不明のため保留";
    }
    if(p.id==="F05"&&choice==="advise"){if(n.fatigue>=5)fail("疲労が高いため見守ることを選べます");change(n,"writing",1);change(n,"fatigue",1);trust(n,"player",r.family[0]);}
    if(p.id==="F06")result+="（真偽不明）";
    if(p.id==="F07"&&choice!=="decline"){if(choice==="join"){if(n.fatigue>=5)fail("疲労が高いため聞き役を選べます");change(n,"writing",1);change(n,"fatigue",1);}else change(n,"learning",1);trust(n,"player",r.patron);trust(n,r.patron,"player");remember(n,r.patron,"poetry","歌の集いを共にした");}
    if(p.id==="F08"){if(choice==="invest"){if(n.householdFunds<2||n.turn+2>MAX_TURNS||n.projects.some(x=>x.status==="active"))fail("資源・残り期間・進行中の計画を確認してください");change(n,"householdFunds",-2);n.projects.push({start:n.turn,due:n.turn+2,status:"active"});result+="（二季後に成果を得る予定）";}if(choice==="advice"){trust(n,"player",r.family[0]);trust(n,r.family[0],"player");}}
    if(p.id==="F09"&&choice!=="decline"){if(choice==="visit"&&n.fatigue>=5)fail("疲労が高いため文で返事をすることができます");if(choice==="visit")change(n,"fatigue",1);trust(n,"player",p.person);trust(n,p.person,"player");remember(n,p.person,"letter","親しい人の文に応えた");}
    if(p.id==="F02"&&["help","strain","partial"].includes(choice)){trust(n,r.colleague[0],"player");remember(n,r.colleague[0],"help","頼みに応えた");}
    if(p.id==="F01"&&choice==="accept"){trust(n,r.patron,"player");remember(n,r.patron,"invite","招待に応じた");}
    if(p.id==="F10"&&choice!=="decline"){
      if(n.familyLife.partner)fail("すでに関係があります");
      const c=familyCandidates(n)[choice==="meet0"?0:1];if(!c)fail("紹介できる人物がいません");
      n.familyLife.partner={id:c.id,stage:"courtship",met:n.turn,exchanges:0,lastOffer:0,married:null};
      result=c.name+"と知り合った。相手も交流を望んでいるが、婚姻は未定。";
    }
    if(p.id==="F11"){
      if(!partnerReady(n))fail("相手の意思が確認できる段階ではありません");
      const q=n.familyLife.partner,c=partnerProfile(n);q.lastOffer=n.turn;
      if(choice==="marry"){q.stage="married";q.married=n.turn;result=c.name+"と互いの意思で婚姻した。官職・位階は変わらない。";n.milestones.push({id:"marriage",turn:n.turn,label:c.name+"との婚姻"});}
      else if(choice==="friends"){n.familyLife.ended.push(q.id);n.familyLife.partner=null;result=c.name+"と婚姻しないことを確認した。";}
      else result=c.name+"と、結論を急がず交流を続けることにした。";
    }
    if(p.id==="F12"){
      if(n.familyLife.partner?.stage!=="married")fail("婚姻関係がありません");
      if(choice==="together"){n.familyLife.shared++;change(n,"fatigue",-1);}
      if(choice==="work")change(n,"writing",1);
      if(choice==="rest")change(n,"fatigue",-2);
    }
    if(p.id==="F13"&&choice==="welcome"){
      if(n.familyLife.partner?.stage!=="married"||n.familyLife.child||n.householdFunds<2||n.turn<n.familyLife.partner.married+2)fail("養育の条件を満たしていません");
      change(n,"householdFunds",-2);n.familyLife.child={name:"若松",joined:n.turn};n.milestones.push({id:"care",turn:n.turn,label:"若松を家族に迎えた"});result="若松の養育を家族で引き受けた（資源 −2）。";
    }
    if(p.id==="F16"){
      const news=npcNews(n).find(x=>x.turn===n.turn&&x.person===p.person&&x.kind===p.newsKind);
      if(!news)fail("この消息は確認できません");
      if(choice==="visit"&&n.fatigue>=5)fail("疲労が高いため文で祝うことができます");
      if(choice!=="note"){if(choice==="visit")change(n,"fatigue",1);trust(n,"player",p.person);trust(n,p.person,"player");remember(n,p.person,"celebration","新たな門出を祝った");}
      result=news.name+"："+news.detail+" "+result;
    }
    if(p.id==="F14"){
      const review=careerStatus(n,n.turn);
      if(choice==="apply"){
        if(!review.eligible)fail("選考条件を満たしていません");
        const win=review.merit>review.rivalMerit||(review.merit===review.rivalMerit&&rng(n)<0.5);
        const c=n.career;
        n.appointmentApplications.push({turn:n.turn,stage:"fictional_career_review",status:win?"selected":"not_selected",merit:review.merit,rivalMerit:review.rivalMerit});
        if(win){careerMove(n,c.level+1,"selected",n.turn);result=CAREERS[n.route][c.level].name+"になった。選考 "+review.merit+" 対 "+review.rivalMerit+"。";}
        else{c.lastReview=n.turn;c.cooldown=n.turn+1;c.history.push({turn:n.turn,from:c.level,to:c.level,reason:"not_selected"});result="今回は"+review.rival+"が選ばれた。選考 "+review.merit+" 対 "+review.rivalMerit+"。推薦を得て再挑戦できる。";}
      }else result="今回は選考を見送った。推薦は次の機会に使える。";
    }
    if(p.id==="F15"){
      if(n.career.level===0)fail("相談する役割がありません");
      if(choice==="delegate"){change(n,"fatigue",-2);result+="（疲労 −2）";}
      if(choice==="stepback"){careerMove(n,n.career.level-1,"voluntary",n.turn);change(n,"fatigue",-1);}
      if(choice==="persist")change(n,"fatigue",1);
    }
    recordMilestones(n,n.chronicle.at(-1).actions);
    n.chronicle.at(-1).event.response=result;n.pending=null;return n;
  }
  function validate(raw){
    const s=typeof raw==="string"?JSON.parse(raw):clone(raw);
    if(s&&s.version===VERSION){if(s.limit===undefined)s.limit=4;if(s.goal===undefined)s.goal=null;if(s.owedHelp===undefined)s.owedHelp=[];if(s.memories===undefined)s.memories=[];if(s.milestones===undefined)s.milestones=[];if(s.projects===undefined)s.projects=[];if(s.familyLife===undefined)s.familyLife=blankFamily();if(s.career===undefined)s.career=blankCareer();if(Array.isArray(s.npc))for(const n of s.npc)if(n&&n.life===undefined)n.life={...blankNpcLife(),lastSeason:s.turn};if(s.pending?.id==="F02"&&JSON.stringify(s.pending.choices)===JSON.stringify([["help","手を貸す"],["decline","事情を話して断る"]])&&s.pending.text==="同僚から手伝いを頼まれた。"){Object.assign(s.pending,eventOptions("F02"));}}
    const isInt=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    if(!s||s.version!==VERSION||s.mode!==MODE||!Object.hasOwn(ROUTES,s.route)||!isInt(s.turn,0,MAX_TURNS)||![4,8,12,16,20].includes(s.limit)||s.turn>s.limit||!isInt(s.seed,0,4294967295)||!isInt(s.rng,0,4294967295))fail("対応しないセーブです");
    if(!s.player||s.player.id!=="player"||s.player.name!==ROUTES[s.route].name||s.player.role!==ROUTES[s.route].role||s.player.alive!==true||!isInt(s.fatigue,0,6)||!isInt(s.householdFunds,0,Number.MAX_SAFE_INTEGER)||!["writing","etiquette","learning"].every(k=>isInt(s[k],0,5)))fail("人物・資源が不正です");
    if(s.rank!==null||!Array.isArray(s.officeAssignments)||s.officeAssignments.length||!Array.isArray(s.authorityGrants)||s.authorityGrants.length)fail("史実権限を読み込めません");
    if(!Array.isArray(s.npc)||s.npc.length!==6||!NPCS.every(([id,name,role,focus],i)=>{const n=s.npc[i];return n&&n.id===id&&n.name===name&&n.role===role&&n.focus===focus&&n.alive===true&&isInt(n.fatigue,0,6)&&isInt(n.writing,0,5)&&isInt(n.householdFunds,0,Number.MAX_SAFE_INTEGER)&&typeof n.last==="string";}))fail("NPCデータが不正です");
    for(const n of s.npc){const l=n.life,p=NPC_PATHS[n.id];if(!l||!isInt(l.progress,0,20)||!isInt(l.level,0,2)||!isInt(l.since,0,s.turn)||!isInt(l.lastSeason,0,s.turn)||!Array.isArray(l.history)||l.history.some((h,i)=>!isInt(h.turn,1,s.turn)||(i>0&&h.turn<l.history[i-1].turn)||!["role","family"].includes(h.kind)||typeof h.detail!=="string")||l.history.filter(h=>h.kind==="role").length!==l.level||l.history.filter(h=>h.kind==="family").length!==(l.partner?1:0)||(l.partner!==null&&(!p.partner||l.partner.name!==p.partner||!isInt(l.partner.turn,5,s.turn))))fail("NPCの人生記録が不正です");}
    const ids=["player",...NPCS.map(n=>n[0])];for(const a of ids)for(const b of ids)if(a!==b&&!["trust","obligation","rivalry"].every(k=>isInt(edge(s,a,b)?.[k],0,3)))fail("関係データが不正です");
    if(!Array.isArray(s.chronicle)||s.chronicle.length!==s.turn||!s.chronicle.every((x,i)=>x.turn===i+1&&x.kind==="GAME_FICTION"&&x.season===SEASONS[i%4]&&Array.isArray(x.actions)&&x.actions.every(y=>typeof y==="string")&&Array.isArray(x.npc)&&x.npc.every(y=>typeof y==="string")&&typeof x.duty==="string"&&(x.event===null||(eventOptions(x.event.id)&&typeof x.event.text==="string"&&(x.event.response===null||typeof x.event.response==="string")))))fail("来歴が不正です");
    if(!Array.isArray(s.dutyRecords)||s.dutyRecords.length!==s.turn||!Array.isArray(s.appointmentApplications)||!Array.isArray(s.fictionRoles)||!Array.isArray(s.invited)||s.invited.some(x=>!ids.includes(x))||typeof s.serviceActive!=="boolean")fail("履歴が不正です");
    if((s.goal!==null&&!Object.hasOwn(GOALS,s.goal))||!Array.isArray(s.owedHelp)||s.owedHelp.some(x=>!ROUTES[s.route].colleague.includes(x.target)||!isInt(x.due,s.turn+1,MAX_TURNS)))fail("生き方・約束が不正です");
    if(![null,"player","clerk","messenger"].includes(s.fictionSlotOwner)||s.fictionRoles.length!==(s.fictionSlotOwner==="player"?1:0)||s.fictionRoles.some(x=>x!=="架空の補助職"))fail("架空の役割が不正です");
    if(!Array.isArray(s.memories)||s.memories.some(x=>!ids.includes(x.person)||!isInt(x.turn,0,s.turn)||typeof x.kind!=="string"||typeof x.detail!=="string")||!Array.isArray(s.milestones)||s.milestones.some(x=>typeof x.id!=="string"||!isInt(x.turn,1,s.turn)||typeof x.label!=="string")||!Array.isArray(s.projects)||s.projects.some(x=>!isInt(x.start,1,s.turn)||x.due!==x.start+2||x.due>MAX_TURNS||!["active","complete"].includes(x.status)||(x.status==="active")!==(x.due>s.turn)))fail("人生の記録が不正です");
    const c=s.career;
    if(!c||!isInt(c.level,0,2)||!isInt(c.since,0,s.turn)||!isInt(c.lastReview,0,s.turn)||!isInt(c.cooldown,0,MAX_TURNS+1)||!Array.isArray(c.history)||c.history.some((x,i)=>!isInt(x.turn,1,s.turn)||!isInt(x.from,0,2)||!isInt(x.to,0,2)||x.from!==(i?c.history[i-1].to:0)||(i&&x.turn<c.history[i-1].turn)||!["selected","not_selected","voluntary","relief","service_paused"].includes(x.reason))||(c.history.at(-1)?.to??0)!==c.level)fail("架空キャリアの記録が不正です");
    const life=s.familyLife;
    if(!life||!Array.isArray(life.ended)||new Set(life.ended).size!==life.ended.length||life.ended.some(x=>!PARTNERS[s.route].some(c=>c.id===x))||!isInt(life.shared,0,MAX_TURNS*3))fail("家族データが不正です");
    const q=life.partner;
    if(q!==null&&(!PARTNERS[s.route].some(c=>c.id===q.id)||life.ended.includes(q.id)||!["courtship","married"].includes(q.stage)||!isInt(q.met,1,s.turn)||!isInt(q.exchanges,0,s.turn-q.met)||!isInt(q.lastOffer,0,s.turn)||(q.lastOffer!==0&&q.lastOffer<q.met)||(q.stage==="married"?(!isInt(q.married,q.met+2,s.turn)||q.exchanges<2):q.married!==null)))fail("縁談・婚姻データが不正です");
    if(life.child!==null&&(q?.stage!=="married"||life.child.name!=="若松"||!isInt(life.child.joined,q.married+2,s.turn)))fail("養育データが不正です");
    if(s.pending!==null){const p=s.pending,expected=eventOptions(p.id);if(!expected||p.turn!==s.turn||s.turn===0||s.chronicle.at(-1)?.event?.id!==p.id||s.chronicle.at(-1).event.response!==null||JSON.stringify(p.choices)!==JSON.stringify(expected.choices)||p.title!==expected.title||p.text!==expected.text||p.kind!=="GAME_FICTION"||(p.id==="F16"&&!npcNews(s).some(x=>x.turn===s.turn&&x.person===p.person&&x.kind===p.newsKind&&bond(s,x.person).mutual))||(p.id==="F14"&&!careerStatus(s,s.turn).eligible)||(p.id==="F15"&&s.career.level===0)||(p.id==="F10"&&(life.partner||!familyCandidates(s).length))||(p.id==="F11"&&!partnerReady(s))||(["F12","F13"].includes(p.id)&&q?.stage!=="married")||(p.id==="F09"&&!s.npc.some(n=>n.id===p.person))||(p.capacity!==null&&p.capacity!==1))fail("出来事が不正です");}
    else if(s.chronicle.some(x=>x.event&&x.event.response===null))fail("未解決の出来事があります");
    return s;
  }
  function load(storage,key){const raw=storage.getItem(key);if(raw===null)return {state:null,error:null};try{return {state:validate(raw),error:null};}catch(e){return {state:null,error:"セーブを読めません："+e.message};}}
  function reset(storage,key,confirmed){if(confirmed)storage.removeItem(key);return !!confirmed;}
  return {VERSION,MODE,SEASONS,MAX_TURNS,GOALS,ROUTES,ACTIONS,create,contact,duties,conditions,check,preview,advance,respond,validate,load,reset,resolveSlots,edge,setGoal,goalProgress,continueLife,PERSONAS,age,bond,PARTNERS,familyStatus,partnerReady,CAREERS,careerStatus,NPC_PATHS,npcStatus,npcNews};
}
const HeianEngine=createEngine();
if(typeof module!=="undefined"&&module.exports)module.exports=HeianEngine;
