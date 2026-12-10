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
 Q18(){let raw="{broken",storage={getItem:()=>raw,removeItem:()=>{raw=null}};assert(E.load(storage,"k").error);eq(E.reset(storage,"k",false),false);eq(raw,"{broken");let s=E.create("K01");s.version=99;throws(()=>E.validate(s));assert(E.reset(storage,"k",true));eq(raw,null);}
 }; const results=[];for(const [id,f] of Object.entries(tests)){try{f();results.push({id,pass:true})}catch(e){results.push({id,pass:false,error:e.message})}}return results;
}
const results=runTests(E);for(const r of results)console.log(`${r.pass?'PASS':'FAIL'} ${r.id}${r.error?' '+r.error:''}`);if(results.some(r=>!r.pass))process.exitCode=1;
