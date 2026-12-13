(() => {
  const atlas = new Image();
  atlas.src = new URL('../pngs/jellyfish-atlas.png', document.currentScript.src);
  const image = new Image();
  const visitor = new Image();
  const visitorURL = new URL('../pngs/colossal.png',document.currentScript.src);
  const gaze = {x:0,y:0}, targetGaze={x:0,y:0};
  addEventListener('pointermove',event=>{
    targetGaze.x=event.clientX/width-.5;
    targetGaze.y=event.clientY/height-.5;
  },{passive:true});
  image.src = new URL('../pngs/sea-nettle.png', document.currentScript.src);
  const ocean = document.createElement('div');
  ocean.className = 'ocean';
  ocean.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ocean.append(canvas);
  document.body.prepend(ocean);
  // Keep the reef in source coordinates. Only the small patches around the
  // fans and tube sponges need updating, with no movement at their bases.
  const reef=new Image();
  const bed=document.createElement('canvas');
  const seabed=bed.getContext('2d');
  const colonies=[
    // left, top, width, height, lateral travel, phase
    [1168,665,151,141,10,0],[950,838,98,76,5,1.8],
    [1159,786,59,62,5,.6],[1322,832,40,46,3,1.4],[1360,773,53,100,6,1]
  ];
  reef.onload=()=>{
    bed.width=reef.naturalWidth; bed.height=reef.naturalHeight;
    seabed.drawImage(reef,0,0);
    bed.className='reef';
    ocean.prepend(bed);
    ocean.classList.add('reef-ready');
  };
  reef.src=new URL('../pngs/abyss.png',document.currentScript.src);
  let reefTime=-1;
  function sway(){
    if(!bed.isConnected || time-reefTime<.065)return;
    reefTime=time;
    for(const [x,y,w,h,travel,phase] of colonies){
      for(let j=0;j<h;j+=2){
        const f=1-j/h;
        const flow=.74*Math.sin(.86*time+phase-.85*f)+.26*Math.sin(1.53*time-.6*phase-f);
        const shift=travel*f*f*flow*smooth(Math.min(1,j/9));
        // Compress the margins instead of moving the surrounding rock.
        const edge=Math.floor(w*.19), row=y+j, rows=Math.min(2,h-j);
        seabed.drawImage(reef,x,row,edge,rows,x,row,edge+shift,rows);
        seabed.drawImage(reef,x+edge,row,w-2*edge,rows,x+edge+shift,row,w-2*edge,rows);
        seabed.drawImage(reef,x+w-edge,row,edge,rows,x+w-edge+shift,row,edge-shift,rows);
      }
    }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'ocean-toggle';
  document.body.append(button);
  let width, height, time = 0, last = 0, frame, paused = motion.matches;
  const dust = Array.from({length:180}, () => [Math.random(), Math.random(), Math.random()]);
  // Source rectangle, bell rim, relative width, stroke period and light color.
  const forms = [
    [atlas, 40, 92, 560, 385, .67, 1, 4.8, '#267cff'],
    [atlas, 810, 8, 250, 616, .37, .53, 3.2, '#165aff'],
    [atlas, 126, 640, 372, 614, .22, .74, 5.4, '#126fff'],
    [atlas, 700, 643, 470, 610, .35, .93, 4.2, '#009fff'],
    [image, 0, 0, 1024, 1536, .34, .88, 4.6, '#246fff']
  ];
  // Map luminance to deep blue tissue and icy highlights once per texture.
  const textures = new Map();
  function prepare(source) {
    const texture = document.createElement('canvas');
    texture.width = source.naturalWidth;
    texture.height = source.naturalHeight;
    const brush = texture.getContext('2d');
    brush.drawImage(source,0,0);
    const pixels = brush.getImageData(0,0,texture.width,texture.height);
    const data = pixels.data;
    for (let i=0; i<data.length; i+=4) {
      const light = (.52*Math.max(data[i],data[i+1],data[i+2]) +
        .15*data[i]+.21*data[i+1]+.12*data[i+2])/255;
      // Both sources are opaque on black. Recover coverage from the brightest
      // output channel, then unpremultiply so fine filaments keep their light.
      if (light<=.016) {
        data[i]=data[i+1]=data[i+2]=data[i+3]=0;
        continue;
      }
      const coverage=Math.min(1,light*1.32);
      data[i] = 180*light**3/coverage;
      data[i+1] = 227*light**1.55/coverage;
      data[i+2] = 255;
      data[i+3] *= coverage*smooth(Math.min(1,(light-.016)/.055));
    }
    brush.putImageData(pixels,0,0);
    textures.set(source,texture);
    draw();
  }
  const school = [];
  const smooth = t => t*t*(3-2*t);
  // A brief power stroke, a slow refill, then a rest before the next stroke.
  function contraction(t) {
    t -= Math.floor(t);
    return t < .17 ? smooth(t/.17) : t < .59 ? 1-smooth((t-.17)/.42) : 0;
  }
  // Integrated velocity profile. Peak thrust comes just before full closure.
  // The last 38% of each cycle has no translation, even on a slow frame.
  function progress(phase) {
    const cycle = Math.floor(phase);
    const t = phase-cycle;
    if (t < .14) return cycle + .14/.62*(t/.14)**2;
    if (t < .62) return cycle + 1 - .48/.62*((.62-t)/.48)**2;
    return cycle+1;
  }
  // World positions in the camera frustum. The focal plane is at z = 1.
  const positions = [
    [.85,.39,1.06,4], [.13,.62,1.53,3], [.67,.17,2.95,0],
    [.36,.83,2.25,2], [.92,.78,3.55,3], [.19,.23,2.75,4],
    [.62,.66,3.8,1], [.46,.09,3.3,3], [.76,.88,1.98,0]
  ];
  const layer = document.createElement('canvas');
  const lens = layer.getContext('2d');
  function spawn(i) {
    const [x,y,z,kind] = positions[i];
    const form = forms[kind];
    const seed = Math.random()*Math.PI*2;
    const direction = .49 + .14*Math.sin(seed);
    return {
      form, seed, direction, heading:direction, turn:0,
      x:width*(x-.5)*z, y:height*(y-.5)*z, z,
      phase:Math.random(), period:form[7]*(.96+.24*Math.random()),
      stride:.45+.25*Math.random(), stretch:.84+.34*Math.random()
    };
  }
  function advance(j,dt) {
    const size = Math.min(150,width*.18,height*.2)*j.form[5];
    const prev = progress(j.phase);
    j.phase += dt/j.period*(1+.08*Math.sin(time*.35+j.seed));
    const flex = contraction(j.phase);
    const target = j.direction + .12*Math.sin(time*.14+j.seed) + .06*Math.sin(time*.31-j.seed);
    const turn = (target-j.heading)*dt*1.4*flex;
    j.heading += turn;
    j.turn += turn - dt*j.turn*.86;
    const travel = size*j.stride*(progress(j.phase)-prev);
    j.x += Math.sin(j.heading)*travel;
    j.y -= Math.cos(j.heading)*travel;
    j.z = Math.max(.88, Math.min(4.3,j.z + travel*.0017*Math.sin(j.seed+time*.073)));
    const zoom = 1/j.z;
    const cameraX = 10*Math.sin(time*.095);
    const cameraY = 6*Math.sin(time*.13);
    const pad = size*.85+12;
    if (j.y < -height*j.z/2-size*2.6-12 || j.x > width*j.z/2+size*1.9+12) {
      // Enter through the bottom or left, well clear of the other bells.
      const bottom = Math.random() < .75;
      let best = -1;
      for (let n=0;n<8;n++) {
        const x = bottom ? width*(Math.random()*.8-.48) : -width/2-pad*zoom;
        const y = bottom ? height/2+pad*zoom : height*(Math.random()*.72-.22);
        const gap = Math.min(...school.filter(k=>k!==j).map(k=>Math.hypot(k.x/k.z-x,k.y/k.z-y)));
        if (gap>best) {
          best=gap;
          j.x=x*j.z;
          j.y=y*j.z;
        }
      }
    }
    j.px = width/2+(j.x-cameraX)*zoom;
    j.py = height/2+(j.y-cameraY)*zoom;
    j.size = size*zoom;
  }
  function swim(j) {
    const [source,sx,sy,sw,sh,rim,,,color] = j.form;
    const texture = textures.get(source);
    if (!texture) return;
    const size = j.size;
    const length = size*sh/sw*j.stretch;
    const flex = contraction(j.phase);
    const range = Math.hypot(j.px/width-.5,j.py/height-.36);
    const exposure = (.39+.61*smooth(Math.min(1,range/.35)))*j.visibility;
    const light = .88*Math.exp(-.49*(j.z-.9))*exposure;
    const ctx = lens;
    const scale = Math.min(2,devicePixelRatio);
    const side = Math.ceil((length+size)*scale)*2;
    if (layer.width < side) layer.width = layer.height = side;
    ctx.clearRect(0,0,layer.width,layer.height);
    ctx.save();
    ctx.translate(side/2,side/2);
    ctx.scale(scale,scale);
    ctx.rotate(j.heading);
    const glow = ctx.createRadialGradient(0,0,0,0,0,size*.94);
    glow.addColorStop(0,color);
    glow.addColorStop(1,'transparent');
    ctx.globalAlpha = .13;
    ctx.fillStyle = glow;
    ctx.fillRect(-size,-size,2*size,2*size);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .9;
    const bell = length*rim;
    const wake = contraction(j.phase-.09);
    const strips = Math.max(48, Math.ceil(length));
    // The rim folds inward more than the crown. The wake propagates down the arms.
    const along = v => length*(v-rim*.5) + (Math.min(v/rim,1)-.32)*bell*.35*flex
      + Math.max(0,v-rim)*length*(wake*.11-.06*flex);
    for(let k=0;k<strips;k++) {
      const v = k/strips;
      const t = Math.max(0,(v-rim)/(1-rim));
      const fold = contraction(j.phase-.20*t);
      const edge = smooth(Math.min(1,v/rim));
      const w = size*(1.04-fold*(.13+.34*edge)*(1-.84*t));
      const bend = length*t*t*j.turn*.75 +
        size*t*(.025+.13*fold)*Math.sin(j.phase*6.283-t*5+j.seed);
      const y = along(v);
      ctx.drawImage(texture,sx,sy+v*sh,sw,sh/strips,bend-w/2,y,w,along((k+1)/strips)-y+.15);
    }
    ctx.restore();
    composite(j,side,scale,light);
  }
  function composite(j,side,scale,light) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = light;
    const blur = Math.max(0,j.z-1.3)*.46;
    if (blur>.15) ctx.filter = 'blur('+blur*scale+'px)';
    const span = side/scale;
    ctx.drawImage(layer,0,0,side,side,j.px-span/2,j.py-span/2,span,span);
    ctx.restore();
  }
  // Keep the cutout opaque. Only the water-facing highlights catch the lamp.
  const body = document.createElement('canvas');
  visitor.onload = () => {
    body.width=1536;
    body.height=1024;
    const brush=body.getContext('2d');
    brush.drawImage(visitor,0,0);
    const frame=brush.getImageData(0,0,1536,1024);
    const rgb=frame.data;
    for(let i=0;i<rgb.length;i+=4) {
      rgb[i]*=.35;
      rgb[i+1]*=.59;
      rgb[i+2]*=.79;
      rgb[i+3]=Math.min(255,rgb[i+3]*1.2);
    }
    brush.putImageData(frame,0,0);
  };
  const previewEncounter = new URLSearchParams(location.search).get('abyss');
  const inspect=previewEncounter==='3d';
  // Seconds of active viewing. Preview links skip the initial wait only.
  const firstEncounter=90, encounterPeriod=360;
  const departure=32, duration=departure+20;
  const startOffset=previewEncounter===null ? -firstEncounter : previewEncounter==='exit' ? departure-1 : 10;
  const moduleURL=new URL('./squid.js',document.currentScript.src);
  let loadStarted=false, model, failed=false;
  if(inspect){
    document.body.classList.add('model-preview');
    const back=document.createElement('a');
    back.className='model-back';
    back.href=location.pathname;
    back.textContent='← Home';
    document.body.append(back);
  }
  const ease = value=>smooth(Math.max(0,Math.min(1,value)));
  // Each stroke contributes its own distance. Most of it is covered just
  // after contraction, with a longer coast before the next refill.
  const strokes = [[0,.4],[4.1,.36],[8.6,.24],[departure,.23],[departure+4,.31],[departure+8.8,.28],[departure+13,.18]];
  function drive(t) {
    let load=0;
    for(const [start,weight] of strokes) {
      const s=t-start;
      if(s>-.7 && s<4)
        load+=Math.min(1,weight*3.8)*ease((s+.7)/1.45)*(1-ease((s-.75)/3.25));
    }
    return load;
  }
  // Trace the gaps between the ten limbs in source coordinates. Each
  // branch separates only once its contour clears its neighbour.
  const gaps=[
    [1080,195,1100,193,1180,110,1260,90,1340,99,1420,145,1470,190,1536,220],
    [1140,286,1180,230,1220,190,1340,169,1400,155,1470,190,1536,220],
    [1200,336,1260,295,1340,277,1400,302,1430,320,1536,301],
    [1180,441,1220,425,1300,380,1380,405,1430,452,1536,460],
    [1220,522,1280,505,1380,512,1440,560,1536,600],
    [1170,587,1260,596,1340,597,1430,665,1536,625],
    [1090,651,1180,685,1260,680,1320,683,1430,750,1536,748],
    [1040,714,1100,744,1180,764,1250,780,1320,815,1430,750,1536,748],
    [920,690,980,780,1100,845,1160,875,1210,922,1320,845,1430,750,1536,748]
  ];
  const cuts=[];
  for(let u=912;u<1536;u+=6) {
    const edges=[0];
    for(const path of gaps) {
      let k=2;
      while(u>path[k]) k+=2;
      const f=Math.max(0,(u-path[k-2])/(path[k]-path[k-2]));
      edges.push(Math.max(edges[edges.length-1],path[k-1]+f*(path[k+1]-path[k-1])));
    }
    edges.push(1024);
    cuts.push(edges);
  }
  function trailArms(t,stare) {
    const lengths=[1536,1314,1464,1512,1530,1434,1518,1314,1212,1506];
    const phases=[.2,2,4.2,1.3,5,3.7,.8,2.7,5.5,3];
    for(let i=0;i<10;i++) {
      const joint=Math.max(gaps[i-1]?.[0]||0,gaps[i]?.[0]||0);
      const side=i<4 ? -1 : 1;
      const phase=phases[i];
      let x=912;
      for(let j=0;j<cuts.length;j++) {
        const u=912+j*6, top=cuts[j][i], bottom=cuts[j][i+1];
        if(u>lengths[i]+6) break;
        const p=(u-912)/624, flex=ease((u-joint)/(lengths[i]-joint));
        const lag=t-p*1.24;
        const force=drive(lag);
        const fold=ease(p*1.55)*(.09+.39*force+.055*stare);
        const wake=p*48*(drive(lag-.68)-force);
        const curl=phase+t*(.69+i*.023)-p*5.4;
        const bend=flex*((31+26*(1-force))*Math.sin(curl)+
          side*38*(drive(lag-.8)-force)+22*Math.sin(curl*1.57));
        const step=6*(1+flex*(.32*force-.13+.21*Math.cos(curl)));
        // Preserve the thickness of free tips as the fan closes.
        const h=bottom-top, mid=(top+bottom)/2;
        const sy=1-fold*(1-flex);
        const y=468+(mid-468)*(1-fold)-h*sy/2+wake+bend;
        if(h>0) ctx.drawImage(body,u,top,6,h,x,y,step+.65,h*sy+.55);
        x+=step;
      }
    }
  }
  function encounter() {
    const clock=time+startOffset;
    if(clock>=-20 && !loadStarted){
      loadStarted=true;
      import(moduleURL.href).then(({squid})=>{
        model=squid(ocean,inspect,gaze,drive,()=>{ if(paused)draw(); },duration);
        // Screen the jellyfish against the reef underneath the opaque visitor.
        canvas.className='ocean-glow';
        draw();
      }).catch(error=>{
        console.warn('3D encounter unavailable',error);
        failed=true;
        if(inspect) document.querySelector('.model-back').textContent='← Home · 3D unavailable';
        else visitor.src=visitorURL;
      });
    }
    const t=inspect?time+1:clock%encounterPeriod;
    if(!model && (!failed || body.width!==1536))return;
    if(!inspect && (t<0||t>duration)){
      if(model)model(t,width,height);
      return;
    }
    const stare=ease((t-10)/3)*(1-ease((t-departure)/3));
    const closing=ease((t-17)/6)*(1-ease((t-departure)/3));
    let approach=0, leave=0;
    for(const [start,weight] of strokes) {
      const s=t-start;
      const travel=weight*(.64*ease(s/2.05)+.36*ease(s/4.6));
      if(start<departure) approach+=travel;
      else leave+=travel;
    }
    if(model)return model(t,width,height,approach,leave,stare,closing);
    const unit=Math.max(width*1.12,height*1.24)/1536;
    const scale=unit*(.76+.49*approach+.19*stare+.2*closing-.65*leave);
    const eyeX=width*(width<800 ? .59 : .61);
    const jet=drive(t);
    const x=eyeX+(width+850*unit-eyeX)*(1-approach)-(eyeX+840*unit)*leave;
    const y=height*(.56-.08*approach+.12*leave)+unit*(21*jet+8*Math.sin(t*.52));
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.08-.16*approach+.075*jet+.024*Math.sin(t*.42));
    ctx.scale(scale,scale);
    ctx.translate(-839,-453);
    // Fin undulation travels along the mantle. The eye socket stays rigid.
    for(let u=0;u<912;u+=4) {
      const fin=ease((510-u)/410);
      const mantle=ease((760-u)/240);
      const wave=t*1.32+u*.009+jet;
      const lift=fin*46*Math.sin(wave);
      const squeeze=1+fin*.21*Math.sin(wave+.9)+mantle*(.04-.21*jet);
      const center=468+lift;
      ctx.drawImage(body,u,0,4,1024,u,center-468*squeeze,4.55,1024*squeeze);
    }
    trailArms(t,stare);
    ctx.beginPath();
    ctx.ellipse(839,453,57,52,0,0,Math.PI*2);
    ctx.clip();
    const dx=-11*(1-stare)+gaze.x*15*stare;
    const dy=5*(1-stare)+gaze.y*13*stare;
    ctx.drawImage(body,760,376,160,156,760+dx,376+dy,160,156);
    const glint=ctx.createRadialGradient(843+dx,424+dy,0,843+dx,424+dy,23);
    glint.addColorStop(0,'rgba(210,245,255,'+stare+')');
    glint.addColorStop(1,'transparent');
    ctx.fillStyle=glint;
    ctx.fillRect(798,390,90,80);
    ctx.restore();
  }
  function draw(dt=0) {
    sway();
    const follow=1-Math.exp(-dt*5);
    gaze.x+=(targetGaze.x-gaze.x)*follow;
    gaze.y+=(targetGaze.y-gaze.y)*follow;
    ctx.clearRect(0,0,width,height);
    for (const [x,y,z] of dust) {
      ctx.fillStyle = 'rgba(99,161,225,' + (.05 + .25*z*z) + ')';
      ctx.beginPath();
      ctx.arc(x*width-10*z*Math.sin(time*.095),y*height-6*z*Math.sin(time*.13),.25+.95*z*z,0,Math.PI*2);
      ctx.fill();
    }
    if(inspect)return encounter();
    for (const j of school) advance(j,dt);
    const ordered = [...school].sort((a,b)=>b.z-a.z);
    for (const j of ordered) {
      j.visibility = 1;
      for (const other of school) {
        if (other.z >= j.z) continue;
        const separation = Math.hypot(j.px-other.px,j.py-other.py)/(j.size+other.size);
        j.visibility *= smooth(Math.min(1,Math.max(0,(separation-.42)/.58)));
      }
      swim(j);
    }
    encounter();
  }
  function tick(now) {
    if (now-last >= 32) {
      const dt = last ? Math.min((now-last)/1000,.25) : 0;
      time += dt;
      last = now;
      draw(dt);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    button.textContent = paused ? '▶' : 'Ⅱ';
    button.title = paused ? 'Play ocean animation' : 'Pause ocean animation';
    button.setAttribute('aria-label',button.title);
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    for (const jelly of school) {
      jelly.x *= innerWidth/width;
      jelly.y *= innerHeight/height;
    }
    width = innerWidth;
    height = innerHeight;
    const count = Math.min(positions.length,Math.max(5,Math.round(width/180)));
    school.length = Math.min(count,school.length);
    while (school.length<count) school.push(spawn(school.length));
    const scale = Math.min(devicePixelRatio,2,Math.sqrt(4600000/(width*height)));
    canvas.width = width*scale;
    canvas.height = height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    draw();
  }
  button.onclick = () => { paused = !paused; sync(); };
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  addEventListener('resize',resize);
  for (const source of [image,atlas]) {
    if (source.naturalWidth) prepare(source);
    else source.onload = () => prepare(source);
  }
  resize();
  sync();
})();
