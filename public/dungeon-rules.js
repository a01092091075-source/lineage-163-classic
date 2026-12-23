/* Data-driven Gludio dungeon rules; shared by Node validation and browser simulation. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.DungeonRules=api;
})(globalThis,function(){
  'use strict';
  function validate(monsters,spawns){
    const byId=new Map();
    const integer=(v,min=0)=>Number.isSafeInteger(v)&&v>=min;
    for(const m of monsters.monsters||[]){
      if(!m.id||byId.has(m.id)||!m.name||!integer(m.hp,1)||!integer(m.level,1)||!integer(m.exp)||!integer(m.min_atk)||!integer(m.max_atk,m.min_atk)||!Number.isInteger(m.ac)||!integer(m.mr)||!Array.isArray(m.drops)||!m.drops.every(x=>typeof x==='string'))throw Error('Invalid monster: '+m.id);
      byId.set(m.id,m);
    }
    if(spawns.dungeon!=='gludio_dungeon'||spawns.floors?.length!==7)throw Error('Expected Gludio floors 1–7');
    const floors=new Map();
    for(const f of spawns.floors){
      if(!integer(f.floor,1)||f.floor>7||floors.has(f.floor)||!Array.isArray(f.spawns))throw Error('Invalid floor '+f.floor);
      const seen=new Set();
      for(const s of f.spawns){
        if(!byId.has(s.monster_id)||byId.get(s.monster_id).is_boss||seen.has(s.monster_id)||!integer(s.count,1)||!integer(s.respawn_sec,1))throw Error('Invalid spawn '+s.monster_id);
        seen.add(s.monster_id);
      }
      if(f.floor===7){
        const b=f.boss_spawn;
        if(!b||!byId.get(b.monster_id)?.is_boss||b.max_alive!==1||b.respawn_min_sec!==14400||b.respawn_max_sec!==21600||!b.broadcast_message)throw Error('Invalid boss rule');
      }else if(f.boss_spawn)throw Error('Unexpected boss on '+f.floor);
      floors.set(f.floor,f);
    }
    return {byId,floors};
  }
  function slots(floor){
    return floor.spawns.flatMap(s=>Array.from({length:s.count},(_,i)=>({key:s.monster_id+':'+i,monster_id:s.monster_id,respawn_sec:s.respawn_sec})));
  }
  function dueSlots(floor,dead={},live=new Set(),now=Date.now()){
    return slots(floor).filter(s=>!live.has(s.key)&&!(Number(dead[s.key])>now));
  }
  function bossDue(rule,deadline,alive,now=Date.now()){
    return !!rule&&alive<rule.max_alive&&!(Number(deadline)>now);
  }
  function bossDeath(rule,now=Date.now(),random=Math.random){
    return now+(rule.respawn_min_sec+Math.floor(Math.min(0.999999999,Math.max(0,random()))*(rule.respawn_max_sec-rule.respawn_min_sec+1)))*1000;
  }
  function attack(min,max,random=Math.random){return min+Math.floor(Math.min(0.999999999,Math.max(0,random()))*(max-min+1));}
  return {validate,slots,dueSlots,bossDue,bossDeath,attack};
});
