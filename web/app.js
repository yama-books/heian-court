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
   paragraph(p,"平安の宮廷を思わせる架空の世界で、ひとりの一年を過ごします。務め、学び、家族、文芸。出世だけが人生の結末ではありません。");
   const r=el("div",null,"routes");
   for(const [id,v] of Object.entries(E.ROUTES)){const b=button("",()=>start(id),"route",blocked);add(b,el("strong",v.title),el("span",v.desc,"small"),el("span","この立場を選ぶ ›","note"));r.append(b);}
   add(p,r,el("p","または、出自を運命にゆだねる。","small"),button("運命に任せる",()=>start("random"),"primary wide",blocked));
   root.append(p);
 }
 function logCard(item){
   const p=el("article",null,"log");p.append(el("h3",item.season+"の記録"));
   p.append(textList(item.actions));
   if(item.npc.length){p.append(el("p","耳にした消息","small"),textList(item.npc));}
   if(item.event){paragraph(p,item.event.text);if(item.event.response)paragraph(p,"返答："+item.event.response,"small");}
   return p;
 }
 function stats(s){
   const p=panel("暮らしの状態"),g=el("div",null,"stats");
   for(const [t,v] of [["文書",s.writing],["礼法",s.etiquette],["学び",s.learning],["疲労",s.fatigue],["家の資源",s.householdFunds],["務めの記録",s.dutyRecords.length]]){const box=el("div",null,"stat");add(box,el("span",t,"note"),el("b",String(v)));g.append(box);}
   p.append(g);paragraph(p,"数値は試作の抽象値です。位階・史実の官職は付与していません。","small");return p;
 }
 function people(s){
   const p=panel("人々の消息"),d=el("div",null,"people");
   for(const n of s.npc){const a=E.edge(s,"player",n.id),known=E.contact(s,n.id),v=el("div",null,"person");add(v,el("strong",n.name),el("span",n.role+" · "+(known?["面識・関係の始まり","交流がある","信頼が育った","深い信頼"][a.trust]:"現在は接触できない"),"note"));if(known&&a.obligation)v.append(el("span","返礼を気にしている","note"));d.append(v);}
   p.append(d);return p;
 }
 function eventPanel(s){
   const p=panel("季節の出来事"),ev=s.pending;p.append(el("h2",ev.title));paragraph(p,ev.text);
   for(const [id,label] of ev.choices){const disabled=s.fatigue>=5&&((ev.id==="F02"&&id==="help")||(ev.id==="F05"&&id==="advise"));p.append(button(label,()=>transact(()=>E.respond(state,id,s.turn)),"wide",disabled));}
   paragraph(p,"創作イベントです。選んだ返答は来歴に残ります。","small");return p;
 }
 function choosePanel(s){
   const p=panel("今季の務め");
   paragraph(p,"優先する務めを一つ選びます。もう一つは通常処理されます。","small");
   const ds=E.duties(s),d=el("div",null,"stack");
   ds.forEach((duty,i)=>d.append(button((i===priority?"●　":"○　")+duty[0],()=>{priority=i;selected=[];message="";render();},"choice "+(i===priority?"active":""))));p.append(d);
   p.append(el("h3","余力をどう使う？"));paragraph(p,"任意行動 "+selected.length+" / 2　選んだ順に実行されます。","small");
   let projected;try{projected=E.preview(s,priority,selected);}catch(e){message=e.message;selected=[];projected=E.preview(s,priority,[]);}
   const stack=el("div",null,"stack");
   for(const [id,a] of Object.entries(E.ACTIONS)){
     const current=selected.find(x=>x.id===id),r=el("div",null,"actionrow");
     let candidates=s.npc.filter(n=>E.contact(s,n.id));if(id==="A19")candidates=candidates.filter(n=>E.ROUTES[s.route].colleague.includes(n.id));
     const target=a.target?(current?.target||targets[id]||candidates[0]?.id):undefined;
     const action={id,...(target?{target}:{})};
     const reason=E.check(projected.state,action,projected.used);
     const b=button("",()=>{if(current){selected=selected.filter(x=>x.id!==id);try{E.preview(s,priority,selected);}catch{selected=[];message="前提が変わったため選択を解除しました。";}}else if(selected.length<2){selected.push(action);message="";}render();},"choice "+(current?"active":""),!current&&(!!reason||selected.length>=2));
     const lab=el("div");add(lab,el("span",(current?"✓　":"")+a.name,"label"),el("span",a.desc,"note"),!current&&reason?el("span",reason,"note"):null);b.append(lab);b.setAttribute("aria-pressed",String(!!current));r.append(b);
     if(a.target){const sel=el("select");sel.setAttribute("aria-label",a.name+"の相手");sel.disabled=!!current||!candidates.length;if(!candidates.length){const op=el("option","相手なし");op.value="";sel.append(op);}for(const n of candidates){const op=el("option",n.name);op.value=n.id;sel.append(op);}sel.value=target||"";sel.addEventListener("change",()=>{targets[id]=sel.value;render();});r.append(sel);}
     stack.append(r);
   }
   p.append(stack);
   paragraph(p,"見込み：疲労 "+s.fatigue+" → "+projected.state.fatigue+" ／ 文書 "+projected.state.writing+" ／ 礼法 "+projected.state.etiquette+" ／ 学び "+projected.state.learning+" ／ 家の資源 "+projected.state.householdFunds,"small");
   p.append(button("今季を終える",()=>transact(()=>E.advance(state,{turn:s.turn,duty:priority,actions:selected})),"primary wide"));
   return p;
 }
 function finale(s){const p=panel();p.append(el("h2",s.player.name+"の一年"));paragraph(p,"四季を通して、あなたの来歴が紡がれました。");const latest=s.chronicle.at(-1);paragraph(p,"務め "+s.dutyRecords.filter(x=>x.status==="completed").length+" 季、文書 "+s.writing+"、礼法 "+s.etiquette+"、学び "+s.learning+"、家の資源 "+s.householdFunds+"。","small");if(s.fictionRoles.length)paragraph(p,"架空の役割："+s.fictionRoles.join("、"));if(latest)paragraph(p,"出世の有無にかかわらず、一年の記録が残りました。");for(const item of s.chronicle)p.append(logCard(item));p.append(button("別の人生を始める",()=>{resetAsk=true;render();},"primary wide"));return p;}
 function render(){
   root.replaceChildren();
   if(storageError){const p=el("div",storageError,"error");p.setAttribute("role","alert");root.append(p);}
   if(message){const p=el("div",message,"error");p.setAttribute("role","alert");root.append(p);}
   if(resetAsk){const p=panel("セーブの初期化");paragraph(p,"現在の一年の記録をこの端末から削除します。");add(p,el("div",null,"row"));p.lastChild.append(button("削除してはじめる",reset,"primary"),button("取り消す",()=>{resetAsk=false;render();}));root.append(p);return;}
   if(blocked){const p=panel("保存データを保護しています");paragraph(p,"既存データを自動で上書きしません。初期化を選ぶ場合だけ削除します。");p.append(button("初期化を確認する",()=>{resetAsk=true;render();}));root.append(p);return;}
   if(!state){intro();return;}
   const s=state;
   const top=el("div",null,"row spread");add(top,el("div",s.player.name+" · "+s.player.role),button("初期化",()=>{resetAsk=true;render();}));root.append(top);
   const season=el("div",null,"season");for(let i=0;i<4;i++)season.append(el("span",E.SEASONS[i],i<s.turn?"done":i===s.turn?"current":""));root.append(season);
   if(s.turn===4&&!s.pending){root.append(finale(s));return;}
   const grid=el("div",null,"grid"),left=el("div"),right=el("aside");
   if(s.pending){left.append(eventPanel(s));}else {left.append(choosePanel(s));}
   if(s.chronicle.length){const p=panel("これまでの来歴");for(const item of s.chronicle.slice().reverse())p.append(logCard(item));left.append(p);}
   right.append(stats(s),people(s));add(grid,left,right);root.append(grid);
 }
 read();render();
}
boot(HeianEngine,document,window);
