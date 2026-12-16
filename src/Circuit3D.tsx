import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

type Pose = { x: number; y: number; angle: number; steer: number; speed: number }
type Vertex = [number, number, number]
type RGB = [number, number, number]
type Face = { vertices: Vertex[]; color: RGB }
type Sign = { vertices: Vertex[]; text: string }
type Prop = { x: number; y: number; faces: Face[]; sign?: Sign; light?: Vertex }
const fog: RGB = [55, 69, 79]
const near = 3
const random = (n: number) => { const v = Math.sin(n * 78.233 + 19.19) * 43758.5453; return v - Math.floor(v) }
const lamps = [[568,393],[641,505],[756,392],[929,352],[811,305],[818,92],[629,28],[359,164],[49,147],[182,309],[325,506],[486,391]]
const gateX = 603

function face(vertices: Vertex[], color: RGB): Face { return { vertices, color } }
function shade(color: RGB, scale: number): RGB { return color.map(c => Math.min(255, c * scale)) as RGB }
function box(x: number, y: number, z: number, l: number, w: number, h: number, color: RGB): Face[] {
  const v: Vertex[] = [[x,y,z],[x+l,y,z],[x+l,y+w,z],[x,y+w,z],[x,y,z+h],[x+l,y,z+h],[x+l,y+w,z+h],[x,y+w,z+h]]
  return [
    face([v[0],v[1],v[5],v[4]], shade(color,.71)), face([v[1],v[2],v[6],v[5]], shade(color,.82)),
    face([v[2],v[3],v[7],v[6]], shade(color,.61)), face([v[3],v[0],v[4],v[7]], shade(color,.88)),
    face(v.slice(4), color),
  ]
}

function shell(rings: Vertex[][], base: RGB, cap = true): Face[] {
  const faces: Face[] = []
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i-1], b = rings[i]
    for (let j = 0; j < a.length; j++) {
      const n = (j+1)%a.length, v = [a[j],a[n],b[n],b[j]]
      const u = v[1].map((c,k)=>c-v[0][k]), s = v[3].map((c,k)=>c-v[0][k])
      const nx = u[1]*s[2]-u[2]*s[1], ny=u[2]*s[0]-u[0]*s[2], nz=u[0]*s[1]-u[1]*s[0]
      const light = (nx*-.33+ny*.26+nz*.9)/(Math.hypot(nx,ny,nz)||1)
      faces.push(face(v,shade(base,.64+.52*Math.max(0,light))))
    }
  }
  if (cap) faces.push(face(rings[0],shade(base,.76)),face(rings[rings.length-1],shade(base,.84)))
  return faces
}

function tube(a: Vertex, b: Vertex, radius: number, color: RGB, sides = 8): Face[] {
  const d = b.map((v,i)=>v-a[i]), length=Math.hypot(...d)
  const n = d.map(v=>v/length)
  const ref = Math.abs(n[2]) > .9 ? [1,0,0] : [0,0,1]
  const u = [n[1]*ref[2]-n[2]*ref[1],n[2]*ref[0]-n[0]*ref[2],n[0]*ref[1]-n[1]*ref[0]]
  const mag = Math.hypot(...u)
  const v = [n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]
  return shell([a,b].map(p=>Array.from({length:sides},(_,i)=>{
    const angle = i/sides*-Math.PI*2
    return p.map((c,j)=>c+radius*(u[j]*Math.cos(angle)+v[j]*Math.sin(angle))/mag) as Vertex
  })),color)
}

function makeCircuit(path: SVGPathElement) {
  const length = path.getTotalLength(), count = Math.ceil(length / 5)
  const samples = Array.from({ length: count }, (_, i) => path.getPointAtLength(i / count * length))
  const surface: Face[] = []
  const props: Prop[] = []
  const ground: Face[] = []
  const edge = (i: number, offset: number, z: number): Vertex => {
    const p = samples[i % count], a = samples[(i + count - 1) % count], b = samples[(i + 1) % count]
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return [p.x - (b.y - a.y) / d * offset, p.y + (b.x - a.x) / d * offset, z]
  }
  for (let i = 0; i < count; i++) {
    const band = (a: number, b: number, h: number, color: RGB) =>
      surface.push(face([edge(i,a,h),edge(i+1,a,h),edge(i+1,b,h),edge(i,b,h)],color))
    const n = random(i), red = Math.floor(i / 2) % 2 === 0
    const p = samples[i], a = samples[(i + count - 4) % count], b = samples[(i + 4) % count]
    const light = Math.min(30,lamps.reduce((sum,[x,y])=>sum+35*Math.exp(-((p.x-x)**2+(p.y-y)**2)/6400),0))
    const road: RGB = [47+n*4+light, 51+n*4+light, 57+n*4+light*.86]
    const curb: RGB = red ? [145+light, 46+light*.4, 44+light*.4] : [175+light, 180+light, 175+light]
    const bend = Math.max(-12,Math.min(12,((p.x-a.x)*(b.y-p.y)-(p.y-a.y)*(b.x-p.x))*.15))
    band(-52, -41, .015, [48, 61, 48]); band(41, 52, .015, [48, 61, 48])
    band(-41, -35, .04, curb); band(35, 41, .04, curb)
    band(-35, 35, .04, road)
    band(-35, -33.9, .065, [192, 205, 197]); band(33.9, 35, .065, [192, 205, 197])
    for (const lane of [-6, 6]) band(bend+lane-2,bend+lane+2,.058,shade(road,.86+n*.07))
    if (i % 6 === 0 && Math.abs(bend)>5) band(bend+4,bend+5,.06,shade(road,.69))
    if (i % 7 === 1) {
      for (const side of [-1, 1]) {
        const a = edge(i, side * 57, 0), b = edge(i + 6, side * 57, 0)
        props.push({ x: a[0], y: a[1], faces: [
          ...box(a[0] - .8, a[1] - .8, 0, 1.6, 1.6, 7, [96, 111, 111]),
          face([[a[0],a[1],4],[b[0],b[1],4],[b[0],b[1],6.3],[a[0],a[1],6.3]], [110, 127, 125]),
          face([[a[0],a[1],6.3],[b[0],b[1],6.3],[b[0],b[1],6.8],[a[0],a[1],6.8]], [170, 187, 176]),
        ] })
      }
    }
  }
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) {
    const x = 535 + j * 5, y = 414 + i * 5
    surface.push(face([[x,y,.1],[x+5,y,.1],[x+5,y+5,.1],[x,y+5,.1]], (i+j)%2 ? [216,222,207] : [26,32,36]))
  }
  for (let i = 0; i < 7; i++) {
    const x = 552 + i * 17, y = 449 + (i % 2 ? 15 : -15), c: RGB = [142, 156, 153]
    surface.push(face([[x,y,.13],[x+9,y,.13],[x+9,y+1,.13],[x,y+1,.13]],c),
      face([[x+8,y,.13],[x+9,y,.13],[x+9,y+7,.13],[x+8,y+7,.13]],c))
  }
  for (let i = 0; i < 950; i++) {
    const x = -660 + random(i + 270) * 2340, y = -690 + random(i + 2200) * 1830
    const w = 8 + random(i + 318) * 24, n = random(i + 100)
    ground.push(face([[x,y,0],[x+w,y-3,0],[x+w*.52,y+w*.48,0]], [27+n*10,44+n*10,39+n*9]))
  }
  for (let i = 0; i < 320; i++) {
    const x = -265 + random(i + 8) * 1570, y = -360 + random(i + 1000) * 1235
    if (samples.some(p => (p.x-x)**2+(p.y-y)**2 < 68**2)) continue
    const h = 20 + random(i + 321) * 37
    const faces = box(x-1.2,y-1.2,0,2.4,2.4,h*.3,[58,53,43])
    for (let tier = 0; tier < 3; tier++) {
      const radius = h * (.24-tier*.045), z = h * (.20+tier*.21)
      const points: Vertex[] = Array.from({ length: 5 }, (_, j) => {
        const a = j / 5 * Math.PI * 2 + i
        return [x + Math.cos(a)*radius, y + Math.sin(a)*radius, z]
      })
      for (let j = 0; j < 5; j++) {
        const n = random(i + j * 13) * 19 + tier * 3
        faces.push(face([points[j], points[(j+1)%5], [x,y,z+h*.43]], [19+n,37+n,35+n]))
      }
    }
    props.push({ x,y,faces })
  }

  for (const [x,y] of lamps) {
    const faces = [...box(x-1,y-1,0,2,2,42,[86,106,111]), ...box(x-2,y-7,41,4,14,2.5,[204,222,207])]
    for (let i = -1; i <= 1; i++) faces.push(
      ...box(x-2.5,y+i*4-1.5,41.1,5,3,1.7,[255,249,205]),
    )
    props.push({ x,y,faces,light:[x,y,42] })
  }
  props.push({ x: gateX, y: 449, faces: [
    ...box(gateX-2, 401, 0, 4, 3, 29, [105,123,119]),
    ...box(gateX-2, 494, 0, 4, 3, 29, [105,123,119]),
    ...box(gateX-2, 401, 22, 4, 96, 8, [41,49,39]),
    ...box(gateX-2.3, 401, 22, .4, 96, .65, [214,245,97]),
    ...box(gateX-2.3, 401, 29.4, .4, 96, .65, [214,245,97]),
  ], sign: { vertices: [[gateX-2.5,401,29.4],[gateX-2.5,497,29.4],[gateX-2.5,497,22.6],[gateX-2.5,401,22.6]], text: '◆   A P E X   /   N I G H T   C I R C U I T   ◆' } })
  for (let i = 0; i < 4; i++) {
    const x = 620 + i * 25, y = 513
    props.push({x,y,faces:[
      ...box(x,y,0,23,26,11,[64,76,80]), ...box(x-1,y-2,11,25,30,2,[115,133,132]),
      ...box(x+1,y-.2,3,20,1,6,[51,67,71]), ...box(x+1,y-.35,9.5,20,.5,.8,[225,226,176]),
      ...box(x+2,y-.55,4,3,.8,3.5,[169,187,171]),
    ]})
  }
  return { surface, ground, props }
}

const lime: RGB = [170,202,49], metal: RGB = [140,151,152], rubber: RGB = [39,43,47]
const ring = (y: number,r: number): Vertex[] => Array.from({length:18},(_,i) => {
  const angle=i/18*Math.PI*2
  return [Math.cos(angle)*r,y,Math.sin(angle)*r]
})
function wheel(radius: number,width: number) {
  return [
    ...shell([ring(-width*.5,radius*.80),ring(-width*.41,radius*.97),ring(-width*.25,radius),ring(width*.25,radius),ring(width*.41,radius*.97),ring(width*.5,radius*.80)],rubber),
    ...tube([0,-width*.53,0],[0,-width*.5,0],radius*.57,metal,14),
    ...tube([0,width*.5,0],[0,width*.53,0],radius*.57,metal,14),
    ...tube([0,-width*.59,0],[0,-width*.53,0],radius*.24,[68,76,81]),
    ...tube([0,width*.53,0],[0,width*.59,0],radius*.24,[68,76,81]),
  ]
}
const rearWheel=wheel(4,4.6), frontWheel=wheel(3.15,3.5)
const helmet = (slices: number[][], color: RGB) => shell(slices.map(([z,rx,ry])=>Array.from({length:18},(_,i)=>{
  const angle=i/18*-Math.PI*2
  return [-3.35+Math.cos(angle)*rx,Math.sin(angle)*ry,z] as Vertex
})),color)
const kartMesh: Face[] = [
  ...box(-9,-5.5,1.2,20,11,1,[47,53,53]),
  ...tube([-10,-6,2],[9,-5,2],.57,lime), ...tube([-10,6,2],[9,5,2],.57,lime),
  ...tube([-9,-9,4],[-9,9,4],.64,metal),
  ...tube([-13.8,-7.5,2.7],[-13.8,7.5,2.7],.72,metal),
  ...tube([-13.8,-7.5,2.7],[-10,-8,2.7],.57,metal), ...tube([-13.8,7.5,2.7],[-10,8,2.7],.57,metal),
  ...shell([[[7,-4,1.5],[7,4,1.5],[7,3.3,5.7],[7,-3.3,5.7]],[[12,-5.4,1.5],[12,5.4,1.5],[12,4.4,3.9],[12,-4.4,3.9]],[[14,-4.4,1.6],[14,4.4,1.6],[14,3.8,2.6],[14,-3.8,2.6]]],lime),
  ...[-1,1].flatMap(side=>shell([-6,4,6].map(x=>[[x,side*5.3,2],[x,side*8.9,2],[x,side*(x===6 ? 7.8 : 8.4),3.9],[x,side*5.5,4]] as Vertex[]),lime)),
  ...shell([[[-8,-3,3],[-8,3,3],[-9,2.9,9],[-9,-2.9,9]],[[-6,-3,3],[-6,3,3],[-7,2.65,9],[-7,-2.65,9]]],[43,48,54]),
  ...tube([-5,0,4],[-2.4,0,9],2.8,[55,63,66]),
  ...tube([-1.2,-1.9,7.5],[3,-2.8,5.7],.92,[55,63,66]), ...tube([-1.2,1.9,7.5],[3,2.8,5.7],.92,[55,63,66]),
  ...tube([3,0,2],[2,0,7],.41,metal),
  ...Array.from({length:10},(_,i)=>{
    const p=(j:number):Vertex=>[2+Math.cos(j/10*Math.PI*2)*.95,Math.sin(j/10*Math.PI*2)*2,7+Math.cos(j/10*Math.PI*2)*1.4]
    return tube(p(i),p(i+1),.27,[35,41,45],5)
  }).flat(),
  ...helmet([[8.7,1.7,1.65],[9.5,2.45,2.25],[11.2,2.7,2.45],[12.7,2.32,2.1],[13.7,1.58,1.55],[14.05,.45,.45]],[211,219,219]),
  ...helmet([[10.1,2.55,2.37],[11.0,2.74,2.48]],[61,78,89]).filter(f=>f.vertices.length===4 && f.vertices.some(v=>v[0]>-2.8)),
  ...box(-9,3.1,2.4,5.2,4,2.5,[77,85,87]),
  ...Array.from({length:5},(_,i)=>box(-8.6,3.3,4.6+i*.46,3.5,3.7,.23,[130,141,143])).flat(),
  ...tube([-5,4.5,6.5],[-9.5,5.6,7.2],.54,[179,161,127]),
  ...tube([-9.5,5.6,7.2],[-12.7,5.6,6.7],.9,[97,107,115]),
  ...tube([-12.8,5.6,6.7],[-12.7,5.6,6.7],.6,[30,34,39]),
  ...box(-13.25,-2.8,4,.24,5.6,3,[219,227,205]),
  ...[[0,0,1.3,.25],[1.05,0,.25,1],[0,.9,1.3,.25],[0,1.85,1.3,.25],[0,.98,.25,1],[2,1.85,1.25,.25],[3,0,.25,2]].map(([y,z,l,h])=>
    face([[-13.27,y-2.15,z+4.4],[-13.27,y+l-2.15,z+4.4],[-13.27,y+l-2.15,z+h+4.4],[-13.27,y-2.15,z+h+4.4]],[24,32,32])),
]

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, pose: Pose, scene: ReturnType<typeof makeCircuit>, startLights: number, steadyCamera: boolean) {
  const camera = pose.angle - (steadyCamera ? 0 : pose.steer * Math.min(.18,Math.abs(pose.speed)*.00125))
  const sin = Math.sin(camera), cos = Math.cos(camera)
  const ks = Math.sin(pose.angle), kc = Math.cos(pose.angle)
  const camX = pose.x - cos * 41, camY = pose.y - sin * 41
  const pitch = .26, cp = Math.cos(pitch), sp = Math.sin(pitch)
  const focal = Math.min(h * .88, w * .85)
  const horizon = h * .5 - Math.tan(pitch) * focal
  const toCam = ([x,y,z]: Vertex): Vertex => {
    const dx = x-camX, dy = y-camY, forward = dx*cos+dy*sin, up = z-30
    return [-dx*sin+dy*cos, up*cp+forward*sp, forward*cp-up*sp]
  }
  const screen = ([x,y,z]: Vertex) => [w*.5+x/z*focal, h*.5-y/z*focal]
  function clip(v: Vertex[]) {
    const result: Vertex[] = []
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i+1)%v.length]
      if (a[2] >= near) result.push(a)
      if ((a[2] >= near) !== (b[2] >= near)) {
        const t = (near-a[2])/(b[2]-a[2])
        result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])
      }
    }
    return result
  }
  function draw(vertices: Vertex[], color: RGB, seam = false) {
    const v = clip(vertices)
    if (v.length < 3) return
    const p = v.map(screen)
    if (p.every(a=>a[0]<-2) || p.every(a=>a[0]>w+2) || p.every(a=>a[1]<-2) || p.every(a=>a[1]>h+2)) return
    const depth = v.reduce((sum,a)=>sum+a[2],0)/v.length
    const t = Math.min(.92, 1-Math.exp(-Math.max(0,depth-45)/400))
    ctx.fillStyle = `rgb(${color.map((c,i)=>Math.round(c*(1-t)+fog[i]*t)).join(',')})`
    ctx.beginPath()
    p.forEach(([x,y],i)=> i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
    ctx.closePath()
    ctx.fill()
    if (seam) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = .72; ctx.stroke() }
  }
  const sky = ctx.createLinearGradient(0,0,0,horizon+9)
  sky.addColorStop(0,'#0b111c'); sky.addColorStop(.60,'#202b42'); sky.addColorStop(1,'#62727a')
  ctx.fillStyle = sky; ctx.fillRect(0,0,w,horizon+10)
  for (let i=0;i<100;i++) {
    const x = ((random(i+6) - camera * .43) % 1 + 1) % 1 * w
    const y = random(i+991)*horizon*.94
    ctx.fillStyle = `rgba(222,233,228,${(.15+random(i+848)*.6)*(1-y/horizon)})`
    ctx.fillRect(x,y,i%9 ? 1 : 1.7,i%9 ? 1 : 1.7)
  }
  for (let layer=0;layer<3;layer++) {
    ctx.fillStyle = ['#44535f','#364953','#293d45'][layer]
    ctx.beginPath(); ctx.moveTo(-4,horizon+12)
    for (let x=-4;x<=w+12;x+=8) {
      const a = camera + Math.atan((x-w*.5)/focal)
      const peak = Math.sin(a*9+layer*4)*.44+Math.sin(a*24+layer)*.19+Math.cos(a*49+layer*2)*.12
      ctx.lineTo(x,horizon-(.065+peak*.068-layer*.013)*h)
    }
    ctx.lineTo(w+12,horizon+12); ctx.closePath(); ctx.fill()
  }
  const turf = ctx.createLinearGradient(0,horizon,0,h)
  turf.addColorStop(0,'#394b4d'); turf.addColorStop(1,'#1b2c26')
  ctx.fillStyle = turf; ctx.fillRect(0,horizon+1,w,h-horizon)
  scene.ground.forEach(f=>draw(f.vertices.map(toCam),f.color))
  scene.surface.forEach(f=>draw(f.vertices.map(toCam),f.color,true))

  const kartToWorld = ([x,y,z]: Vertex): Vertex => [pose.x+x*kc-y*ks,pose.y+x*ks+y*kc,z]
  for (let layer=0;layer<3;layer++) {
    const shadow: Vertex[] = Array.from({length: 20}, (_,i) => {
      const a=i/20*Math.PI*2
      return [(17-layer*1.55)*Math.cos(a),(12-layer*1.3)*Math.sin(a),.18]
    })
    ctx.globalAlpha=.27+layer*.12
    draw(shadow.map(kartToWorld).map(toCam),[10,13,15])
  }
  ctx.globalAlpha=1
  const wheels = [-1,1].flatMap(side=>[false,true].flatMap(front=>{
    const turn=front ? pose.steer*.55/(1+Math.abs(pose.speed)/220) : 0, c=Math.cos(turn), s=Math.sin(turn)
    return (front ? frontWheel : rearWheel).map(f=>face(f.vertices.map(([x,y,z])=>[
      (front ? 8.3 : -9.2) + x*c-y*s,
      side*(front ? 7.6 : 8.35) + x*s+y*c,
      (front ? 3.15 : 4)+z,
    ]),f.color))
  }))
  const kart: Prop = { x:pose.x,y:pose.y,faces:[...kartMesh,...wheels].map(f=>face(f.vertices.map(kartToWorld),f.color)) }
  const ordered = [...scene.props,kart].map(p=>({p,z:toCam([p.x,p.y,0])[2]})).filter(({z})=>z>-26&&z<1200).sort((a,b)=>b.z-a.z)
  for (const {p} of ordered) {
    p.faces.map(f=> {
      const vertices = f.vertices.map(toCam)
      return { vertices, color:f.color, z:vertices.reduce((sum,v)=>sum+v[2],0)/vertices.length }
    }).sort((a,b)=>b.z-a.z).forEach(f=>draw(f.vertices,f.color))
    if (p.light) {
      const v = toCam(p.light)
      if (v[2] > 12) {
        const [x,y] = screen(v), r = Math.min(h*.2, focal*12/v[2])
        if (x > -r && x < w+r && y > -r && y < h+r) {
          const halo = ctx.createRadialGradient(x,y,0,x,y,r)
          halo.addColorStop(0,'rgba(255,250,209,.53)')
          halo.addColorStop(.25,'rgba(228,245,214,.21)')
          halo.addColorStop(1,'rgba(208,227,206,0)')
          ctx.fillStyle = halo; ctx.fillRect(x-r,y-r,r*2,r*2)
        }
      }
    }
    if (p.sign && cos>0) {
      const v = p.sign.vertices.map(toCam)
      if (v.every(a=>a[2]>near)) {
        const [a,b,,d] = v.map(screen)
        ctx.save()
        ctx.transform((b[0]-a[0])/410,(b[1]-a[1])/410,(d[0]-a[0])/30,(d[1]-a[1])/30,a[0],a[1])
        ctx.fillStyle = '#e3fb8b'; ctx.font = 'bold 19px monospace'; ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'; ctx.fillText(p.sign.text,205,15,383)
        ctx.restore()
      }
      const plate: Vertex[] = [[gateX-2.7,442,21.8],[gateX-2.7,456,21.8],[gateX-2.7,456,18],[gateX-2.7,442,18]]
      draw(plate.map(toCam),[23,28,30])
      for (let i=0;i<3;i++) {
        const light = toCam([gateX-2.8,445+i*4,19.9])
        if (light[2] <= near) continue
        const [x,y] = screen(light), r = 1.08*focal/light[2]
        ctx.fillStyle = startLights === 0 ? '#9dff73' : startLights > i ? '#ff6159' : '#4d5150'
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill()
      }
    }
  }
  const falloff = ctx.createRadialGradient(w*.5,h*.47,h*.24,w*.5,h*.47,Math.hypot(w,h)*.53)
  falloff.addColorStop(0,'rgba(5,10,13,0)'); falloff.addColorStop(1,'rgba(5,10,13,.48)')
  ctx.fillStyle = falloff; ctx.fillRect(0,0,w,h)
}

export default function Circuit3D({ pose, startLights, geometry, onUnavailable }: { pose: Pose; startLights: number; geometry: RefObject<SVGPathElement | null>; onUnavailable: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const frame = useRef({ pose, startLights })
  const draw = useRef<(() => void) | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  useLayoutEffect(() => {
    const el = canvas.current, path = geometry.current, ctx = el?.getContext('2d')
    if (!el || !path || !ctx) { setUnavailable(true); return }
    const scene = makeCircuit(path)
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    draw.current = () => paint(ctx,el.width,el.height,frame.current.pose,scene,frame.current.startLights,motion.matches)
    function resize() {
      if (!el) return
      const box = el.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 1.5)
      el.width = Math.max(1,Math.round(box.width*ratio)); el.height = Math.max(1,Math.round(box.height*ratio))
      draw.current?.()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el); resize()
    return () => { observer.disconnect(); draw.current = null }
  }, [geometry])
  const { x,y,angle,steer,speed } = pose
  useLayoutEffect(() => { frame.current = {pose:{x,y,angle,steer,speed},startLights}; draw.current?.() }, [x,y,angle,steer,speed,startLights])

  return unavailable
    ? <div className="grid size-full content-start justify-items-center gap-2 p-3 text-center text-sm">3D view is unavailable.<button className="min-h-11 rounded border border-[#768962] px-3" onClick={onUnavailable}>Use overhead view</button></div>
    : <canvas ref={canvas} className="block size-full" role="img" aria-label="3D chase camera behind your kart on Night Circuit" />
}
