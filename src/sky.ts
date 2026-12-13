import * as T from 'three'
export const palettes = [
  [
    '#643f76',
    '#ff8562',
    '#ffe59a',
    '#ffcc82',
    '#ffdca6',
    '#eb9352',
    '#94454c',
    '#472e4a',
    '#ffdc53',
  ],
  [
    '#100e36',
    '#484296',
    '#6bf2ed',
    '#7975cf',
    '#9885ce',
    '#377b9c',
    '#284775',
    '#191537',
    '#43ffce',
  ],
  [
    '#532451',
    '#ef4142',
    '#ffbb65',
    '#f98954',
    '#ffb873',
    '#cd4a32',
    '#87253b',
    '#40192e',
    '#ffb32e',
  ],
].map((p) => p.map((c) => new T.Color(c)))
export const colors = palettes[0].map((c) => c.clone())
export const time = { value: 0 },
  forest = { value: 0 }
export const duneSky = { value: 0 }
export function sky() {
  const mesh = new T.Mesh(
    new T.SphereGeometry(420, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { col: { value: colors }, clock: time, night: forest, descent: duneSky },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec3 v;uniform vec3 col[9];uniform float clock,night,descent;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){return noise(p)*.54+noise(p*2.2)*.25+noise(p*5.)*.13+noise(p*13.)*.08;}
 void main(){
 vec3 d=normalize(v);vec2 p=d.xy/max(.2,-d.z);
 p.y+=descent*.11;float h=d.y+descent*.11;
 vec3 c=mix(col[2],col[1],smoothstep(.01,.33,h));c=mix(c,col[0],smoothstep(.22,.76,h));
 float r=length(p-vec2(.32,.21));
 vec3 sun=mix(vec3(1.,.73,.26),vec3(.28,.98,1.),night);
 c+=sun*(.31*exp(-4.*r)+.65*exp(-14.*r));
 c=mix(c,sun*1.65+.36,1.-smoothstep(.103,.105,r));
 float cloud=fb(p*vec2(3.,23.)+vec2(clock*.012,4.));
 c=mix(c,col[2]*1.2,smoothstep(.57,.77,cloud)*.43);
 vec2 star=p*142.;c+=step(.993,hash(floor(star)))*(1.-smoothstep(.0,.19,length(fract(star)-.5)))*(.35+night);
 for(int i=0;i<4;i++){
 float k=float(i);
 float x=p.x*4.+k*13.;
 float ridge=fb(vec2(x,12.))+noise(vec2(x*23.,k))*.055;
 float y=(ridge-.42)*.43+.126-k*.056+.10*abs(p.x)-.10*exp(-6.*abs(p.x-.27));
 vec3 rock=mix(col[3],col[7],.14+k*.20);
 if(p.y<y)c=mix(rock,col[3],clamp((y-p.y)*3.,0.,.66));
 }
 // A loose flock on the thermals
 for(int i=0;i<9;i++){
 float j=float(i);vec2 b=p-vec2(.055+.037*j+.055*sin(clock*.11+j),.27+.043*sin(j*4.+clock*.17));
 float w=abs(b.x);float a=.011+.006*sin(j*2.);
 if(w<a&&abs(b.y-w*(.38+.38*sin(clock*3.+j))+.002*sin(w*330.))<.0018*(1.-w/a)) c*=.24;
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  mesh.renderOrder = 9
  return mesh
}
