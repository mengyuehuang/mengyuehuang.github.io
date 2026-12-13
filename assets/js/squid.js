import * as T from './vendor/three.module.min.js';

const {sin,cos,PI,pow}=Math, V=T.Vector3;
const ease=x=>T.MathUtils.smoothstep(x,0,1);
const axis=new V(0,1,0);
export function squid(layer,inspect,gaze,stroke,redrawPaused,duration) {
  const drive=t=>stroke(inspect ? (t+duration)%duration : t);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const view=renderer.domElement;
  layer.append(view);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.1,100);
  const animal=new T.Group();
  scene.add(animal);
  const light=(color,power,x,y,z)=>{
    const l=new T.DirectionalLight(color,power);
    l.position.set(x,y,z);
    scene.add(l);
  };
  scene.fog=new T.FogExp2(0x03101f,.027);
  light(0xb6dcff,2.65,3,6,2);
  light(0x528ccd,1.65,1,3,-4);
  light(0x376087,.42,-1,-3,1);
  scene.add(new T.HemisphereLight(0x7baddc,0x152945,.32));
  const lamp=new T.SpotLight(0x9dccff,48,15,.47,.95);
  lamp.position.set(3.8,5.5,3.7);
  lamp.target.position.set(-.4,0,0);
  scene.add(lamp.target);
  scene.add(lamp);
  // Multiscale chromatophore mottling, shared by skin colour and relief.
  const size=512, data=new Uint8Array(size*size*4);
  let seed=781;
  const noise=Float32Array.from({length:size*size},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296-.5;
  });
  function field(x,y,n){
    const sample=(i,j)=>noise[(i%n)*size+j%n];
    const a=x*n/size,b=y*n/size,i=Math.floor(a),j=Math.floor(b);
    const f=ease(a-i),g=ease(b-j);
    return (sample(i,j)*(1-f)+sample(i+1,j)*f)*(1-g)
      +(sample(i,j+1)*(1-f)+sample(i+1,j+1)*f)*g;
  }
  for(let i=0;i<noise.length;i++){
    const x=i%size,y=Math.floor(i/size);
    const v=T.MathUtils.clamp(118+145*field(x,y,12)+138*field(x,y,57)+131*field(x,y,167)+90*noise[i],9,255);
    data.set([v,v,v,255],i*4);
  }
  const map=new T.DataTexture(data,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const skin=new T.MeshStandardMaterial({color:0x465664,map,bumpMap:map,bumpScale:.042,roughness:.61,side:T.DoubleSide});
  const cups=new T.MeshStandardMaterial({color:0x839095,roughness:.54});
  // One continuous corneal surface. Move the pigment instead of rotating
  // overlapping shells through the fixed eye socket.
  const pupilOffset=new T.Vector2();
  const cornea=new T.MeshStandardMaterial({color:0x9b967f,roughness:.245,map});
  cornea.onBeforeCompile=shader=>{
    shader.uniforms.pupilOffset={value:pupilOffset};
    shader.vertexShader='varying vec3 globe;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nglobe=position;');
    shader.fragmentShader='varying vec3 globe; uniform vec2 pupilOffset;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 p=(globe.xy-pupilOffset)/vec2(.68,.555);
        float d=length(p);
        float angle=atan(p.y,p.x);
        float fibers=.86+.09*sin(91.*angle+4.*d)+.05*cos(157.*angle-7.*d);
        float rim=smoothstep(.75,1.,length(globe.xy));
        vec3 pigment=diffuseColor.rgb*fibers*(1.-.91*rim);
        diffuseColor.rgb=mix(vec3(.0004,.001,.0018),pigment,smoothstep(.985,1.02,d));
      `);
  };
  function mesh(geo,mat=skin,parent=animal){
    const m=new T.Mesh(geo,mat);
    parent.add(m);
    return m;
  }
  function oval(parent,mat,x,y,z,a,b,c){
    const m=mesh(new T.SphereGeometry(1,40,28),mat,parent);
    m.position.set(x,y,z); m.scale.set(a,b,c);
    return m;
  }
  function shell(points){
    const path=new T.CatmullRomCurve3(points.map(([x,r])=>new V(r,x,0)));
    const geo=new T.LatheGeometry(path.getPoints(120),128);
    geo.rotateZ(-PI/2);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),a=i%121,b=i/121|0;
      const fold=.012*sin(9*x+5*sin(b*.245))+.008*cos(2*a+.5*sin(b*.54))
        +.031*sin(28*x+.62*sin(b*.54))*Math.exp(-9*(x+.77)**2);
      p.setY(i,p.getY(i)*(1+fold));
      p.setZ(i,p.getZ(i)*(1+fold));
    }
    geo.computeVertexNormals();
    return mesh(geo);
  }
  const mantle=shell([[-4.65,0],[-4.4,.22],[-3.5,.53],[-2.1,.81],[-1.12,.86],[-.73,.79],[-.66,.82],[-.61,.78],[-.72,0]]);
  // Wrap just the scarred flank of the original artwork around the mantle.
  // Map dark ventral and pale dorsal skin to the same landmarks on both sides.
  const scar=new T.TextureLoader().load(new URL('../pngs/colossal.png',import.meta.url).href,redrawPaused);
  scar.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  mantle.material=skin.clone();
  mantle.material.color.set(0x668397);
  mantle.material.map=mantle.material.bumpMap=scar;
  mantle.material.bumpScale=.052;
  // Irregular pale ridges and recessed centres in mantle-local coordinates.
  // Apply relief before the mantle contracts, so the scars move with the skin.
  mantle.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 flank;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nflank=position;');
    shader.fragmentShader=`
      varying vec3 flank;
      float wound(vec2 p,float slope,float len,float width) {
        float taper=1.-smoothstep(.2,len,abs(p.y));
        float d=p.x-p.y*slope+.016*sin(p.y*21.)+.005*sin(76.*p.y+4.);
        return d/(width*max(.001,taper));
      }
      `+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 f=flank.xy;
        float s=min(abs(wound(f-vec2(-2.35,.27),.84,.53,.029)),
                    abs(wound(f-vec2(-2.19,.32),.71,.35,.014)));
        s=min(s,abs(wound(f-vec2(-1.28,.53),.54,.38,.021)));
        s=min(s,abs(wound(f-vec2(-3.05,.13),-.46,.26,.012)));
        float edge=1.-smoothstep(.32,1.54,abs(s-.85));
        float pit=1.-smoothstep(.05,.63,s);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.46,.43),edge*.68);
        diffuseColor.rgb*=1.-.89*pit;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=perturbNormalArb(-vViewPosition,normal,vec2(dFdx(edge-pit),dFdy(edge-pit))*.013,faceDirection);
      `);
  };
  const {position:vertices,uv}=mantle.geometry.attributes;
  for(let i=0;i<vertices.count;i++){
    const u=ease((vertices.getX(i)+4.72)/4.21);
    const v=sin(2*PI*Math.floor(i/121)/128);
    uv.setXY(i,(88+609*u)/1536,1-(488-9*u+v*(31+108*Math.sqrt(u)))/1024);
  }
  shell([[-1,0],[-.86,.58],[-.43,.75],[.04,.78],[.55,.61],[.86,.43],[.94,0]]);
  oval(animal,skin,-.38,-.64,0,.52,.21,.24);
  for(const side of [-1,1]){
    const socket=new T.Group(); animal.add(socket);
    socket.position.set(.08,.04,side*.61);
    socket.rotation.y=side===1?.24:PI-.24;
    socket.scale.set(.96,.78,.89);
    oval(socket,skin,0,0,0,.57,.54,.26);
    const globe=mesh(new T.SphereGeometry(1,80,56),cornea,socket);
    globe.position.z=.105;
    globe.scale.set(.405,.38,.267);
    const ring=mesh(new T.TorusGeometry(.394,.072,18,72),skin,socket);
    ring.scale.y=.9; ring.position.z=.161;
    const brow=oval(socket,skin,-.04,.302,.143,.53,.151,.157);
    brow.scale.set(.45,.123,.125);
    brow.rotation.z=-side*.15;
    const lower=oval(socket,skin,.004,-.317,.131,.45,.101,.136);
    lower.scale.set(.394,.095,.11);
    lower.rotation.z=side*.09;
  }
  // Undulating lateral fins anchored along the mantle.
  const fins=[-1,1].map(side=>{
    const geo=new T.PlaneGeometry(1,1,44,12);
    const fin=mesh(geo); fin.frustumCulled=false;
    return t=>{
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=(i%45)/44,v=Math.floor(i/45)/12;
        const span=pow(sin(PI*u),.82)*(1.85-u*.94);
        const w=sin(1.8*t+5*u+1.7*v);
        p.setXYZ(i,-4.61+2.52*u-.56*v*span,side*(.66*u+v*span*(1+.14*w)),v*span*(.43*w-.28));
      }
      p.needsUpdate=true; geo.computeVertexNormals();
    };
  });
  // UVs stay in muscle coordinates while the tube bends. Shallow cross-folds
  // break up the highlights independently of the pigment underneath.
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const pigment=new Uint8Array(256*1024*4), relief=new Uint8Array(pigment.length);
  for(let i=0;i<256*1024;i++){
    const x=2*(i%256),y=i>>8;
    const granules=field(x,y,94),grain=random()-.5;
    const patch=field(x,y,14), warp=field(x,y,6);
    const crease=pow(.5+.5*cos(y*PI/8+warp*9+patch*4+granules),6);
    const vein=pow(.5+.5*sin(x*PI/16+warp*5+patch),4);
    const spot=ease((granules+.23*grain-.18)*4);
    const tone=T.MathUtils.clamp(108+155*patch+93*warp+83*grain-57*crease+35*vein+95*spot,6,255);
    const height=T.MathUtils.clamp(130+45*patch+27*grain-65*crease+18*vein+48*spot,0,255);
    pigment.set([tone,tone,tone,255],4*i);
    relief.set([height,height,height,255],4*i);
  }
  function detail(bytes){
    const tex=new T.DataTexture(bytes,256,1024);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.magFilter=T.LinearFilter;
    tex.minFilter=T.LinearMipmapLinearFilter;
    tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate=true;
    return tex;
  }
  const armSkin=new T.MeshStandardMaterial({color:0x647886,map:detail(pigment),
    bumpMap:detail(relief),bumpScale:.012,roughness:.79,side:T.DoubleSide,vertexColors:true});
  const segments=112, sides=24;
  const suckers=new T.InstancedMesh(new T.TorusGeometry(1,.45,7,12).rotateX(-PI/2),cups,480);
  suckers.frustumCulled=false; animal.add(suckers);
  // A recurved, tapered hook in the moving tangent frame of each arm.
  const barb=new T.PlaneGeometry(1,1,10,14);
  const bp=barb.attributes.position, horn=[];
  for(let i=0;i<bp.count;i++){
    const u=Math.floor(i/11)/14, a=(i%11)*PI/5;
    const theta=u*2.36, r=.265*pow(1-u,.83);
    const curve=.76+r*cos(a);
    bp.setXYZ(i,curve*cos(theta)-.76,curve*sin(theta)+u*.33,r*sin(a));
    const tint=.18+.82*ease(u*2.2)-.36*ease((u-.73)/.27);
    horn.push(tint,tint*.95,tint*.83);
  }
  barb.setAttribute('color',new T.Float32BufferAttribute(horn,3));
  barb.computeVertexNormals();
  const hooks=new T.InstancedMesh(barb,new T.MeshStandardMaterial({
    color:0xcabc9d,vertexColors:true,roughness:.55,side:T.DoubleSide
  }),120);
  hooks.frustumCulled=false; animal.add(hooks);
  const basis=new T.Matrix4(), inward=new V(), across=new V();
  const stamp=new T.Object3D();
  let count,hookCount;
  function arm(index){
    const long=index===0||index===5;
    const length=long?5.45:3.05+.94*cos(index*3.7)**2;
    const angle=(index+.31)*PI/5;
    const phase=index*2.38;
    const geo=new T.PlaneGeometry(1,1,sides,segments);
    const limb=mesh(geo,armSkin); limb.frustumCulled=false;
    const pos=geo.attributes.position;
    const ridges=[],colors=[],barbs=new Map(),pads=[];
    // Fix asymmetry at creation so no imperfections shimmer between frames.
    for(let j=0;j<=segments;j++){
      const u=j/segments;
      for(let k=0;k<=sides;k++){
        const a=k*2*PI/sides;
        const i=j*(sides+1)+k;
        const groove=sin(1.42*j+2*sin(a*3+u*8)+phase+1.7*sin(.44*j+phase)+.85*cos(5*a-.28*j))
          *(.5+.32*sin(25*u+phase)+.17*cos(4*a+phase));
        const rib=cos(7*a+2*sin(11*u+phase));
        const lip=pow(Math.max(0,-cos(a)),5);
        ridges.push(1+.034*groove+.04*rib+.054*sin(23*u+phase)+.12*lip);
        const shade=(.74+.14*groove+.11*rib+.36*lip)*(.67+.33*ease(u*6));
        colors.push(shade*(1+.32*lip),shade,shade*(1-.17*lip));
        geo.attributes.uv.setXY(i,k/sides+.06*sin(11*u+phase),u*(long?1.78:1.21)+index*.39);
      }
      pads.push([random(),random(),random(),random()]);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    for(let j=long?78+index%3:24+index;j<(long?110:92);j+=long?3+Math.floor(random()*4):6+Math.floor(random()*6)){
      barbs.set(j,{roll:(random()-.5)*1.14,lean:(random()-.5)*.78,
        width:.62+random()*.62,size:(random()<.16?.42:.78)+random()*.46,tone:.58+random()*.42});
    }
    const center=new V(), tangent=new V(), normal=new V(), binormal=new V(), radial=new V();
    return (t,stare)=>{
      center.set(.51,.41*cos(angle),.41*sin(angle));
      for(let j=0;j<=segments;j++){
        const u=j/segments, delayed=t-u*length*.31;
        const thrust=drive(delayed);
        const yaw=angle+.21*sin(phase+t*.62-3*u)+u*.32*sin(t*.85+phase-4*u);
        radial.set(0,cos(yaw),sin(yaw));
        // Integrate unit tangents to keep length constant while the tip curls.
        const flare=(long?1.04:.72)+.21*cos(phase)+.14*stare;
        const bend=(flare*cos(u*2.25)+.48*sin(phase+t*.89-6*u)*u)*(1-.77*thrust)
          +ease((u-.64)/.36)*(1-.68*thrust)*(1.27*sin(t*.72+phase)-.92)
          +.23*(drive(delayed-.65)-thrust);
        tangent.copy(radial).multiplyScalar(sin(bend)); tangent.x=cos(bend);
        if(j) center.addScaledVector(tangent,length/segments);
        binormal.set(0,-sin(yaw),cos(yaw));
        normal.crossVectors(binormal,tangent);
        const r=((long?.17:.232)*pow(1-u,.78)+.009+
          (long?.22*pow(sin(PI*ease((u-.65)/.35)),.68):0))*(j===segments?.1:1);
        for(let k=0;k<=sides;k++){
          const radius=r*ridges[j*(sides+1)+k];
          const a=k*2*PI/sides, b=cos(a)*radius,c=sin(a)*radius*(1+.15*sin(phase+7*u));
          pos.setXYZ(j*(sides+1)+k,center.x+b*normal.x,center.y+b*normal.y+c*binormal.y,center.z+b*normal.z+c*binormal.z);
        }
        const hook=barbs.get(j);
        if(hook){
          const twist=.44*sin(phase+u*9+t*.48)+hook.roll;
          inward.copy(normal).multiplyScalar(-cos(twist)).addScaledVector(binormal,sin(twist));
          across.crossVectors(tangent,inward);
          basis.makeBasis(tangent,inward,across);
          stamp.position.copy(center).addScaledVector(inward,.84*r);
          stamp.quaternion.setFromRotationMatrix(basis);
          stamp.rotateZ(hook.lean);
          const size=hook.size*(long?.09+.26*sin(PI*(j-77)/34):r*.92);
          stamp.scale.set(size*hook.width,size,size*hook.width);
          stamp.updateMatrix();
          if(!colorsReady)hooks.setColorAt(hookCount,new T.Color().setScalar(hook.tone));
          hooks.setMatrixAt(hookCount++,stamp.matrix);
        }
        if(j>8 && j<108 && j%4===0 && (!long||u>.72)){
          const [a,b,c,d]=pads[j];
          for(const sign of [-1,1]){
            stamp.position.copy(center).addScaledVector(normal,-1.015*r)
              .addScaledVector(binormal,sign*(.26+.16*a)*r).addScaledVector(tangent,sign*(b-.24)*.068);
            stamp.quaternion.setFromUnitVectors(axis,normal);
            stamp.rotateX(sign*.29);
            const width=r*(.19+.16*(sign>0?c:d));
            stamp.scale.set(width,width*.84,width*1.13); stamp.updateMatrix();
            suckers.setMatrixAt(count++,stamp.matrix);
          }
        }
      }
      pos.needsUpdate=true; geo.computeVertexNormals();
    };
  }
  const arms=Array.from({length:10},(_,i)=>arm(i));
  let yaw=0,pitch=0,drag=null,zoom=1.25,colorsReady=false;
  if(inspect){
    const toggle=document.createElement('button');
    toggle.className='model-frame';
    toggle.textContent='Full view';
    document.body.append(toggle);
    toggle.onclick=()=>{
      zoom=zoom===1?1.85:zoom===1.85?1.25:1;
      toggle.textContent=zoom===1?'Close-up':zoom===1.85?'Medium view':'Full view';
      redrawPaused();
    };
    view.style.cssText='pointer-events:auto;touch-action:none;cursor:grab';
    view.onpointerdown=e=>{
      view.setPointerCapture(e.pointerId);
      drag=[e.clientX,e.clientY,yaw,pitch];
    };
    view.onpointermove=e=>{
      if(!drag)return;
      yaw=drag[2]+(e.clientX-drag[0])*.009;
      pitch=drag[3]+(e.clientY-drag[1])*.009;
      redrawPaused();
    };
    view.onlostpointercapture=()=>drag=null;
  }
  let w,h;
  return (t,width,height,approach,leave,stare,closing)=>{
    view.hidden=!inspect && (t<0||t>duration);
    if(view.hidden)return;
    if(width!==w||height!==h){
      w=width;h=height;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/w/h)));
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    const jet=drive(t);
    const distance=inspect?Math.max(11,19.5/camera.aspect)/zoom:Math.min(19,13/camera.aspect);
    camera.position.z=distance;
    scene.fog.density=(inspect?.31:.39)/distance;
    if(inspect){
      animal.position.set(.18*sin(t*.8)-(zoom>1.5?1.97:.45),.23*sin(t*.66),0);
      animal.rotation.set(pitch+.18*sin(t*.53),yaw-.49*sin(.35*t+.5),.13*sin(t*.57)-.085,'YXZ');
    }else{
      const span=distance*camera.aspect*.344;
      const drift=1-.91*stare;
      const push=Math.min(distance*.071,Math.max(0,distance*.454-3.5))*closing;
      animal.position.set((span*1.65+6)*(1-approach)+span*(.205-.045*closing)-(span*2+9)*leave,
        .27*sin(t*.55)*drift-.14*jet-.17*stare,distance*(.37*approach+.176*stare-.57*leave)-2*(1-approach)+push);
      animal.rotation.set(.19*sin(t*.5)*drift,.46*(1-approach)-.35*stare-.58*leave+.1*sin(t*.65)*drift,.09*sin(t*.51)*drift-.09*jet);
    }
    mantle.scale.y=mantle.scale.z=1.04-.19*jet;
    // Catch the lens before the body settles, then hold through the first escape stroke.
    const lock=inspect?0:ease((t-11.4)/.52)*(1-ease((t-duration+19)/1.4));
    pupilOffset.set(gaze.x*.29-.025*lock+.15*stare*(1-lock),-gaze.y*.32+.03*lock)
      .clampLength(0,.185);
    count=hookCount=0;
    for(const move of fins)move(t);
    for(const move of arms)move(t,stare);
    suckers.count=count;
    suckers.instanceMatrix.needsUpdate=true;
    hooks.count=hookCount;
    colorsReady=true;
    hooks.instanceMatrix.needsUpdate=true;
    renderer.render(scene,camera);
  };
}
