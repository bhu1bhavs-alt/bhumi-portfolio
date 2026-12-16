import * as THREE from "./vendor/three.module.min.js";

// The hero content and its CSS lighting remain visible without WebGL.
const canvas = document.querySelector("#scene");
const hero = document.documentElement;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
} catch (error) {
  console.info("Static hero lighting is active.", error.message);
}
if (renderer) startScene(renderer);

function startScene(renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 55);
  camera.position.z = 12;
  const positions = new Float32Array(330 * 3);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (Math.random() - 0.5) * 31;
    positions[i + 1] = (Math.random() - 0.5) * 14;
    positions[i + 2] = -Math.random() * 7;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const ctx = sprite.getContext("2d"),
    glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, "white");
  glow.addColorStop(0.24, "#ffffffcc");
  glow.addColorStop(1, "#ffffff00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  const embers = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xff1532,
      size: 0.21,
      map: new THREE.CanvasTexture(sprite),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.84,
    }),
  );
  scene.add(embers);
  // Larger, soft-focus particles occupy a separate depth layer.
  const halos = new THREE.BufferGeometry();
  halos.setAttribute(
    "position",
    new THREE.BufferAttribute(positions.slice(0, 3 * 72), 3),
  );
  const haze = new THREE.Points(halos, embers.material.clone());
  haze.material.size = 1.55;
  haze.material.opacity = 0.18;
  const cores = new THREE.Points(halos, embers.material.clone());
  cores.material.size = 0.48;
  cores.material.color.set(0xff2948);
  cores.material.opacity = 0.98;
  const group = new THREE.Group();
  group.add(haze, cores);
  scene.add(group);
  const pointer = new THREE.Vector2();
  hero.addEventListener("pointermove", (event) => {
    const rect = { left: 0, top: 0, width: innerWidth, height: innerHeight };
    pointer.set(
      (event.clientX - rect.left) / rect.width - 0.5,
      (event.clientY - rect.top) / rect.height - 0.5,
    );
  });
  hero.addEventListener("pointerleave", () => pointer.set(0, 0));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  function frame(time) {
    if (!visible || document.hidden) return;
    if (!reduced.matches) {
      embers.rotation.z = 0.07 * Math.sin(time / 4500) + scrollY * 0.00012;

      group.rotation.z = -0.09 * Math.sin(time / 5400) - scrollY * 0.0002;
      group.position.y = 0.47 * Math.sin(time / 3000);
      group.position.x = 0.3 * Math.cos(time / 4700);
      group.position.z = 1 + Math.sin(time / 2500);
      haze.material.opacity = 0.18 + 0.055 * Math.sin(time / 750);
      camera.position.x += (pointer.x * 0.65 - camera.position.x) * 0.045;
      camera.position.y += (-pointer.y * 0.35 - camera.position.y) * 0.045;
    }
    renderer.render(scene, camera);
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    frame(0);
  }
  function updateLoop() {
    renderer.setAnimationLoop(
      visible && !document.hidden && !reduced.matches ? frame : null,
    );
    frame(0);
  }
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateLoop();
  }).observe(hero);
  reduced.addEventListener("change", updateLoop);
  document.addEventListener("visibilitychange", updateLoop);
  resize();
  updateLoop();
}
