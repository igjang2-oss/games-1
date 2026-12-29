// firebase.js — 백룸 3D 멀티플레이용 Firebase Realtime Database 연동 모듈
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getDatabase,
  ref,
  set,
  update,
  onValue,
  onDisconnect
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';

// 기존에 사용하시던 Firebase 프로젝트 설정
const firebaseConfig = {
  databaseURL: 'https://escape-english-default-rtdb.asia-southeast1.firebasedatabase.app'
  // 만약 Firebase 콘솔에서 apiKey 등 전체 config가 필요하다면 아래 주석을 해제하고 채워주세요.
  // apiKey: "YOUR_API_KEY",
  // authDomain: "escape-english.firebaseapp.com",
  // projectId: "escape-english",
  // storageBucket: "escape-english.appspot.com",
  // messagingSenderId: "YOUR_SENDER_ID",
  // appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 브라우저 탭마다 고유 플레이어 ID 생성 및 유지
const MY_ID_KEY = 'backrooms_player_id';
let cachedId = sessionStorage.getItem(MY_ID_KEY);
if (!cachedId) {
  cachedId = 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  sessionStorage.setItem(MY_ID_KEY, cachedId);
}

/**
 * 내 고유 플레이어 ID 반환
 */
export function getMyId() {
  return cachedId;
}

/**
 * 방에 입장하고 내 초기 상태를 기록
 * - 연결이 끊기면(창 닫기 등) 자동으로 내 플레이어 데이터 삭제
 */
export async function joinRoom(roomCode, playerData) {
  const myId = getMyId();
  const playerRef = ref(db, `rooms/${roomCode}/players/${myId}`);
  await set(playerRef, {
    ...playerData,
    updatedAt: Date.now()
  });
  // 브라우저를 닫거나 연결이 끊겼을 때 자동 제거
  onDisconnect(playerRef).remove();
}

/**
 * 방 전체 데이터(플레이어 목록, 상태, 괴물 위치) 실시간 수신
 */
export function listenRoom(roomCode, callback) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  return onValue(roomRef, (snapshot) => {
    const data = snapshot.val();
    if (data && typeof callback === 'function') {
      callback(data);
    }
  });
}

/**
 * 내 플레이어 정보(위치, 시선 방향, 생존/탈출 여부 등) 부분 업데이트
 */
export function updatePlayer(roomCode, playerId, partialData) {
  const playerRef = ref(db, `rooms/${roomCode}/players/${playerId}`);
  return update(playerRef, {
    ...partialData,
    updatedAt: Date.now()
  });
}

/**
 * 방 공용 상태(게임 시작 여부, 키패드 개수, 탈출구 개방, 십자가 정지 등) 업데이트
 */
export function updateRoomState(roomCode, stateData) {
  const stateRef = ref(db, `rooms/${roomCode}/state`);
  return update(stateRef, {
    ...stateData,
    updatedAt: Date.now()
  });
}

/**
 * AI 괴물 상태(위치, 회전, 스폰 여부, 추격 상태) 업데이트 — 방장 전용
 */
export function updateMonster(roomCode, monsterData) {
  const monsterRef = ref(db, `rooms/${roomCode}/monster`);
  return update(monsterRef, {
    ...monsterData,
    updatedAt: Date.now()
  });
}