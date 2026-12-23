/* Independent local path planner. Cardinal/diagonal steps with no corner cutting.
   No client assets or original game code are included. */
(function () {
  'use strict';
  function route({x,y,tx,ty,size=40,blocked}) {
    const sx=Math.floor(x), sy=Math.floor(y), gx=Math.floor(tx), gy=Math.floor(ty);
    const inside=(a,b)=>a>=0&&b>=0&&a<size&&b<size;
    if(!inside(sx,sy)||!inside(gx,gy)||blocked(gx+.5,gy+.5)) return [];
    const id=(a,b)=>b*size+a;
    const src=id(sx,sy), goal=id(gx,gy);
    const costs=new Float64Array(size*size); costs.fill(Infinity); costs[src]=0;
    const parent=new Int32Array(size*size); parent.fill(-1);
    const done=new Uint8Array(size*size), open=[src];
    const h=k=>Math.hypot(k%size-gx, Math.floor(k/size)-gy);
    while(open.length) {
      let bi=0;
      for(let i=1;i<open.length;i++) if(costs[open[i]]+h(open[i])<costs[open[bi]]+h(open[bi])) bi=i;
      const k=open.splice(bi,1)[0]; if(done[k]) continue; done[k]=1;
      if(k===goal) {
        const path=[]; for(let n=k;n!==src;n=parent[n]) path.push([n%size+.5,Math.floor(n/size)+.5]);
        path.reverse(); if(path.length) path[path.length-1]=[tx,ty]; else if(Math.hypot(x-tx,y-ty)>.05) path.push([tx,ty]);
        return path;
      }
      const a=k%size,b=Math.floor(k/size);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
        const nx=a+dx,ny=b+dy;
        if(!inside(nx,ny)||blocked(nx+.5,ny+.5)) continue;
        if(dx&&dy&&(blocked(a+dx+.5,b+.5)||blocked(a+.5,b+dy+.5))) continue;
        const q=id(nx,ny), cost=costs[k]+Math.hypot(dx,dy);
        if(cost>=costs[q]||done[q]) continue;
        costs[q]=cost; parent[q]=k; open.push(q);
      }
    }
    return [];
  }
  globalThis.ClassicNavigation=Object.freeze({route});
})();
