function boot(E,document,window){
 "use strict";
 const key="heian-court.g1.v1",root=document.getElementById("app");
 let state=null,storageError=null,blocked=false,priority=0,selected=[],targets={},message="",resetAsk=false;
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==null&&text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const add=(p,...nodes)=>{for(const n of nodes)if(n)p.append(n);return p;};
 const button=(text,fn,cls="",disabled=false)=>{const b=el("button",text,cls);b.type="button";b.disabled=disabled;b.addEventListener("click",fn);return b;};
 const panel=(title)=>{const p=el("section",null,"panel");if(title)p.append(el("h3",title));return p;};
 const paragraph=(p,t,cls)=>p.append(el("p",t,cls));
 const textList=(items)=>{const ul=el("ul");for(const item of items)ul.append(el("li",item));return ul;};
 const palettes={partner:["#92768c","#e8c29b",1],child:["#a8a17c","#e7c49f",3],player:["#526e80","#dcb991",0],patron:["#886b87","#d9af87",1],clerk:["#799278","#e4c29f",0],lady:["#a36b80","#e8c4a1",2],companion:["#c08a70","#efcfb0",2],family:["#81764d","#d2ac86",1],messenger:["#777f93","#d9b38c",3],K01:["#526e80","#dcb991",0],K02:["#a36b80","#edc9a6",2],K03:["#81764d","#d2ac86",3]};
 function portrait(id,size=""){
   const [robe,skin,type]=palettes[id]||palettes.player;
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
   svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("class","portrait "+size);
   const shape=(d,fill)=>{const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",d);p.setAttribute("fill",fill);svg.append(p)};
   shape("M0 0H24V24H0Z","#e8deca");
   shape(type===2?"M7 3H17V5H19V23H5V5H7Z":type===1?"M7 2H17V6H18V16H6V6H7Z":type===3?"M8 4H16V7H18V16H6V7H8Z":"M10 1H14V5H17V8H18V16H6V8H7V5H10Z","#38342f");
   shape("M8 8H16V14H14V16H10V14H8Z",skin);
   shape("M9 11H10V12H9ZM14 11H15V12H14Z","#3b342d");shape("M11 14H13V15H11Z","#9d6e5e");
   shape("M7 16H17V18H21V24H3V18H7Z",robe);
   shape("M9 16L12 19L15 16L17 18L12 23L7 18Z","#f4e9d4");
   if(type===2){shape("M5 15H8V24H5ZM16 15H19V24H16Z","#38342f");shape("M8 22H16V23H8Z","#c4a15d");}
   if(type===1)shape("M9 15H15V16H9Z","#6b5545");
   return svg;
 }
 const skills={writing:"文書",etiquette:"礼法",learning:"学問"};
 const actionIcons={A11:"筆",A12:"礼",A13:"歌",A14:"訪",A15:"財",A16:"書",A17:"任",A18:"休",A19:"友",A20:"文",A21:"奉",A22:"帳",A23:"縁",A24:"文",A25:"家",A26:"別",A27:"選",A28:"譲"};
 function meter(label,value,max,kind=""){
   const wrap=el("div",null,"meter "+kind),line=el("div",null,"row spread"),bar=el("div",null,"meter-track"),fill=el("div",null,"meter-fill");
   add(line,el("span",label),el("strong",value+" / "+max));fill.style.width=Math.max(0,Math.min(100,value/max*100))+"%";bar.append(fill);add(wrap,line,bar);return wrap;
 }
 function goalPanel(s){
   const p=panel("目指す生き方"),g=E.goalProgress(s);
   const select=el("select");select.setAttribute("aria-label","目指す生き方");const blank=el("option","目標を自由に選ぶ");blank.value="";blank.disabled=true;select.append(blank);
   for(const [id,v] of Object.entries(E.GOALS)){const op=el("option",v.name);op.value=id;select.append(op);}select.value=s.goal||"";select.addEventListener("change",()=>{try{save(E.setGoal(state,select.value));render();}catch(e){message=e.message;render();}});p.append(select);
   if(g){p.append(meter(g.met?"達成！":g.name,g.value,g.target,"goal"));paragraph(p,g.met?"別の生き方を選んでも構いません。":"目標は自由に変更できます。","small");}
   else paragraph(p,"出世以外にも、自分の人生の目標を選べます。","small");
   return p;
 }
 function read(){
   try{const r=E.load(window.localStorage,key);state=r.state;if(r.error){blocked=true;storageError=r.error;}}
   catch(e){storageError="端末内保存を利用できません。セーブなしで遊べます。";}
 }
 function save(n){
   if(blocked)throw new Error("既存セーブを保全するため初期化が必要です。");
   state=n;
   try{window.localStorage.setItem(key,JSON.stringify(n));storageError=null;}catch{storageError="保存できませんでした。ページを閉じると進行が失われる可能性があります。";}
 }
 function freshSelection(){priority=0;selected=[];targets={};message="";}
 function transact(fn){try{const n=fn();save(n);freshSelection();render();}catch(e){message=e.message;render();}}
 function reset(){
   try{E.reset(window.localStorage,key,true);}catch{storageError="端末内データを削除できませんでした。";resetAsk=false;render();return;}
   state=null;blocked=false;storageError=null;resetAsk=false;freshSelection();render();
 }
 function start(route){
   const bytes=new Uint32Array(1);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);else bytes[0]=(Date.now()>>>0);
   transact(()=>E.create(route,bytes[0]));
 }
 function intro(){
   const p=panel();p.append(el("h2","あなたは、どのように生きますか。"));
   paragraph(p,"平安の宮廷を思わせる架空の世界。最初の一年で暮らしを学び、希望すれば五年目まで同じ人生を続けられます。出世だけが目的ではありません。");
   const r=el("div",null,"routes");
   for(const [id,v] of Object.entries(E.ROUTES)){const b=button("",()=>start(id),"route",blocked);add(b,portrait(id,"large"),el("strong",v.title),el("span",v.desc,"small"),el("span","この立場を選ぶ ›","note"));r.append(b);}
   add(p,r,el("p","または、出自を運命にゆだねる。","small"),button("運命に任せる",()=>start("random"),"primary wide",blocked));
   root.append(p);
 }
 function logCard(item){
   const p=el("article",null,"log");p.append(el("h3",(Math.floor((item.turn-1)/4)+1)+"年目・"+item.season+"の記録"));
   p.append(textList(item.actions));
   if(item.npc.length){p.append(el("p","耳にした消息","small"),textList(item.npc));}
   if(item.event){paragraph(p,item.event.text);if(item.event.response)paragraph(p,"返答："+item.event.response,"small");}
   return p;
 }
 function stats(s){
   const p=panel("能力と暮らし"),g=el("div",null,"ability");
   // 三つの実装済み技能のみ。存在しない能力を捏造しない。
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 240 185");svg.setAttribute("role","img");svg.setAttribute("aria-label","文書 "+s.writing+"、礼法 "+s.etiquette+"、学問 "+s.learning+"（各5段階）");
   const pt=(i,v)=>{const a=(i*120-90)*Math.PI/180;return [120+65*v/5*Math.cos(a),85+65*v/5*Math.sin(a)]};
   const draw=(tag,attrs)=>{const n=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);return n;};
   const poly=values=>values.map((v,i)=>pt(i,v).join(",")).join(" ");
   for(let i=1;i<=5;i++)draw("polygon",{points:poly([i,i,i]),fill:"none",stroke:"#d3c6ad"});
   const vals=[s.writing,s.etiquette,s.learning];draw("polygon",{points:poly(vals),fill:"#9b8057","fill-opacity":".3",stroke:"#927747","stroke-width":"2"});
   ["文書","礼法","学問"].forEach((name,i)=>{const [x,y]=pt(i,vals[i]);draw("circle",{cx:x,cy:y,r:3,fill:"#927747"});const [tx,ty]=pt(i,6.7);draw("text",{x:tx,y:ty+5,"text-anchor":"middle","font-size":12,fill:"#4a4034"}).textContent=name+" "+vals[i];});
   g.append(svg);p.append(g);p.append(meter("疲労",s.fatigue,6,s.fatigue>=5?"tired":""));
   const row=el("div",null,"row spread");add(row,el("span","家の資源"),el("strong",String(s.householdFunds)));p.append(row);
   paragraph(p,s.fatigue>=5?"疲労が高く、重い行動が制限されます。":"疲労は休息で2減ります。","small");return p;
 }
 function people(s){
   const p=panel("宮廷の人々"),d=el("div",null,"people");
   for(const n of s.npc){const a=E.edge(s,"player",n.id),known=E.contact(s,n.id),v=el("div",null,"person"),info=el("div",null,"person-info");
   add(info,el("strong",n.name),el("span",(known?E.npcStatus(s,n.id).title:n.role)+"・"+E.age(s,n.id)+"歳","note"));
   if(known){const persona=E.PERSONAS[n.id],b=E.bond(s,n.id);add(info,el("span",persona.temper,"persona"),el("span","願い："+persona.wish,"note"),meter("こちらからの信頼",b.toward,3,"trust"),meter("相手からの信頼",b.from,3,"trust"));const life=E.npcStatus(s,n.id);info.append(meter(life.goal,Math.min(life.progress,life.target),life.target,"goal"));if(life.partner)info.append(el("span","配偶者："+life.partner.name,"note"));if(life.history.length){const past=el("details");past.append(el("summary","この人物の足跡（"+life.history.length+"件）"));for(const h of life.history.slice().reverse())past.append(el("p",(Math.floor((h.turn-1)/4)+1)+"年目・"+E.SEASONS[(h.turn-1)%4]+"："+h.detail,"note"));info.append(past);}if(b.mutual)info.append(el("span","深い縁","bond-tag"));if(a.obligation)info.append(el("span","義理 "+a.obligation+" / 3","note"));
     const recent=s.memories.filter(x=>x.person===n.id).slice(-2).reverse();for(const m of recent)info.append(el("span",(Math.floor((Math.max(1,m.turn)-1)/4)+1)+"年目 "+E.SEASONS[(Math.max(1,m.turn)-1)%4]+"："+m.detail,"note"));
   }else info.append(el("span","まだ接触できない","note"));
   add(v,portrait(n.id),info);d.append(v);}
   const news=E.npcNews(s);if(news.length){const feed=el("div",null,"world-news");feed.append(el("h4","近ごろの消息"));for(const h of news.slice(0,3)){const item=el("div",null,"news-item"),words=el("div",null,"person-info");add(words,el("strong",h.name),el("span",h.detail,"note"),el("span",(Math.floor((h.turn-1)/4)+1)+"年目・"+E.SEASONS[(h.turn-1)%4],"note"));add(item,portrait(h.person),words);feed.append(item);}p.append(feed);}const details=el("details");details.append(el("summary","人物一覧・信頼関係"));details.append(d);p.append(details);return p;
 }
 function eventPanel(s){
   const p=panel("季節の出来事"),ev=s.pending,r=E.ROUTES[s.route];
   const actor=ev.id==="F02"?r.colleague[0]:["F01","F04","F07","F14","F15"].includes(ev.id)?r.patron:ev.id==="F03"?"lady":["F05","F08"].includes(ev.id)?"family":["F09","F16"].includes(ev.id)?ev.person:["F10","F13"].includes(ev.id)?"family":"messenger";
   const fam=E.familyStatus(s),n=["F11","F12"].includes(ev.id)?fam.partner:s.npc.find(x=>x.id===actor),hero=el("div",null,"event-hero"),info=el("div");add(info,el("span",n?.name||"宮廷の消息","note"),el("h2",ev.title),el("p",ev.text));add(hero,portrait(["F11","F12"].includes(ev.id)?"partner":actor,"large"),info);p.append(hero);
   if(ev.id==="F16"){const h=E.npcNews(s).find(x=>x.turn===s.turn&&x.person===ev.person&&x.kind===ev.newsKind);if(h)paragraph(p,h.name+"："+h.detail,"persona");}p.append(meter("現在の疲労",s.fatigue,6,s.fatigue>=5?"tired":""));
   for(const [id,label] of ev.choices){
     let reason="",effect="";
     if(ev.id==="F02"){
       const delta=(n)=>Math.min(6,s.fatigue+n);
       if(id==="help"){effect="信頼 +1 ／ 疲労 "+s.fatigue+" → "+delta(1);if(s.fatigue>=5)reason="疲労5以上：十分な手伝いは難しい";}
       if(id==="strain"){effect="信頼 +1 ／ 疲労 "+s.fatigue+" → "+delta(2);if(s.fatigue>=6)reason="疲労が上限です";}
       if(id==="partial")effect="義理 +1 ／ 疲労 "+s.fatigue+" → "+delta(1);
       if(id==="promise"){effect="翌季に協力予定。余力があれば信頼+1、疲労+1";if(s.turn>=E.MAX_TURNS)reason="最終季節です";else if(s.owedHelp.some(x=>x.target===actor))reason="すでに約束があります";}
       if(id==="decline")effect="体調を優先する";
     }
     if(ev.id==="F05"&&id==="advise"&&s.fatigue>=5)reason="疲労5以上：書状での助言が難しい";
     if(ev.id==="F07"&&id==="join"){effect="文書 +1 ／ 疲労 +1 ／ 後見者との交流";if(s.fatigue>=5)reason="疲労5以上：聞き役なら参加できます";}
     if(ev.id==="F07"&&id==="listen")effect="学問 +1 ／ 後見者との交流";
     if(ev.id==="F08"&&id==="invest"){effect="今は資源 −2、二季後に資源 +3（試作の計画）";if(s.householdFunds<2||s.turn+2>E.MAX_TURNS||s.projects.some(x=>x.status==="active"))reason="資源・残り期間・進行中の計画を確認してください";}
     if(ev.id==="F08"&&id==="advice")effect="家族との双方向の信頼 +1";
     if(ev.id==="F09"&&id==="reply")effect="互いの信頼 +1 ／ 疲労なし";
     if(ev.id==="F09"&&id==="visit"){effect="互いの信頼 +1 ／ 疲労 +1";if(s.fatigue>=5)reason="疲労5以上：文で返事をすることができます";}
     let displayLabel=label;
     if(ev.id==="F10"&&id.startsWith("meet")){const c=fam.candidates[Number(id.slice(-1))];if(c){displayLabel=c.name+"（"+(c.age+Math.floor(s.turn/4))+"歳）と知り合う";effect=c.temper+" ／ "+c.wish;}else{reason="紹介可能な人物がいません";continue;}}
     if(ev.id==="F11"&&id==="marry")effect="家族としての暮らしが始まる。位階・職務は変わらない";
     if(ev.id==="F11"&&id==="friends")effect="相手との婚姻は行わない。別の人生を選べる";
     if(ev.id==="F11"&&id==="wait")effect="結論を急がず交流を続ける";
     if(ev.id==="F12")effect=id==="together"?"家族の時間 +1 ／ 疲労 −1":id==="rest"?"疲労 −2":"文書 +1";
     if(ev.id==="F13"&&id==="welcome"){effect="幼い子の養育を担う ／ 家の資源 −2";if(s.householdFunds<2)reason="家の資源が2必要です";}
     if(ev.id==="F14"&&id==="apply"){const c=E.careerStatus(s,s.turn);effect=c.next+"への選考：あなた "+c.merit+" ／ "+c.rival+" "+c.rivalMerit+"（同点は抽選）";if(!c.eligible)reason=c.requirements.filter(x=>!x.ok).map(x=>x.reason).join("、");}
     if(ev.id==="F16"){effect=id==="celebrate"?"互いの信頼 +1 ／ 疲労なし":id==="visit"?"互いの信頼 +1 ／ 疲労 +1":"来歴に消息を残す";if(id==="visit"&&s.fatigue>=5)reason="疲労5以上：文で祝うことができます";}
     if(ev.id==="F15")effect=id==="delegate"?"疲労 −2、現在の役割を維持":id==="stepback"?"役割を一段譲る、疲労 −1。技能・家族は維持":"疲労 +1。療養が三季連続すると役割を一段譲る";
     const b=button("",()=>transact(()=>E.respond(state,id,s.turn)),"event-choice wide",!!reason);
     add(b,el("strong",displayLabel),el("span",reason||effect||"この返答を来歴に残す",reason?"lock-reason":"note"));p.append(b);
   }
   paragraph(p,"どの返答にも意味があります。創作の出来事です。","small");return p;
 }
 function choosePanel(s){
   const p=panel("今季の務め"),ds=E.duties(s),d=el("div",null,"duty-grid");
   paragraph(p,"仕事を一つ優先し、そのあと自由な予定を組みます。","small");
   ds.forEach((duty,i)=>{const b=button("",()=>{priority=i;selected=[];message="";render();},"choice "+(i===priority?"active":""));const info=el("div");add(info,el("strong",(i===priority?"✓ ":"")+duty[0]),el("span",s.fatigue>=5?"過労のため療養":skills[duty[1]]+" +1 ／ 疲労 +1","note"));b.append(info);b.setAttribute("aria-pressed",String(i===priority));d.append(b);});p.append(d);
   let projected;try{projected=E.preview(s,priority,selected);}catch(e){message=e.message;selected=[];projected=E.preview(s,priority,[]);}
   const bar=el("div",null,"plan-box");add(bar,el("h3","今季の予定"),el("span","自由行動 残り "+(2-selected.length)+" / 2","slot-count"));
   const slots=el("div",null,"slot-grid");for(let i=0;i<2;i++){const a=selected[i];slots.append(a?button((i+1)+"  "+E.ACTIONS[a.id].name+" ×",()=>{selected.splice(i,1);try{E.preview(s,priority,selected);}catch{selected=[];}render();},"filled-slot"):el("div",(i+1)+"  空き","empty-slot"));}bar.append(slots);
   bar.append(meter("予定実行後の疲労（現在 "+s.fatigue+"）",projected.state.fatigue,6,projected.state.fatigue>=5?"tired":""));
   if(s.owedHelp.length)paragraph(bar,"約束あり：余力があれば予定の後で手伝います（疲労+1）。","small");if(s.projects.some(x=>x.status==="active"))paragraph(bar,"家の計画が進行中です。成果は人生の足跡で確認できます。","small");
   paragraph(bar,"選んだ順番で実行します。疲労が高ければ休息を先に。","small");p.append(bar);
   p.append(el("h3","自由行動を選ぶ"));
   const groups=[["学び・文芸",["A11","A12","A13","A16"]],["人との縁",["A14","A17","A19","A20"]],["暮らし・休息",["A15","A18","A21","A22"]],["家族・新しい縁",["A23","A24","A25","A26"]],["役割と進路",["A27","A28"]]];
   for(const [label,ids] of groups){p.append(el("h4",label,"action-group"));const stack=el("div",null,"stack");
   for(const id of ids){
     const a=E.ACTIONS[id],current=selected.find(x=>x.id===id),r=el("div",null,"action-card");
     let candidates=s.npc.filter(n=>E.contact(s,n.id));if(id==="A19")candidates=candidates.filter(n=>E.ROUTES[s.route].colleague.includes(n.id));
     const target=a.target?(current?.target||targets[id]||candidates[0]?.id):undefined,action={id,...(target?{target}:{})};
     const cs=E.conditions(projected.state,action,projected.used,2-selected.length),bad=cs.filter(x=>!x.ok);
     const disabled=!current&&bad.length>0;
     const b=button("",()=>{if(current){selected=selected.filter(x=>x.id!==id);try{E.preview(s,priority,selected);}catch{selected=[];message="前提が変わったため選択を解除しました。";}}else{selected.push(action);message="";}render();},"choice "+(current?"active":disabled?"locked":""),disabled);
     const lab=el("div",null,"action-label"),words=el("div");add(words,el("span",a.name,"label"),el("span",a.desc,"note"));add(lab,el("span",actionIcons[id],"action-icon"),words);add(b,lab,el("span",current?"✓":disabled?"不可":"＋",disabled?"lock-tag":"action-mark"));b.setAttribute("aria-pressed",String(!!current));r.append(b);
     if(a.target){const sel=el("select");sel.setAttribute("aria-label",a.name+"の相手");sel.disabled=!!current||!candidates.length;for(const n of candidates){const op=el("option",n.name);op.value=n.id;sel.append(op);}if(!candidates.length){const op=el("option","相手なし");op.value="";sel.append(op);}sel.value=target||"";sel.addEventListener("change",()=>{targets[id]=sel.value;render();});r.append(sel);}
     if(disabled){const details=el("div",null,"reasons");for(const c of bad)add(details,el("strong",c.reason,"lock-reason"),el("span",c.hint,"note"));r.append(details);}
     if(id==="A17"&&!current){const details=el("div",null,"requirements");for(const c of cs.filter(x=>["trust","skill","contact"].includes(x.code)))details.append(el("span",(c.ok?"✓ ":"× ")+c.reason,c.ok?"met":"unmet"));r.append(details);}
     stack.append(r);
   }p.append(stack);}
   p.append(button("今季を終える",()=>transact(()=>E.advance(state,{turn:s.turn,duty:priority,actions:selected})),"primary wide finish"));return p;
 }
 function careerPanel(s){
   const p=panel("務めと進路"),c=E.careerStatus(s),ladder=el("div",null,"career-ladder");
   E.CAREERS[s.route].forEach((item,i)=>{const row=el("div",null,"career-step"+(c.level===i?" active":""));add(row,el("span",String(i+1),"career-num"),el("strong",item.name),el("span",c.level===i?"現在":i<c.level?"前段階":"次の段階","note"));ladder.append(row);});p.append(ladder);
   paragraph(p,"現在の待遇：務めを完了した季に家の資源 +"+c.stipend+(c.level?" ／ 追加負担で疲労 +1":"。"),"small");
   if(c.next){p.append(el("h4","次の役割："+c.next));const req=el("div",null,"requirements");for(const x of c.requirements)req.append(el("span",(x.ok?"✓ ":"× ")+x.reason,x.ok?"met":"unmet"));p.append(req);paragraph(p,"選考の見込み：あなた "+c.merit+" ／ "+c.rival+" "+c.rivalMerit+"。実績・技能・信頼で比較し、同点は抽選。今季の務めや相手の行動で変化します。","small");}
   const history=el("details");history.append(el("summary","役割の変化（"+c.history.length+"件）"));for(const x of c.history.slice().reverse()){const reason={selected:"選考通過",not_selected:"選考見送り",voluntary:"自ら譲った",relief:"療養のため交代",service_paused:"奉仕停止"}[x.reason];history.append(el("p",Math.floor((x.turn-1)/4)+1+"年目・"+E.SEASONS[(x.turn-1)%4]+"："+E.CAREERS[s.route][x.from].name+" → "+E.CAREERS[s.route][x.to].name+"（"+reason+"）","note"));}p.append(history);
   paragraph(p,"創作上の役割です。史実の位階・官職とは別です。","small");return p;
 }
 function familyPanel(s){
   const p=panel("家族と縁"),f=E.familyStatus(s);
   if(!f.partner){paragraph(p,"婚姻は人生の必須条件ではありません。望むなら「縁談の紹介を頼む」から新たな縁を結べます。","small");}
   else{const c=f.partner,row=el("div",null,"person"),info=el("div",null,"person-info");
     add(info,el("strong",c.name+"・"+c.age+"歳"),el("span",c.stage==="married"?"配偶者":"交流中の人物","bond-tag"),el("span",c.temper,"persona"),el("span","願い："+c.wish,"note"));
     if(c.stage==="courtship"){info.append(meter("交流",c.exchanges,2,"trust"));paragraph(info,c.ready?"相手からの意思表示を待っています。":"文を交わしながら、相手の考えも尊重しましょう。","small");}
     else paragraph(info,"家族と過ごした時間："+f.shared,"small");
     add(row,portrait("partner"),info);p.append(row);
   }
   if(f.child){const row=el("div",null,"person"),info=el("div",null,"person-info");add(info,el("strong",f.child.name+"・"+f.child.age+"歳"),el("span","養育を担う子（架空）","note"));add(row,portrait("child"),info);p.append(row);}
   if(s.familyLife.ended.length)paragraph(p,"婚姻を見送った縁："+s.familyLife.ended.map(id=>E.PARTNERS[s.route].find(x=>x.id===id).name).join("、"),"small");
   return p;
 }
 function lifePanel(s){
   const p=panel("人生の足跡"),g=el("div",null,"life-list");
   if(!s.milestones.length)paragraph(p,"まだ大きな節目はありません。技能を磨き、互いの信頼を育てましょう。","small");
   for(const m of s.milestones.slice().reverse())g.append(el("div","◆ "+m.label+"　"+(Math.floor((m.turn-1)/4)+1)+"年目・"+E.SEASONS[(m.turn-1)%4],"milestone"));
   p.append(g);
   const active=s.projects.find(x=>x.status==="active");if(active){p.append(meter("家の計画",s.turn-active.start,2,"goal"));paragraph(p,"あと "+(active.due-s.turn)+" 季で成果予定。","small");}
   const done=s.projects.filter(x=>x.status==="complete").length;if(done)paragraph(p,"家の計画を "+done+" 回成し遂げた。","small");
   return p;
 }
 function finale(s){
   const p=panel(),year=Math.floor(s.turn/4);p.append(el("h2",s.player.name+"の一年"));
   paragraph(p,year+"年目を終えました。"+(s.limit<E.MAX_TURNS?"来年も同じ人物で暮らすことができます。":"試作の五年間を終えました。"));
   const g=E.goalProgress(s);if(g)p.append(meter(g.name+(g.met?"：達成":""),g.value,g.target,"goal"));
   p.append(stats(s),lifePanel(s),careerPanel(s),familyPanel(s));if(s.fictionRoles.length)paragraph(p,"架空の役割："+s.fictionRoles.join("、"));for(const item of s.chronicle.slice(-4))p.append(logCard(item));if(s.chronicle.length>4){const history=el("details");history.append(el("summary","過去の年の来歴を開く"));for(const item of s.chronicle.slice(0,-4).reverse())history.append(logCard(item));p.append(history);}
   if(s.limit<E.MAX_TURNS)p.append(button("次の一年へ進む",()=>transact(()=>E.continueLife(state)),"primary wide"));
   p.append(button("別の人生を始める",()=>{resetAsk=true;render();},"wide"));return p;
 }
 function render(){
   root.replaceChildren();
   if(storageError){const p=el("div",storageError,"error");p.setAttribute("role","alert");root.append(p);}
   if(message){const p=el("div",message,"error");p.setAttribute("role","alert");root.append(p);}
   if(resetAsk){const p=panel("セーブの初期化");paragraph(p,"現在の人物の全期間の記録をこの端末から削除します。");add(p,el("div",null,"row"));p.lastChild.append(button("削除してはじめる",reset,"primary"),button("取り消す",()=>{resetAsk=false;render();}));root.append(p);return;}
   if(blocked){const p=panel("保存データを保護しています");paragraph(p,"既存データを自動で上書きしません。初期化を選ぶ場合だけ削除します。");p.append(button("初期化を確認する",()=>{resetAsk=true;render();}));root.append(p);return;}
   if(!state){intro();return;}
   const s=state;
   const top=el("div",null,"player-banner"),bio=el("div",null,"player-bio");add(bio,el("span",(Math.floor((s.pending||s.turn===s.limit?Math.max(0,s.turn-1):s.turn)/4)+1)+"年目","note"),el("h2",s.player.name),el("span",E.careerStatus(s).title+"・"+E.age(s)+"歳（創作）","note"));add(top,portrait(s.route,"large"),bio,button("初期化",()=>{resetAsk=true;render();}));root.append(top);
   const season=el("div",null,"season");for(let i=0;i<4;i++)season.append(el("span",E.SEASONS[i],i<(s.turn%4||((s.turn>0&&(s.pending||s.turn===s.limit))?4:0))?"done":i===s.turn%4?"current":""));root.append(season);
   if(s.turn===s.limit&&!s.pending){root.append(finale(s));return;}
   const grid=el("div",null,"grid"),left=el("div"),right=el("aside");
   if(s.pending){left.append(eventPanel(s));}else {left.append(choosePanel(s));}
   if(s.chronicle.length){const p=panel("これまでの来歴"),details=el("details");details.append(el("summary","来歴を開く（"+s.chronicle.length+"季）"));for(const item of s.chronicle.slice().reverse())details.append(logCard(item));p.append(details);left.append(p);}
   right.append(goalPanel(s),stats(s),careerPanel(s),lifePanel(s),familyPanel(s),people(s));add(grid,left,right);root.append(grid);
 }
 read();render();
}
boot(HeianEngine,document,window);
