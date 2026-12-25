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
