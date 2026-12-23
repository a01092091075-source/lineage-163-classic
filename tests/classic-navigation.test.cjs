const test = require('node:test');
const assert = require('node:assert/strict');
require('../public/classic-navigation.js');
const route=globalThis.ClassicNavigation.route;
test('route crosses maze only at the gap',()=>{
 const blocked=(x,y)=>Math.floor(x)===3&&Math.floor(y)!==5;
 const p=route({x:1.5,y:1.5,tx:6.5,ty:1.5,size:8,blocked});
 assert.ok(p.some(([x,y])=>Math.floor(x)===3&&Math.floor(y)===5));
 assert.ok(p.every(([x,y])=>!blocked(x,y)));assert.deepEqual(p.at(-1),[6.5,1.5]);
});
test('cannot cut diagonal through two blocking corners',()=>{
 const blocked=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);return (a===1&&b===0)||(a===0&&b===1)};
 assert.deepEqual(route({x:.5,y:.5,tx:1.5,ty:1.5,size:2,blocked}),[]);
});
test('blocked or out of bounds destination rejected',()=>{
 const blocked=(x,y)=>Math.floor(x)===2;
 assert.deepEqual(route({x:.5,y:.5,tx:2.5,ty:1.5,size:4,blocked}),[]);
 assert.deepEqual(route({x:.5,y:.5,tx:4.5,ty:1.5,size:4,blocked}),[]);
});
