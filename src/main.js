import * as THREE from "three";
import spline from "./spline.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/Addons.js";


const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.4);
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

const hemiLight = new THREE.HemisphereLight(0x0000ff, 0x0000ff, 0.5);
scene.add(hemiLight);

//post processing
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight),1, 0.5, 100);
bloomPass.threshold = 0.002;
bloomPass.strength = 3;
bloomPass.radius = 0;
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

const points = spline.getPoints(100);
const geometry = new THREE.BufferGeometry().setFromPoints(points);
const material = new THREE.LineBasicMaterial({color: 0x0000ff});
const line = new THREE.Line(geometry, material);
// scene.add(line);

const tubeGeo = new THREE.TubeGeometry(spline, 150, 0.8, 25, true);

const edges = new THREE.EdgesGeometry(tubeGeo);
const edgesMat = new THREE.LineBasicMaterial({color: 0x0000ff});
const edgesLine = new THREE.LineSegments(edges, edgesMat);
scene.add(edgesLine);

const numBoxes = 50;
const size = 0.075;
const boxGeo = new THREE.BoxGeometry(size, size, size);
for(let i = 0;i<numBoxes;i++){
  const boxMat = new THREE.MeshBasicMaterial({color: 0x0000ff, wireframe:true});

  const box = new THREE.Mesh(boxGeo, boxMat);
  const p = (i / numBoxes + Math.random() * 0.1) % 1;
  const pos = tubeGeo.parameters.path.getPointAt(p);
  pos.x += Math.random() - 0.5;
  pos.y += Math.random() - 0.5;
  box.position.copy(pos);
  const rate = new THREE.Vector3(
    Math.random() * Math.PI ,
    Math.random() * Math.PI ,
    Math.random() * Math.PI ,
  );

  box.rotation.set(rate.x,rate.y,rate.z);
  const edges = new THREE.EdgesGeometry(boxGeo);
  const color = new THREE.Color().setHSL(1.0 - p, 1, 0.5);
  const edgesMat = new THREE.LineBasicMaterial({color});
  const edgesLine = new THREE.LineSegments(edges, edgesMat);
  edgesLine.position.copy(pos);
  edgesLine.rotation.set(rate.x,rate.y,rate.z);

  scene.add(edgesLine);
  // scene.add(box);
}

//camera fly thru tunnel
const updateCamera = (t) => {
  const time = t * 0.15;
  const looptime = 10 * 1000;
  const p = (time % looptime) / looptime;
  const pos = tubeGeo.parameters.path.getPointAt(p);
  const lookAt = tubeGeo.parameters.path.getPointAt((p + 0.03) % 1);
  camera.position.copy(pos);
  camera.lookAt(lookAt);
}

function animate(t=0){
  requestAnimationFrame(animate);
  updateCamera(t);
  composer.render(scene, camera);
  controls.update();
}

animate();