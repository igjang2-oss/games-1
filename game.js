import * as THREE from 'three';
import { sound } from './sound.js';
import {
  joinRoom, listenRoom, updatePlayer, updateRoomState, updateMonster, getMyId
} from './firebase.js';

const QUESTIONS = [
  { type: '단어 뜻', q: 'apple 의 뜻은?', choices: ['사과', '바나나', '포도', '배'], a: 0 },
  { type: '스펠링', q: '학교 = s c _ o o l', choices: ['h', 'a', 'e', 'k'], a: 0 },
  { type: '단어 뜻', q: 'friend 의 뜻은?', choices: ['선생님', '친구', '가족', '학생'], a: 1 },
  { type: '문법', q: 'She ___ to school yesterday.', choices: ['go', 'goes', 'went', 'going'], a: 2 },
  { type: '문법', q: 'I ___ a student.', choices: ['am', 'is', 'are', 'be'], a: 0 },
  { type: '문법', q: 'They ___ soccer now.', choices: ['plays', 'played', 'are playing', 'is playing'], a: 2 },
  { type: '스펠링', q: '물 = w a _ e r', choices: ['d', 't', 'p', 'm'], a: 1 },
  { type: '단어 뜻', q: 'happy 의 반대말은?', choices: ['sad', 'big', 'fast', 'tall'], a: 0 }
];

const NOTE_TEXT = [
  "📘 [기본 단어장]",
  "apple = 사과 / banana = 바나나 / grape = 포도",
  "school = 학교 / friend = 친구 / teacher = 선생님",
  "water = 물 / book = 책 / desk = 책상 / door = 문",
  "happy = 행복한 / sad = 슬픈 / big = 큰 / small = 작은",
  "fast = 빠른 / slow = 느린 / run = 달리다 / hide = 숨다",
  "---",
  "📗 [핵심 문법장]",
  "• I + am / You, We, They + are / He, She, It + is",
  "• 과거형(yesterday): go → went / eat → ate / play → played",
  "• 현재진행(now): be동사 + 동사원형-ing (예: are playing)",
  "• 3인칭 단수(he/she): 동사 뒤에 -s/-es 붙이기"
];

const MAPS = {
  // 백룸: 15x15 비대칭 미로
  backrooms: {
    fog: 0x3b3510, wall: 0x8f8236, floor: 0x5c5323,
    grid: [
      [1,1,1,1,1,4,1,1,1,1,1,1,1,1,1],
      [1,2,0,0,1,0,0,0,1,0,0,5,0,2,1],
      [1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,1,0,0,0,0,0,1,0,1],
      [1,0,1,1,1,3,1,1,1,0,1,0,1,0,1],
      [1,5,0,0,1,0,0,0,1,0,1,0,0,0,1],
      [1,1,1,0,1,0,1,0,0,0,1,1,1,0,1],
      [1,2,0,0,0,0,1,0,1,0,0,0,3,0,1],
      [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,1,5,1],
      [1,3,1,0,1,1,1,1,0,1,1,0,1,0,1],
      [1,0,1,0,0,0,0,1,0,0,0,0,0,0,1],
      [1,0,1,1,1,0,0,1,1,1,0,1,1,0,1],
      [1,0,0,0,5,0,0,0,0,2,0,0,0,2,1],
      [1,1,1,1,1,1,1,1,1,4,1,1,1,1,1],
    ]
  },
  // 학교: 중앙 복도 + 양옆 교실(방) + 6(책상)
  school: {
    fog: 0x0b1f26, wall: 0x3d5a66, floor: 0x263238,
    grid: [
      [1,1,1,1,1,1,1,4,1,1,1,1,1,1,1],
      [1,2,0,6,0,1,0,0,0,1,0,6,0,2,1],
      [1,0,6,0,0,1,0,0,0,1,0,0,6,0,1],
      [1,3,0,0,5,0,0,0,0,0,5,0,0,3,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,0,6,0,0,1,0,0,0,1,0,0,6,0,1],
      [1,0,0,6,0,0,0,0,0,0,0,6,0,0,1],
      [1,5,0,0,0,1,0,0,0,1,0,0,0,5,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,2,0,6,0,1,0,0,0,1,0,6,0,2,1],
      [1,0,6,0,0,0,0,0,0,0,0,0,6,0,1],
      [1,0,0,0,3,1,0,0,0,1,3,0,0,0,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,5,0,0,0,0,0,0,0,0,0,0,0,5,1],
      [1,1,1,1,1,1,1,4,1,1,1,1,1,1,1],
    ]
  },
  // 하수도: 미로 + 7(가운데 흐르는 물, 양옆은 길)
  sewer: {
    fog: 0x05140a, wall: 0x2c4234, floor: 0x1a261f,
    grid: [
      [1,1,1,1,1,1,1,4,1,1,1,1,1,1,1],
      [1,2,0,0,0,1,0,7,0,1,0,0,0,2,1],
      [1,0,1,1,0,1,0,7,0,1,0,1,1,0,1],
      [1,0,0,1,0,0,0,7,0,0,0,1,5,0,1],
      [1,1,0,1,1,1,0,7,0,1,1,1,0,1,1],
      [1,3,0,0,0,0,0,7,0,0,0,0,0,0,1],
      [1,0,1,1,1,0,0,7,0,0,1,1,1,0,1],
      [1,0,1,2,0,0,0,7,0,0,0,2,1,3,1],
      [1,0,1,1,0,1,0,7,0,1,0,1,1,0,1],
      [1,0,0,0,0,0,0,7,0,0,0,0,1,0,1],
      [1,1,1,0,1,1,0,7,0,1,1,0,1,0,1],
      [1,5,0,0,1,3,0,7,0,3,5,0,0,0,1],
      [1,0,1,1,1,0,0,7,0,0,1,1,1,0,1],
      [1,0,0,0,0,0,0,7,0,0,0,0,2,0,1],
      [1,1,1,1,1,1,1,4,1,1,1,1,1,1,1],
    ]
  },
  // 폐병원: 병실/수술실(방) + 8(침대)
  hospital: {
    fog: 0x181c22, wall: 0x626c78, floor: 0x2f353d,
    grid: [
      [1,1,1,4,1,1,1,1,1,1,1,1,1,1,1],
      [1,2,8,0,0,1,0,0,0,1,0,0,8,2,1],
      [1,0,0,0,8,1,0,0,0,1,8,0,0,0,1],
      [1,3,0,0,0,0,0,0,0,0,0,0,0,3,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,5,0,8,0,1,0,0,0,1,0,8,0,5,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,8,0,0,0,1,0,0,0,1,0,0,0,8,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,2,0,8,0,1,0,0,0,1,0,8,0,2,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,3,0,0,1,0,0,0,1,0,0,3,0,1],
      [1,1,1,1,1,1,0,0,0,1,1,1,1,1,1],
      [1,5,0,0,0,0,0,0,0,0,0,0,0,5,1],
      [1,1,1,1,1,1,1,1,1,1,1,4,1,1,1],
    ]
  }
};

const CELL = 4;
const WALL_H = 3.6;

const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 32);

const flashlight = new THREE.SpotLight(0xfff5d6, 2.2, 22, Math.PI / 5, 0.5, 1);
scene.add(flashlight);
scene.add(flashlight.target);
scene.add(new THREE.AmbientLight(0x404040, 0.45));

let roomCode = 'class1';
let myName = '플레이어';
let myRole = 'survivor';
let gameMode = 'survival';
let mapTheme = 'backrooms';
let isHost = false;
let gameActive = false;
let currentRoundId = 0;
let doorsOpen = false;
let isHiding = false;
let isDead = false;
let stamina = 100;
let scanLeft = 2;
let scanGlowUntil = 0;

let myPos = new THREE.Vector3(0, 1.4, 0);
let savedPos = new THREE.Vector3(0, 1.4, 0);
let yaw = 0;
let pitch = 0;
let keys = {};
let walls = [];
let interactables = [];
let exitPositions = [];
let remotePlayers = {};
let monsterGroup = null;
let monsterPos = new THREE.Vector3(-12, 0, -12);

let lastAnchor = new THREE.Vector3();
let staySeconds = 0;
let campingSeconds = 0;
let myRing = null;

function createHumanoid(color = 0x3498db, isMonster = false) {
  const g = new THREE.Group();
  const s = isMonster ? 1.35 : 1;
  const mat = new THREE.MeshLambertMaterial({ color });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6 * s, 0.8 * s, 0.35 * s), mat);
  body.position.y = 1.0 * s;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45 * s, 0.45 * s, 0.45 * s), mat);
  head.position.y = 1.65 * s;
  g.add(head);

  if (isMonster) {
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.05), eyeMat);
    const rEye = lEye.clone();
    lEye.position.set(-0.12, 1.68 * s, 0.23 * s);
    rEye.position.set(0.12, 1.68 * s, 0.23 * s);
    g.add(lEye, rEye);
  }

  const limbGeo = new THREE.BoxGeometry(0.2 * s, 0.65 * s, 0.2 * s);
  const lLeg = new THREE.Mesh(limbGeo, mat); lLeg.position.set(-0.18 * s, 0.35 * s, 0);
  const rLeg = new THREE.Mesh(limbGeo, mat); rLeg.position.set(0.18 * s, 0.35 * s, 0);
  const lArm = new THREE.Mesh(limbGeo, mat); lArm.position.set(-0.42 * s, 1.0 * s, 0);
  const rArm = new THREE.Mesh(limbGeo, mat); rArm.position.set(0.42 * s, 1.0 * s, 0);
  g.add(lLeg, rLeg, lArm, rArm);

  g.userData = { mat, lLeg, rLeg, lArm, rArm };
  return g;
}
function animateWalk(group, isMoving, isRunning, time) {
  const { lLeg, rLeg, lArm, rArm } = group.userData;
  const freq = isRunning ? 14 : 8.5;
  const amp = isMoving ? (isRunning ? 0.85 : 0.5) : 0;
  const swing = Math.sin(time * freq) * amp;
  lLeg.rotation.x = swing;
  rLeg.rotation.x = -swing;
  lArm.rotation.x = -swing;
  rArm.rotation.x = swing;
}

function buildMap(themeName) {
  const cfg = MAPS[themeName] || MAPS.backrooms;
  scene.background = new THREE.Color(cfg.fog);
  scene.fog = new THREE.FogExp2(cfg.fog, 0.09);

  const grid = cfg.grid;
  const H = grid.length, W = grid[0].length;
  walls = []; interactables = []; exitPositions = [];

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W * CELL, H * CELL),
    new THREE.MeshLambertMaterial({ color: cfg.floor })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(W * CELL, H * CELL),
    new THREE.MeshBasicMaterial({ color: cfg.fog })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = WALL_H;
  scene.add(ceil);

  const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
  const wallMat = new THREE.MeshLambertMaterial({ color: cfg.wall });
  const keypadCandidates = [];

  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const x = (c - W / 2 + 0.5) * CELL;
      const z = (r - H / 2 + 0.5) * CELL;
      const val = grid[r][c];

      if (val === 1) {
        const w = new THREE.Mesh(wallGeo, wallMat);
        w.position.set(x, WALL_H / 2, z);
        scene.add(w);
        walls.push(new THREE.Box3().setFromObject(w));
      } else if (val === 3) {
        const locker = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 2.2, 0.9),
          new THREE.MeshLambertMaterial({ color: 0x3b2f2f })
        );
        locker.position.set(x, 1.1, z - 1.1);
        scene.add(locker);
        interactables.push({ mesh: locker, type: 'locker' });
      } else if (val === 5) {
        const drawer = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.9, 0.7),
          new THREE.MeshLambertMaterial({ color: 0x5d4037 })
        );
        drawer.position.set(x, 0.45, z - 1.2);
        scene.add(drawer);
        interactables.push({ mesh: drawer, type: 'drawer', done: false });
      } else if (val === 4) {
        const exit = new THREE.Mesh(
          new THREE.BoxGeometry(CELL * 0.85, WALL_H * 0.9, 0.4),
          new THREE.MeshBasicMaterial({ color: 0xff4757 })
        );
        exit.position.set(x, WALL_H * 0.45, z);
        scene.add(exit);
        exitPositions.push(exit.position.clone());
        interactables.push({ mesh: exit, type: 'exit' });
      } else if (val === 2) {
        keypadCandidates.push({ x, z });
      } else if (val === 6) {
        // 학교 교실 책상
        const desk = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, 0.75, 0.9),
          new THREE.MeshLambertMaterial({ color: 0x8d6e63 })
        );
        desk.position.set(x, 0.375, z);
        scene.add(desk);
        walls.push(new THREE.Box3().setFromObject(desk));
      } else if (val === 7) {
        // 하수도 중앙 물 수로 (지나갈 수는 있지만 물 느낌)
        const water = new THREE.Mesh(
          new THREE.PlaneGeometry(CELL * 0.9, CELL),
          new THREE.MeshBasicMaterial({ color: 0x1e6b5c, transparent: true, opacity: 0.75 })
        );
        water.rotation.x = -Math.PI / 2;
        water.position.set(x, 0.04, z);
        scene.add(water);
      } else if (val === 8) {
        // 폐병원 병실 침대
        const bed = new THREE.Group();
        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 0.55, 2.3),
          new THREE.MeshLambertMaterial({ color: 0x7f8c8d })
        );
        frame.position.y = 0.275;
        const mattress = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.22, 2.1),
          new THREE.MeshLambertMaterial({ color: 0xdcdde1 })
        );
        mattress.position.y = 0.65;
        bed.add(frame, mattress);
        bed.position.set(x, 0, z);
        scene.add(bed);
        walls.push(new THREE.Box3().setFromObject(bed));
      }
    }
  }

  keypadCandidates.sort(() => Math.random() - 0.5).slice(0, 3).forEach((pos) => {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.6, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x2ed573 })
    );
    pad.position.set(pos.x, 1.3, pos.z - 1.3);
    scene.add(pad);
    interactables.push({ mesh: pad, type: 'keypad', done: false });
  });

  myRing = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.3, 24),
    new THREE.MeshBasicMaterial({ color: 0xfffa65, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
  );
  myRing.rotation.x = -Math.PI / 2;
  myRing.position.y = 0.05;
  myRing.visible = false;
  scene.add(myRing);

  monsterGroup = createHumanoid(0x111111, true);
  monsterGroup.position.copy(monsterPos);
  monsterGroup.visible = false;
  scene.add(monsterGroup);
}

document.getElementById('noteContent').innerHTML = NOTE_TEXT.map(t => `<p>${t}</p>`).join('');

document.getElementById('joinBtn').onclick = async () => {
  sound.init();
  myName = document.getElementById('playerName').value.trim() || '학생';
  roomCode = document.getElementById('roomCode').value.trim() || 'class1';
  gameMode = document.getElementById('gameMode').value;
  mapTheme = document.getElementById('mapTheme').value;

  buildMap(mapTheme);
  document.getElementById('lobby').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');

  // GitHub의 index.html/style.css가 구버전이어도 옷장 틈새 UI가 무조건 작동하도록 자동 생성
  ensureLockerOverlay();

  const id = getMyId();
  await joinRoom(roomCode, {
    name: myName, x: 0, z: 0, role: 'survivor', alive: true, escaped: false, glowing: false
  });
  lastAnchor.copy(myPos);

  listenRoom(roomCode, (room) => handleRoomUpdate(room, id));
};

function ensureLockerOverlay() {
  let el = document.getElementById('lockerOverlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'lockerOverlay';
    el.className = 'hidden';
    el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;display:none;';
    el.innerHTML = `
      <div style="position:absolute;top:0;bottom:0;left:0;width:34%;background:linear-gradient(to right,#0a0705,#1f1612);border-right:4px solid #2c1e18;box-shadow:0 0 25px rgba(0,0,0,0.95);"></div>
      <div style="position:absolute;top:0;bottom:0;right:0;width:34%;background:linear-gradient(to left,#0a0705,#1f1612);border-left:4px solid #2c1e18;box-shadow:0 0 25px rgba(0,0,0,0.95);"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:14%;background:#0a0705;border-bottom:4px solid #2c1e18;"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:14%;background:#0a0705;border-top:4px solid #2c1e18;"></div>
    `;
    document.body.appendChild(el);
  }
  return el;
}

document.getElementById('startBtn').onclick = () => {
  isHost = true;
  const newRoundId = Date.now();
  resetLocalGameState();
  monsterPos.set(0, 0, -8);
  if (monsterGroup) monsterGroup.position.copy(monsterPos);
  updateMonster(roomCode, { x: 0, z: -8 });
  updateRoomState(roomCode, {
    started: true,
    roundId: newRoundId,
    startTime: newRoundId,
    mode: gameMode,
    theme: mapTheme,
    doorsOpen: false,
    keypadsDone: 0,
    scanUntil: 0
  });
};

function resetLocalGameState() {
  doorsOpen = false;
  isHiding = false;
  isDead = false;
  stamina = 100;
  myPos.set(0, 1.4, 0);
  savedPos.copy(myPos);
  yaw = 0;
  pitch = 0;
  const lockerEl = document.getElementById('lockerOverlay');
  if (lockerEl) {
    lockerEl.classList.add('hidden');
    lockerEl.style.display = 'none';
  }
  document.getElementById('statusText').textContent = '생존 중';
  document.getElementById('resultModal').classList.add('hidden');
  interactables.filter(i => i.type === 'exit').forEach(i => i.mesh.material.color.setHex(0xff4757));
  interactables.filter(i => i.type === 'keypad').forEach(i => {
    i.done = false;
    i.mesh.material.color.setHex(0x2ed573);
  });
  interactables.filter(i => i.type === 'drawer').forEach(i => { i.done = false; });
}

document.getElementById('scanBtn').onclick = () => {
  if (scanLeft <= 0) return;
  scanLeft--;
  document.getElementById('scanBtn').textContent = `스캔 능력 (남은 횟수: ${scanLeft})`;
  if (scanLeft <= 0) document.getElementById('scanBtn').disabled = true;
  scanGlowUntil = Date.now() + 1000;
  showAlert('모든 생존자의 위치가 1초간 벽을 뚫고 빛납니다!');
};

document.getElementById('openNoteBtn').onclick = () => document.getElementById('noteModal').classList.remove('hidden');
document.getElementById('closeNoteBtn').onclick = () => {
  document.getElementById('noteModal').classList.add('hidden');
  if (gameActive && document.getElementById('missionModal').classList.contains('hidden')) {
    canvas.requestPointerLock?.();
  }
};
document.getElementById('closeMissionBtn').onclick = () => {
  document.getElementById('missionModal').classList.add('hidden');
  if (gameActive) canvas.requestPointerLock?.();
};
document.getElementById('restartBtn').onclick = () => location.reload();

canvas.addEventListener('click', () => {
  if (!gameActive) return;
  canvas.requestPointerLock?.();
});
window.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === canvas && !isHiding) {
    yaw -= e.movementX * 0.0028;
    pitch -= e.movementY * 0.0022;
    pitch = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, pitch));
  }
});
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE') tryInteract();
  if (e.code === 'Escape') {
    document.getElementById('missionModal').classList.add('hidden');
    document.getElementById('noteModal').classList.add('hidden');
    if (gameActive) canvas.requestPointerLock?.();
  }
});
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE') tryInteract();
  if (e.code === 'Escape') {
    document.getElementById('missionModal').classList.add('hidden');
    document.getElementById('noteModal').classList.add('hidden');
  }
});
window.addEventListener('keyup', (e) => keys[e.code] = false);
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function showAlert(msg) {
  const el = document.getElementById('alertBanner');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 2600);
}

let roomState = {};
function handleRoomUpdate(room, myId) {
  roomState = room.state || {};
  const players = room.players || {};

  // 새로운 판(roundId)이 시작되면 모든 플레이어 상태를 깔끔하게 초기화
  if (roomState.started && roomState.roundId && roomState.roundId !== currentRoundId) {
    currentRoundId = roomState.roundId;
    resetLocalGameState();
    gameActive = true;
    gameMode = roomState.mode || gameMode;
    document.getElementById('startBtn').classList.add('hidden');
    assignRoleIfHost(players);
    if (gameMode === 'survival' && monsterGroup) monsterGroup.visible = true;
  } else if (roomState.started && !gameActive) {
    // 같은 방에 재입장했을 때 이전 판이 이미 진행 중이라면 시작 버튼을 다시 누를 수 있게 유지
    document.getElementById('startBtn').classList.remove('hidden');
  }

  if (roomState.doorsOpen && !doorsOpen) {
    doorsOpen = true;
    sound.playAlarm();
    showAlert('탈출구 2개가 모두 열렸습니다! 도망치세요!');
    interactables.filter(i => i.type === 'exit').forEach(i => {
      i.mesh.material.color.setHex(0x2ed573);
    });
  }

  document.getElementById('missionCounter').textContent = `키패드: ${roomState.keypadsDone || 0} / 3`;

  const me = players[myId];
  if (me && me.role) {
    myRole = me.role;
    const badge = document.getElementById('roleBadge');
    if (myRole === 'hunter') {
      badge.textContent = '사냥꾼'; badge.style.background = '#ff4757';
      document.getElementById('scanBtn').classList.remove('hidden');
    } else if (myRole === 'spy') {
      badge.textContent = '스파이'; badge.style.background = '#eccc68'; badge.style.color = '#111';
      document.getElementById('scanBtn').classList.remove('hidden');
    } else {
      badge.textContent = '생존자'; badge.style.background = '#2ed573'; badge.style.color = '#111';
    }
  }

  Object.keys(players).forEach((pid) => {
    if (pid === myId) return;
    const p = players[pid];
    if (!remotePlayers[pid]) {
      const isHunterLook = (gameMode === 'hunter' && p.role === 'hunter');
      const g = createHumanoid(isHunterLook ? 0x111111 : 0x70a1ff, isHunterLook);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.8, 1.3, 24),
        new THREE.MeshBasicMaterial({ color: 0xfffa65, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.visible = false;
      scene.add(g, ring);
      remotePlayers[pid] = { group: g, ring, data: p };
    }
    const rp = remotePlayers[pid];
    rp.data = p;
    rp.group.visible = p.alive && !p.escaped;
    rp.ring.visible = !!p.glowing && p.alive;
    rp.ring.position.set(p.x, 0.06, p.z);
  });

  if (room.monster && gameMode === 'survival') {
    monsterPos.set(room.monster.x, 0, room.monster.z);
  }
}

function assignRoleIfHost(players) {
  if (!isHost) return;
  const ids = Object.keys(players);
  if (gameMode === 'hunter' || gameMode === 'spy') {
    const picked = ids[Math.floor(Math.random() * ids.length)];
    ids.forEach(id => updatePlayer(roomCode, id, { role: id === picked ? gameMode : 'survivor' }));
  }
}

let currentKeypad = null;
function tryInteract() {
  if (!gameActive || isDead) return;
  if (isHiding) {
    isHiding = false;
    myPos.copy(savedPos);
    const lockerEl = document.getElementById('lockerOverlay');
    if (lockerEl) {
      lockerEl.classList.add('hidden');
      lockerEl.style.display = 'none';
    }
    document.getElementById('statusText').textContent = '생존 중';
    return;
  }
  const near = interactables.find(it => it.mesh.position.distanceTo(myPos) < 2.4);
  if (!near) return;

  if (near.type === 'locker') {
    isHiding = true;
    savedPos.copy(myPos);
    // 옷장 안쪽으로 실제 이동하고 바깥쪽(+Z 방향)을 바라보게 설정
    myPos.set(near.mesh.position.x, 1.4, near.mesh.position.z + 0.15);
    yaw = Math.PI;
    pitch = 0;
    const lockerEl = ensureLockerOverlay();
    lockerEl.classList.remove('hidden');
    lockerEl.style.display = 'block';
    document.getElementById('statusText').textContent = '옷장에 숨음 ([E] 나오기)';
    sound.playBreath(false);
  } else if (near.type === 'drawer' && !near.done) {
    near.done = true;
    stamina = Math.min(100, stamina + 40);
    showAlert('서랍에서 배터리/음료를 찾았습니다! 스태미나 회복');
    sound.playSuccess();
  } else if (near.type === 'keypad' && !near.done && myRole === 'survivor') {
    currentKeypad = near;
    openMissionModal();
  } else if (near.type === 'exit' && doorsOpen && myRole === 'survivor') {
    finishGame('탈출 성공!', '축하합니다! 무사히 탈출했습니다.');
    updatePlayer(roomCode, getMyId(), { escaped: true });
  }
}

function openMissionModal() {
  document.exitPointerLock?.();
  const q = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
  document.getElementById('missionTitle').textContent = `영어 키패드 [${q.type}]`;
  document.getElementById('missionQuestion').textContent = q.q;
  document.getElementById('missionFeedback').textContent = '';
  const box = document.getElementById('missionChoices');
  box.innerHTML = '';

  q.choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = choice;
    btn.onclick = () => {
      if (idx === q.a) {
        sound.playSuccess();
        currentKeypad.done = true;
        currentKeypad.mesh.material.color.setHex(0x3742fa);
        const doneCount = (roomState.keypadsDone || 0) + 1;
        updateRoomState(roomCode, { keypadsDone: doneCount, doorsOpen: doneCount >= 3 });
        document.getElementById('missionModal').classList.add('hidden');
        canvas.requestPointerLock?.();
        showAlert('미션 성공! 키패드가 해제되었습니다.');
      } else {
        sound.playWrong();
        document.getElementById('missionFeedback').textContent = '오답! 경고음이 울렸습니다!';
      }
    };
    box.appendChild(btn);
  });
  document.getElementById('missionModal').classList.remove('hidden');
}

function finishGame(title, desc) {
  gameActive = false;
  document.exitPointerLock?.();
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultDesc').textContent = desc;
  document.getElementById('resultModal').classList.remove('hidden');
}

let lastTime = performance.now();
let netTimer = 0;
let secTimer = 0;

function collides(pos) {
  const box = new THREE.Box3().setFromCenterAndSize(
    new THREE.Vector3(pos.x, 1, pos.z),
    new THREE.Vector3(0.65, 1.6, 0.65)
  );
  return walls.some(w => w.intersectsBox(box));
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (gameActive && !isDead) {
    const elapsed = (Date.now() - (roomState.startTime || Date.now())) / 1000;
    const remain = Math.max(0, 180 - elapsed);
    const m = String(Math.floor(remain / 60)).padStart(2, '0');
    const s = String(Math.floor(remain % 60)).padStart(2, '0');
    document.getElementById('timerBox').textContent = `${m}:${s}`;

    if (isHost && elapsed >= 150 && !doorsOpen) {
      updateRoomState(roomCode, { doorsOpen: true });
    }
    if (remain <= 0) {
      finishGame('시간 종료!', myRole === 'survivor' ? '탈출에 실패했습니다.' : '술래 승리!');
    }

    let forward = 0, right = 0;
    if (!isHiding) {
      if (keys['KeyW']) forward += 1;
      if (keys['KeyS']) forward -= 1;
      if (keys['KeyA']) right -= 1;
      if (keys['KeyD']) right += 1;
    }
    const moving = forward !== 0 || right !== 0;
    const running = moving && keys['ShiftLeft'] && stamina > 5;
    if (running) stamina = Math.max(0, stamina - 22 * dt);
    else stamina = Math.min(100, stamina + 12 * dt);
    document.getElementById('staminaBar').style.width = `${stamina}%`;

    const speed = (running ? 6.2 : 3.6) * (myRole === 'hunter' ? 1.15 : 1);
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const lookDir = new THREE.Vector3(
      -Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.cos(yaw) * Math.cos(pitch)
    );
    const side = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const moveVec = new THREE.Vector3()
      .addScaledVector(dir, forward)
      .addScaledVector(side, right)
      .normalize()
      .multiplyScalar(speed * dt);

    const nextPos = myPos.clone().add(moveVec);
    if (!collides(nextPos)) myPos.copy(nextPos);

    if (moving) {
      sound.stepTimer += dt;
      if (sound.stepTimer > (running ? 0.28 : 0.48)) {
        sound.stepTimer = 0;
        sound.playFootstep(running);
      }
    }
    sound.breathTimer += dt;
    if (sound.breathTimer > (stamina < 30 ? 0.9 : 2.2)) {
      sound.breathTimer = 0;
      sound.playBreath(stamina < 30);
    }

    camera.position.copy(myPos);
    // 걷기 / 뛰기 화면 흔들림 (Head-bob)
    if (moving && !isHiding) {
      const bobFreq = running ? 14 : 8.5;
      const bobAmp = running ? 0.09 : 0.045;
      camera.position.y += Math.sin((now / 1000) * bobFreq) * bobAmp;
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flashlight.position.copy(myPos);
    flashlight.target.position.copy(myPos).add(lookDir.multiplyScalar(8));

    const near = interactables.find(it => it.mesh.position.distanceTo(myPos) < 2.4);
    const promptEl = document.getElementById('interactPrompt');
    if (near && !isHiding) {
      promptEl.classList.remove('hidden');
      promptEl.textContent = near.type === 'locker' ? '[E] 옷장에 숨기'
        : near.type === 'drawer' ? '[E] 서랍 열기'
        : near.type === 'keypad' ? '[E] 영어 키패드 풀기'
        : doorsOpen ? '[E] 탈출하기!' : '탈출구 (잠김)';
    } else {
      promptEl.classList.add('hidden');
    }

    secTimer += dt;
    if (secTimer >= 1) {
      secTimer = 0;
      if (myPos.distanceTo(lastAnchor) < 1.5) staySeconds++;
      else { staySeconds = 0; lastAnchor.copy(myPos); }
      const isGlowing = staySeconds >= 15;
      myRing.visible = isGlowing;
      myRing.position.set(myPos.x, 0.05, myPos.z);

      if ((myRole === 'hunter' || myRole === 'spy') && exitPositions.some(p => p.distanceTo(myPos) < 5)) {
        campingSeconds++;
        if (campingSeconds >= 10) {
          showAlert('출구 캠핑 금지! 위치가 생존자에게 노출됩니다!');
        }
      } else {
        campingSeconds = 0;
      }

      updatePlayer(roomCode, getMyId(), { glowing: isGlowing || campingSeconds >= 10 });
    }

    netTimer += dt;
    if (netTimer >= 0.1) {
      netTimer = 0;
      updatePlayer(roomCode, getMyId(), { x: myPos.x, z: myPos.z });

      if (isHost && gameMode === 'survival') {
        const toMe = new THREE.Vector3().subVectors(myPos, monsterGroup.position);
        toMe.y = 0;
        const dist = toMe.length();
        if (dist > 0.5 && !isHiding) {
          toMe.normalize().multiplyScalar(0.28);
          // X축과 Z축을 따로 충돌 검사하여 벽을 뚫지 않고 미끄러지듯 이동
          const nextX = monsterGroup.position.clone().add(new THREE.Vector3(toMe.x, 0, 0));
          if (!collides(nextX)) monsterGroup.position.x = nextX.x;
          const nextZ = monsterGroup.position.clone().add(new THREE.Vector3(0, 0, toMe.z));
          if (!collides(nextZ)) monsterGroup.position.z = nextZ.z;
          monsterGroup.lookAt(myPos.x, 0, myPos.z);
          updateMonster(roomCode, { x: monsterGroup.position.x, z: monsterGroup.position.z });
        }
        if (dist < 1.3 && !isHiding) {
          isDead = true;
          sound.playKill();
          updatePlayer(roomCode, getMyId(), { alive: false });
          finishGame('사망!', 'AI 괴물에게 잡혔습니다...');
        }
      }
    }
    // AI 괴물 보간 및 소리
    monsterGroup.position.lerp(monsterPos, 0.12);
    animateWalk(monsterGroup, true, true, now / 1000);
    if (gameMode === 'survival') {
      const mDist = monsterGroup.position.distanceTo(myPos);
      sound.monsterTimer += dt;
      if (sound.monsterTimer > 2.2) {
        sound.monsterTimer = 0;
        sound.playMonsterGrowl(mDist);
      }
    }
    // 다른 플레이어 부드러운 이동 + 팔다리 모션 + 술래 전용 '1초 벽 통과 발광'
    const isScanActive = Date.now() < scanGlowUntil;
    Object.values(remotePlayers).forEach((rp) => {
      const targetPos = new THREE.Vector3(rp.data.x, 0, rp.data.z);
      const distMoved = rp.group.position.distanceTo(targetPos);
      rp.group.position.lerp(targetPos, 0.15);
      animateWalk(rp.group, distMoved > 0.02, distMoved > 0.12, now / 1000);
      const mat = rp.group.userData.mat;
      if (isScanActive && (myRole === 'hunter' || myRole === 'spy') && rp.data.role === 'survivor') {
        mat.depthTest = false;
        mat.color.setHex(0xfffa65);
      } else {
        mat.depthTest = true;
        mat.color.setHex(gameMode === 'hunter' && rp.data.role === 'hunter' ? 0x111111 : 0x70a1ff);
      }
    });
  }

  renderer.render(scene, camera);
}
loop(performance.now());
