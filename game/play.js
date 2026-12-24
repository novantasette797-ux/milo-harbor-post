(() => {
  const {c,ink,cream,red,gold,colors,rect,dot,path,label,at,sign,flags,
    house,tree,parcel,animal,bike,boat,shell}=window.BayArt
  const V=window.PostVoices, canvas=c.canvas
  const id=s=>document.getElementById(s)
  const buildings=[
    [500,530,'POST OFFICE',red],[910,420,'BAKERY','#ed8752'],
    [1040,735,'MARKET','#22af98'],[1280,920,'HARBOR','#488bd0'],
    [1540,705,'LIGHTHOUSE',red],[1010,205,'GARDEN','#ee7890'],
    [2490,880,'MUSIC STAGE','#a774cf']
  ]
  const lands=[[40,10,1620,1340,160],[2190,610,600,620,170]]
  const piers=[[1590,910,245,100],[2015,910,235,100]]
  const docks=[[1790,960],[2060,960]]
  const visits=[[892,499],[1630,960],[1145,262],[1430,754],[2540,982],[1040,837]]
  const bundle=[535,601], wheels=[355,612]
  const treasures=[[680,465],[1150,580],[1450,1050],[490,825],[800,1100],
    [1340,370],[650,217],[230,417],[2320,785],[2650,1040],[2450,1150],[990,920]]
  const groves=[[255,485],[303,435],[638,380],[704,344],[1184,488],[1250,434],
    [375,790],[421,855],[720,900],[792,857],[1190,1120],[1240,1170],[285,1080],
    [1532,1190],[580,240],[1330,237],[2315,902],[2640,834],[2690,880],[2300,1115]]
  const roads=[
    [190,615,755,615,755,485,1200,485,1200,275,870,275],
    [755,615,755,827,1150,827,1150,966,1630,966],
    [1040,832,1040,1120,460,1120,460,615],
    [1425,965,1425,508,1200,508],[2220,960,2460,960,2460,1120]
  ]
  const keys=new Set()
  const state=window.gameState={}
  let x,y,q,phase,bag,cycle,riding,island,found,time,elapsed,dialog,until
  let shot,trip,drag,muted=false,audio,burst,origin,W,H,scale,cx,cy
  const distance=([a,b])=>Math.hypot(x-a,y-b)
  function updateState() {
    Object.assign(state,{phase,quest:Math.min(6,q+1),stamps:q,shells:found.size})
  }
  function say(words) {
    dialog=words
    until=time+4.4
  }
  function reset(mode='playing') {
    phase=mode
    q=time=elapsed=0
    x=468
    y=625
    shot=trip=drag=null
    keys.clear()
    burst=-10
    origin=[x,y]
    bag=cycle=riding=island=false
    found=new Set()
    id('welcome').hidden=mode!=='start'
    id('results').hidden=true
    say(V.fox('ready'))
    updateState()
  }
  function celebrate() {
    burst=time
    origin=[x,y]
  }
  function finish() {
    phase='won'
    q=6
    x=1040
    y=850
    riding=false
    celebrate()
    const clock=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0')
    id('stats').textContent='Time '+clock+'   •   Shells '+found.size+'/12   •   Stamps 6/6'
    id('results').hidden=false
    updateState()
  }
  function target() {
    if(!bag) return [bundle,'Parcel']
    if((q===4)!==island) return [docks[+island],'Ferry']
    return [visits[q],V.stops[q].name]
  }
  function bell() {
    if(muted||!audio) return
    const now=audio.currentTime
    for(const freq of [920,2250,3610]) {
      const wave=audio.createOscillator(), gain=audio.createGain()
      wave.frequency.value=freq
      gain.gain.setValueAtTime(60/freq,now)
      gain.gain.exponentialRampToValueAtTime(.0001,now+760/freq)
      wave.connect(gain).connect(audio.destination)
      wave.start()
      wave.stop(now+1)
    }
  }
  function unlock() {
    if(window.AudioContext) {
      audio ||= new AudioContext()
      if(audio.state==='suspended') audio.resume()
    }
    shot=null
  }
  function act() {
    if(phase!=='playing'||trip) return
    if(!cycle&&distance(wheels)<85) {
      cycle=true
      say(V.fox('bike'))
    } else if(distance(docks[+island])<90) {
      trip={start:time,from:[x,y],to:docks[+!island]}
      say(V.fox(island?'homeward':'sailing'))
    } else if(distance(target()[0])<96) {
      if(!bag) {
        bag=true
        say(V.fox('loaded'))
      } else if(q===5) finish()
      else {
        say(V.receipt(q++))
        celebrate()
      }
    } else {
      const near=visits.findIndex(p=>distance(p)<96)
      say(near<0?V.fox('wrong'):V.greeting(near,q))
      return
    }
    bell()
    updateState()
  }
  function inside(a,b,[l,t,w,h,r=0]) {
    const dx=Math.max(0,Math.abs(a-l-w/2)-w/2+r)
    const dy=Math.max(0,Math.abs(b-t-h/2)-h/2+r)
    return dx*dx+dy*dy<=r*r
  }
  function free(a,b) {
    if(!lands.some(p=>inside(a,b,p))&&!piers.some(p=>inside(a,b,p))) return false
    return !buildings.some(([l,t,s])=>{
      const tower=s==='LIGHTHOUSE'
      return Math.abs(a-l)<(tower?65:108)&&b>t-(tower?188:139)&&b<t+14
    })
  }
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  function step(dt) {
    if(shot)return
    time+=dt
    if(phase!=='playing')return
    elapsed+=dt
    if(trip) {
      const p=Math.min(1,(time-trip.start)/2)
      x=trip.from[0]*(1-p)+trip.to[0]*p
      y=trip.from[1]*(1-p)+trip.to[1]*p
      if(p===1) {
        trip=null
        island=!island
      }
      return
    }
    let u=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')
    let v=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')
    if(drag?.moved) {
      u=drag.u
      v=drag.v
    }
    riding=cycle&&down('ShiftLeft','ShiftRight')
    const speed=(riding?420:226)*dt/Math.max(1,Math.hypot(u,v))
    if(free(x+u*speed,y))x+=u*speed
    if(free(x,y+v*speed))y+=v*speed
    treasures.forEach((p,i)=>{
      if(!found.has(i)&&distance(p)<35) {
        found.add(i)
        bell()
        if(found.size===12)say(V.fox('collection'))
        updateState()
      }
    })
  }
  function start() {
    unlock()
    reset()
    bell()
  }
  id('play-btn').onclick=start
  id('rematch-btn').onclick=start
  window.onkeydown=e=>{
    if(e.repeat)return
    unlock()
    keys.add(e.code)
    if(e.code==='Enter')start()
    if(e.code==='KeyM') {
      muted=!muted
      bell()
    }
    if(e.code==='Space'||e.code==='KeyE') {
      e.preventDefault()
      if(phase==='start')start()
      else act()
    }
  }
  window.onkeyup=e=>keys.delete(e.code)
  window.onblur=()=>{keys.clear();drag=null}
  canvas.onpointerdown=e=>{
    unlock()
    canvas.setPointerCapture(e.pointerId)
    drag={a:e.clientX,b:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    drag.u=e.clientX-drag.a
    drag.v=e.clientY-drag.b
    drag.moved=Math.hypot(drag.u,drag.v)>7
  }
  canvas.onpointerup=()=>{
    if(drag&&!drag.moved)act()
    drag=null
  }
  canvas.onpointercancel=()=>drag=null
  let cache='',trail=[]
  function route() {
    const [[a,b]]=target()
    const snap=n=>Math.round(n/25)*25
    const l=snap(x),t=snap(y),key=[l,t,a,b].join()
    if(key!==cache) {
      cache=key
      const queue=[[l,t,null]], seen=new Set()
      trail=[]
      for(let i=0;i<queue.length;i++) {
        const node=queue[i], [u,v]=node
        if(Math.hypot(a-u,b-v)<32) {
          for(let n=node;n[2];n=n[2])trail.unshift(n[0],n[1])
          break
        }
        for(const [dx,dy] of [[25,0],[0,25],[-25,0],[0,-25],
          [25,25],[-25,25],[25,-25],[-25,-25]]) {
          const m=u+dx,n=v+dy,k=m*2000+n
          if(!seen.has(k)&&free(m,n)) {
            seen.add(k)
            queue.push([m,n,node])
          }
        }
      }
    }
    return [x,y,...trail,a,b]
  }
  function scenery() {
    rect(cx-W/2,cy-H/2,W,H,0,'#39bfd1')
    for(let j=-30;j<55;j++)for(let i=-14;i<42;i++) {
      const a=i*107+44*Math.sin(j*4)+8*Math.cos(time+j)
      const b=j*47+9*Math.sin(i+time)
      path([a,b,a+9,b+3,a+18,b,a+27,b+3],null,'#a4f7ee',3)
    }
    for(const [a,b,w,h,r] of lands) {
      for(const [d,f] of [[28,'#69e3dd'],[14,cream],[8,'#ffe3a1'],[-26,'#97d975']]) {
        rect(a-d,b-d,w+2*d,h+2*d,r+d,f)
      }
    }
    for(let i=0;i<950;i++) {
      const a=100+(i*1531%2650),b=70+(i*i*37+i*13)%1210
      if(!lands.some(([l,t,w,h,r])=>inside(a,b,[l+48,t+48,w-96,h-96,r])))continue
      path([a-5,b-5,a,b,a+4,b-7],null,'#70bd66',3)
      if(i%4===0)dot(a,b-6,4,4,colors[i%5])
    }
    for(const p of roads)path(p,null,'#edbb77',91)
    for(const p of roads)path(p,null,'#ffda94',84)
    for(const [a,b,w,h] of piers) {
      rect(a,b,w,h,6,'#945c41',ink)
      for(let i=0;i<w-8;i+=20) {
        rect(a+i,b,18,h-4,3,'#e19c60')
        for(const j of [9,83])dot(a+i+9,b+j,2,2,'#95533d')
      }
      for(const i of [10,w-12])for(const j of [0,100]) {
        rect(a+i-8,b+j-24,16,32,5,'#99583c',ink)
        dot(a+i,b+j-24,10,6,'#fec48a',ink)
      }
    }
    for(const [a,b] of [[1770,670],[1950,815],[1870,1150],[2260,520],[2900,930]]) {
      boat(a,b,time+a)
    }
    if(trip)boat(x,y+30,time,true)
    else boat(island?1970:1880,1002,time,true)
    for(const [a,b] of [[530,338],[849,610],[1250,680],[2340,689]])flags(a,b,242)
    for(const g of groves)tree(...g,1.15)
    for(const p of buildings)house(p)
    for(let i=0;i<22;i++) {
      const a=821+i%4*26,b=105+Math.floor(i/4)*21
      dot(a,b,11,8,'#4aa25b')
      dot(a,b-6,8,8,colors[i%5])
      dot(a,b-6,3,3,gold)
    }
  }
  function dashed(p,small=false) {
    c.save()
    c.setLineDash(small?[4,5]:[12,15])
    c.lineDashOffset=-time*(small?9:27)
    path(p,null,small?ink:'#b76b24',small?3:10)
    path(p,null,small?cream:'#ffdf38',small?1:6)
    c.restore()
  }
  function actors() {
    const won=phase==='won'
    if(!won&&!trip)dashed(route())
    treasures.forEach(([a,b],i)=>{
      if(!found.has(i))shell(a,b,time+i)
    })
    if(!cycle) {
      bike(...wheels)
      sign('BIKE',355,543,75,gold)
    }
    if(!bag)parcel(535,585)
    const crowd=[]
    visits.slice(0,5).forEach(([a,b],i)=>{
      const j=[-3,-2,-1,1,2][i]
      if(won)crowd.push([x+j*74-12,y+56+12*Math.abs(j),V.stops[i].kind])
      else crowd.push([a,b,V.stops[i].kind])
    })
    if(!won) {
      crowd.push([640+55*Math.sin(time*.6),765,'rabbit'])
      crowd.push([1200,1060+40*Math.sin(time),'bear'])
      crowd.push([2640+30*Math.cos(time),1140,'cat'])
    }
    crowd.push([x,y,'fox'])
    crowd.sort((a,b)=>a[1]-b[1])
    for(const [a,b,k] of crowd) {
      const player=k==='fox'
      const pace=player&&(keys.size||drag?.moved)?10:2
      animal(a,b,k,time*pace+a*.01,player&&bag&&!won,player&&riding&&!trip)
    }
    if(won) {
      flags(745,486,590)
      rect(800,499,480,60,16,red,ink,4)
      label(V.festival.banner,1040,531,34,cream)
    } else if(!trip) {
      const [[a,b],s]=target()
      const h=b-(s==='Parcel'||s==='Ferry'?54:112)+5*Math.sin(time*4)
      path([a-14,h-16,a+14,h-16,a,h],gold,ink)
      sign(s,a,h-40,Math.max(90,s.length*11+24),'#ce3937','white')
    }
    for(let i=0;i<6;i++) {
      const a=1690+i*136+Math.sin(time*.45+i)*75,b=570+i%3*85
      const w=6*Math.sin(time*4+i)
      path([a-14,b-w,a-6,b-3,a,b+3,a+6,b-3,a+14,b-w],null,'white',4)
    }
    for(let i=1;i<=160;i++) {
      const age=won?(time+i*.731)%3:time-burst
      if(age<0||age>3)continue
      const a=origin[0]+Math.sin(i*74)*(won?490:age*145)
      const b=origin[1]+(won?age*218-435:age*(175*age-255-i%9*20)-30)
      at(a,b,1,()=>{
        c.rotate(age*5+i)
        rect(-4,-7,8,14,2,colors[i%5])
      })
    }
  }
  function panel(a,b,w,h) {
    rect(a,b+5,w,h,19,'#16385066')
    rect(a,b,w,h,19,cream,ink,3)
  }
  function ledger() {
    panel(18,18,253,334)
    rect(20,20,249,58,[16,16,0,0],ink)
    rect(37,37,32,22,4,gold)
    path([38,38,53,50,68,38],null,ink,3)
    label('Harbor Post',82,50,26,cream,'left')
    V.stops.forEach(({quest},i)=>{
      const b=100+i*34
      if(q===i)rect(26,b-16,237,32,9,'#ffda65')
      dot(47,b,11,11,i<q?'#128673':cream,ink,2)
      label(i<q?'✓':i+1,47,b+1,15,i<q?'white':ink)
      label(quest,69,b+1,18,i<q?'#267769':ink,'left')
    })
    path([32,295,256,295],null,'#dfc89d',2)
    label('Stamps '+q+'/6',82,322,17,'#ba3831')
    label('Shells '+found.size+'/12',201,322,17,'#136d80')
  }
  function chart() {
    panel(0,0,294,242)
    label('HARBOR MAP',147,23,19)
    rect(8,43,278,191,13,'#74d9e1')
    const X=a=>19+a*.09,Y=b=>60+b*.109
    for(const [a,b,w,h] of lands) {
      rect(X(a),Y(b),w*.09,h*.109,18,'#a9db72',cream,4)
    }
    for(const [a,b,w] of piers)rect(X(a),Y(b),w*.09,7,1,'#af7647')
    if(q<6) {
      const [a,b]=target()[0]
      dashed([X(x),Y(y),X(a),Y(b)],true)
      dot(X(a),Y(b),5,5,gold,ink,2)
    }
    const names=['Post','Bake','Market','Port','Light','Garden','Stage']
    const pos=[[48,110],[104,101],[91,143],[130,181],[163,123],[98,72],[246,143]]
    names.forEach((s,i)=>{
      const [a,b]=pos[i]
      rect(a-s.length*4-3,b-10,s.length*8+6,19,5,cream)
      label(s,a,b,13)
    })
    label('Songbird Bay',218,79,16,'#175675')
    dot(X(x),Y(y),8,8,red,'white',3)
  }
  function hud() {
    ledger()
    at(W-312,18,1,chart)
    const bar='WASD / Arrows / Drag   Move      •      Shift   Bike      •      '+
      'E / Space / Tap   Interact      •      M   '+(muted?'Unmute':'Mute')+
      '      •      Enter   Restart'
    panel(W/2-536,H-62,1072,46)
    label(bar,W/2,H-38,18,ink,'center',1038)
    if(phase==='playing'&&time<until) {
      const a=W/2-268,b=H-198
      panel(a,b,536,116)
      rect(a+17,b-13,178,34,11,'#c83837',ink)
      label(dialog.name,a+106,b+5,18,cream,'center',163)
      dialog.lines.forEach((s,i)=>label(s,W/2,b+46+i*36,22,ink,'center',505))
    } else if(phase==='playing'&&!trip) {
      let hint=''
      if(distance(target()[0])<96)hint='E / Tap  •  '+target()[1]
      if(distance(docks[+island])<90)hint='E / Tap  •  Board ferry'
      if(!cycle&&distance(wheels)<85)hint='E / Tap  •  Take bike'
      if(hint)sign(hint,W/2,H-101,286,gold)
    }
  }
  const scenes={
    town:[0,0,555,630,710,590],
    harbor:[1,3,1549,969,1610,809],
    island:[4,7,2445,995,2360,889],
    festival:[6,12,1040,850,1040,850]
  }
  function draw() {
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    c.lineJoin=c.lineCap='round'
    cx=x
    cy=y
    if(shot) {
      cx=scenes[shot][4]
      cy=scenes[shot][5]
      if(shot==='harbor')cx-=(W-1280)/2
    }
    if(phase==='start') {
      cx=730
      cy=560
    }
    c.save()
    c.translate(W/2-cx,H/2-cy)
    scenery()
    actors()
    c.restore()
    hud()
  }
  function resize() {
    const ratio=Math.min(devicePixelRatio||1,2)
    canvas.width=Math.round(innerWidth*ratio)
    canvas.height=Math.round(innerHeight*ratio)
    scale=Math.min(innerWidth/1280,innerHeight/800)
    W=innerWidth/scale
    H=innerHeight/scale
    draw()
  }
  window.__shot=name=>{
    if(!Object.hasOwn(scenes,name))return
    reset()
    shot=name
    const [completed,count,a,b]=scenes[name]
    q=completed
    found=new Set(Array.from({length:count},(_,i)=>i))
    x=a
    y=b
    bag=true
    island=name==='island'
    time=1.25
    elapsed=204
    if(q===6)finish()
    else say(q?V.visit(q):V.fox('loaded'))
    updateState()
    draw()
    return {...state}
  }
  let last=performance.now()
  function frame(now) {
    const dt=Math.min(.045,(now-last)/1000)
    last=now
    if(!shot) {
      step(dt)
      draw()
    }
    requestAnimationFrame(frame)
  }
  reset('start')
  window.onresize=resize
  resize()
  requestAnimationFrame(frame)
})()
