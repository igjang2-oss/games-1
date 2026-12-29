import * as THREE from 'three';

/**
 * 백룸 괴물 3D 모델 생성
 * - 굽은 등(인간형 비율 유지)
 * - 하얀 네모 눈 + 붉게 빛나는 세로형 이빨
 * - 긴 팔/다리 + 팔꿈치/무릎 관절 + 날카로운 손톱/발톱
 */
export function createMonster() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x0b0b09 });

  // 1) 골반
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.26), bodyMat);
  pelvis.position.set(0, 1.28, 0);
  g.add(pelvis);

  // 2) 척추 & 굽은 상체 그룹
  const spineGroup = new THREE.Group();
  spineGroup.position.set(0, 1.38, 0);
  spineGroup.rotation.x = 0.26; // 등을 앞으로 굽힘

  const abdomen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), bodyMat);
  abdomen.position.set(0, 0.21, 0);
  spineGroup.add(abdomen);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.3), bodyMat);
  chest.position.set(0, 0.64, 0.04);
  spineGroup.add(chest);

  // 3) 목 & 머리 & 하얀 네모 눈 & 붉게 빛나는 세로형 이빨
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.05, 0.22);
  headGroup.rotation.x = -0.22; // 고개를 살짝 들어 앞을 노려봄

  // 얼굴은 지나치게 길지 않도록 사람 비율에 맞춰 살짝만 세로로 길게
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.34), bodyMat);
  headGroup.add(head);

  // 하얗게 빛나는 네모 눈
  const whiteEyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), whiteEyeMat);
  const rEye = lEye.clone();
  lEye.position.set(-0.095, 0.14, 0.175);
  rEye.position.set(0.095, 0.14, 0.175);
  headGroup.add(lEye, rEye);

  // 어두운 입 안 배경
  const mouthBg = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.26, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x160000 })
  );
  mouthBg.position.set(0, -0.09, 0.165);
  headGroup.add(mouthBg);

  // 붉게 빛나는 길쭉한 세로형 이빨(창살처럼 촘촘하게 배열)
  const glowToothMat = new THREE.MeshBasicMaterial({ color: 0xffe6e6 });
  const redGlowMat = new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: 0.75 });
  const upperHeights = [0.09, 0.12, 0.08, 0.12, 0.09];
  const lowerHeights = [0.08, 0.11, 0.07, 0.11, 0.08];

  // 입 벌림 애니메이션을 위한 아랫니 그룹(턱)
  const lowerJaw = new THREE.Group();
  headGroup.add(lowerJaw);

  for (let i = 0; i < 5; i++) {
    const tx = -0.1 + i * 0.05;

    // 윗니 (붉은 빛 테두리 + 하얀 코어)
    const uh = upperHeights[i];
    const uGlow = new THREE.Mesh(new THREE.BoxGeometry(0.032, uh + 0.015, 0.03), redGlowMat);
    uGlow.position.set(tx, 0.03 - uh / 2, 0.18);
    const uCore = new THREE.Mesh(new THREE.BoxGeometry(0.018, uh, 0.035), glowToothMat);
    uCore.position.set(tx, 0.03 - uh / 2, 0.182);
    headGroup.add(uGlow, uCore);

    // 아랫니 (붉은 빛 테두리 + 하얀 코어) — lowerJaw에 붙여 입을 벌릴 때 함께 내려감
    const lh = lowerHeights[i];
    const lGlow = new THREE.Mesh(new THREE.BoxGeometry(0.032, lh + 0.015, 0.03), redGlowMat);
    lGlow.position.set(tx, -0.21 + lh / 2, 0.18);
    const lCore = new THREE.Mesh(new THREE.BoxGeometry(0.018, lh, 0.035), glowToothMat);
    lCore.position.set(tx, -0.21 + lh / 2, 0.182);
    lowerJaw.add(lGlow, lCore);
  }
  spineGroup.add(headGroup);

  // 날카로운 손톱/발톱 재질
  const clawMat = new THREE.MeshLambertMaterial({ color: 0x2a2a26 });
  const handClawGeo = new THREE.ConeGeometry(0.016, 0.18, 4);
  const footClawGeo = new THREE.ConeGeometry(0.02, 0.16, 4);

  // 4) 긴 팔 + 팔꿈치 관절 + 날카로운 손톱
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.34, 0.88, 0.06);
    shoulder.rotation.z = side * -0.08;
    shoulder.rotation.x = -0.15;

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), bodyMat);
    upperArm.position.y = -0.36;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.72, 0);
    elbow.rotation.x = -0.42; // 팔꿈치 꺾임

    const foreArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), bodyMat);
    foreArm.position.y = -0.39;
    elbow.add(foreArm);

    // 손 끝 발톱 3개
    for (let i = -1; i <= 1; i++) {
      const claw = new THREE.Mesh(handClawGeo, clawMat);
      claw.position.set(i * 0.032, -0.84, 0.02);
      claw.rotation.x = Math.PI + 0.18;
      elbow.add(claw);
    }

    shoulder.add(elbow);
    return shoulder;
  }
  const lArm = makeArm(-1);
  const rArm = makeArm(1);
  spineGroup.add(lArm, rArm);
  g.add(spineGroup);

  // 5) 긴 다리 + 무릎 관절 + 발톱
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.15, 1.24, 0);
    hip.rotation.x = -0.12;

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.14), bodyMat);
    thigh.position.y = -0.33;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.66, 0);
    knee.rotation.x = 0.24; // 무릎 꺾임

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.12), bodyMat);
    shin.position.y = -0.34;
    knee.add(shin);

    // 발 앞쪽 발톱 3개
    for (let i = -1; i <= 1; i++) {
      const fClaw = new THREE.Mesh(footClawGeo, clawMat);
      fClaw.position.set(i * 0.038, -0.66, 0.1);
      fClaw.rotation.x = Math.PI / 2 - 0.15;
      knee.add(fClaw);
    }

    hip.add(knee);
    return hip;
  }
  const lLeg = makeLeg(-1);
  const rLeg = makeLeg(1);
  g.add(lLeg, rLeg);

  // AI 애니메이션용 관절 참조 저장
  g.userData = { lArm, rArm, lLeg, rLeg, lowerJaw, mouthBg };

  return g;
}