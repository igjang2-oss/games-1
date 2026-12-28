import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase, ref, set, update, onValue, get, onDisconnect
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCiqY1qxUeu9dum5CC9Ovkk2uLy7RgKuMc",
  authDomain: "escape-english.firebaseapp.com",
  databaseURL: "https://escape-english-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "escape-english",
  storageBucket: "escape-english.firebasestorage.app",
  messagingSenderId: "853616943958",
  appId: "1:853616943958:web:7213a1e9d3cc504ec86cf7",
  measurementId: "G-0N2E0C7PGE"
};

let db = null;
let roomRef = null;
let myId = null;

export function initFirebase() {
  if (db) return;
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
}

export function getMyId() {
  if (!myId) myId = "p_" + Math.random().toString(36).slice(2, 9);
  return myId;
}

export async function joinRoom(roomCode, playerData) {
  initFirebase();
  const id = getMyId();
  roomRef = ref(db, `rooms/${roomCode}`);
  const pRef = ref(db, `rooms/${roomCode}/players/${id}`);
  await set(pRef, playerData);
  onDisconnect(pRef).remove();
  return { id, roomRef };
}

export function listenRoom(roomCode, cb) {
  const rRef = ref(db, `rooms/${roomCode}`);
  onValue(rRef, (snap) => cb(snap.val() || {}));
}

export function updatePlayer(roomCode, id, data) {
  return update(ref(db, `rooms/${roomCode}/players/${id}`), data);
}

export function updateRoomState(roomCode, data) {
  return update(ref(db, `rooms/${roomCode}/state`), data);
}

export function updateMonster(roomCode, data) {
  return update(ref(db, `rooms/${roomCode}/monster`), data);
}

export async function getRoomOnce(roomCode) {
  const snap = await get(ref(db, `rooms/${roomCode}`));
  return snap.val() || {};
}
