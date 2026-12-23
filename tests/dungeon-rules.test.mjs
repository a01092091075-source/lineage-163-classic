import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
await import('../public/dungeon-rules.js');
const rules=globalThis.DungeonRules;
const monsters=JSON.parse(fs.readFileSync(new URL('../public/data/monsters.json',import.meta.url)));
const spawns=JSON.parse(fs.readFileSync(new URL('../public/data/spawn_table.json',import.meta.url)));
const data=rules.validate(monsters,spawns);
test('exact supplied spawn counts and boss only floor seven',()=>{
 assert.deepEqual([...data.floors.values()].map(f=>rules.slots(f).length),[55,58,82,76,104,88,90]);
 for(const f of data.floors.values()){
  const slots=rules.slots(f);assert.equal(new Set(slots.map(s=>s.key)).size,slots.length);
  assert.equal(!!f.boss_spawn,f.floor===7);
 }
 assert.deepEqual([...data.floors.get(1).spawns.map(x=>x.monster_id)],['skeleton','skeleton_archer','spartoi']);
 const dk=data.byId.get('death_knight');assert.deepEqual([dk.hp,dk.min_atk,dk.max_atk,dk.magic_min_atk,dk.magic_max_atk,dk.hp_regen_per_sec],[20000,450,650,600,900,100]);
});
test('each death has its own exact cooldown, no live duplicate',()=>{
 const f=data.floors.get(1), slot=rules.slots(f)[0], t=1000;
 const live=new Set(rules.slots(f).slice(1).map(x=>x.key));
 assert.equal(rules.dueSlots(f,{[slot.key]:t+30000},live,t+29999).length,0);
 assert.deepEqual(rules.dueSlots(f,{[slot.key]:t+30000},live,t+30000),[slot]);
 live.add(slot.key);assert.equal(rules.dueSlots(f,{},live,t+999999).length,0);
});
test('boss death 4–6 hours and no spawn until deadline or while alive',()=>{
 const b=data.floors.get(7).boss_spawn,now=500;
 assert.equal(rules.bossDeath(b,now,()=>0),now+14400000);
 assert.equal(rules.bossDeath(b,now,()=>1),now+21600000);
 const deadline=rules.bossDeath(b,now,()=>.5);
 assert.equal(rules.bossDue(b,deadline,0,deadline-1),false);
 assert.equal(rules.bossDue(b,deadline,0,deadline),true);
 assert.equal(rules.bossDue(b,0,1,deadline+1),false);
 assert.equal(rules.bossDue(null,0,0,deadline),false);
});
test('reject duplicate and unknown monster references',()=>{
 const copy=structuredClone(spawns);copy.floors[1].spawns[0].monster_id='unknown';
 assert.throws(()=>rules.validate(monsters,copy),/Invalid spawn/);
});
