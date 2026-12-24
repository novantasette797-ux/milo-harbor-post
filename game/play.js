const V = window.PostVoices
const canvas = c.canvas
const intro = document.querySelector('#intro')
const replay = document.querySelector('#rematch-btn')
const places = [
  ['BAKERY',925,355], ['HARBOR',1280,650], ['GARDEN',510,940],
  ['LIGHTHOUSE',1500,430], ['MUSIC STAGE',2140,580], ['MARKET',805,665],
  ['POST OFFICE',450,425], ['HOUSE',148,620], ['HOUSE',722,170],
  ['HOUSE',1230,210], ['HOUSE',1090,980], ['HOUSE',2370,775]
]
const friends = places.slice(0,6).map(([,x,y])=>[x-55,y+70])
friends[1]=[1380,712]
friends[3]=[1370,396]
const post = [450,476], bike = [418,596]
const docks = [[1650,680],[1880,680]]
const shells = [
  [215,335],[674,350],[990,510],[1190,420],[1560,553],[1470,875],
  [800,925],[315,840],[591,634],[1990,475],[2310,550],[2130,812]
]
const keys = new Set()
let W,H,zoom,camX,camY,t=0,last=0,elapsed=0
let s,player,collected,dialog,particles,crossing,drag,shot,stepTimer
let audio,muted=false

function reset(phase='play') {
  window.gameState = s = {phase,quest:0,stamps:0,shells:0}
  player = {x:540,y:520,bike:false,carry:false}
  collected = new Set()
  elapsed=t=stepTimer=0
  particles=[]
  dialog=crossing=drag=shot=null
  keys.clear()
  intro.hidden=phase!=='intro'
  replay.hidden=true
}

function resize() {
  zoom=Math.min(innerWidth/1220,innerHeight/730)
  W=canvas.width=Math.round(innerWidth/zoom)
  H=canvas.height=Math.round(innerHeight/zoom)
  c.lineJoin=c.lineCap='round'
  if(shot) draw()
}

function distance([x,y]) {
  return hypot(player.x-x,player.y-y)
}

function island() {
  return player.x>1765
}

function target() {
  if(!player.carry && !island()) return [...post,'Post Office']
  if(!player.carry) return [...docks[1],'Town ferry']
  if(island()!==(s.quest===4)) {
    return [...docks[+island()],island()?'Town ferry':'Island ferry']
  }
  return [...friends[s.quest],V.quests[s.quest].name]
}

// Nonmusical Web Audio effects. Each click, footfall or bell has its own envelope.
function sound(hz,duration,volume=.055) {
  if(muted || !audio || shot) return
  const osc=audio.createOscillator()
  const gain=audio.createGain()
  osc.frequency.value=hz
  gain.gain.value=volume
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime+duration)
}

function bell() {
  sound(1250,.52)
  sound(2730,.24,.025)
}

function say(message) {
  dialog={...message,until:t+4.3}
}

function burst(x,y,n=55) {
  for(let i=0;i<n;i++) {
    particles.push({x,y,vx:sin(i*71)*220,vy:-120-i%13*25,life:1.6})
  }
}

// Select the nearest usable object, including friends visited out of order.
function action() {
  const options = friends.slice(0,5).map((p,i)=>[p,'Talk',i])
  if(!player.bike) options.push([bike,'Pick up bike','bike'])
  if(!player.carry) options.push([post,'Pick up parcel','post'])
  options.push([docks[+island()],'Board ferry','boat'])
  if(player.carry && distance(friends[s.quest])<106) {
    return ['Deliver',s.quest]
  }
  options.sort((a,b)=>distance(a[0])-distance(b[0]))
  if(distance(options[0][0])<106) return options[0].slice(1)
}

function interact() {
  if(shot || crossing || s.phase!=='play') return
  const choice=action()
  if(!choice) return say({name:'Milo',lines:[V.tip(s.quest,player.carry)]})
  const id=choice[1]
  bell()
  if(id==='bike') {
    player.bike=true
    say(V.say('bike'))
  } else if(id==='post') {
    player.carry=true
    say(V.say('pickup'))
  } else if(id==='boat') {
    crossing={start:t,from:+island()}
    say(V.say(island()?'returnTrip':'dock'))
  } else {
    say(V.visit(id,s.quest,player.carry))
    if(choice[0]!=='Deliver') return
    burst(player.x,player.y-50)
    s.stamps=++s.quest
    if(s.quest===6) {
      s.phase='win'
      player={x:805,y:770}
      replay.hidden=false
      drag=null
    }
  }
}

function inputAudio() {
  if(!audio && window.AudioContext) audio=new AudioContext()
  audio?.resume()
}
function start() {
  inputAudio()
  reset()
  say(V.say('start'))
}
document.querySelector('#play-btn').onclick=replay.onclick=start
onresize=resize
onkeydown=e=>{
  if(e.repeat) return
  inputAudio()
  const key=e.key.toLowerCase()
  if(key==='enter' && (shot || s.phase!=='play')) return start()
  if(key==='m') muted=!muted
  if(key==='e' || key===' ') interact()
  keys.add(key)
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{ keys.clear(); drag=null }
canvas.onpointerdown=e=>{
  if(shot) return start()
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,dx:0,dy:0}
}
canvas.onpointermove=e=>{
  if(!drag) return
  drag.dx=e.clientX-drag.x
  drag.dy=e.clientY-drag.y
}
canvas.onpointerup=()=>{
  if(drag && hypot(drag.dx,drag.dy)<7) interact()
  drag=null
}
canvas.onpointercancel=()=>drag=null

// Use the same shoreline and building footprints for walking and trail planning.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function clearAt(x,y) {
  const town=x>=60 && x<=1580 && y>=70 && y<=1100
  const isle=x>=1950 && x<=2480 && y>=330 && y<=930
  const pier=y>=642 && y<=716 &&
    ((x>=1570 && x<=1665) || (x>=1865 && x<=1960))
  if(!town && !isle && !pier) return false
  return !places.some(([,bx,by])=>
    hypot(x-clamp(x,bx-102,bx+102),y-clamp(y,by-120,by))<21)
}

function update(dt) {
  if(shot) return
  t+=dt
  if(s.phase!=='play') return
  elapsed+=dt
  if(crossing) {
    const f=clamp((t-crossing.start)/1.7,0,1)
    const a=docks[crossing.from], b=docks[1-crossing.from]
    player.x=a[0]+(b[0]-a[0])*(1-cos(f*PI))/2
    player.y=680
    if(f===1) crossing=null
    return
  }
  const down=(a,b)=>+(keys.has(a)||keys.has(b))
  let dx=down('arrowright','d')-down('arrowleft','a')
  let dy=down('arrowdown','s')-down('arrowup','w')
  if(drag && hypot(drag.dx,drag.dy)>7) {
    dx=drag.dx
    dy=drag.dy
  }
  const len=hypot(dx,dy)
  player.walk=!!len
  player.ride=player.bike && keys.has('shift')
  if(len) {
    const speed=dt*(player.ride?445:235)/len
    const {x,y}=player
    if(clearAt(x+dx*speed,y)) player.x+=dx*speed
    if(clearAt(player.x,y+dy*speed)) player.y+=dy*speed
    if(t>stepTimer) {
      sound(player.ride?330:132,.09,.028)
      stepTimer=t+.23
    }
  }
  shells.forEach((p,i)=>{
    if(!collected.has(i) && distance(p)<42) {
      collected.add(i)
      s.shells=collected.size
      sound(1720,.32)
      burst(...p,12)
      if(s.shells===12) say(V.say('shell'))
    }
  })
  particles=particles.filter(p=>{
    p.x+=p.vx*dt
    p.y+=p.vy*dt
    p.vy+=500*dt
    return (p.life-=dt)>0
  })
}

function panel(x,y,w,h) {
  box(x,y+5,w,h,'#16334d55',22)
  box(x,y,w,h,cream,22,ink,4)
}

function map(route) {
  local(W-310,20,()=>{
    panel(0,0,288,196)
    box(9,9,270,178,'#45c9df',15)
    box(17,39,164,121,'#a9df70',15,cream,4)
    box(215,70,56,75,'#a9df70',11,cream,4)
    sign('HARBOR MAP',144,18,teal,154)
    const project=([x,y])=>[14+x*.102,32+y*.116]
    const names=['Bake','Port','Garden','Light','Stage','Market','Post']
    names.forEach((name,i)=>{
      const [x,y]=project(places[i].slice(1))
      oval(x,y,5,5,ink,cream,2)
      label(name,x,y-12,12)
    })
    ribbon(route.map(project),'#ef5b24',3,[4,5])
    oval(...project([player.x,player.y]),7,7,red,white)
    label('N ↑',253,50,14)
    label('~   Songbird Bay   ~',135,174,14)
  })
}

function hud(route) {
  map(route)
  panel(20,20,257,309)
  box(30,30,237,45,ink,15)
  label('✉   Harbor Post',148,53,23,cream)
  V.quests.forEach(({name},i)=>{
    const y=99+i*36
    if(i===s.quest) box(30,y-17,236,34,gold,11)
    const done=i<s.quest
    oval(53,y,12,12,done?teal:cream,done?teal:ink,2)
    label(done?'✓':i+1,53,y+1,15,done?white:ink)
    label(name,75,y+1,18,done?teal:ink,'left')
  })
  label('DELIVERY ROUND',146,311,13,teal)
  panel(20,342,257,50)
  label('★ '+s.stamps+'/6',75,368,21,'#c44933')
  label('Shells '+s.shells+'/12',203,368,18,teal)
  const hints='WASD / Arrows / Drag • Move    |    Shift • Bike'+
    '    |    E / Space / Tap • Action'
  box(W/2-450,H-58,900,44,ink,20)
  label(hints+'    |    M • '+(muted?'Unmute':'Mute'),W/2,H-35,17,cream)
  if(s.phase==='win') return
  const choice=action()
  if(dialog && dialog.until>t) {
    const x=shot && s.quest===1 ? W-271 : W/2
    panel(x-249,H-183,498,110)
    sign(dialog.name,x,H-181,teal,205)
    dialog.lines.forEach((line,i)=>label(line,x,H-139+29*i,21))
  } else {
    const hint=choice?'E  •  '+choice[0]:V.tip(s.quest,player.carry)
    sign(hint,W/2,H-94,teal,Math.max(200,hint.length*10+28))
  }
}

function bunting(x,y,w) {
  path([[x,y],[x+w/2,y+23],[x+w,y]],null,ink,3)
  for(let i=0;i<16;i++) {
    const a=x+i*w/16, b=y+23*(1-Math.abs(i-8)/8)
    path([[a,b],[a+23,b],[a+12,b+29]],[red,gold,teal,cream][i%4])
  }
}

function world(route) {
  scenery()
  if(s.phase!=='win') bunting(540,267,290)
  bunting(1930,360,430)
  const won=s.phase==='win'
  if(!won) {
    ribbon(route,'#ad5c20',11,[16,15])
    ribbon(route,'#ffcf21',7,[16,15])
  } else {
    bunting(470,378,670)
    sign('★   HARBOR DAY FESTIVAL   ★',805,451,red,365)
  }
  friends.slice(0,5).forEach(([x,y],i)=>{
    if(shot && !won && Math.abs(x-shot.center[0])*shot.scale>W/2-40) return
    if(won) {
      x=805+[-246,-147,98,195,285][i]
      y=757+[8,-24,-23,2,16][i]
    }
    local(x,y,()=>animal(i,t+i),1.04)
  })
  const p=player
  if(crossing) local(p.x,p.y+20,()=>boat(t,true))
  local(p.x,p.y,()=>animal(5,t,p.carry,p.ride,p.walk),1.18)
  if(!won && !crossing) {
    const [x,y,name]=target()
    const h=y-(!p.carry?60:s.quest===1?95:101)+sin(t*4)*5
    path([[x-15,h-17],[x+15,h-17],[x,h]],gold,ink)
    sign(name,x,h-39,red,190)
  }
  for(const p of particles) {
    box(p.x,p.y,8,11,[gold,red,white,teal][Math.abs(Math.floor(p.vx))%4],2)
  }
}

function celebrate() {
  // Leave the Garden stall visible to the left of the results.
  const x=W/2+150
  for(let i=0;i<165;i++) {
    local((i*93.51+sin(t+i)*23)%W,(i*i*11+t*85)%H,()=>{
      c.rotate(i+t)
      box(-4,-7,8,14,[gold,red,white,teal,'#f993ee'][i%5],2)
    })
  }
  panel(x-271,H*.60,542,85)
  const greeting=dialog && t<dialog.until ? 'Festival • '+dialog.lines[0] : V.festival[3]
  label(greeting,x,H*.60+25,25,teal)
  const time=Math.floor(elapsed/60)+'m '+Math.floor(elapsed%60)+'s'
  label(time+'     •     '+s.shells+'/12 shells     •     6/6 stamps',x,H*.60+58,20)
}

// Breadth-first distances from the destination, rebuilt only on a new address.
let address,links
function visible([x,y],[a,b]) {
  const steps=Math.ceil(hypot(a-x,b-y)/9)
  for(let j=1;j<steps;j++) {
    if(!clearAt(x+(a-x)*j/steps,y+(b-y)*j/steps)) return false
  }
  return true
}

function trail() {
  const end=target().slice(0,2)
  const start=[player.x,player.y]
  if(crossing || visible(start,end)) return [start,end]
  if(address!==String(end)) {
    address=String(end)
    links=new Map()
    const queue=[end]
    links.set(address,null)
    for(const point of queue) {
      for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]) {
        const next=[point[0]+dx*25,point[1]+dy*25]
        if(!links.has(String(next)) && clearAt(...next)) {
          links.set(String(next),point)
          queue.push(next)
        }
      }
    }
  }
  let near=end, best=Infinity
  for(const p of links.values()) {
    if(!p) continue
    const d=distance(p)
    if(d<best && visible(start,p)) {
      best=d
      near=p
    }
  }
  const route=[start]
  while(String(near)!==address) {
    const next=links.get(String(near))
    if(!visible(route.at(-1),next)) route.push(near)
    near=next
  }
  return [...route,end]
}

function ribbon(points,color,width,dash) {
  c.setLineDash(dash)
  path(points,null,color,width)
  c.setLineDash([])
}

function draw() {
  const win=s.phase==='win'
  const center=shot?.center || (win?[805,703]:[player.x,player.y-42])
  const route=win?[]:trail()
  const scale=shot?.scale || 1
  camX=center[0]-W/(2*scale)
  camY=center[1]-H/(2*scale)
  local(-camX*scale,-camY*scale,()=>world(route),scale)
  if(win) celebrate()
  hud(route)
}

function gulls() {
  for(let i=0;i<6;i++) {
    const x=(i*277+t*38)%(W+80)-40,y=68+i*62+sin(t+i)*15
    const wing=sin(6*t+i)*6-6
    const bird=[[x-15,y+wing],[x-6,y-6],[x,y],[x+6,y-6],[x+15,y+wing]]
    path(bird,null,'#285e7277',6)
    path(bird,null,white,4)
  }
}

// Keep capture independent of the previous run, including motion and clocks.
window.__shot=name=>{
  const views={
    town:[0,546,517,685,395,0,.87],
    harbor:[1,1535,620,1440,450,3],
    island:[4,2212,695,2180,615,7],
    festival:[6,805,770,805,703,12]
  }
  const [q,x,y,a,b,n,scale=1]=views[name]
  reset(q===6?'win':'play')
  shot={center:[a,b],scale}
  muted=false
  t=1.25
  elapsed=156
  Object.assign(player,{x,y,carry:q<6,bike:q>0})
  s.quest=s.stamps=q
  for(let i=0;i<n;i++) collected.add(q===1 && i===2 ? 4 : i)
  s.shells=n
  if(q===0) say(V.say('town'))
  if(q===1 || q===4) say(V.visit(q,q,true))
  replay.hidden=q!==6
  draw()
}

function frame(now) {
  update(Math.min(.04,(now-last)/1000))
  last=now
  if(!shot) draw()
  requestAnimationFrame(frame)
}

resize()
reset('intro')
requestAnimationFrame(frame)

function land(x,y,w,h) {
  for(const [pad,color] of [[48,'#75e1df'],[33,'#eefef7'],[27,'#ffda88'],[0,'#91d965']]) {
    box(x-pad,y-pad,w+pad*2,h+pad*2,color,56+pad)
  }
  // Little clumps of grass and wildflowers.
  for(let i=0;i<w*h/2400;i++) {
    const a=x+35+(i*197.31)%(w-70), b=y+40+(i*i*31.2)%(h-80)
    path([[a-5,b-4],[a,b],[a+4,b-6]],null,'#65c45c',3)
    if(i%4===0) {
      oval(a,b-6,6,5,i%8?cream:'#ff8682')
      oval(a,b-6,2,2,gold)
    }
  }
}

function road(points,width=105) {
  path(points,null,'#ead08b',width+9)
  path(points,null,'#ffe4a9',width)
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1], [a,b]=points[i]
    const n=hypot(a-x,b-y)/20
    for(let k=1;k<n;k++) {
      oval(x+(a-x)*k/n+sin(k*42)*36,y+(b-y)*k/n+cos(k*37)*34,6,3,'#f5d294')
    }
  }
}

function scenery() {
  c.fillStyle='#31bedb'
  const scale=shot?.scale || 1
  c.fillRect(camX,camY,W/scale,H/scale)
  for(let i=0;i<600;i++) {
    const x=(i*237.71)%3400-400+sin(t+i)*8,y=(i*i*17.21)%2100-500
    path([[x,y],[x+10,y+4],[x+20,y],[x+30,y+4]],null,'#abf6ff99',3)
  }
  land(45,55,1550,1060)
  land(1935,315,560,630)
  road([[145,700],[310,510],[660,510],[920,420],[1210,420],[1430,510]])
  road([[430,475],[430,780],[804,780],[1190,680],[1560,680]])
  road([[676,228],[676,762]])
  road([[1180,272],[1180,876]])
  road([[430,780],[430,1005]])
  road([[1440,510],[1440,680]])
  road([[1970,680],[2200,680],[2220,866]])
  oval(810,753,155,89,'#ffd185')
  oval(810,753,133,72,'#ffe7af')
  for(const [x,y] of docks) {
    const left=x<1700?x-130:x-22
    for(let j=0;j<8;j++) {
      box(left+j*20,y-53,20,105,'#e69a54',4,'#ae6137',2)
    }
    for(const a of [left,left+154]) {
      for(const b of [y-55,y+48]) oval(a,b,10,10,'#ffc480',wood)
    }
  }
  for(const [x,y] of [[1730,432],[1810,925],[1690,195],[2050,242],[1710,1080]]) {
    local(x,y,()=>boat(t+x))
  }
  if(!crossing) local(island()?1810:1720,693,()=>boat(t,true))
  for(const [,x,y] of places) {
    for(const d of [-1,1]) {
      if((x===2370 || x===1500) && d===-1) continue
      local(x+d*148,y-12,tree,.86)
    }
  }
  local(camX,camY,gulls,1/scale)
  for(const [name,x,y] of places) local(x,y,()=>building(name,t))
  local(388,462,()=>{
    shade(21)
    box(-7,-35,14,35,ink)
    box(-20,-62,40,42,red,9,ink)
    box(-14,-54,28,6,ink)
    label('✉',0,-35,19,cream)
  })
  if(!player.bike) local(...bike,()=>{
    for(const x of [-26,26]) oval(x,-14,16,16,cream,ink,4)
    path([[-26,-14],[-14,-36],[2,-14],[-26,-14],[15,-30],[26,-14]],null,red,5)
    path([[18,-27],[11,-45],[22,-45]],null,ink,4)
    sign('BIKE',0,-67,teal,74)
  })
  shells.forEach(([x,y],i)=>{
    if(collected.has(i)) return
    local(x,y,()=>{
      shade(17)
      for(let j=-2;j<=2;j++) {
        oval(j*5,-11+Math.abs(j)*2,6,10,'#ff9b93','#ae514e',1.5)
      }
      box(-8,-6,16,6,cream,4)
      label('✦',15,-24+sin(t*4+i)*4,21,white)
    })
  })
}
