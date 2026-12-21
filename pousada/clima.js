import * as T from './three.js'
export const motion=matchMedia('(prefers-reduced-motion:reduce)')
export const clock={value:0},period={value:0}
export async function environment(scene){
 const res=await fetch('./luz.f16')
 if(!res.ok)throw Error('Panorama indisponível')
 const env=new T.DataTexture(new Uint16Array(await res.arrayBuffer()),256,128,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping
 env.needsUpdate=true
 scene.environment=env
}
export function fabric(mat,strength=.045,leaf=false){
 mat.onBeforeCompile=s=>{
 s.uniforms.t=clock
 s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.z+=${strength}*${leaf?'uv.y':'(1.-uv.y)'}*(sin(t*1.3+position.x*2.+position.z)+.36*sin(t*2.2+position.y*3.));`)
 }
 mat.customProgramCacheKey=()=>String(strength)+leaf
 return mat
}
export function outdoors(scene,renderer){
 const key=new T.DirectionalLight(0xffdfb0,3)
 key.castShadow=true
 const size=innerWidth<760||navigator.deviceMemory<4?1024:2048
 key.shadow.mapSize.set(size,size)
 Object.assign(key.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.5,far:58})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00023;key.shadow.normalBias=.016
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const hemi=new T.HemisphereLight(0xfff6dc,0xc1a88b,.88)
 scene.add(key,hemi)
 scene.fog=new T.FogExp2(0xffedcc,.016)
 const sky=new T.Mesh(new T.SphereGeometry(170,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{t:clock,n:period,sun:{value:key.position}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float t,n;uniform vec3 sun;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 void main(){vec3 d=normalize(dir);
 float h=smoothstep(-.02,.74,d.y),g=max(0.,dot(d,normalize(sun)));
 float sunset=sin(n*3.14159);
 vec3 horizon=mix(vec3(1.7,1.24,.82),vec3(.019,.046,.097),n)+sunset*vec3(.82,.07,-.12);
 vec3 top=mix(vec3(.065,.36,.69),vec3(.002,.004,.02),n);
 vec3 color=mix(horizon,top,sqrt(h));
 vec2 p=d.xz/(.16+max(d.y,0.))*2.+vec2(t*.009,0.);
 float fog=noise(p)*.56+noise(p*2.2)*.25+noise(p*5.)*.13+noise(p*12.)*.06;
 color=mix(color,horizon,smoothstep(.53,.79,fog)*.65);
 color+=vec3(1.,.65,.27)*(pow(g,23.)*.9+pow(g,1000.)*7.)*(1.-n);
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 const day=new T.Color(0xffe0ae),dusk=new T.Color(0xff9b50),blue=new T.Color(0x91b6ff)
 let last=-10
 return (n,time,camera)=>{
 period.value=n;clock.value=motion.matches?0:time
 sky.position.copy(camera.position)
 const evening=Math.sin(n*Math.PI)
 key.position.set(-11+17*n,11-8*evening,9+5*n)
 key.color.copy(day).lerp(dusk,evening).lerp(blue,n**4)
 key.intensity=3.5-3.33*n
 hemi.intensity=.52-.39*n;hemi.color.set(0xfff6dc).lerp(blue,n)
 scene.environmentIntensity=.42-.37*n
 scene.fog.color.set(0xf9e3bc).lerp(new T.Color(0x192b4d),n)
 if(Math.abs(last-n)>.021||((n===1||n===0)&&last!==n)){
 renderer.shadowMap.needsUpdate=true;last=n
 }
 }
}
export function water(){
 const mat=new T.MeshPhysicalMaterial({color:0x40c9c7,roughness:.13,metalness:.16,transparent:true,opacity:.79,clearcoat:1,ior:1.33})
 mat.onBeforeCompile=s=>{
 s.uniforms.uTime=clock
 s.fragmentShader='uniform float uTime;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec2 p=vViewPosition.xy;float a=uTime*.85;
 vec3 world=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 p=world.xz;
 float ripple=sin(p.x*7.+p.y*3.+a)+.63*sin(p.x*15.-p.y*8.-a)+.3*cos(p.y*23.+sin(p.x*12.)+a);
 normal=normalize(normal+mat3(viewMatrix)*vec3(.042*ripple,0.,.08*cos(11.*p.y+ripple-a)));
 diffuseColor.rgb+=.09*pow(abs(sin(p.x*5.+ripple)*cos(p.y*4.+ripple)),6.);`)
 }
 return mat
}
