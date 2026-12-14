import * as T from 'three'
export const palettes = [
  [
    '#855679',
    '#ffac6b',
    '#fff0b3',
    '#ffce8b',
    '#efa760',
    '#df8447',
    '#944438',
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
  [
    '#0d244c',
    '#4474b0',
    '#bfeffc',
    '#accef0',
    '#d7efff',
    '#a4c7ea',
    '#487ab2',
    '#222d59',
    '#69fff1',
  ],
  [
    '#0e0833',
    '#2c195f',
    '#e29aea',
    '#8270c9',
    '#8d7bbc',
    '#584582',
    '#392260',
    '#211535',
    '#f9bfff',
  ],
  [
    '#2c699d',
    '#69c1d4',
    '#fff7c4',
    '#b4e6ef',
    '#fae9c1',
    '#5abaca',
    '#257c99',
    '#185675',
    '#9efffe',
  ],
].map((p) => p.map((c) => new T.Color(c)))
export const colors = palettes[0].map((c) => c.clone())
export const time = { value: 0 },
  forest = { value: 0 }
export const ice = { value: 0 },
  cosmos = { value: 0 }
export const storm = { value: 0 }
export const duneSky = { value: 0 }
export function sky() {
  const mesh = new T.Mesh(
    new T.SphereGeometry(420, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        col: { value: colors },
        clock: time,
        night: forest,
        descent: duneSky,
        ice,
        storm,
        cosmos,
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
 varying vec3 v;uniform vec3 col[9];uniform float clock,night,descent,ice,cosmos,storm;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){return noise(p)*.54+noise(p*2.2)*.25+noise(p*5.)*.13+noise(p*13.)*.08;}
 void main(){
 vec3 d=normalize(v);vec2 p=d.xy/max(.2,-d.z);
 p.y+=descent*.11;float h=d.y+descent*.11;
 vec3 c=mix(col[2],col[1],smoothstep(.01,.33,h));c=mix(c,col[0],smoothstep(.22,.76,h));
 float r=length(p-vec2(.32,.21));
 if(ice>.001){
 float curtain=.16+.066*sin(p.x*6.+clock*.18)+.038*cos(p.x*12.-clock*.24);
 float rays=.43+.57*noise(vec2(103.*p.x,clock*.33));
 c+=ice*vec3(.07,.64,.43)*rays*exp(-abs(p.y-curtain)*13.);
 }
 vec3 sun=mix(vec3(1.,.73,.26),vec3(.28,.98,1.),max(ice,night));
 c+=sun*(.42*exp(-4.*r)+.85*exp(-13.*r));
 c=mix(c,sun*1.65+.36,1.-smoothstep(.103,.105,r));
 if(cosmos>.0){
 vec3 space=mix(vec3(.37,.16,.68),vec3(.018,.007,.065),smoothstep(-.17,.36,p.y));
 vec2 q=p-vec2(.24,.205);
 float R=length(q);
 vec3 body=mix(vec3(.16,.045,.34),vec3(1.,.47,.64),smoothstep(-.15,.21,q.x+q.y*.64+.023*sin(q.y*132.+q.x*20.)));
 space+=vec3(.36,.21,.61)*exp(-abs(R-.177)*33.);
 space=mix(space,body,1.-smoothstep(.171,.174,R));
 float ring=length(vec2(q.x,(q.y-.24*q.x)*5.));
 if((R>.173||q.y<q.x*.24)&&ring>.222&&ring<.331)space+=vec3(1.,.65,.41)*(.5+.24*sin(159.*ring));
 c=mix(c,space,cosmos);
 }
 if(storm>0.){
 float dust=fb(p*vec2(5.,10.)+vec2(clock*.44,clock*.1));
 c=mix(c,vec3(.14,.038,.068),storm*smoothstep(.25,.72,dust));
 }
 float cloud=fb(p*vec2(3.,23.)+vec2(clock*.012,4.));
 c=mix(c,col[2]*1.2,smoothstep(.57,.77,cloud)*.43);
 vec2 star=p*142.;c+=step(.993-.043*cosmos-.039*night,hash(floor(star)))*(1.-smoothstep(.0,.19,length(fract(star)-.5)))*(.35+night+cosmos*1.3);
 // Near ridges completely occlude every more distant layer.
 for(int i=3;i>=0;i--){
 float k=float(i);
 if(p.y>.400-k*.056+.10*abs(p.x))continue;
 float x=p.x*4.+k*13.;
 float ridge=fb(vec2(x,12.))+noise(vec2(x*23.,k))*.055;
 float y=(ridge-.42)*.43+.126-k*.056+.10*abs(p.x)-.10*exp(-6.*abs(p.x-.27));
 vec3 rock=mix(col[3],col[7],.14+k*.20);
 if(p.y<y){c=mix(rock,col[3],clamp((y-p.y)*3.,0.,.66));break;}
 }
 c+=vec3(1.,.63,.25)*.23*exp(-r*5.5)*(1.-max(night,cosmos));
 // A loose flock on the thermals
 if(p.y>.22&&p.y<.34&&p.x>-.02&&p.x<.43)for(int i=0;i<9;i++){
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
