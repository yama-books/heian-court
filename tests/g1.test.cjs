const E=require('../web/engine.js');
function runTests(E){
 const assert=(v,m)=>{if(!v)throw new Error(m||"assertion failed")},eq=(a,b)=>assert(JSON.stringify(a)===JSON.stringify(b),JSON.stringify([a,b])),throws=f=>{let ok=false;try{f()}catch{ok=true}assert(ok,"expected error")};
 const bare={npc:false,events:false}, action=(id,target)=>({id,...(target?{target}:{})}), go=(s,actions=[],duty=0,opts=bare)=>E.advance(s,{turn:s.turn,duty,actions},opts);
 const tests={
 Q01(){let s=go(E.create("K01"),[action("A11"),action("A18")]);eq([s.writing,s.fatigue,E.edge(s,"player","patron").trust],[3,1,2]);},
 Q02(){let s=go(E.create("K02"),[action("A21"),action("A18")],1);eq([s.etiquette,s.fatigue,s.rank,s.officeAssignments.length],[3,1,null,0]);},
 Q03(){let s=go(E.create("K03"),[action("A15"),action("A20")]);eq([s.householdFunds,s.officeAssignments.length],[4,0]);},
 Q04(){let s=E.create("K01"),v=JSON.stringify(s);throws(()=>go(s,[action("A11"),action("A12"),action("A18")]));eq(JSON.stringify(s),v);},
 Q05(){let s=E.create("K01"),v=JSON.stringify(s);throws(()=>go(s,[action("A14","lady")]));eq(JSON.stringify(s),v);},
 Q06(){let s=E.create("K01");throws(()=>go(s,[action("A17")],1));eq(s.officeAssignments,[]);},
 Q07(){let s=go(E.create("K01"),[action("A17")]);eq(s.appointmentApplications[0].stage,"recommendation_requested");eq([s.rank,s.officeAssignments,s.authorityGrants],[null,[],[]]);},
 Q08(){let s=go(E.create("K01"),[],0,{npc:false,event:"F04"});s.pending.capacity=null;s=E.respond(s,"apply",1);eq(s.appointmentApplications.at(-1).status,"unknown");eq(s.fictionRoles,[]);},
 Q09(){let s=go(E.create("K02"),[],0,{npc:false,event:"F03"});s=E.respond(s,"rest",1);assert(!s.serviceActive);assert(E.duties(s)[0][0].includes("家族"));eq(s.officeAssignments,[]);},
 Q10(){let s=E.create("K01");s.fatigue=6;throws(()=>go(s,[action("A11")]));let n=go(s,[action("A18")]);assert(n.fatigue>=0&&n.fatigue<5);},
 Q11(){let s=go(E.create("K01"));throws(()=>E.advance(s,{turn:0,duty:0,actions:[]}));eq(s.chronicle.length,1);},
 Q12(){let a=E.create("random",555),b=E.create("random",555);eq(go(a,[],0,{}),go(b,[],0,{}));},
 Q13(){eq(E.resolveSlots(["clerk","messenger","clerk"],1).winners,["clerk"]);const winners=new Set();for(let seed=0;seed<40;seed++){let s=go(E.create("K01",seed),[],0,{npc:false,event:"F04"});s=E.respond(s,"apply",1);eq(s.appointmentApplications.at(-1).winners.length,1);eq(s.fictionSlotOwner,s.appointmentApplications.at(-1).winners[0]);eq(s.fictionRoles.length,s.fictionSlotOwner==="player"?1:0);winners.add(s.fictionSlotOwner);throws(()=>go(s,[],0,{npc:false,event:"F04"}));}assert(winners.has("player")&&[...winners].some(x=>x!=="player"),"multiple outcomes");},
 Q14(){let s=E.create("K01",12),v=JSON.stringify(s.npc);s=go(s,[action("A18")],0,{events:false});assert(JSON.stringify(s.npc)!==v);assert(s.chronicle[0].npc.length>0);},
 Q15(){throws(()=>E.create("K01",1,"historical"));let s=E.create("K01");s.mode="historical";throws(()=>E.validate(s));},
 Q16(){for(const r of Object.keys(E.ROUTES)){let s=E.create(r);for(let i=0;i<4;i++)s=go(s,[action("A18")]);eq(s.chronicle.length,4);eq(s.officeAssignments,[]);throws(()=>go(s));}},
 Q17(){let s=go(E.create("K03",33),[],0,{events:false}),r=E.validate(JSON.stringify(s));eq(r,s);eq(go(r,[],0,{}),go(s,[],0,{}));},
 Q19(){let s=E.create("K01");let p=E.preview(s,1,[]);let c=E.conditions(p.state,action("A17"),[],0);assert(c.some(x=>!x.ok&&x.code==="slots"));assert(c.some(x=>!x.ok&&x.code==="trust"));assert(c.some(x=>!x.ok&&x.code==="skill"));},
 Q20(){let s=E.create("K01");s.fatigue=4;s=go(s,[],0,{npc:false,event:"F02"});eq(s.fatigue,5);throws(()=>E.respond(s,"help",1));let n=E.respond(s,"strain",1);eq(n.fatigue,6);eq(n.pending,null);let p=E.respond(s,"promise",1);eq(p.owedHelp.length,1);p=go(p,[action("A18")]);eq(p.owedHelp.length,0);assert(p.chronicle.at(-1).actions.some(x=>x.includes("約束を果たした")));},
 Q21(){let s=E.create("K02");s=E.setGoal(s,"culture");for(let i=0;i<4;i++)s=go(s,[action("A18")]);let n=E.continueLife(s);eq(n.turn,4);eq(n.limit,8);eq(n.goal,"culture");n=go(n,[action("A18")]);eq(n.chronicle.at(-1).season,"春");eq(E.validate(n),n);assert(E.goalProgress(n).met);},
 Q22(){let s=go(E.create("K01"),[],0,{npc:false,event:"F02"});delete s.limit;delete s.goal;delete s.owedHelp;s.pending.text="同僚から手伝いを頼まれた。";s.pending.choices=[["help","手を貸す"],["decline","事情を話して断る"]];let n=E.validate(s);eq(n.limit,4);eq(n.pending.choices.length,5);eq(E.respond(n,"partial",1).pending,null);},
 Q23(){let s=E.create("K03");for(let i=0;i<20;i++){if(s.turn===s.limit)s=E.continueLife(s);s=go(s,[action("A18")]);}eq(s.turn,20);eq(E.validate(s),s);throws(()=>E.continueLife(s));},
 Q24(){let s=E.create("K01");s=go(s,[action("A14","patron")]);let b=E.bond(s,"patron");assert(b.mutual);eq(b.from,2);assert(s.memories.some(x=>x.person==="patron"));assert(s.milestones.some(x=>x.id==="bond:patron"));eq(E.validate(s),s);},
 Q25(){let s=E.create("K03");for(let i=0;i<3;i++)s=go(s,[action("A18")]);s=go(s,[action("A18")],0,{npc:false,event:"F08"});s=E.respond(s,"invest",4);eq(s.householdFunds,2);s=E.continueLife(s);s=go(s,[action("A18")]);eq(s.projects[0].status,"active");s=go(s,[action("A18")]);eq(s.projects[0].status,"complete");eq(s.householdFunds,5);s=go(s,[action("A18")]);eq(s.householdFunds,5);eq(E.validate(s),s);},
 Q26(){let s=E.create("K01");throws(()=>go(s,[],0,{npc:false,event:"F07"}));for(let i=0;i<4;i++)s=go(s,[action("A18")]);s=E.continueLife(s);s=go(s,[action("A18")],0,{npc:false,event:"F07"});eq(s.pending.id,"F07");s=E.respond(s,"listen",5);assert(s.memories.some(x=>x.kind==="poetry"));eq(E.age(s),19);eq(E.validate(s),s);},
 Q27(){let s=E.create("K02");for(let i=0;i<2;i++)s=go(s,[action("A18")]);s=go(s,[action("A18")],0,{npc:false,event:"F09"});const person=s.pending.person;assert(E.bond(s,person).mutual);s=E.respond(E.validate(s),"reply",3);assert(s.memories.some(x=>x.kind==="letter"&&x.person===person));eq(E.validate(s),s);},
 Q28(){let s=go(E.create("K01"),[action("A18")]);delete s.memories;delete s.milestones;delete s.projects;let n=E.validate(s);eq(n.memories,[]);eq(n.milestones,[]);eq(n.projects,[]);eq(n.turn,1);},
 Q29(){for(let seed=1;seed<=15;seed++){for(const route of Object.keys(E.ROUTES)){let s=E.create(route,seed);while(s.turn<E.MAX_TURNS){if(s.turn===s.limit)s=E.continueLife(s);s=go(s,[action("A18")],0,{});if(s.pending){const choices=s.pending.choices;let resolved=false;for(const [id] of choices){try{s=E.respond(s,id,s.turn);resolved=true;break;}catch{}}assert(resolved,"event without response");}eq(E.validate(s),s);}eq(s.turn,20);}}},
 Q18(){let raw="{broken",storage={getItem:()=>raw,removeItem:()=>{raw=null}};assert(E.load(storage,"k").error);eq(E.reset(storage,"k",false),false);eq(raw,"{broken");let s=E.create("K01");s.version=99;throws(()=>E.validate(s));assert(E.reset(storage,"k",true));eq(raw,null);}
 }; const results=[];for(const [id,f] of Object.entries(tests)){try{f();results.push({id,pass:true})}catch(e){results.push({id,pass:false,error:e.message})}}return results;
}
const results=runTests(E);for(const r of results)console.log(`${r.pass?'PASS':'FAIL'} ${r.id}${r.error?' '+r.error:''}`);if(results.some(r=>!r.pass))process.exitCode=1;
