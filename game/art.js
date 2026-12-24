window.BayArt = (() => {
  const c = document.querySelector('canvas').getContext('2d')
  const ink = '#253951', cream = '#fff8da', red = '#ed5041', gold = '#ffc741'
  const colors = [red, gold, '#20b8ac', '#ff8cac', cream]
  c.lineJoin = 'round'
  function paint(fill, edge, width) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = width || 3
      c.stroke()
    }
  }
  function rect(x,y,w,h,r,f,e,b) {
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    paint(f,e,b)
  }
  function dot(x,y,w,h,f,e,b) {
    c.beginPath()
    c.ellipse(x,y,w,h,0,0,Math.PI*2)
    paint(f,e,b)
  }
  function path(p,f,e,b) {
    c.beginPath()
    c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1])
    if(f) c.closePath()
    paint(f,e,b)
  }
  function label(s,x,y,size,f=ink,align='center',limit=1000) {
    c.font = '900 '+size+'px Trebuchet MS, sans-serif'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = f
    c.fillText(s,x,y,limit)
  }
  function at(x,y,k,draw) {
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    draw()
    c.restore()
  }
  function sign(s,x,y,w,f=cream,color=ink) {
    rect(x-w/2,y-16,w,34,10,ink)
    rect(x-w/2,y-18,w,33,10,f,ink)
    label(s,x,y,17,color,'center',w-12)
  }
  function flags(x,y,w) {
    const line = []
    for(let i=0;i<=12;i++) {
      const u=x+w*i/12, v=y+22*Math.sin(i*Math.PI/12)
      line.push(u,v)
      if(i<12) path([u,v,u+17,v+2,u+7,v+23],colors[i%5],ink,1.6)
    }
    path(line,null,ink,2)
  }
  function house([x,y,title,tint]) {
    at(x,y,1,()=>{
      dot(3,-2,112,21,'#24594844')
      if(title==='LIGHTHOUSE') {
        path([-53,0,-30,-153,30,-153,53,0],cream,ink)
        path([-46,-44,-40,-85,40,-85,46,-44],red,ink)
        rect(-36,-192,72,48,4,gold,ink)
        rect(-45,-154,90,11,4,ink)
        path([-48,-192,0,-226,48,-192],red,ink)
        dot(0,-225,6,6,gold,ink)
        for(const i of [-1,1]) rect(i*15,-190,4,34,1,ink)
        dot(0,-115,14,14,'#63d9ed',ink)
      } else {
        rect(-95,-122,190,122,9,'#ffdda0',ink,4)
        rect(-94,-15,188,14,4,'#d98752',ink)
        rect(48,-178,28,56,3,'#cb7050',ink)
        for(let i=0;i<10;i++) {
          const a=-90+i*18, b=-110+i*22
          const f=i%2?cream:tint
          path([a,-156,a+18,-156,b+22,-90,b,-90],f)
          rect(b,-95,22,20,9,f,ink,2)
        }
        path([-110,-92,-90,-156,90,-156,110,-92],null,ink,4)
        for(const i of [-63,63]) {
          rect(i-20,-64,40,38,6,'#53bfda',ink)
          rect(i-2,-62,4,35,1,cream)
          rect(i-18,-46,36,4,1,cream)
          rect(i-24,-29,48,9,3,tint,ink,2)
          for(let j=-1;j<=1;j++) dot(i+12*j,-32,6,5,j?gold:red)
        }
        if(title==='MUSIC STAGE') {
          rect(-94,-75,188,73,3,'#643e66',ink)
          label('♫   ♪   ♫',0,-37,37,gold)
          rect(-111,-13,222,20,5,'#df995a',ink)
        }
      }
      if(title!=='MUSIC STAGE') {
        rect(-25,-66,50,66,[22,22,0,0],'#217597',ink)
        dot(0,-45,11,11,cream,ink)
        dot(14,-21,4,4,gold)
      }
      sign(title,0,title==='LIGHTHOUSE'?-76:-105,154)
    })
  }
  function tree(x,y,k) {
    at(x,y,k,()=>{
      dot(0,0,36,10,'#265b5140')
      rect(-8,-46,16,47,5,'#b97142',ink)
      dot(0,-56,37,41,'#219568','#20584c')
      dot(-4,-67,32,32,'#59c45e')
      dot(-14,-79,15,10,'#97df61')
      for(const i of [-19,12]) dot(i,-56+i/3,6,6,gold,'#905237',2)
    })
  }
  function parcel(x,y) {
    rect(x-16,y-13,32,26,4,'#ffb357',ink)
    rect(x-3,y-12,6,24,1,red)
    rect(x-15,y-4,30,5,1,red)
  }
  function animal(x,y,kind,t,mail=false,ride=false) {
    const fox=kind==='fox', frog=kind==='frog', bird=kind==='penguin'
    const fur={fox:'#fa7535',bear:'#bd7647',cat:'#f3b84e',rabbit:cream,
      penguin:'#294362',frog:'#79cf57'}[kind]
    at(x,y,fox?1.12:1,()=>{
      dot(0,0,30,8,'#21404e40')
      if(ride) bike(0,0)
      c.translate(0,-Math.abs(Math.sin(t))*3-(ride?13:0))
      if(fox) {
        path([-9,-10,-33,-9,-46,-38,-20,-32],fur,ink)
        path([-43,-35,-38,-21,-29,-31],cream)
      }
      for(const i of [-1,1]) {
        dot(i*11,-5+Math.sin(t)*i*3,8,6,bird?gold:fur,ink)
      }
      rect(-18,-39,36,31,12,fox?'#267ece':frog?red:'#239f99',ink)
      path([-14,-32,14,-12],null,'#703f31',6)
      if(fox) rect(5,-24,21,17,4,'#c06b33',ink)
      for(const i of [-1,1]) {
        if(fox||kind==='cat') {
          path([i*6,-59,i*24,-81,i*26,-47],fur,ink)
          path([i*14,-58,i*22,-72,i*22,-57],'#ffac9c')
        } else if(kind==='rabbit') {
          dot(i*12,-76,9,23,cream,ink)
          dot(i*12,-78,4,15,'#ffac9c')
        } else if(!bird) dot(i*18,-64,11,11,fur,ink)
      }
      dot(0,-48,28,24,fur,ink)
      for(const i of [-1,1]) {
        dot(i*10,-40,13,bird?16:9,cream)
        if(frog) dot(i*15,-63,9,10,cream)
        dot(i*(frog?15:11),frog?-63:-50,3.5,5,ink)
        dot(i*19,-42,5,3,'#ff9787')
      }
      if(!frog) dot(0,-42,bird?9:5,4,bird?gold:ink)
      path([-5,-37,0,-34,5,-37],null,ink,2)
      if(fox||kind==='bear'||kind==='cat') {
        rect(-21,-83,42,18,8,fox?red:cream,ink)
        rect(-23,-69,49,7,4,fox?'#b83032':'#348dc3',ink,2)
        if(fox) dot(0,-76,5,5,gold)
        if(kind==='bear') {
          for(const i of [-13,0,13]) dot(i,-84,11,10,cream,ink,2)
        }
      }
      if(mail) parcel(-10,-19)
    })
  }
  function bike(x,y) {
    for(const i of [-24,24]) dot(x+i,y-14,14,14,null,ink,4)
    at(x,y,1,()=>{
      path([-24,-14,-11,-32,16,-32,0,-14,-24,-14],null,red,5)
      path([24,-14,13,-43,22,-43],null,ink,4)
      path([0,-14,-13,-38,-21,-38],null,ink,4)
    })
  }
  function boat(x,y,t,ferry=false) {
    at(x,y+4*Math.sin(t),ferry?1.1:.8,()=>{
      dot(0,5,78,10,'#bffff5')
      if(ferry) {
        rect(-43,-69,86,52,8,cream,ink)
        for(const i of [-26,0,26]) rect(i-9,-58,18,23,5,'#63d9ed',ink)
        rect(-53,-79,106,14,6,red,ink)
      } else {
        path([0,-20,0,-113],null,ink,4)
        path([-6,-106,-6,-35,-53,-35],cream,ink)
        path([6,-95,6,-35,52,-35],gold,ink)
        path([0,-115,32,-107,0,-99],red,ink,2)
      }
      path([-68,-26,68,-26,44,4,-46,4],ferry?'#226599':red,ink)
      for(const i of [-32,0,32]) dot(i,-12,7,7,cream,ink,2)
    })
  }
  function shell(x,y,t) {
    at(x,y+3*Math.sin(t),1,()=>{
      dot(0,7,16,5,'#74543544')
      for(let i=-2;i<=2;i++) {
        c.save()
        c.rotate(i*.44)
        rect(-5,-19,10,22,5,'#ffaba4','#a75148',1.5)
        rect(-2,-16,4,12,2,cream)
        c.restore()
      }
      dot(0,2,7,5,cream,'#a75148',2)
      label('✦',14,-19,16,'white')
    })
  }
  return {c,ink,cream,red,gold,colors,rect,dot,path,label,at,sign,flags,
    house,tree,parcel,animal,bike,boat,shell}
})()
