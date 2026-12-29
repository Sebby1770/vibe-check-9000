// The five apartment windows have solid city blocks behind them. Reproject
// layered artwork from the eye through the sash, keeping each vista exactly
// within the wall opening. Both skylines fit in one shared texture.
import * as THREE from "three";

let skyline;
function cityStrips() {
    const c=document.createElement("canvas");
    c.width=2048; c.height=1024;
    const g=c.getContext("2d");
    let seed=534;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    // Two rows of silhouettes. Red is facade value, green is light, blue
    // identifies roofs and visible cornices for the cooler skylight.
    for(let layer=0;layer<2;layer++) {
        g.save();
        g.translate(0,512*layer);
        for(let x=-3;x<2048;) {
            const w=Math.floor((38+rand()*93)*(1+layer*.42));
            const y=Math.floor(75+rand()*178+layer*116);
            const brick=30+Math.floor(171*rand());
            g.fillStyle="rgb("+brick+",0,0)";
            g.fillRect(x,y,w,512-y);
            g.fillRect(x+7,y-16,w-14,18);
            if(rand()>.59) {
                g.fillRect(x+w*.27,y-36,w*.47,21);
                g.fillRect(x+w*.485,y-65,w*.03,36);
                g.fillStyle="#00b700";g.fillRect(x+w*.491,y-68,2,3);
            } else if(rand()>.43) {
                // Tank on an open steel cradle.
                g.fillStyle="#130000";
                g.fillRect(x+w*.21,y-47,23,23);
                for(const dx of [1,11,20]) g.fillRect(x+w*.21+dx,y-25,2,12);
                g.beginPath();g.moveTo(x+w*.21-2,y-47);g.lineTo(x+w*.21+11,y-57);
                g.lineTo(x+w*.21+25,y-47);g.fill();
            }
            g.fillStyle="#4200ac";g.fillRect(x,y,w,3);
            g.fillStyle="#13000e";g.fillRect(x+w*.84,y,.16*w,512-y);
            const dx=layer?16:10,dy=layer?23:14;
            for(let j=y+9;j<500;j+=dy) {
                for(let i=x+5;i<x+w*.84-6;i+=dx) {
                    g.fillStyle=rand()>.64?(rand()>.45?"#00f400":"#058000"):"#17001f";
                    g.fillRect(i,j,dx*.47,dy*.55);
                }
                if(layer) {g.fillStyle="#300041";g.fillRect(x,j+dy-5,w,2);}
            }
            x+=w+2;
        }
        g.restore();
    }
    const map=new THREE.CanvasTexture(c);
    map.wrapS=THREE.RepeatWrapping;
    return map;
}

export function apartmentVista(x,y,z,home,painters) {
    skyline ??= cityStrips();
    const uniforms={
        map:{value:skyline}, day:{value:0}, offset:{value:x*.033+z*.007},
        ground:{value:home.floorY===0?1:0}
    };
    const material=new THREE.ShaderMaterial({
        uniforms,
        vertexShader:`
          varying vec3 ray;
          varying vec2 coord;
          void main(){
              vec4 p=modelMatrix*vec4(position,1.);
              ray = p.xyz-cameraPosition;
              coord=uv;
              gl_Position=projectionMatrix*viewMatrix*p;
          }`,
        fragmentShader:`
          varying vec3 ray;
          varying vec2 coord;
          uniform sampler2D map;
          uniform float day, offset, ground;
          vec3 skylineLayer(vec3 color, vec2 uv, float layer) {
              vec4 s=texture2D(map,vec2(uv.x,clamp(uv.y,.01,.99)*.5 + (1.-layer)*.5));
              vec3 facade=mix(vec3(.008,.016,.038),vec3(.14,.19,.24),day);
              facade*=.48+1.34*s.r;
              facade+=vec3(.05,.11,.19)*s.b+mix(vec3(1.,.59,.20),vec3(.32,.44,.6),day)*s.g;
              facade+=mix(vec3(.025,.036,.09),vec3(.19,.24,.29),day)*(1.-layer);
              return mix(color,facade,s.a);
          }
          void main(){
              vec3 eye=normalize(ray);
              vec2 v=vec2(atan(eye.x,-eye.z),eye.y);
              vec2 uv=vec2(.48+offset+v.x*.32,.46+v.y*.76);
              vec3 zenith=mix(vec3(.013,.037,.129),vec3(.105,.42,.78),day);
              vec3 sky=mix(mix(vec3(.65,.21,.125),vec3(1.,.78,.49),day),zenith,smoothstep(.31,.71,uv.y));
              vec2 delta=vec2(v.x-.16,(v.y-.234)*1.02);
              sky+=vec3(1.,.82,.56)*(2.2*(1.-smoothstep(.055,.061,length(delta)))+.31*exp(-length(delta)*8.));
              vec3 c=skylineLayer(sky,uv,0.);
              vec2 nearUV=vec2(uv.x + .113 + coord.x*.057,uv.y+coord.y*.079-.059);
              c=skylineLayer(c,nearUV,1.);
              if (ground>.5) {
                  float crest=.36+.08*sin(uv.x*45.)+.032*sin(uv.x*112.)+.017*sin(uv.x*471.);
                  c=mix(mix(vec3(.008,.042,.036),vec3(.045,.19,.085),day),c,smoothstep(crest-.005,crest,nearUV.y));
              }
              float glint=1.-smoothstep(.012,.072,abs(coord.x-.44*coord.y+.26*v.x-.26));
              c+=vec3(.13,.084,.043)*glint;
              gl_FragColor=vec4(c,1.);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
          }`
    });
    painters.push(value=>{uniforms.day.value=value;});
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(2.85,1.39),material);
    pane.name=home.name+" • skyline";
    pane.position.set(x,y,z);
    return pane;
}
