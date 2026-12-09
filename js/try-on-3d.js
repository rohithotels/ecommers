import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const MODEL_URLS={
  male:"https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/arjun_smart.glb",
  female:"https://raw.githubusercontent.com/memoriesrohit/avatar-studio/main/models/sophia_formal.glb"
};
const OUTFIT_PARTS={
  original:["Outfit_original","Skin_original"],
  formal:["Outfit_formal","Skin_formal"],
  shirt:["Top_shirt","Skin_shirt","Trousers","Shoes"],
  tee:["Top_tee","Skin_tee","Trousers","Shoes"]
};
const PALETTE=["#8b35d8","#20202a","#e34f73","#e8b93e","#347eaf","#39785b","#eee9e2"];
const canvas=document.querySelector("#tryon3dCanvas");
const wrap=canvas?.closest(".mannequin-wrap");
const status=document.querySelector("#tryon3dStatus");
if(!canvas||!wrap)throw new Error("3D mannequin canvas is missing");
let renderer,scene,camera,controls,pmrem,characterRoot,character,activeModel=null,loadToken=0,loadingModel=null,mixer=null;
let latestState={model:"male",viewIndex:0,outfit:{}};
let targetRotation=0,turn=null,spin=null,raf=0;
const textureLoader=new THREE.TextureLoader();let outfitTextureToken=0;
const loader=new GLTFLoader();
const clock=new THREE.Clock();
const $=s=>document.querySelector(s);
function showStatus(message,show=true){if(status){status.textContent=message;status.hidden=!show}}
function meshLabel(o){return o.name&&!/^mesh_\d|_\d+$/.test(o.name)?o.name:(o.parent?.name??o.name)}
function paletteColor(p){const seed=[...(p?.id||"")].reduce((a,c)=>a+c.charCodeAt(0),0);return PALETTE[seed%PALETTE.length]}
function cloneMaterial(m){const c=m.clone();c.color=m.color?.clone?.()??new THREE.Color("#ffffff");return c}
function setup(){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;
  scene=new THREE.Scene();
  const pmremGenerator=new THREE.PMREMGenerator(renderer);
  pmrem=pmremGenerator.fromScene(new RoomEnvironment(),0.04).texture;
  scene.environment=pmrem;scene.environmentIntensity=0.85;pmremGenerator.dispose();
  scene.add(new THREE.HemisphereLight(0xfff5ed,0x76627f,2.0));
  const key=new THREE.DirectionalLight(0xffe7d3,2.5);key.position.set(2.4,4,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-2;key.shadow.camera.right=2;key.shadow.camera.top=3;key.shadow.camera.bottom=-1;key.shadow.bias=-0.00025;scene.add(key);
  const fill=new THREE.DirectionalLight(0xd8c5ff,1.1);fill.position.set(-3,2.5,1);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffffff,1.6);rim.position.set(-1.5,3,-3);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1.15,72),new THREE.ShadowMaterial({opacity:0.16}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-0.008;floor.receiveShadow=true;scene.add(floor);
  camera=new THREE.PerspectiveCamera(30,1,0.05,50);camera.position.set(0.35,1.08,4.15);
  controls=new OrbitControls(camera,canvas);controls.target.set(0,0.92,0);controls.enableDamping=true;controls.dampingFactor=0.075;controls.enablePan=false;controls.minDistance=2.1;controls.maxDistance=5.2;controls.minPolarAngle=0.55;controls.maxPolarAngle=2.45;controls.update();
  const resize=()=>{const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  if("ResizeObserver"in window)new ResizeObserver(resize).observe(wrap);else window.addEventListener("resize",resize);
  resize();renderer.setAnimationLoop(frame);
}
function prepareCharacter(root){
  root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    if(Array.isArray(o.material))o.material=o.material.map(cloneMaterial);else o.material=cloneMaterial(o.material);
    const mats=Array.isArray(o.material)?o.material:[o.material];
    o.userData.baseColors=mats.map(m=>m.color.clone());o.userData.baseMaterials=mats.map(m=>m.clone());
  });
}
async function loadCharacter(kind){
  if(loadingModel===kind)return;
  loadingModel=kind;
  const token=++loadToken;showStatus("Loading realistic 3D model…");
  const gltf=await loader.loadAsync(MODEL_URLS[kind],event=>{if(event.total&&token===loadToken)showStatus("Loading 3D model "+Math.round(event.loaded/event.total*100)+"%…")});
  if(token!==loadToken)return;
  if(characterRoot)scene.remove(characterRoot);
  characterRoot=new THREE.Group();character=gltf.scene;
  prepareCharacter(character);
  const box=new THREE.Box3().setFromObject(character),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const height=size.y||1.8;character.scale.setScalar(1.78/height);
  character.position.set(-center.x*character.scale.x,-box.min.y*character.scale.y,-center.z*character.scale.z);
  characterRoot.add(character);scene.add(characterRoot);
  activeModel=kind;loadingModel=null;targetRotation=0;characterRoot.rotation.y=0;turn=null;spin=null;
  mixer=new THREE.AnimationMixer(character);
  const idleClip=gltf.animations.find(clip=>/idle/i.test(clip.name))||gltf.animations[0];
  if(idleClip)mixer.clipAction(idleClip).play();
  setView(latestState.viewIndex,false);
  applyOutfit(latestState.outfit||{},kind);
  showStatus("",false);
  wrap.classList.add("is-3d-ready");wrap.classList.remove("is-3d-fallback");
}
function setMeshVisibility(nameSet,allSet){
  character?.traverse(o=>{if(!o.isMesh)return;const label=meshLabel(o);if(allSet.has(label))o.visible=nameSet.has(label)});
}
function recolorMesh(predicate,color){
  const tint=new THREE.Color(color);
  character?.traverse(o=>{
    if(!o.isMesh||!predicate(meshLabel(o)))return;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    mats.forEach((m,i)=>{const base=o.userData.baseColors?.[i]??new THREE.Color("#ffffff");m.color.copy(base).multiply(tint)});
  });
}
function partGroupNames(slot,kind){
  if(slot==="top")return ["Top_shirt","Top_tee",kind==="female"?"Outfit_formal":"Outfit_original"];
  if(slot==="bottom")return ["Trousers"];
  if(slot==="dress")return ["Outfit_formal","Outfit_original"];
  if(slot==="shoes")return ["Shoes"];
  if(slot==="bag")return ["Bag","Handbag"];
  if(slot==="glasses")return ["Glasses","Sunglasses"];
  return [];
}
function restoreOriginalMaterials(){
  character?.traverse(o=>{if(!o.isMesh||!o.userData.baseMaterials)return;const base=o.userData.baseMaterials.map(m=>m.clone());o.material=Array.isArray(o.material)?base:base[0]});
}
function loadProductTexture(product,slot,token){
  if(!product?.image||!character)return;
  const names=partGroupNames(slot,activeModel),targets=[];
  for(const name of names){const group=character.getObjectByName(name);if(group)group.traverse(o=>{if(o.isMesh)targets.push(o)})}
  if(!targets.length)return;
  textureLoader.load(product.image,texture=>{
    if(token!==outfitTextureToken||!character)return;
    texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer?.capabilities.getMaxAnisotropy?.()||1;
    texture.wrapS=THREE.ClampToEdgeWrapping;texture.wrapT=THREE.ClampToEdgeWrapping;
    for(const mesh of targets){
      const original=mesh.userData.baseMaterials||[];
      const apply=base=>{const material=base.clone();material.map=texture;material.color.set("#ffffff");material.needsUpdate=true;return material};
      mesh.material=Array.isArray(mesh.material)?original.map(apply):apply(original[0]||mesh.material);
    }
  },undefined,error=>console.warn("Could not load selected clothing image:",product.image,error));
}
function applyOutfit(outfit={},kind=activeModel){
  if(!character)return;
  const token=++outfitTextureToken;
  const top=outfit.top,bottom=outfit.bottom,dress=outfit.dress;
  let variant=kind==="female"?"formal":"original";
  if(dress)variant=kind==="female"?"formal":"original";
  else if(top)variant=/t[\s-]?shirt|tee/i.test(top.name)?"tee":"shirt";
  else if(bottom)variant="tee";
  const hasShirt=!!character.getObjectByName("Top_shirt"),hasTee=!!character.getObjectByName("Top_tee");
  if(variant==="shirt"&&!hasShirt)variant=kind==="female"?"formal":"original";
  if(variant==="tee"&&!hasTee)variant=kind==="female"?"formal":"original";
  const show=new Set(OUTFIT_PARTS[variant]||OUTFIT_PARTS.original),all=new Set(Object.values(OUTFIT_PARTS).flat());
  setMeshVisibility(show,all);
  restoreOriginalMaterials();
  [["top",top],["bottom",bottom],["dress",dress],["shoes",outfit.shoes],["bag",outfit.bag],["glasses",outfit.glasses]].forEach(([slot,product])=>{if(product)loadProductTexture(product,slot,token)});
}
function setView(index,animate=true){
  const angles=[0,Math.PI,-Math.PI/2,Math.PI/2];const angle=angles[(Number(index)||0)%4]??0;
  spin=null;
  if(!characterRoot){targetRotation=angle;return}
  if(!animate){characterRoot.rotation.y=angle;targetRotation=angle;turn=null;return}
  const current=characterRoot.rotation.y;
  const delta=Math.atan2(Math.sin(angle-current),Math.cos(angle-current));
  turn={from:current,to:current+delta,start:performance.now(),duration:520};
}
function spin360(){
  if(!characterRoot)return;
  const now=performance.now();spin={from:characterRoot.rotation.y,start:now,duration:2450};
  turn=null;
}
function update(state={}){
  latestState=state;
  if(!renderer)return;
  if(state.model!==activeModel){const wanted=state.model||"male";if(loadingModel!==wanted)loadCharacter(wanted).catch(error=>{console.error("3D avatar load failed",error);if(loadingModel===wanted)loadingModel=null;showStatus("3D model could not load. Showing the preview fallback.");wrap.classList.remove("is-3d-ready");wrap.classList.add("is-3d-fallback")});return}
  if(Number(state.viewIndex)!==lastView){lastView=Number(state.viewIndex)||0;setView(lastView,true)}
  applyOutfit(state.outfit||{},state.model||activeModel);
}
let lastView=0;
function frame(){
  const dt=Math.min(clock.getDelta(),0.05);mixer?.update(dt);
  const now=performance.now();
  if(characterRoot&&spin){const p=Math.min(1,(now-spin.start)/spin.duration);const eased=p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;characterRoot.rotation.y=spin.from+Math.PI*2*eased;if(p>=1){characterRoot.rotation.y=spin.from;spin=null}}
  else if(characterRoot&&turn){const p=Math.min(1,(now-turn.start)/turn.duration);const eased=p*p*(3-2*p);characterRoot.rotation.y=turn.from+(turn.to-turn.from)*eased;if(p>=1){characterRoot.rotation.y=turn.to;turn=null}}
  controls?.update();renderer?.render(scene,camera);
}
try{
  setup();
  window.virtualTryOn3D={update,spin360,setView};
  update(window.tryOnState||{model:"male",viewIndex:0,outfit:{}});
}catch(error){
  console.error("Could not initialize the 3D fitting room",error);
  wrap.classList.add("is-3d-fallback");showStatus("3D preview unavailable in this browser.");
}
