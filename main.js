import * as THREE from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { VRButton } from "three/addons/webxr/VRButton.js";

// =============================================================
// ESCENA, CÁMARA, RENDER
// =============================================================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
camera.position.set(0, 3, 8);
camera.lookAt(0, 1, -10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =============================================================
// PLAYER RIG (carro + cámara)
// =============================================================
const playerRig = new THREE.Group();
scene.add(playerRig);

const player = new THREE.Group();
player.position.set(0, 0.4, 2);
playerRig.add(player);

const cameraPivot = new THREE.Group();
playerRig.add(cameraPivot);
cameraPivot.add(camera);

// HUD velocidad (puede estar en tu HTML)
const hudSpeed = document.getElementById("hud-speed");

// HUD de récord/puntaje en esquina
const hudStats = document.createElement("div");
hudStats.style.position = "fixed";
hudStats.style.right = "20px";
hudStats.style.top = "20px";
hudStats.style.fontSize = "20px";
hudStats.style.fontWeight = "700";
hudStats.style.color = "#fff";
hudStats.style.textShadow = "0 0 10px black, 0 0 20px black";
hudStats.style.pointerEvents = "none";
document.body.appendChild(hudStats);

// GAME OVER overlay grande (HTML, solo pantalla normal)
const gameOverText = document.createElement("div");
gameOverText.style.position = "fixed";
gameOverText.style.left = "50%";
gameOverText.style.top = "50%";
gameOverText.style.transform = "translate(-50%, -50%)";
gameOverText.style.fontSize = "64px";
gameOverText.style.fontWeight = "900";
gameOverText.style.color = "#fff";
gameOverText.style.textShadow = "0 0 20px black, 0 0 40px red";
gameOverText.style.display = "none";
document.body.appendChild(gameOverText);

// =============================================================
// TÍTULO PRINCIPAL AL INICIAR / REINICIAR
// =============================================================
const gameTitle = document.createElement("div");
gameTitle.style.position = "fixed";
gameTitle.style.left = "50%";
gameTitle.style.top = "32%";
gameTitle.style.transform = "translate(-50%, -50%) scale(1)";
gameTitle.style.fontSize = "80px";
gameTitle.style.fontWeight = "900";
gameTitle.style.letterSpacing = "4px";
gameTitle.style.color = "#ffffff";
gameTitle.style.textAlign = "center";
gameTitle.style.pointerEvents = "none";
gameTitle.style.opacity = "1";
gameTitle.style.transition = "opacity 1.5s ease-out, transform 1.5s ease-out";
gameTitle.style.textShadow =
  "0 0 20px #00aaff, 0 0 40px #00aaff, 0 0 80px #0088ff, 0 0 140px #0066ff";
gameTitle.innerHTML = `
  <span style="display:block; font-size:88px; font-style:italic;">
    RAPI2 Y FURIOSO
  </span>
  <span style="font-size:42px; font-style:italic;">
    RETO VILLAVO
  </span>
`;
document.body.appendChild(gameTitle);

function showGameTitle() {
  gameTitle.style.display = "block";
  gameTitle.style.opacity = "1";
  gameTitle.style.transform = "translate(-50%, -50%) scale(1)";
  setTimeout(() => {
    gameTitle.style.opacity = "0";
    gameTitle.style.transform = "translate(-50%, -50%) scale(1.15)";
  }, 3000);
}

// =============================================================
// SKYBOX
// =============================================================
const loaderCube = new THREE.CubeTextureLoader();
const skyboxTexture = loaderCube.load([
  "skybox/px.png",
  "skybox/nx.png",
  "skybox/py.png",
  "skybox/ny.png",
  "skybox/pz.png",
  "skybox/nz.png"
]);
scene.background = skyboxTexture;

// =============================================================
// LUCES
// =============================================================
scene.add(new THREE.AmbientLight(0xffffff, 0.6));

const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(-30, 60, 20);
sun.castShadow = true;
scene.add(sun);

// =============================================================
// CARRETERA INFINITA
// =============================================================
const ROAD_WIDTH = 8;
const SEGMENT_LENGTH = 4;
const NUM_SEGMENTS = 200;

const roadGroup = new THREE.Group();
scene.add(roadGroup);

const roadMat1 = new THREE.MeshStandardMaterial({ color: 0x303030 });
const roadMat2 = new THREE.MeshStandardMaterial({ color: 0x353535 });

function createRoad() {
  const geo = new THREE.PlaneGeometry(ROAD_WIDTH, SEGMENT_LENGTH);
  const half = NUM_SEGMENTS / 2;
  for (let i = -half; i < half; i++) {
    const mat = i % 2 === 0 ? roadMat1 : roadMat2;
    const seg = new THREE.Mesh(geo, mat);
    seg.rotation.x = -Math.PI / 2;
    seg.position.z = i * SEGMENT_LENGTH;
    roadGroup.add(seg);
  }
}
createRoad();

// Líneas
const linesGroup = new THREE.Group();
scene.add(linesGroup);

function createLaneLines() {
  const lineGeo = new THREE.PlaneGeometry(0.4, 1.7);
  const lineMat = new THREE.MeshBasicMaterial({ color: "#fff" });
  const half = NUM_SEGMENTS / 2;
  for (let i = -half; i < half; i++) {
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.01;
    line.position.z = i * SEGMENT_LENGTH;
    linesGroup.add(line);
  }
}
createLaneLines();

// Suelo
const textureLoader = new THREE.TextureLoader();
const grassTexture = textureLoader.load("tex/pas.jpg");
grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;
grassTexture.repeat.set(30, 60);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 800),
  new THREE.MeshStandardMaterial({ map: grassTexture })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
scene.add(ground);

// =============================================================
// PALMERAS — CARGA DE TEXTURA Y FBX
// =============================================================
const palmTexture = new THREE.TextureLoader().load("tex/palm_trunk.jpg.jpeg");
palmTexture.encoding = THREE.sRGBEncoding;

let palmModel = null;
const palmsGroup = new THREE.Group();
scene.add(palmsGroup);

function createPalm(x, z) {
  let palm = palmModel
    ? palmModel.clone()
    : new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.2, 3),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
      );
  palm.position.set(x, -0.2, z);
  palmsGroup.add(palm);
}

function populatePalms() {
  palmsGroup.clear();
  const spacing = 10;
  const totalLen = NUM_SEGMENTS * SEGMENT_LENGTH;
  const half = totalLen / 2;

  for (let z = -half; z <= half; z += spacing) {
    const jitter = (Math.random() - 0.5) * 3;
    createPalm(-ROAD_WIDTH / 2 - 1, z + jitter);
    createPalm(ROAD_WIDTH / 2 + 1, z + jitter);
  }
}
populatePalms();

const palmLoader = new FBXLoader();
palmLoader.load("fbx/palm.fbx", (fbx) => {
  fbx.scale.set(0.02, 0.02, 0.02);

  fbx.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({ map: palmTexture });
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  palmModel = fbx;
  populatePalms();
});

// =============================================================
// COCHE DEL JUGADOR (DENTRO DEL PLAYER)
// =============================================================
const hitbox = new THREE.Mesh(
  new THREE.BoxGeometry(1, 0.5, 2),
  new THREE.MeshBasicMaterial({ visible: false })
);
player.add(hitbox);

const carLoader = new FBXLoader();
carLoader.load("fbx/car.fbx", (fbx) => {
  fbx.scale.set(0.6, 0.6, 0.6);
  fbx.position.set(-7, -0.7, -5);
  player.add(fbx);
});

// =============================================================
// ENEMIGOS
// =============================================================
const enemies = [];
let spawnTimer = 1;

function spawnEnemy() {
  const e = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.6, 2),
    new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff })
  );
  const lane = Math.floor(Math.random() * 3) - 1;
  e.position.set(lane * 2, 0.4, -220);
  enemies.push({ mesh: e, speed: 22 + Math.random() * 12 });
  scene.add(e);
}

// =============================================================
// GAME OVER 3D PARA VR
// =============================================================
const goCanvas = document.createElement("canvas");
goCanvas.width = 512;
goCanvas.height = 256;
const goCtx = goCanvas.getContext("2d");

function drawGameOverTexture(tiempoTexto, recordTexto, nuevoRecord) {
  goCtx.clearRect(0, 0, goCanvas.width, goCanvas.height);

  // Fondo negro semi-transparente
  goCtx.fillStyle = "rgba(0, 0, 0, 0.8)";
  goCtx.fillRect(0, 0, goCanvas.width, goCanvas.height);

  goCtx.textAlign = "center";

  // Título GAME OVER
  goCtx.fillStyle = "#ff4444";
  goCtx.font = "bold 70px sans-serif";
  goCtx.fillText("GAME OVER", goCanvas.width / 2, 90);

  // Tiempo actual
  goCtx.fillStyle = "#ffffff";
  goCtx.font = "28px sans-serif";
  goCtx.fillText(`Tiempo: ${tiempoTexto}`, goCanvas.width / 2, 150);

  // Récord / nuevo récord
  if (nuevoRecord) {
    goCtx.fillStyle = "#00ff00";
    goCtx.fillText(`🎉 ¡Nuevo récord! ${recordTexto}`, goCanvas.width / 2, 190);
  } else {
    goCtx.fillStyle = "#ffffff";
    goCtx.fillText(`Récord: ${recordTexto}`, goCanvas.width / 2, 190);
  }

  goTexture.needsUpdate = true;
}

const goTexture = new THREE.CanvasTexture(goCanvas);
const goMaterial = new THREE.MeshBasicMaterial({
  map: goTexture,
  transparent: true
});

const goPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(2.5, 1.25),
  goMaterial
);
goPlane.visible = false;
scene.add(goPlane);

// =============================================================
// INPUT: MOUSE + GAMEPAD
// =============================================================

// Valor normalizado del input horizontal [-1, 1]
let inputXNorm = 0;

// Mouse (solo si no estamos usando gamepad)
let useGamepad = false;
window.addEventListener("mousemove", (e) => {
  if (!useGamepad) {
    inputXNorm = (e.clientX / window.innerWidth - 0.5) * 2;
  }
});

// Gamepad
let gamepadIndex = null;
let lastButtonA = false;

window.addEventListener("gamepadconnected", (e) => {
  console.log("Gamepad conectado:", e.gamepad.id);
  gamepadIndex = e.gamepad.index;
  useGamepad = true;
});

window.addEventListener("gamepaddisconnected", () => {
  console.log("Gamepad desconectado");
  useGamepad = false;
  gamepadIndex = null;
});

function readGamepad() {
  if (!useGamepad || gamepadIndex === null) return;

  const gamepads = navigator.getGamepads();
  const gp = gamepads[gamepadIndex];
  if (!gp) return;

  // Stick izquierdo eje X (normalmente índice 0)
  let axisX = gp.axes[0] || 0;

  // Deadzone
  const deadzone = 0.15;
  if (Math.abs(axisX) < deadzone) axisX = 0;

  inputXNorm = axisX;

  // Botón A (índice 0)
  const buttonA = gp.buttons[0] && gp.buttons[0].pressed;

  // Solo reiniciar cuando pasa de no pulsado -> pulsado y HAY game over
  if (buttonA && !lastButtonA && gameOver) {
    resetGame();
  }

  lastButtonA = buttonA;
}

// =============================================================
// MÚSICA
// =============================================================
const music = new Audio("mus/tok.mp3");
music.loop = true;
music.volume = 0.4;

let musicStarted = false;
function startMusicOnce() {
  if (!musicStarted) {
    music.play().catch(() => {});
    musicStarted = true;
  }
}
window.addEventListener("click", startMusicOnce);
window.addEventListener("keydown", startMusicOnce);

// =============================================================
// SISTEMA DE VELOCIDAD Y TIEMPO
// =============================================================
const clock = new THREE.Clock();
let currentSpeed = 0;
const MAX_SPEED = 54;
const ACCEL = 2;

let gameOver = false;
let runTime = 0;
let bestTime = 0;

// =============================================================
// UPDATE LOOPS
// =============================================================
function updatePlayer(dt) {
  const targetX = inputXNorm * 3; // -3 a 3 aprox
  player.position.x += (targetX - player.position.x) * 10 * dt;

  // --- CÁMARA TERCERA PERSONA QUE SIGUE AL CARRO (PC + VR) ---
  // Queremos que se vea la mitad del carro: un poco arriba y detrás
  const carWorldPos = new THREE.Vector3();
  player.getWorldPosition(carWorldPos);

  const offset = new THREE.Vector3(0, 2.4, 7);            // detrás y arriba
  const camPos = carWorldPos.clone().add(offset);

  const lookTarget = carWorldPos.clone().add(new THREE.Vector3(0, 0.6, -10));

  // Movemos el pivot donde está la cámara
  cameraPivot.position.copy(camPos);

  // En vista de PC, esto fija hacia dónde mira la cámara
  camera.lookAt(lookTarget);
}

function updateRoad(dt) {
  const move = currentSpeed * dt;
  const totalLen = NUM_SEGMENTS * SEGMENT_LENGTH;
  const half = totalLen / 2;

  roadGroup.children.forEach((seg) => {
    seg.position.z += move;
    if (seg.position.z > half) seg.position.z -= totalLen;
    if (seg.position.z < -half) seg.position.z += totalLen;
  });

  linesGroup.children.forEach((line) => {
    line.position.z += move;
    if (line.position.z > half) line.position.z -= totalLen;
    if (line.position.z < -half) line.position.z += totalLen;
  });

  palmsGroup.children.forEach((palm) => {
    palm.position.z += move;
    if (palm.position.z > half) palm.position.z -= totalLen;
    if (palm.position.z < -half) palm.position.z += totalLen;
  });
}

function updateEnemies(dt) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.mesh.position.z += e.speed * dt;

    if (e.mesh.position.z > 20) {
      scene.remove(e.mesh);
      enemies.splice(i, 1);
      continue;
    }

    if (
      !gameOver &&
      Math.abs(e.mesh.position.x - player.position.x) < 1 &&
      Math.abs(e.mesh.position.z - player.position.z) < 2
    ) {
      gameOver = true;

      const tiempoActual = runTime;
      let nuevoRecord = false;

      if (tiempoActual > bestTime) {
        bestTime = tiempoActual;
        nuevoRecord = true;
      }

      const tiempoTexto = tiempoActual.toFixed(2);
      const recordTexto = bestTime.toFixed(2);

      const recordLine = nuevoRecord
        ? `<span style="color:#0f0">🎉 ¡Nuevo récord!</span><br>Récord: ${recordTexto} s`
        : `Récord: ${recordTexto} s`;

      // --------- HUD HTML (modo pantalla) ----------
      gameOverText.innerHTML = `
        GAME OVER<br>
        <span style="font-size:26px">Tiempo: ${tiempoTexto} s</span><br>
        <span style="font-size:22px">${recordLine}</span><br><br>
        <span style="font-size:20px">Presiona R o A (mando) para reiniciar</span>
      `;
      gameOverText.style.display = "block";

      // --------- HUD 3D PARA VR ----------
      drawGameOverTexture(
        `${tiempoTexto} s`,
        `${recordTexto} s`,
        nuevoRecord
      );
      goPlane.visible = true;
    }
  }
}

// =============================================================
// RESET
// =============================================================
function resetGame() {
  enemies.forEach((e) => scene.remove(e.mesh));
  enemies.length = 0;
  currentSpeed = 0;
  runTime = 0;
  gameOver = false;
  gameOverText.style.display = "none";
  player.position.set(0, 0.4, 2);

  // Esconder panel 3D de GAME OVER
  goPlane.visible = false;

  showGameTitle();
}

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyR") resetGame();
});

// =============================================================
// ANIMACIÓN
// =============================================================
function animate() {
  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();

    // Input mando
    readGamepad();

    if (!gameOver) {
      runTime += dt;

      if (currentSpeed < MAX_SPEED) currentSpeed += ACCEL * dt;

      updateRoad(dt);
      updatePlayer(dt);
      updateEnemies(dt);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnEnemy();
        spawnTimer = 0.8;
      }

      const vel = Math.round(currentSpeed * 12);
      const tiempoTexto = runTime.toFixed(2) + " s";
      const recordTexto = bestTime > 0 ? bestTime.toFixed(2) + " s" : "--";

      let porcentajeTexto = "--";
      if (bestTime > 0) {
        const pct = Math.min(100, (runTime / bestTime) * 100);
        porcentajeTexto = pct.toFixed(0) + " %";
      }

      if (hudSpeed) {
        hudSpeed.textContent = `Vel: ${vel} km/h`;
      }

      hudStats.innerHTML = `
        Tiempo: ${tiempoTexto}<br>
        Récord: ${recordTexto}<br>
        Progreso: ${porcentajeTexto}
      `;
    }

    // Mantener el panel GAME OVER frente a la cámara en VR
    if (goPlane.visible && renderer.xr.isPresenting) {
      const dir = new THREE.Vector3(0, 0, -1);
      dir.applyQuaternion(camera.quaternion);
      goPlane.position.copy(camera.position).addScaledVector(dir, 3);
      goPlane.quaternion.copy(camera.quaternion);
    }

    renderer.render(scene, camera);
  });
}

resetGame();
animate();
