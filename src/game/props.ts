import * as THREE from 'three';
import type { TableTextureSet } from './textures';

export interface WineGlassRig {
  group: THREE.Group;
  liquidMesh: THREE.Mesh;
  setFill: (fill: number) => void;
}

export interface GuestCharacterRig {
  group: THREE.Group;
  headGroup: THREE.Group;
  rightArm: THREE.Group;
  basePosition: THREE.Vector3;
  baseRotY: number;
}

export interface CandelabraRig {
  group: THREE.Group;
  flames: THREE.Mesh[];
}

export interface SurpriseVisitRig {
  root: THREE.Group;
  doorPivot: THREE.Group;
  hallwayGlow: THREE.Mesh;
  girlfriendGroup: THREE.Group;
  girlfriendHead: THREE.Group;
  girlfriendHair: THREE.Group;
  girlfriendWaveArm: THREE.Group;
  nephewGroup: THREE.Group;
  nephewHead: THREE.Group;
  wifeGroup: THREE.Group;
  wifeHead: THREE.Group;
  wifeLeftArm: THREE.Group;
  wifeRightArm: THREE.Group;
  policeOfficerGroup: THREE.Group;
  policeOfficerHead: THREE.Group;
  policeOfficerArm: THREE.Group;
  policeFlashlightBeam: THREE.Mesh;
}

export interface RoadTripRig {
  root: THREE.Group;
  roadDashes: THREE.Mesh[];
  curveSignGroup: THREE.Group;
  steeringWheel: THREE.Group;
  tupperGroup: THREE.Group;
  airFreshener: THREE.Group;
  patrolCarGroup: THREE.Group;
  sirenBlueL: THREE.Mesh;
  sirenBlueR: THREE.Mesh;
  sirenHaloL: THREE.Mesh;
  sirenHaloR: THREE.Mesh;
  conesGroup: THREE.Group;
  officerGroup: THREE.Group;
  officerHead: THREE.Group;
  officerArm: THREE.Group;
  trafficWand: THREE.Group;
  breathalyzerGroup: THREE.Group;
  breathScreenMat: THREE.MeshBasicMaterial;
  setBreathDisplay: (label: string, bgHex: string) => void;
}

export function createContactShadow(texture: THREE.Texture, radius: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.008;
  return mesh;
}

export function buildWineBottleMesh(textures: TableTextureSet): THREE.Group {
  const group = new THREE.Group();

  // Lathe silhouette for classic Bordeaux/Rioja bottle (height ~0.78m scaled for table readability)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.115, 0.02),
    new THREE.Vector2(0.115, 0.44),
    new THREE.Vector2(0.105, 0.50),
    new THREE.Vector2(0.052, 0.58),
    new THREE.Vector2(0.044, 0.74),
    new THREE.Vector2(0.05, 0.76),
    new THREE.Vector2(0.042, 0.77),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 28);
  const bottleMat = new THREE.MeshPhysicalMaterial({
    color: 0x102817,
    roughness: 0.12,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const body = new THREE.Mesh(bodyGeo, bottleMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Crimson gold foil capsule on neck
  const foilGeo = new THREE.CylinderGeometry(0.0465, 0.0485, 0.15, 24);
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0x7c1422,
    roughness: 0.28,
    metalness: 0.65,
  });
  const foil = new THREE.Mesh(foilGeo, foilMat);
  foil.position.y = 0.695;
  foil.castShadow = true;
  group.add(foil);

  // Gold neck band
  const bandGeo = new THREE.CylinderGeometry(0.049, 0.049, 0.022, 24);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9ad4e,
    roughness: 0.22,
    metalness: 0.88,
  });
  const band = new THREE.Mesh(bandGeo, goldMat);
  band.position.y = 0.625;
  group.add(band);

  // Vintage printed paper label
  const labelGeo = new THREE.CylinderGeometry(0.118, 0.118, 0.24, 28, 1, true, -Math.PI * 0.55, Math.PI * 1.1);
  const labelMat = new THREE.MeshStandardMaterial({
    map: textures.riojaLabel,
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.02,
  });
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.y = 0.25;
  label.rotation.y = 0;
  group.add(label);

  // Cork peeking at mouth
  const corkGeo = new THREE.CylinderGeometry(0.036, 0.035, 0.03, 16);
  const corkMat = new THREE.MeshStandardMaterial({
    color: 0xc2935e,
    roughness: 0.9,
    metalness: 0.0,
  });
  const cork = new THREE.Mesh(corkGeo, corkMat);
  cork.position.y = 0.77;
  group.add(cork);

  return group;
}

export function buildCavaBottleMesh(textures: TableTextureSet): THREE.Group {
  const group = new THREE.Group();

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.125, 0.0),
    new THREE.Vector2(0.13, 0.03),
    new THREE.Vector2(0.128, 0.36),
    new THREE.Vector2(0.11, 0.48),
    new THREE.Vector2(0.06, 0.60),
    new THREE.Vector2(0.046, 0.75),
    new THREE.Vector2(0.052, 0.77),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 28);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a3019,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });
  const body = new THREE.Mesh(bodyGeo, glassMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Metallic gold foil neck shroud
  const foilPts: THREE.Vector2[] = [
    new THREE.Vector2(0.092, 0.53),
    new THREE.Vector2(0.063, 0.60),
    new THREE.Vector2(0.05, 0.76),
    new THREE.Vector2(0.054, 0.775),
  ];
  const foilGeo = new THREE.LatheGeometry(foilPts, 24);
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xe2bc58,
    roughness: 0.24,
    metalness: 0.85,
  });
  const foil = new THREE.Mesh(foilGeo, foilMat);
  group.add(foil);

  // Cava label
  const labelGeo = new THREE.CylinderGeometry(0.131, 0.131, 0.2, 28, 1, true, -Math.PI * 0.55, Math.PI * 1.1);
  const labelMat = new THREE.MeshStandardMaterial({
    map: textures.cavaLabel,
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.18,
  });
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.y = 0.22;
  label.rotation.y = -0.35;
  group.add(label);

  return group;
}

export function buildCorkMesh(): THREE.Group {
  const group = new THREE.Group();
  const corkMat = new THREE.MeshStandardMaterial({
    color: 0xc99c66,
    roughness: 0.88,
    metalness: 0.0,
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.07, 16), corkMat);
  stem.position.y = 0.035;
  group.add(stem);

  const mushroom = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), corkMat);
  mushroom.scale.set(1, 0.75, 1);
  mushroom.position.y = 0.078;
  group.add(mushroom);

  const wire = new THREE.Mesh(
    new THREE.TorusGeometry(0.044, 0.005, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xe6c367, metalness: 0.85, roughness: 0.22 }),
  );
  wire.rotation.x = Math.PI / 2;
  wire.position.y = 0.088;
  group.add(wire);

  return group;
}

export function buildWineGlassMesh(isSoftwareGl: boolean, wineColor = 0x6c0a1c): WineGlassRig {
  const group = new THREE.Group();

  // Base + Stem + Outer Bowl using LatheGeometry
  const glassPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.095, 0.0),
    new THREE.Vector2(0.095, 0.014),
    new THREE.Vector2(0.02, 0.028),
    new THREE.Vector2(0.015, 0.21),
    new THREE.Vector2(0.035, 0.235),
    new THREE.Vector2(0.115, 0.305),
    new THREE.Vector2(0.122, 0.39),
    new THREE.Vector2(0.106, 0.48),
    new THREE.Vector2(0.098, 0.48),
    new THREE.Vector2(0.112, 0.388),
    new THREE.Vector2(0.102, 0.31),
    new THREE.Vector2(0.022, 0.245),
    new THREE.Vector2(0.0, 0.242),
  ];

  const glassGeo = new THREE.LatheGeometry(glassPts, 26);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 0.96,
    ior: 1.52,
    thickness: 0.25,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.renderOrder = 3;
  glassMesh.castShadow = !isSoftwareGl;
  group.add(glassMesh);

  // Subtle metallic gold rim accent for clear silhouette readability
  const rimGeo = new THREE.TorusGeometry(0.102, 0.0045, 8, 28);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xebd18e,
    metalness: 0.85,
    roughness: 0.2,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = 0.48;
  group.add(rim);

  // Inner wine volume (scales on Y based on fill)
  const liquidGeo = new THREE.CylinderGeometry(0.101, 0.068, 0.145, 22);
  liquidGeo.translate(0, 0.0725, 0);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: wineColor,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.9,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = 0.252;
  liquidMesh.renderOrder = 2;
  group.add(liquidMesh);

  const setFill = (fill: number) => {
    const clamped = THREE.MathUtils.clamp(fill, 0, 1);
    liquidMesh.visible = clamped > 0.02;
    liquidMesh.scale.set(0.76 + clamped * 0.24, Math.max(0.05, clamped), 0.76 + clamped * 0.24);
  };
  setFill(0.6);

  return { group, liquidMesh, setFill };
}

export function buildPolvoronMesh(wrapperHex: number): THREE.Group {
  const group = new THREE.Group();

  // Crumbly powdered-sugar biscuit core
  const biscuitMat = new THREE.MeshStandardMaterial({
    color: 0xe6cda6,
    roughness: 0.95,
    metalness: 0.0,
  });
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.11, 14), biscuitMat);
  core.rotation.z = Math.PI / 2;
  core.scale.set(1, 1, 0.65);
  core.position.y = 0.05;
  core.castShadow = true;
  group.add(core);

  // Paper wrapper body
  const paperMat = new THREE.MeshStandardMaterial({
    color: wrapperHex,
    roughness: 0.62,
    metalness: 0.08,
  });
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.085, 14), paperMat);
  wrap.rotation.z = Math.PI / 2;
  wrap.scale.set(1, 1, 0.68);
  wrap.position.y = 0.052;
  group.add(wrap);

  // Twisted tissue-paper ends (left & right)
  const twistGeo = new THREE.ConeGeometry(0.044, 0.065, 10);
  const leftTwist = new THREE.Mesh(twistGeo, paperMat);
  leftTwist.rotation.z = -Math.PI / 2;
  leftTwist.position.set(-0.08, 0.052, 0);
  group.add(leftTwist);

  const rightTwist = new THREE.Mesh(twistGeo, paperMat);
  rightTwist.rotation.z = Math.PI / 2;
  rightTwist.position.set(0.08, 0.052, 0);
  group.add(rightTwist);

  // Powdered sugar dust spot on top
  const dust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 1.0 }),
  );
  dust.position.y = 0.105;
  group.add(dust);

  return group;
}

export function buildPorcelainPlatterMesh(): THREE.Group {
  const group = new THREE.Group();

  const platterMat = new THREE.MeshStandardMaterial({
    color: 0xf9f5ed,
    roughness: 0.18,
    metalness: 0.04,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a84c,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Oval porcelain tray
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.29, 0.032, 32), platterMat);
  base.scale.set(1.22, 1, 0.85);
  base.position.y = 0.016;
  base.receiveShadow = true;
  base.castShadow = true;
  group.add(base);

  // Gold filigree rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.348, 0.01, 10, 36), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.22, 0.85, 1);
  rim.position.y = 0.032;
  group.add(rim);

  // Paper lace doily inset (offset Y to avoid Z-fighting)
  const doily = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.004, 24),
    new THREE.MeshStandardMaterial({ color: 0xfcf9f2, roughness: 0.9 }),
  );
  doily.scale.set(1.18, 1, 0.8);
  doily.position.y = 0.036;
  group.add(doily);

  return group;
}

export function buildTurronHalfMesh(textures: TableTextureSet): THREE.Group {
  const group = new THREE.Group();

  const waferMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead8,
    roughness: 0.85,
  });
  const nougatMat = new THREE.MeshStandardMaterial({
    map: textures.turronMap,
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.02,
  });

  const block = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.074, 0.17), nougatMat);
  block.position.y = 0.04;
  block.castShadow = true;
  block.receiveShadow = true;
  group.add(block);

  // Subtle side oblea wafers so rich toasted almonds remain visible on top!
  const leftWafer = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.076, 0.172), waferMat);
  leftWafer.position.set(-0.112, 0.04, 0);
  group.add(leftWafer);

  const rightWafer = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.076, 0.172), waferMat);
  rightWafer.position.set(0.112, 0.04, 0);
  group.add(rightWafer);

  return group;
}

export function buildTambourineMesh(): THREE.Group {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x8e4b25,
    roughness: 0.58,
    metalness: 0.05,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf2dfc0,
    roughness: 0.82,
    metalness: 0.0,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xebbd4e,
    roughness: 0.2,
    metalness: 0.9,
  });

  // Outer hoop
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 12, 28), woodMat);
  hoop.rotation.x = Math.PI / 2;
  hoop.position.y = 0.04;
  hoop.castShadow = true;
  group.add(hoop);

  // Drum skin
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.012, 24), skinMat);
  skin.position.y = 0.056;
  group.add(skin);

  // 7 brass jingle cymbals around perimeter
  const jingleGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.008, 12);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const jingle = new THREE.Mesh(jingleGeo, brassMat);
    jingle.position.set(Math.cos(angle) * 0.225, 0.042, Math.sin(angle) * 0.225);
    group.add(jingle);
  }

  return group;
}

export function buildCandelabraMesh(): CandelabraRig {
  const group = new THREE.Group();
  const flames: THREE.Mesh[] = [];

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xcda042,
    roughness: 0.24,
    metalness: 0.88,
  });
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xf7eee0,
    roughness: 0.65,
    metalness: 0.0,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
  });

  // Lathe brass pedestal
  const pedPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.12, 0.03),
    new THREE.Vector2(0.045, 0.07),
    new THREE.Vector2(0.025, 0.24),
    new THREE.Vector2(0.05, 0.29),
    new THREE.Vector2(0.028, 0.36),
    new THREE.Vector2(0.055, 0.42),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 20), brassMat);
  pedestal.castShadow = true;
  group.add(pedestal);

  // Curved side arms
  const armOffsets = [-0.24, 0, 0.24];
  armOffsets.forEach((xOff, idx) => {
    const cupY = idx === 1 ? 0.43 : 0.37;
    if (xOff !== 0) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.26, 0),
        new THREE.Vector3(xOff * 0.55, 0.22, 0),
        new THREE.Vector3(xOff, 0.29, 0),
        new THREE.Vector3(xOff, cupY, 0),
      ]);
      const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.012, 8, false), brassMat);
      group.add(arm);
    }

    // Drip cup
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.032, 0.028, 16), brassMat);
    cup.position.set(xOff, cupY, 0);
    group.add(cup);

    // Taper candle
    const candleH = idx === 1 ? 0.3 : 0.24;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, candleH, 14), waxMat);
    candle.position.set(xOff, cupY + candleH / 2 + 0.01, 0);
    group.add(candle);

    // Glowing teardrop flame
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 10), flameMat);
    flame.position.set(xOff, cupY + candleH + 0.055, 0);
    group.add(flame);
    flames.push(flame);
  });

  return { group, flames };
}

export function buildDinnerSettingMesh(): THREE.Group {
  const group = new THREE.Group();

  const chargerMat = new THREE.MeshStandardMaterial({
    color: 0xc29842,
    roughness: 0.28,
    metalness: 0.8,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xf8f4ec,
    roughness: 0.16,
    metalness: 0.02,
  });
  const napkinMat = new THREE.MeshStandardMaterial({
    color: 0x801626,
    roughness: 0.85,
  });
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    roughness: 0.18,
    metalness: 0.92,
  });

  // Charger plate
  const charger = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.29, 0.016, 28), chargerMat);
  charger.position.y = 0.008;
  charger.receiveShadow = true;
  group.add(charger);

  // Dinner plate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.21, 0.024, 28), plateMat);
  plate.position.y = 0.028;
  plate.receiveShadow = true;
  group.add(plate);

  // Folded burgundy napkin
  const napkin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.28), napkinMat);
  napkin.position.set(0, 0.052, 0);
  group.add(napkin);

  // Fork & knife on sides
  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.34), silverMat);
  fork.position.set(-0.37, 0.012, 0);
  group.add(fork);

  const knife = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.008, 0.36), silverMat);
  knife.position.set(0.37, 0.012, 0);
  group.add(knife);

  return group;
}

export function buildGuestCharacterMesh(
  role: 'cunado' | 'abuela' | 'tio',
  basePos: THREE.Vector3,
  baseRotY: number,
): GuestCharacterRig {
  const group = new THREE.Group();
  group.position.copy(basePos);
  group.rotation.y = baseRotY;

  const skinColor = role === 'abuela' ? 0xf0cbb0 : role === 'cunado' ? 0xe5b795 : 0xe3b18d;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const sweaterColor = role === 'cunado' ? 0x6f1d28 : role === 'abuela' ? 0x1e4d38 : 0x1e3252;
  const sweaterMat = new THREE.MeshStandardMaterial({ color: sweaterColor, roughness: 0.85 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.72 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d1715, roughness: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdab254, roughness: 0.25, metalness: 0.85 });

  // Rounded stylized torso & shoulders sitting across the table
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.6, 20), sweaterMat);
  torso.position.y = 0.24;
  torso.scale.set(1.24, 1, 0.78);
  torso.castShadow = true;
  group.add(torso);

  const shoulders = new THREE.Mesh(
    new THREE.SphereGeometry(0.325, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    sweaterMat,
  );
  shoulders.position.y = 0.53;
  shoulders.scale.set(1.24, 0.52, 0.78);
  shoulders.castShadow = true;
  group.add(shoulders);

  // Shirt collar or pearl necklace
  if (role === 'abuela') {
    for (let i = 0; i < 9; i++) {
      const a = -0.75 + (i / 8) * 1.5;
      const pearl = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.2, metalness: 0.1 }),
      );
      pearl.position.set(Math.sin(a) * 0.22, 0.56 - Math.cos(a) * 0.04, 0.24 * Math.cos(a) + 0.06);
      group.add(pearl);
    }
  } else {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.1, 16), collarMat);
    collar.position.y = 0.65;
    group.add(collar);
  }

  // Head group (animates tilt/nod/lean)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0.02);
  group.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 14), skinMat);
  neck.position.y = -0.14;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), skinMat);
  head.scale.set(0.92, 1.06, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), skinMat);
  nose.position.set(0, -0.01, 0.23);
  headGroup.add(nose);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.022, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, darkMat);
  leftEye.position.set(-0.08, 0.04, 0.205);
  headGroup.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, darkMat);
  rightEye.position.set(0.08, 0.04, 0.205);
  headGroup.add(rightEye);

  // Hair & role accessories
  if (role === 'cunado') {
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x332219, roughness: 0.78 });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.04, -0.02);
    headGroup.add(hair);

    // Thick-rimmed know-it-all glasses
    const frameGeo = new THREE.TorusGeometry(0.058, 0.01, 8, 18);
    const gl = new THREE.Mesh(frameGeo, darkMat);
    gl.position.set(-0.082, 0.04, 0.22);
    headGroup.add(gl);
    const gr = new THREE.Mesh(frameGeo, darkMat);
    gr.position.set(0.082, 0.04, 0.22);
    headGroup.add(gr);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), darkMat);
    bridge.position.set(0, 0.045, 0.225);
    headGroup.add(bridge);

    // Expressive brows
    const browGeo = new THREE.BoxGeometry(0.085, 0.018, 0.02);
    const lb = new THREE.Mesh(browGeo, hairMat);
    lb.position.set(-0.085, 0.11, 0.21);
    lb.rotation.z = -0.15;
    headGroup.add(lb);
    const rb = new THREE.Mesh(browGeo, hairMat);
    rb.position.set(0.085, 0.11, 0.21);
    rb.rotation.z = 0.15;
    headGroup.add(rb);
  } else if (role === 'abuela') {
    const silverHairMat = new THREE.MeshStandardMaterial({ color: 0xdad7d2, roughness: 0.72 });
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.252, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
      silverHairMat,
    );
    hair.position.set(0, 0.04, -0.03);
    headGroup.add(hair);

    // Classic silver bun on top
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), silverHairMat);
    bun.position.set(0, 0.26, -0.08);
    headGroup.add(bun);

    // Round gold glasses
    const rimGeo = new THREE.TorusGeometry(0.056, 0.007, 8, 18);
    const gl = new THREE.Mesh(rimGeo, goldMat);
    gl.position.set(-0.08, 0.035, 0.222);
    headGroup.add(gl);
    const gr = new THREE.Mesh(rimGeo, goldMat);
    gr.position.set(0.08, 0.035, 0.222);
    headGroup.add(gr);
  } else {
    // El Tío Paco: handlebar mustache + golden festive paper crown
    const stacheMat = new THREE.MeshStandardMaterial({ color: 0x4b3b30, roughness: 0.82 });
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.032, 0.04), stacheMat);
    stache.position.set(0, -0.065, 0.225);
    headGroup.add(stache);

    // Festive golden Christmas crown
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.15, 8, 1, true), goldMat);
    crown.position.set(0, 0.24, 0);
    crown.rotation.z = 0.12;
    headGroup.add(crown);
  }

  // Animated right arm for table gestures (pointing, waving, holding glass)
  const rightArm = new THREE.Group();
  rightArm.position.set(-0.38, 0.45, 0.08);
  group.add(rightArm);

  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.072, 0.42, 12), sweaterMat);
  sleeve.rotation.x = Math.PI * 0.35;
  sleeve.position.set(0, -0.08, 0.18);
  rightArm.add(sleeve);

  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), skinMat);
  hand.position.set(0, -0.14, 0.4);
  rightArm.add(hand);

  return {
    group,
    headGroup,
    rightArm,
    basePosition: basePos.clone(),
    baseRotY,
  };
}

export function buildDiningRoomBackdrop(textures: TableTextureSet): THREE.Group {
  const group = new THREE.Group();

  // Warm dark burgundy dining room walls
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x2c1419,
    roughness: 0.88,
    metalness: 0.02,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    bumpScale: 0.015,
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.04,
  });

  // Back wall
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), wallMat);
  backWall.position.set(0, 2.5, -5.2);
  group.add(backWall);

  // Lower walnut wainscot paneling on back wall
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(18, 2.6, 0.12), woodMat);
  wainscot.position.set(0, -0.4, -5.12);
  group.add(wainscot);

  // Side walls framing the cozy room
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-7.5, 2.5, -0.5);
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(7.5, 2.5, -0.5);
  group.add(rightWall);

  // Festive evergreen wreath centered high on the back wall
  const wreathGroup = new THREE.Group();
  wreathGroup.position.set(0, 2.65, -5.06);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x174126, roughness: 0.85 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xb81d2c, roughness: 0.32 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xc22332, roughness: 0.6 });

  const wreathRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.16, 12, 28), pineMat);
  wreathGroup.add(wreathRing);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), berryMat);
    berry.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.14);
    wreathGroup.add(berry);
  }
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.1), ribbonMat);
  bow.position.set(0, -0.76, 0.15);
  wreathGroup.add(bow);
  group.add(wreathGroup);

  // Warm festive fairy lights strung across the back wall (InstancedMesh)
  const bulbCount = 26;
  const bulbGeo = new THREE.SphereGeometry(0.052, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  const dummy = new THREE.Object3D();
  const cWarm = new THREE.Color(0xffdb8a);
  const cGold = new THREE.Color(0xffb85c);
  const cRed = new THREE.Color(0xff6b5c);

  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    const x = -5.6 + t * 11.2;
    const sag = Math.sin(t * Math.PI * 3) * 0.28;
    const y = 3.55 - Math.abs(sag);
    dummy.position.set(x, y, -4.96);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.15);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    bulbs.setColorAt(i, i % 5 === 0 ? cRed : i % 2 === 0 ? cWarm : cGold);
  }
  bulbs.computeBoundingSphere();
  group.add(bulbs);

  // Tabletop evergreen garland running along far edge of table
  const garlandGroup = new THREE.Group();
  garlandGroup.position.set(0, 0.07, -1.25);
  const garlandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 12), pineMat);
  garlandBase.rotation.z = Math.PI / 2;
  garlandGroup.add(garlandBase);

  const ornamentMat = new THREE.MeshStandardMaterial({
    color: 0xd9a841,
    roughness: 0.2,
    metalness: 0.9,
  });
  for (let i = -4; i <= 4; i++) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      i % 2 === 0 ? ornamentMat : berryMat,
    );
    orb.position.set(i * 0.48, 0.055, (i % 2 === 0 ? 1 : -1) * 0.05);
    garlandGroup.add(orb);
  }
  group.add(garlandGroup);

  return group;
}

export function buildSurpriseVisitVignette(textures: TableTextureSet): SurpriseVisitRig {
  const root = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    bumpScale: 0.015,
    color: 0xffffff,
    roughness: 0.5,
    metalness: 0.06,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe3b956,
    roughness: 0.22,
    metalness: 0.9,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1414, roughness: 0.42 });

  // 1. Dining Room Party Doorway on right-back wall cleanly behind table
  const doorwayGroup = new THREE.Group();
  doorwayGroup.position.set(2.95, -0.35, -2.18);
  doorwayGroup.rotation.y = -0.5;
  root.add(doorwayGroup);

  // Glowing neon-party hallway backdrop behind the doorway
  const hallwayGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 2.46),
    new THREE.MeshBasicMaterial({ color: 0x5c1158 }),
  );
  hallwayGlow.position.set(0, 1.22, -0.1);
  doorwayGroup.add(hallwayGlow);

  // Wooden door frame (left jamb, right jamb, top lintel)
  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.54, 0.16), woodMat);
  leftJamb.position.set(-0.65, 1.25, 0);
  doorwayGroup.add(leftJamb);
  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.54, 0.16), woodMat);
  rightJamb.position.set(0.65, 1.25, 0);
  doorwayGroup.add(rightJamb);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.18), woodMat);
  lintel.position.set(0, 2.5, 0);
  doorwayGroup.add(lintel);

  // Hinged swinging door leaf
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.58, 0, 0.02);
  doorwayGroup.add(doorPivot);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.42, 0.06), woodMat);
  doorLeaf.position.set(-0.58, 1.21, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), brassMat);
  knob.position.set(-1.02, 1.08, 0.06);
  doorPivot.add(knob);

  // 2. La Novia del Sobrino (glamorous party outfit + flowing caramel-blonde ponytail!)
  const girlfriendGroup = new THREE.Group();
  girlfriendGroup.position.set(1.92, -0.02, -1.62);
  girlfriendGroup.rotation.y = -0.62;
  girlfriendGroup.visible = false;
  root.add(girlfriendGroup);

  const gfSkinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7ab, roughness: 0.58 });
  const partyDressMat = new THREE.MeshStandardMaterial({
    color: 0xd91b6e,
    roughness: 0.24,
    metalness: 0.58,
  });
  const furStoleMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.92 });
  const gfHairMat = new THREE.MeshStandardMaterial({ color: 0xc98b3a, roughness: 0.45, metalness: 0.12 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xc8103c, roughness: 0.28 });

  // Sequined party dress torso & waist
  const gfSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.56, 20), partyDressMat);
  gfSkirt.position.y = 0.22;
  gfSkirt.scale.set(1.05, 1, 0.78);
  gfSkirt.castShadow = true;
  girlfriendGroup.add(gfSkirt);

  const gfBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.055, 20), brassMat);
  gfBelt.position.y = 0.36;
  gfBelt.scale.set(1.05, 1, 0.78);
  girlfriendGroup.add(gfBelt);

  // Fluffy white faux-fur party stole over shoulders
  const furStole = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.085, 12, 22), furStoleMat);
  furStole.rotation.x = Math.PI / 2;
  furStole.scale.set(1.22, 0.85, 1);
  furStole.position.y = 0.54;
  girlfriendGroup.add(furStole);

  // Girlfriend Head + Glamorous Flowing Hair (target of the hair-pull!)
  const girlfriendHead = new THREE.Group();
  girlfriendHead.position.set(0, 0.86, 0.02);
  girlfriendGroup.add(girlfriendHead);

  const gfNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 12), gfSkinMat);
  gfNeck.position.y = -0.14;
  girlfriendHead.add(gfNeck);

  const gfHeadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), gfSkinMat);
  gfHeadMesh.scale.set(0.9, 1.05, 0.94);
  gfHeadMesh.castShadow = true;
  girlfriendHead.add(gfHeadMesh);

  // Eyes & bright party lipstick
  const gfEyeGeo = new THREE.SphereGeometry(0.022, 10, 10);
  const gfLeftEye = new THREE.Mesh(gfEyeGeo, darkMat);
  gfLeftEye.position.set(-0.072, 0.035, 0.19);
  girlfriendHead.add(gfLeftEye);
  const gfRightEye = new THREE.Mesh(gfEyeGeo, darkMat);
  gfRightEye.position.set(0.072, 0.035, 0.19);
  girlfriendHead.add(gfRightEye);

  const gfLips = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.024), lipMat);
  gfLips.position.set(0, -0.068, 0.198);
  girlfriendHead.add(gfLips);

  // Gold hoop earrings
  const hoopGeo = new THREE.TorusGeometry(0.045, 0.008, 8, 16);
  const leftHoop = new THREE.Mesh(hoopGeo, brassMat);
  leftHoop.rotation.y = Math.PI / 2;
  leftHoop.position.set(-0.21, -0.04, 0.02);
  girlfriendHead.add(leftHoop);
  const rightHoop = new THREE.Mesh(hoopGeo, brassMat);
  rightHoop.rotation.y = Math.PI / 2;
  rightHoop.position.set(0.21, -0.04, 0.02);
  girlfriendHead.add(rightHoop);

  // Hair crown + sparkling party headband + articulated dramatic ponytail!
  const gfHairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.232, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
    gfHairMat,
  );
  gfHairCap.position.set(0, 0.035, -0.02);
  girlfriendHead.add(gfHairCap);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.228, 0.016, 8, 22, Math.PI), brassMat);
  headband.position.set(0, 0.05, 0.02);
  girlfriendHead.add(headband);

  const girlfriendHair = new THREE.Group();
  girlfriendHair.position.set(0, 0.1, -0.2);
  girlfriendHead.add(girlfriendHair);

  const ponyTop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), gfHairMat);
  ponyTop.position.set(0, 0.02, -0.05);
  girlfriendHair.add(ponyTop);

  const ponyTail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 14), gfHairMat);
  ponyTail.position.set(0, -0.2, -0.11);
  ponyTail.rotation.x = 0.25;
  girlfriendHair.add(ponyTail);

  const sideWaveL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.34, 10), gfHairMat);
  sideWaveL.position.set(-0.18, -0.14, 0.14);
  sideWaveL.rotation.z = 0.14;
  girlfriendHair.add(sideWaveL);

  const sideWaveR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.34, 10), gfHairMat);
  sideWaveR.position.set(0.18, -0.14, 0.14);
  sideWaveR.rotation.z = -0.14;
  girlfriendHair.add(sideWaveR);

  // Beckoning right arm holding a metallic silver party clutch bag
  const girlfriendWaveArm = new THREE.Group();
  girlfriendWaveArm.position.set(-0.29, 0.46, 0.05);
  girlfriendGroup.add(girlfriendWaveArm);

  const gfArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.38, 10), gfSkinMat);
  gfArmMesh.rotation.x = Math.PI * 0.34;
  gfArmMesh.position.set(0, -0.04, 0.16);
  girlfriendWaveArm.add(gfArmMesh);

  const clutchBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.1, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xe6e8f0, roughness: 0.18, metalness: 0.88 }),
  );
  clutchBag.position.set(0, -0.12, 0.36);
  girlfriendWaveArm.add(clutchBag);

  // 3. El Sobrino (sneaking out in his party bomber jacket!)
  const nephewGroup = new THREE.Group();
  nephewGroup.position.set(1.06, -0.08, -1.85);
  nephewGroup.rotation.y = 0.22;
  nephewGroup.visible = false;
  root.add(nephewGroup);

  const nephewSkinMat = new THREE.MeshStandardMaterial({ color: 0xe9be9b, roughness: 0.62 });
  const bomberMat = new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.52, metalness: 0.18 });
  const teeMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.8 });
  const nephewHairMat = new THREE.MeshStandardMaterial({ color: 0x261b14, roughness: 0.72 });

  const nephewTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.54, 18), bomberMat);
  nephewTorso.position.y = 0.22;
  nephewTorso.scale.set(1.12, 1, 0.76);
  nephewTorso.castShadow = true;
  nephewGroup.add(nephewTorso);

  const nephewShirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.08), teeMat);
  nephewShirt.position.set(0, 0.3, 0.2);
  nephewGroup.add(nephewShirt);

  const nephewHead = new THREE.Group();
  nephewHead.position.set(0, 0.78, 0.02);
  nephewGroup.add(nephewHead);

  const nephewHeadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), nephewSkinMat);
  nephewHeadMesh.scale.set(0.92, 1.04, 0.94);
  nephewHead.add(nephewHeadMesh);

  const nephewHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    nephewHairMat,
  );
  nephewHair.position.set(0, 0.045, -0.01);
  nephewHead.add(nephewHair);

  const nephewQuiff = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 10), nephewHairMat);
  nephewQuiff.position.set(0.02, 0.2, 0.1);
  nephewQuiff.rotation.x = 0.65;
  nephewHead.add(nephewQuiff);

  const nEyeL = new THREE.Mesh(gfEyeGeo, darkMat);
  nEyeL.position.set(-0.068, 0.03, 0.185);
  nephewHead.add(nEyeL);
  const nEyeR = new THREE.Mesh(gfEyeGeo, darkMat);
  nEyeR.position.set(0.068, 0.03, 0.185);
  nephewHead.add(nEyeR);

  // 4. Tu Mujer (furious velvet Christmas outfit + lunging grabbing hands, 3/4 front-right facing camera & girlfriend!)
  const wifeGroup = new THREE.Group();
  wifeGroup.position.set(-0.42, -0.02, -1.52);
  wifeGroup.rotation.y = 0.82;
  wifeGroup.visible = false;
  root.add(wifeGroup);

  const wifeSkinMat = new THREE.MeshStandardMaterial({ color: 0xedc1a3, roughness: 0.6 });
  const wifeBlouseMat = new THREE.MeshStandardMaterial({ color: 0x991229, roughness: 0.72 });
  const wifeHairMat = new THREE.MeshStandardMaterial({ color: 0x2b1710, roughness: 0.62 });

  const wifeTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.34, 0.56, 20), wifeBlouseMat);
  wifeTorso.position.y = 0.24;
  wifeTorso.scale.set(1.12, 1, 0.78);
  wifeTorso.castShadow = true;
  wifeGroup.add(wifeTorso);

  const wifeShoulders = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    wifeBlouseMat,
  );
  wifeShoulders.position.y = 0.51;
  wifeShoulders.scale.set(1.14, 0.52, 0.78);
  wifeGroup.add(wifeShoulders);

  const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.015, 8, 20), brassMat);
  necklace.rotation.x = Math.PI * 0.42;
  necklace.position.set(0, 0.55, 0.12);
  wifeGroup.add(necklace);

  // Furious Wife Head
  const wifeHead = new THREE.Group();
  wifeHead.position.set(0, 0.86, 0.04);
  wifeGroup.add(wifeHead);

  const wifeNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.16, 12), wifeSkinMat);
  wifeNeck.position.y = -0.14;
  wifeHead.add(wifeNeck);

  const wifeHeadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 16), wifeSkinMat);
  wifeHeadMesh.scale.set(0.92, 1.05, 0.96);
  wifeHeadMesh.castShadow = true;
  wifeHead.add(wifeHeadMesh);

  // Espresso updo hair + chignon bun
  const wifeHairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    wifeHairMat,
  );
  wifeHairCap.position.set(0, 0.04, -0.02);
  wifeHead.add(wifeHairCap);

  const wifeBun = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), wifeHairMat);
  wifeBun.position.set(0, 0.25, -0.11);
  wifeHead.add(wifeBun);

  // Intense eyes + furious tilted V-shaped eyebrows + shouting mouth!
  const wEyeL = new THREE.Mesh(gfEyeGeo, darkMat);
  wEyeL.position.set(-0.075, 0.035, 0.2);
  wifeHead.add(wEyeL);
  const wEyeR = new THREE.Mesh(gfEyeGeo, darkMat);
  wEyeR.position.set(0.075, 0.035, 0.2);
  wifeHead.add(wEyeR);

  const angryBrowGeo = new THREE.BoxGeometry(0.09, 0.022, 0.022);
  const wBrowL = new THREE.Mesh(angryBrowGeo, wifeHairMat);
  wBrowL.position.set(-0.075, 0.1, 0.205);
  wBrowL.rotation.z = -0.34;
  wifeHead.add(wBrowL);

  const wBrowR = new THREE.Mesh(angryBrowGeo, wifeHairMat);
  wBrowR.position.set(0.075, 0.1, 0.205);
  wBrowR.rotation.z = 0.34;
  wifeHead.add(wBrowR);

  const shoutMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c0917, roughness: 0.5 }),
  );
  shoutMouth.scale.set(1.25, 0.85, 0.5);
  shoutMouth.position.set(0, -0.08, 0.205);
  wifeHead.add(shoutMouth);

  // Two outstretched lunging arms with grabbing hands!
  const buildWifeArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.31, 0.48, 0.08);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.44, 12), wifeBlouseMat);
    sleeve.rotation.x = Math.PI * 0.46;
    sleeve.position.set(0, -0.02, 0.22);
    arm.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), wifeSkinMat);
    hand.position.set(0, -0.02, 0.46);
    arm.add(hand);

    // Three grabbing fingers splayed forward for comical hair-grabbing readability
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.09, 8), wifeSkinMat);
      finger.rotation.x = Math.PI * 0.48;
      finger.position.set(f * 0.026, 0.005, 0.53);
      arm.add(finger);
    }
    return arm;
  };

  const wifeLeftArm = buildWifeArm(-1);
  const wifeRightArm = buildWifeArm(1);
  wifeGroup.add(wifeLeftArm, wifeRightArm);

  // 5. 3D Agente de Policía (navy-blue Spanish police uniform, checkered cap, badge, radio, ticket pad & flashlight!)
  const policeOfficerGroup = new THREE.Group();
  policeOfficerGroup.position.set(1.52, -0.02, -1.56);
  policeOfficerGroup.rotation.y = -0.42;
  policeOfficerGroup.visible = false;
  root.add(policeOfficerGroup);

  const policeNavyMat = new THREE.MeshStandardMaterial({ color: 0x102247, roughness: 0.45, metalness: 0.15 });
  const policeStripeMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.32,
    emissive: 0x0b1f54,
    emissiveIntensity: 0.35,
  });
  const policeSkinMat = new THREE.MeshStandardMaterial({ color: 0xe6bb98, roughness: 0.6 });
  const policeSilverMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.25, metalness: 0.8 });
  const policeVisorMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.14, metalness: 0.55 });

  // Procedural blue-and-white checkered damero band texture for authentic Spanish police cap!
  const dameroCanvas = document.createElement('canvas');
  dameroCanvas.width = 256;
  dameroCanvas.height = 32;
  const dCtx = dameroCanvas.getContext('2d')!;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 16; col++) {
      dCtx.fillStyle = (row + col) % 2 === 0 ? '#f8fafc' : '#1d4ed8';
      dCtx.fillRect(col * 16, row * 16, 16, 16);
    }
  }
  const dameroTex = new THREE.CanvasTexture(dameroCanvas);
  dameroTex.colorSpace = THREE.SRGBColorSpace;
  const dameroMat = new THREE.MeshBasicMaterial({ map: dameroTex });

  // Uniform torso + bright blue chest stripe + silver epaulettes + duty belt + gold badge
  const pTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.58, 18), policeNavyMat);
  pTorso.position.y = 0.26;
  pTorso.scale.set(1.16, 1, 0.78);
  pTorso.castShadow = true;
  policeOfficerGroup.add(pTorso);

  const pChestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.292, 0.298, 0.09, 18), policeStripeMat);
  pChestBand.position.y = 0.38;
  pChestBand.scale.set(1.16, 1, 0.78);
  policeOfficerGroup.add(pChestBand);

  const pShoulders = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    policeNavyMat,
  );
  pShoulders.position.y = 0.54;
  pShoulders.scale.set(1.18, 0.48, 0.78);
  policeOfficerGroup.add(pShoulders);

  // Silver epaulettes + gold police shield badge + clipped walkie-talkie radio
  [-0.25, 0.25].forEach((ex) => {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.065), policeSilverMat);
    ep.position.set(ex, 0.62, 0.02);
    policeOfficerGroup.add(ep);
  });

  const pBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), brassMat);
  pBadge.scale.set(1, 1.25, 0.38);
  pBadge.position.set(-0.12, 0.45, 0.245);
  policeOfficerGroup.add(pBadge);

  const pRadio = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.11, 0.045), policeVisorMat);
  pRadio.position.set(0.18, 0.47, 0.23);
  policeOfficerGroup.add(pRadio);
  const pAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 6), policeVisorMat);
  pAntenna.position.set(0.195, 0.58, 0.23);
  policeOfficerGroup.add(pAntenna);

  const pBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.075, 18), policeVisorMat);
  pBelt.position.y = 0.04;
  pBelt.scale.set(1.14, 1, 0.78);
  policeOfficerGroup.add(pBelt);
  const pBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.04), policeSilverMat);
  pBuckle.position.set(0, 0.04, 0.26);
  policeOfficerGroup.add(pBuckle);

  // Police Officer Head + Peaked Police Cap with Checkered Band!
  const policeOfficerHead = new THREE.Group();
  policeOfficerHead.position.set(0, 0.88, 0.02);
  policeOfficerGroup.add(policeOfficerHead);

  const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 12), policeSkinMat);
  pNeck.position.y = -0.14;
  policeOfficerHead.add(pNeck);

  const pHeadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.225, 18, 16), policeSkinMat);
  pHeadMesh.scale.set(0.92, 1.04, 0.96);
  pHeadMesh.castShadow = true;
  policeOfficerHead.add(pHeadMesh);

  // Stern eyes + aviators-style brows + mustache
  const pEyeL = new THREE.Mesh(gfEyeGeo, darkMat);
  pEyeL.position.set(-0.072, 0.03, 0.2);
  policeOfficerHead.add(pEyeL);
  const pEyeR = new THREE.Mesh(gfEyeGeo, darkMat);
  pEyeR.position.set(0.072, 0.03, 0.2);
  policeOfficerHead.add(pEyeR);

  const pBrowL = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.02, 0.02), darkMat);
  pBrowL.position.set(-0.072, 0.088, 0.205);
  pBrowL.rotation.z = -0.16;
  policeOfficerHead.add(pBrowL);
  const pBrowR = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.02, 0.02), darkMat);
  pBrowR.position.set(0.072, 0.088, 0.205);
  pBrowR.rotation.z = 0.16;
  policeOfficerHead.add(pBrowR);

  const pMouth = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.025), darkMat);
  pMouth.position.set(0, -0.068, 0.208);
  policeOfficerHead.add(pMouth);

  // Classic Spanish Peaked Police Cap (Gorra de Plato)
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.215, 0.13, 18), policeNavyMat);
  capCrown.position.set(0, 0.21, -0.01);
  policeOfficerHead.add(capCrown);

  const capDamero = new THREE.Mesh(new THREE.CylinderGeometry(0.224, 0.224, 0.055, 18), dameroMat);
  capDamero.position.set(0, 0.145, 0);
  policeOfficerHead.add(capDamero);

  const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.022, 16, 1, false, -Math.PI * 0.42, Math.PI * 0.84), policeVisorMat);
  capVisor.position.set(0, 0.115, 0.09);
  capVisor.rotation.x = 0.18;
  policeOfficerHead.add(capVisor);

  const capEmblem = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), brassMat);
  capEmblem.position.set(0, 0.21, 0.225);
  policeOfficerHead.add(capEmblem);

  // Left arm holding ticket pad (Libreta de Multas!)
  const pLeftArm = new THREE.Group();
  pLeftArm.position.set(0.32, 0.48, 0.06);
  policeOfficerGroup.add(pLeftArm);
  const pLeftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.4, 10), policeNavyMat);
  pLeftSleeve.rotation.x = Math.PI * 0.38;
  pLeftSleeve.position.set(0, -0.04, 0.18);
  pLeftArm.add(pLeftSleeve);
  const pLeftHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), policeSkinMat);
  pLeftHand.position.set(0, -0.08, 0.36);
  pLeftArm.add(pLeftHand);
  const ticketPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.19, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }),
  );
  ticketPad.position.set(-0.02, -0.02, 0.42);
  ticketPad.rotation.x = -0.35;
  pLeftArm.add(ticketPad);

  // Animated Right Arm shining a police flashlight across the Christmas table!
  const policeOfficerArm = new THREE.Group();
  policeOfficerArm.position.set(-0.33, 0.5, 0.08);
  policeOfficerGroup.add(policeOfficerArm);

  const pRightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.42, 10), policeNavyMat);
  pRightSleeve.rotation.x = Math.PI * 0.45;
  pRightSleeve.position.set(0, -0.02, 0.2);
  policeOfficerArm.add(pRightSleeve);

  const pRightHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), policeSkinMat);
  pRightHand.position.set(0, -0.02, 0.42);
  policeOfficerArm.add(pRightHand);

  const flashlightBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.24, 10), policeVisorMat);
  flashlightBody.rotation.x = Math.PI / 2;
  flashlightBody.position.set(0, -0.01, 0.52);
  policeOfficerArm.add(flashlightBody);

  const flashlightLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.03, 10),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb }),
  );
  flashlightLens.position.set(0, -0.01, 0.642);
  policeOfficerArm.add(flashlightLens);

  const policeFlashlightBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.35, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  policeFlashlightBeam.rotation.x = -Math.PI / 2;
  policeFlashlightBeam.position.set(0, -0.01, 1.32);
  policeOfficerArm.add(policeFlashlightBeam);

  return {
    root,
    doorPivot,
    hallwayGlow,
    girlfriendGroup,
    girlfriendHead,
    girlfriendHair,
    girlfriendWaveArm,
    nephewGroup,
    nephewHead,
    wifeGroup,
    wifeHead,
    wifeLeftArm,
    wifeRightArm,
    policeOfficerGroup,
    policeOfficerHead,
    policeOfficerArm,
    policeFlashlightBeam,
  };
}

export function buildRoadTripVignette(): RoadTripRig {
  const root = new THREE.Group();
  root.position.set(0, 14, 0);
  root.visible = false;

  // Helper procedural textures for soft headlight beams, patrol decals & dynamic LCD breathalyzer
  const makeSoftBeamTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 230, 8, 64, 130, 128);
    grad.addColorStop(0, 'rgba(255, 245, 200, 0.42)');
    grad.addColorStop(0.55, 'rgba(255, 240, 185, 0.16)');
    grad.addColorStop(1, 'rgba(255, 240, 185, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeGlowSpriteTex = (rgb: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0, `rgba(${rgb}, 0.95)`);
    g.addColorStop(0.4, `rgba(${rgb}, 0.4)`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeGuardiaDecalTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0c4a26';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#d9f932';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GUARDIA CIVIL', 256, 76);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeDashGaugesTex = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, 512, 160);
    const drawDial = (cx: number, cy: number, r: number, needleAngle: number, color: string) => {
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * 0.8, Math.PI * 2.2);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 8, Math.PI * 0.85, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(needleAngle) * (r - 12), cy + Math.sin(needleAngle) * (r - 12));
      ctx.stroke();
    };
    drawDial(145, 92, 54, -2.1, '#38bdf8');
    drawDial(365, 92, 54, -1.2, '#34d399');
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('02:47', 256, 74);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('90 km/h', 256, 112);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Dynamic CanvasTexture for 3D Breathalyzer LCD readout!
  const breathCanvas = document.createElement('canvas');
  breathCanvas.width = 256;
  breathCanvas.height = 192;
  const breathCtx = breathCanvas.getContext('2d')!;
  const breathTex = new THREE.CanvasTexture(breathCanvas);
  breathTex.colorSpace = THREE.SRGBColorSpace;

  const setBreathDisplay = (label: string, bgHex: string): void => {
    breathCtx.fillStyle = bgHex;
    breathCtx.fillRect(0, 0, 256, 192);
    breathCtx.strokeStyle = '#0f172a';
    breathCtx.lineWidth = 10;
    breathCtx.strokeRect(5, 5, 246, 182);
    breathCtx.fillStyle = '#0f172a';
    breathCtx.font = 'bold 26px monospace';
    breathCtx.textAlign = 'center';
    breathCtx.fillText('ETILÓMETRO', 128, 46);
    breathCtx.font = 'bold 54px monospace';
    breathCtx.fillText(label, 128, 122);
    breathCtx.font = 'bold 20px monospace';
    breathCtx.fillText('mg/L AIRE', 128, 166);
    breathTex.needsUpdate = true;
  };
  setBreathDisplay('SOPLA!', '#f59e0b');

  // 1. Nighttime Spanish Highway Asphalt + Scrolling Dashed Stripes
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x1a202c,
    roughness: 0.68,
    metalness: 0.1,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 28), asphaltMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -10);
  root.add(road);

  // Dark pine forest verge on left & right of highway
  const vergeMat = new THREE.MeshStandardMaterial({ color: 0x0a1514, roughness: 0.95 });
  const leftVerge = new THREE.Mesh(new THREE.PlaneGeometry(14, 28), vergeMat);
  leftVerge.rotation.x = -Math.PI / 2;
  leftVerge.position.set(-11, -0.02, -10);
  root.add(leftVerge);

  const rightVerge = new THREE.Mesh(new THREE.PlaneGeometry(14, 28), vergeMat);
  rightVerge.rotation.x = -Math.PI / 2;
  rightVerge.position.set(11, -0.02, -10);
  root.add(rightVerge);

  // Solid white shoulder lines
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const leftShoulder = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 28), stripeMat);
  leftShoulder.rotation.x = -Math.PI / 2;
  leftShoulder.position.set(-3.3, 0.012, -10);
  root.add(leftShoulder);
  const rightShoulder = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 28), stripeMat);
  rightShoulder.rotation.x = -Math.PI / 2;
  rightShoulder.position.set(3.3, 0.012, -10);
  root.add(rightShoulder);

  // Animated dashed center highway lines
  const roadDashes: THREE.Mesh[] = [];
  const dashGeo = new THREE.PlaneGeometry(0.16, 1.35);
  for (let i = 0; i < 8; i++) {
    const dash = new THREE.Mesh(dashGeo, stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.015, 2 - i * 2.8);
    root.add(dash);
    roadDashes.push(dash);
  }

  // Multi-tier Spanish roadside pine trees + reflective kilometer bollards
  const pineTreeMat = new THREE.MeshStandardMaterial({ color: 0x0e2c1e, roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2d1d14, roughness: 0.9 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const reflectorMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  const treeCoords: [number, number][] = [
    [-4.8, -3.8], [-5.4, -8.2], [-4.9, -12.6],
    [4.9, -4.6], [5.5, -8.8], [5.0, -13.2],
  ];
  treeCoords.forEach(([tx, tz]) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 7), trunkMat);
    trunk.position.y = 0.35;
    tree.add(trunk);
    const lower = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 7), pineTreeMat);
    lower.position.y = 1.25;
    tree.add(lower);
    const upper = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.35, 7), pineTreeMat);
    upper.position.y = 2.15;
    tree.add(upper);
    root.add(tree);
  });

  // Reflective highway bollards along both shoulders
  [-3.6, 3.6].forEach((bx) => {
    [-2.5, -6.2, -10.0].forEach((bz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.06), postMat);
      post.position.set(bx, 0.31, bz);
      root.add(post);
      const ref = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.12, 0.07), reflectorMat);
      ref.position.set(bx, 0.52, bz);
      root.add(ref);
    });
  });

  // Spanish "Curva Peligrosa" reflective road sign (shown during vuelta_casa)
  const curveSignGroup = new THREE.Group();
  curveSignGroup.position.set(2.85, 0, -5.2);
  root.add(curveSignGroup);
  const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 8), postMat);
  signPole.position.y = 0.88;
  curveSignGroup.add(signPole);
  const triBorder = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 0.04, 3),
    new THREE.MeshBasicMaterial({ color: 0xdc2626 }),
  );
  triBorder.rotation.x = Math.PI / 2;
  triBorder.position.set(0, 1.68, 0.03);
  curveSignGroup.add(triBorder);
  const triInner = new THREE.Mesh(
    new THREE.ConeGeometry(0.41, 0.05, 3),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  triInner.rotation.x = Math.PI / 2;
  triInner.position.set(0, 1.66, 0.045);
  curveSignGroup.add(triInner);

  // Soft warm twin car headlight cones on wet asphalt
  const beamTex = makeSoftBeamTex();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const leftBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9.2), beamMat);
  leftBeam.rotation.x = -Math.PI / 2;
  leftBeam.position.set(-0.92, 0.02, -3.5);
  root.add(leftBeam);
  const rightBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 9.2), beamMat);
  rightBeam.rotation.x = -Math.PI / 2;
  rightBeam.position.set(0.92, 0.02, -3.5);
  root.add(rightBeam);

  // 2. Guardia Civil Patrol Car (white & Guardia Civil green + angled windshield + GUARDIA CIVIL decals + blue beacons!)
  const patrolCarGroup = new THREE.Group();
  patrolCarGroup.position.set(1.22, 0, -4.35);
  patrolCarGroup.rotation.y = -0.52;
  root.add(patrolCarGroup);

  const carWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.25, metalness: 0.15 });
  const gcGreenMat = new THREE.MeshStandardMaterial({ color: 0x0c4a26, roughness: 0.32, metalness: 0.18 });
  const hiVisMat = new THREE.MeshStandardMaterial({ color: 0xd9f932, roughness: 0.4, emissive: 0x3b4806, emissiveIntensity: 0.35 });
  const glassDarkMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.1, metalness: 0.78 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.85 });
  const guardiaDecalMat = new THREE.MeshStandardMaterial({ map: makeGuardiaDecalTex(), roughness: 0.32 });

  // Lower Guardia Civil green hull + upper crisp white body
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.38, 3.24), gcGreenMat);
  lowerBody.position.y = 0.44;
  patrolCarGroup.add(lowerBody);

  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.24, 3.18), carWhiteMat);
  upperBody.position.y = 0.74;
  patrolCarGroup.add(upperBody);

  // Yellow reflective side safety stripe
  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.075, 2.9), hiVisMat);
  sideStripe.position.y = 0.61;
  patrolCarGroup.add(sideStripe);

  // "GUARDIA CIVIL" side decals + hood emblem plate
  const sideDecalL = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.34), guardiaDecalMat);
  sideDecalL.rotation.y = -Math.PI / 2;
  sideDecalL.position.set(-0.805, 0.46, 0.0);
  patrolCarGroup.add(sideDecalL);
  const sideDecalR = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.34), guardiaDecalMat);
  sideDecalR.rotation.y = Math.PI / 2;
  sideDecalR.position.set(0.805, 0.46, 0.0);
  patrolCarGroup.add(sideDecalR);
  const hoodDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.32), guardiaDecalMat);
  hoodDecal.rotation.x = -Math.PI / 2;
  hoodDecal.position.set(0, 0.865, 1.05);
  patrolCarGroup.add(hoodDecal);

  // Cabin greenhouse with REAL dark-tinted front, rear & side windows!
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.5, 1.66), carWhiteMat);
  cabin.position.set(0, 1.09, -0.14);
  patrolCarGroup.add(cabin);

  const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(1.39, 0.34, 1.38), glassDarkMat);
  sideWindows.position.set(0, 1.09, -0.14);
  patrolCarGroup.add(sideWindows);

  const frontWindshield = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.38), glassDarkMat);
  frontWindshield.position.set(0, 1.09, 0.705);
  frontWindshield.rotation.x = -0.18;
  patrolCarGroup.add(frontWindshield);

  // Front radiator grille + Spanish patrol license plate
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.16, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }),
  );
  grille.position.set(0, 0.56, 1.63);
  patrolCarGroup.add(grille);

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.11, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
  );
  plate.position.set(0, 0.36, 1.64);
  patrolCarGroup.add(plate);

  // Wheels with silver hubcaps
  const wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.19, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.21, 12);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 });
  const wheelCoords: [number, number][] = [
    [-0.78, 1.02], [0.78, 1.02],
    [-0.78, -1.02], [0.78, -1.02],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.27, wz);
    patrolCarGroup.add(w);
    const hub = new THREE.Mesh(hubGeo, hubMat);
    hub.position.set(wx, 0.27, wz);
    patrolCarGroup.add(hub);
  });

  // Glowing front headlights + warm halo glow
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8d6 });
  const warmGlowMat = new THREE.MeshBasicMaterial({
    map: makeGlowSpriteTex('255, 240, 180'),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  [-0.54, 0.54].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.06), hlMat);
    hl.position.set(hx, 0.62, 1.62);
    patrolCarGroup.add(hl);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), warmGlowMat);
    halo.position.set(hx, 0.62, 1.67);
    patrolCarGroup.add(halo);
  });

  // Police Roof Lightbar with alternating flashing BLUE beacons + glowing halos!
  const barBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.06, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.4, metalness: 0.6 }),
  );
  barBase.position.set(0, 1.37, -0.05);
  patrolCarGroup.add(barBase);

  const sirenBlueL = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.13, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
  );
  sirenBlueL.position.set(-0.27, 1.44, -0.05);
  patrolCarGroup.add(sirenBlueL);

  const sirenBlueR = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.13, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
  );
  sirenBlueR.position.set(0.27, 1.44, -0.05);
  patrolCarGroup.add(sirenBlueR);

  const blueHaloTex = makeGlowSpriteTex('59, 130, 246');
  const sirenHaloL = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.25),
    new THREE.MeshBasicMaterial({
      map: blueHaloTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  sirenHaloL.position.set(-0.27, 1.48, 0.1);
  patrolCarGroup.add(sirenHaloL);

  const sirenHaloR = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 1.25),
    new THREE.MeshBasicMaterial({
      map: blueHaloTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  sirenHaloR.position.set(0.27, 1.48, 0.1);
  patrolCarGroup.add(sirenHaloR);

  // 3. Orange & White Reflective Traffic Cones (spaced cleanly ahead of patrol car with zero clipping!)
  const conesGroup = new THREE.Group();
  root.add(conesGroup);
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const conePositions: [number, number][] = [
    [-1.65, -2.25],
    [-0.45, -2.55],
    [0.52, -2.18],
  ];
  conePositions.forEach(([cx, cz]) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.32), coneMat);
    base.position.y = 0.02;
    cg.add(base);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 12), coneMat);
    body.position.y = 0.25;
    cg.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.11, 12), stripeMat);
    band.position.y = 0.27;
    cg.add(band);
    conesGroup.add(cg);
  });

  // 4. 3D Agente de la Guardia Civil (dark green uniform + hi-vis vest + glossy Tricornio + wand & dynamic LCD breathalyzer!)
  const officerGroup = new THREE.Group();
  officerGroup.position.set(-0.88, -0.02, -1.82);
  officerGroup.rotation.y = 0.32;
  officerGroup.scale.setScalar(0.84);
  root.add(officerGroup);

  const officerSkinMat = new THREE.MeshStandardMaterial({ color: 0xe6ba95, roughness: 0.62 });
  const darkHatMat = new THREE.MeshStandardMaterial({ color: 0x10141c, roughness: 0.16, metalness: 0.42 });
  const silverBandMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const goldBadgeMat = new THREE.MeshStandardMaterial({ color: 0xf0c75e, roughness: 0.2, metalness: 0.9 });

  // Uniform trousers + black utility belt + gold buckle
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.72, 14), gcGreenMat);
  legs.position.y = 0.36;
  officerGroup.add(legs);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.075, 16), darkHatMat);
  belt.position.y = 0.72;
  belt.scale.set(1.14, 1, 0.78);
  officerGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.04), goldBadgeMat);
  buckle.position.set(0, 0.72, 0.22);
  officerGroup.add(buckle);

  // High-visibility neon-yellow Guardia Civil traffic vest + rounded shoulders
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.265, 0.54, 18), hiVisMat);
  vest.position.y = 1.0;
  vest.scale.set(1.16, 1, 0.78);
  officerGroup.add(vest);

  const oShoulders = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    gcGreenMat,
  );
  oShoulders.position.y = 1.25;
  oShoulders.scale.set(1.18, 0.45, 0.78);
  officerGroup.add(oShoulders);

  // Left arm resting authoritatively on utility belt
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.44, 10), gcGreenMat);
  leftSleeve.position.set(-0.34, 1.0, 0.02);
  leftSleeve.rotation.z = -0.22;
  officerGroup.add(leftSleeve);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), officerSkinMat);
  leftHand.position.set(-0.29, 0.78, 0.06);
  officerGroup.add(leftHand);

  // Twin horizontal silver reflective vest bands
  const vestBand1 = new THREE.Mesh(new THREE.CylinderGeometry(0.286, 0.282, 0.055, 18), silverBandMat);
  vestBand1.position.y = 0.9;
  vestBand1.scale.set(1.16, 1, 0.78);
  officerGroup.add(vestBand1);
  const vestBand2 = new THREE.Mesh(new THREE.CylinderGeometry(0.286, 0.282, 0.055, 18), silverBandMat);
  vestBand2.position.y = 1.08;
  vestBand2.scale.set(1.16, 1, 0.78);
  officerGroup.add(vestBand2);

  // Officer Head + Iconic Black Tricornio Hat
  const officerHead = new THREE.Group();
  officerHead.position.set(0, 1.54, 0.02);
  officerGroup.add(officerHead);

  const oNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 12), officerSkinMat);
  oNeck.position.y = -0.14;
  officerHead.add(oNeck);

  const oHeadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), officerSkinMat);
  oHeadMesh.scale.set(0.92, 1.04, 0.95);
  officerHead.add(oHeadMesh);

  // Serious eyes + brows + classic mustache
  const oEyeGeo = new THREE.SphereGeometry(0.021, 8, 8);
  const oEyeL = new THREE.Mesh(oEyeGeo, darkHatMat);
  oEyeL.position.set(-0.07, 0.03, 0.19);
  officerHead.add(oEyeL);
  const oEyeR = new THREE.Mesh(oEyeGeo, darkHatMat);
  oEyeR.position.set(0.07, 0.03, 0.19);
  officerHead.add(oEyeR);

  const oBrowMat = new THREE.MeshStandardMaterial({ color: 0x2c2019, roughness: 0.8 });
  const oBrowL = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.018, 0.02), oBrowMat);
  oBrowL.position.set(-0.07, 0.085, 0.192);
  oBrowL.rotation.z = -0.14;
  officerHead.add(oBrowL);
  const oBrowR = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.018, 0.02), oBrowMat);
  oBrowR.position.set(0.07, 0.085, 0.192);
  oBrowR.rotation.z = 0.14;
  officerHead.add(oBrowR);

  const oStache = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.032), oBrowMat);
  oStache.position.set(0, -0.055, 0.195);
  officerHead.add(oStache);

  // Iconic Glossy Black Tricornio Hat silhouette
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.13, 16), darkHatMat);
  hatCrown.position.set(0, 0.17, 0);
  officerHead.add(hatCrown);

  const hatBrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.34), darkHatMat);
  hatBrim.position.set(0, 0.21, -0.04);
  officerHead.add(hatBrim);

  const hatFrontWing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.06), darkHatMat);
  hatFrontWing.position.set(0, 0.21, 0.17);
  hatFrontWing.rotation.x = -0.18;
  officerHead.add(hatFrontWing);

  const hatEmblem = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), goldBadgeMat);
  hatEmblem.position.set(0, 0.22, 0.205);
  officerHead.add(hatEmblem);

  // Animated Right Arm holding Traffic Wand OR Large Digital LCD Breathalyzer!
  const officerArm = new THREE.Group();
  officerArm.position.set(0.32, 1.18, 0.06);
  officerGroup.add(officerArm);

  const oSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.42, 12), gcGreenMat);
  oSleeve.rotation.x = Math.PI * 0.44;
  oSleeve.position.set(0, -0.02, 0.2);
  officerArm.add(oSleeve);

  const oHand = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 10), officerSkinMat);
  oHand.position.set(0, -0.02, 0.42);
  officerArm.add(oHand);

  // Glowing Red Illuminated Traffic Stop Wand (for guardia_civil)
  const trafficWand = new THREE.Group();
  trafficWand.position.set(0, 0.02, 0.46);
  officerArm.add(trafficWand);

  const wandHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.15, 10), darkHatMat);
  wandHandle.position.y = 0.04;
  trafficWand.add(wandHandle);

  const wandGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 0.3, 12),
    new THREE.MeshBasicMaterial({ color: 0xff2a3c }),
  );
  wandGlow.position.y = 0.26;
  trafficWand.add(wandGlow);

  // Large 3D Digital Etilómetro / Breathalyzer with readable LCD screen (for alcoholemia!)
  const breathalyzerGroup = new THREE.Group();
  breathalyzerGroup.position.set(0.08, 0.06, 0.56);
  breathalyzerGroup.rotation.y = -0.35;
  breathalyzerGroup.scale.setScalar(1.65);
  breathalyzerGroup.visible = false;
  officerArm.add(breathalyzerGroup);

  const meterBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.28, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.4 }),
  );
  breathalyzerGroup.add(meterBody);

  const breathScreenMat = new THREE.MeshBasicMaterial({ map: breathTex });
  const meterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.12), breathScreenMat);
  meterScreen.position.set(0, 0.045, 0.048);
  breathalyzerGroup.add(meterScreen);

  // Green/yellow tactile buttons beneath LCD
  const btnDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  btnDot.rotation.x = Math.PI / 2;
  btnDot.position.set(0, -0.065, 0.048);
  breathalyzerGroup.add(btnDot);

  // White plastic blow mouthpiece tube pointing straight toward driver!
  const mouthpiece = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.022, 0.24, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 }),
  );
  mouthpiece.rotation.x = Math.PI / 2;
  mouthpiece.position.set(0, 0.11, 0.14);
  breathalyzerGroup.add(mouthpiece);

  // 5. Foreground Car Cabin Interior (Sleeker lowered dashboard so full 3D Guardia Civil officer is 100% visible!)
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(0, -0.04, 1.18);
  root.add(cabinGroup);

  const dashMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.72, metalness: 0.12 });
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.56, 0.68), dashMat);
  dash.position.set(0, 0.44, 0);
  cabinGroup.add(dash);

  // Sleek low-profile speedometer / RPM cluster shifted slightly left to open the windshield center-left
  const clusterHood = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.26), dashMat);
  clusterHood.position.set(-0.64, 0.74, 0.14);
  cabinGroup.add(clusterHood);

  const dialGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.54, 0.16),
    new THREE.MeshBasicMaterial({ map: makeDashGaugesTex() }),
  );
  dialGlow.position.set(-0.64, 0.74, 0.28);
  cabinGroup.add(dialGlow);

  // Left & Right windshield A-pillars framing the driver POV
  const pillarGeo = new THREE.BoxGeometry(0.12, 1.65, 0.12);
  const leftPillar = new THREE.Mesh(pillarGeo, dashMat);
  leftPillar.position.set(-1.38, 1.48, 0.04);
  leftPillar.rotation.z = -0.14;
  cabinGroup.add(leftPillar);
  const rightPillar = new THREE.Mesh(pillarGeo, dashMat);
  rightPillar.position.set(1.38, 1.48, 0.04);
  rightPillar.rotation.z = 0.14;
  cabinGroup.add(rightPillar);

  // Animated 3D Steering Wheel (tucked cleanly in bottom-left leaving officer fully clear!)
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(-0.64, 0.74, 0.42);
  steeringWheel.rotation.x = -0.18;
  cabinGroup.add(steeringWheel);

  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.032, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.5 }),
  );
  steeringWheel.add(wheelRim);

  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.046, 16), dashMat);
  wheelHub.rotation.x = Math.PI / 2;
  steeringWheel.add(wheelHub);

  const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.036, 0.025), dashMat);
  steeringWheel.add(spokeH);
  const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.23, 0.025), dashMat);
  spokeV.position.y = -0.12;
  steeringWheel.add(spokeV);

  // Grandma's Clear Tupperware FILLED with Golden Croquetas perched on right dashboard!
  const tupperGroup = new THREE.Group();
  tupperGroup.position.set(0.66, 0.72, 0.02);
  cabinGroup.add(tupperGroup);

  const tupperBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.13, 0.26),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      transparent: true,
      opacity: 0.55,
    }),
  );
  tupperBox.position.y = 0.065;
  tupperGroup.add(tupperBox);

  // Six golden-brown crispy Grandma croquetas visible inside the tupperware!
  const croquetaMat = new THREE.MeshStandardMaterial({ color: 0xc97b2c, roughness: 0.78 });
  const croqGeo = new THREE.CapsuleGeometry(0.032, 0.055, 6, 10);
  croqGeo.rotateZ(Math.PI / 2);
  const croqOffsets: [number, number, number][] = [
    [-0.08, 0.06, -0.05], [0.04, 0.06, -0.05],
    [-0.06, 0.06, 0.05], [0.06, 0.06, 0.05],
    [-0.02, 0.11, 0.0], [0.09, 0.1, 0.01],
  ];
  croqOffsets.forEach(([cx, cy, cz], idx) => {
    const cr = new THREE.Mesh(croqGeo, croquetaMat);
    cr.position.set(cx, cy, cz);
    cr.rotation.y = (idx % 3) * 0.45 - 0.3;
    tupperGroup.add(cr);
  });

  // Slightly ajar red tupperware rim lid so you can see the croquetas peeking out!
  const tupperLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.024, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xc81e32, roughness: 0.35 }),
  );
  tupperLid.position.set(0.02, 0.145, -0.04);
  tupperLid.rotation.z = -0.14;
  tupperLid.rotation.x = -0.1;
  tupperGroup.add(tupperLid);

  // Swaying festive pine-tree car air freshener hanging on upper-right windshield (clear of top HUD card!)
  const airFreshener = new THREE.Group();
  airFreshener.position.set(0.84, 1.66, 0.12);
  cabinGroup.add(airFreshener);

  const stringLine = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), stripeMat);
  stringLine.position.y = -0.08;
  airFreshener.add(stringLine);

  const pineIcon = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.17, 4),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 }),
  );
  pineIcon.position.y = -0.23;
  airFreshener.add(pineIcon);

  return {
    root,
    roadDashes,
    curveSignGroup,
    steeringWheel,
    tupperGroup,
    airFreshener,
    patrolCarGroup,
    sirenBlueL,
    sirenBlueR,
    sirenHaloL,
    sirenHaloR,
    conesGroup,
    officerGroup,
    officerHead,
    officerArm,
    trafficWand,
    breathalyzerGroup,
    breathScreenMat,
    setBreathDisplay,
  };
}
