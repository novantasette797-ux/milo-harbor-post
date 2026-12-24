// All sprites use a local origin at the feet or the base of the object.
const c = document.querySelector('canvas').getContext('2d')
const ink = '#183c50', cream = '#fff9df', red = '#f65144', gold = '#ffca35'
const teal = '#098e88', wood = '#b86036', white = '#ffffff'
const {sin, cos, PI, hypot} = Math

function local(x, y, draw, scale = 1) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  draw()
  c.restore()
}

function paint(fill, edge, width) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}

function box(x, y, w, h, color, r = 6, edge, width = 3) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  paint(color, edge, width)
}

function oval(x, y, w, h, color, edge, width = 3) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, PI * 2)
  paint(color, edge, width)
}

function path(points, fill, edge, width = 3) {
  c.beginPath()
  for (const point of points) c.lineTo(...point)
  if (fill) c.closePath()
  paint(fill, edge, width)
}

function label(str, x, y, size = 16, color = ink, align = 'center') {
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = '900 ' + size + 'px "Trebuchet MS", sans-serif'
  c.fillStyle = color
  c.fillText(str, x, y)
}

function sign(str, x, y, color = ink, w = str.length * 11 + 32) {
  box(x-w/2, y-16, w, 32, color, 12, cream)
  label(str, x, y+1, 16, white)
}

// Omit peripheral plaques when the capture frame or HUD would cut through them.
function landmark(name,y,w) {
  if(shot || s.phase==='win') {
    const {a,e,f}=c.getTransform()
    const left=e-a*w/2, right=e+a*w/2, mid=f+a*y
    if(left<4 || right>W-4 || mid<20 || mid>H-80) return
    if(left<285 && mid<415 || right>W-318 && mid<240) return
  }
  sign(name,0,y,ink,w)
}

function shade(w) {
  oval(0, 0, w, w*.28, '#19534836')
}

function parcel(x,y) {
  box(x-14,y-11,28,22,'#ffc467',3,ink)
  box(x-3,y-10,6,20,red,0)
  box(x-13,y-4,26,4,red,0)
}

function flag(x,y,t) {
  box(x,y,4,49,ink)
  path([[x+3,y],[x+37,y+9+sin(t*4)*4],[x+3,y+21]],gold,ink,2)
}

// Bear, cat, rabbit, penguin, frog and Milo share a smiling face.
function animal(i,t,carry=false,bike=false,walk=false) {
  const fur = ['#ba703e','#ed9859',cream,ink,'#88ce49','#ff802c'][i]
  const coat = [red,teal,'#ef7868',gold,'#804ca7','#267ccc'][i]
  const fox = i===5
  shade(36)
  if (bike) {
    for (const x of [-27,27]) oval(x,0,15,15,cream,ink,5)
    path([[-27,0],[0,-21],[1,0],[27,0],[20,-30]],null,red,6)
  }
  c.translate(0,sin(t*(walk?15:3))*(walk?4:2)-(bike?15:0))
  if (fox) {
    oval(-31,-24,21,14,fur,ink)
    path([[-37,-37],[-55,-45],[-49,-19],[-39,-23]],cream,ink,2)
  }
  for (const d of [-1,1]) {
    oval(d*11,-6+(walk?d*sin(t*15)*5:0),9,7,ink)
    oval(d*20,-23,8,10,fur,ink)
  }
  box(-19,-41,38,35,coat,13,ink)
  if (fox) {
    path([[-16,-36],[17,-10]],null,'#813e2b',6)
    box(7,-24,22,18,wood,4,ink)
  }
  if (i===0 || i===4) {
    for (const d of [-1,1]) oval(d*19,-72,12,12,fur,ink)
  }
  for (const d of [-1,1]) {
    if (fox || i===1) {
      path([[d*30,-56],[d*28,-91],[d*6,-71]],fur,ink)
      path([[d*25,-63],[d*25,-81],[d*14,-69]],'#ffb189')
    }
    if (i===2) {
      oval(d*13,-81,10,26,cream,ink)
      oval(d*13,-84,5,17,'#ffa799')
    }
  }
  oval(0,-53,32,26,fur,ink)
  oval(0,-44,25,i===3?22:13,i===4?'#d7f79b':cream)
  for (const d of [-1,1]) {
    oval(d*13,-55,3.7,6,ink)
    oval(d*13+1,-57,1.4,2,white)
    oval(d*22,-46,5,3,'#ff9080')
  }
  oval(0,-46,i===3?10:4,3,i===3?gold:ink)
  path([[-5,-41],[0,-38],[5,-41]],null,ink,2)
  if (fox || i===1 || i===2) {
    oval(0,-76,22,10,fox?red:gold,ink)
    box(-21,-75,50,8,fox?'#c73239':gold,5,ink,2)
    if (fox) label('✉',0,-78,15,cream)
  }
  if (i===0) {
    box(-19,-93,38,24,white,5,ink)
    for (let x=-16;x<=16;x+=16) oval(x,-93,12,10,white,ink,2)
  }
  if (i===4) label('♫',20,-23,26,gold)
  if (carry) parcel(-8,-17)
}

function boat(t,large=false) {
  c.translate(0,sin(t*3)*4)
  oval(0,6,68,12,'#ffffff99')
  flag(-7,-91,t)
  path([[0,-71],[42,-24],[0,-24]],cream,ink)
  path([[-12,-63],[-43,-24],[-12,-24]],large?gold:red,ink)
  path([[-60,-17],[60,-17],[43,5],[-42,5]],large?red:teal,ink)
  box(-60,-18,120,6,cream)
  for (let x=-27;x<=27;x+=27) oval(x,-5,4,4,ink)
}

function tree() {
  shade(34)
  box(-8,-46,16,46,wood,4,'#6a4632')
  oval(0,-59,39,44,'#168967','#13745e')
  oval(-4,-67,35,34,'#3abb66')
  oval(-10,-79,22,17,'#83db55')
  for (let x of [-18,5,21]) oval(x,-60+sin(x)*13,5,6,gold)
}

function building(name,t) {
  const color = ({
    BAKERY:'#f48636', MARKET:teal, GARDEN:'#409b52',
    'MUSIC STAGE':'#9859b0', HOUSE:teal
  })[name] || red
  shade(124)
  if (name==='LIGHTHOUSE') {
    path([[-52,0],[-26,-188],[26,-188],[52,0]],cream,ink,4)
    for (let i=0;i<3;i++) {
      let w=48-i*8, y=-21-i*57
      path([[-w,y],[w,y],[w-4,y-28],[4-w,y-28]],red)
      oval(0,y-12,9,9,'#60cded',ink)
    }
    box(-31,-237,62,50,gold,6,ink)
    box(-13,-228,26,26,cream)
    flag(0,-309,t)
    path([[-47,-236],[0,-271],[47,-236]],red,ink)
    box(-48,-194,96,12,ink)
    landmark(name,-3,142)
    return
  }
  const stage=name==='MUSIC STAGE'
  const stall=stage || name==='MARKET' || name==='GARDEN'
  box(-99,-124,198,124,stall?'#994831':cream,10,ink,4)
  box(-97,-19,194,18,'#df965f',4)
  if (!stall) {
    box(-22,-73,44,73,teal,18,ink)
    oval(12,-28,4,4,gold)
    for (const x of [-65,65]) {
      box(x-20,-67,40,42,'#79dded',7,ink)
      box(x-2,-66,4,40,cream)
      box(x-19,-48,38,4,cream)
      box(x-26,-26,52,10,color)
    }
  } else {
    box(-96,-97,192,80,stage?'#54386e':'#fcce87')
    for (let j=-4;j<=4;j++) {
      if(stage) label(j%2?'♪':'♫',j*20,-57+sin(j)*14,25,gold)
      else oval(j*20,-48+cos(j)*6,11,12,[red,gold,'#81c538'][j%3+2]||red)
    }
    box(-109,-35,218,15,'#ffa74e',5,ink)
  }
  flag(64,-205,t)
  path([[-119,-106],[-87,-168],[87,-168],[119,-106]],color,ink,4)
  for(let i=0;i<11;i++) {
    const x=-115+i*21
    if(i%2 && name!=='POST OFFICE') {
      path([[x,-106],[x*.75,-166],[x*.75+16,-166],[x+21,-106]],cream)
    }
    box(x,-110,21,24,i%2 && name!=='POST OFFICE'?cream:color,9,ink,2)
  }
  if(name==='POST OFFICE') {
    box(-30,-186,60,38,cream,5,ink)
    path([[-27,-182],[0,-161],[27,-182]],null,red,4)
  }
  if(name!=='HOUSE') landmark(name,-116,180)

}
