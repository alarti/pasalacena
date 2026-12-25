import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as CANNON from 'cannon-es';
import type { GamePhase, PhysicsTrigger, ScenarioId } from './types';
import { createTableTextures, type TableTextureSet } from './textures';
import {
  buildCandelabraMesh,
  buildCavaBottleMesh,
  buildCorkMesh,
  buildDiningRoomBackdrop,
  buildDinnerSettingMesh,
  buildGuestCharacterMesh,
  buildPolvoronMesh,
  buildPorcelainPlatterMesh,
  buildTambourineMesh,
  buildTurronHalfMesh,
  buildWineBottleMesh,
  buildWineGlassMesh,
  createContactShadow,
  type CandelabraRig,
  type GuestCharacterRig,
  type WineGlassRig,
} from './props';

interface DynamicProp {
  mesh: THREE.Object3D;
  body: CANNON.Body;
  shadow?: THREE.Mesh;
  homePos: CANNON.Vec3;
  homeQuat: CANNON.Quaternion;
  syncOffsetY: number;
}

interface PooledParticle {
  active: boolean;
  life: number;
  maxLife: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
  gravity: number;
}

// Reusable scratch math to guarantee zero GC in render loop
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scaleVec = new THREE.Vector3();
const _color = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class SobremesaScene {
  private readonly container: HTMLElement;
  private readonly isSoftwareGl: boolean;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly textures: TableTextureSet;
  private readonly world: CANNON.World;
  private readonly resizeObserver: ResizeObserver;

  private readonly props: DynamicProp[] = [];
  private readonly playerGlassProp: DynamicProp;
  private readonly playerGlassRig: WineGlassRig;
  private readonly cunadoGlassProp: DynamicProp;
  private readonly cunadoGlassRig: WineGlassRig;
  private readonly riojaProp: DynamicProp;
  private readonly cavaProp: DynamicProp;
  private readonly corkProp: DynamicProp;
  private readonly polvoronProps: DynamicProp[] = [];
  private readonly turronLeftProp: DynamicProp;
  private readonly turronRightProp: DynamicProp;
  private readonly tambourineProp: DynamicProp;

  private readonly guests: Record<'cunado' | 'abuela' | 'tio', GuestCharacterRig>;
  private readonly candelabra: CandelabraRig;
  private readonly candleLight: THREE.PointLight;

  // Zero-GC pooled particle system
  private readonly particleCapacity = 160;
  private readonly particles: PooledParticle[] = [];
  private readonly particleMesh: THREE.InstancedMesh;
  private particleCursor = 0;

  // Camera choreography & juice
  private readonly camBasePos = new THREE.Vector3(0, 2.28, 3.05);
  private readonly camBaseTarget = new THREE.Vector3(0, 0.34, -0.32);
  private readonly camTargetPos = new THREE.Vector3(0, 2.28, 3.05);
  private readonly camTargetLook = new THREE.Vector3(0, 0.34, -0.32);
  private readonly camCurrentLook = new THREE.Vector3(0, 0.34, -0.32);
  private pointerTiltX = 0;
  private pointerTiltY = 0;
  private trauma = 0;
  private hitstopTimer = 0;
  private tipsyTimer = 0;
  private grandmaPourTimer = 0;

  // Active scenario physics choreography
  private gamePhase: GamePhase = 'title';
  private activeScenario: ScenarioId | null = null;
  private scenarioElapsed = 0;
  private scenarioHolding = false;
  private wineSpilled = false;
  private riojaPourTimer = 0;
  private corkLaunched = false;
  private corkDeflected = false;
  private polvoronConsumedCount = 0;
  private cunadoFillLevel = 0.25;
  private playerFillLevel = 0.78;
  private tambourineBeatTimer = 0;
  private wineSpillDropletTimer = 0;

  private frameId = 0;
  private disposed = false;
  private lastNow = performance.now();
  private totalTime = 0;
  private onTickCallback: ((dt: number) => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'sobremesa-canvas');
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1c0d10);
    this.scene.fog = new THREE.FogExp2(0x1c0d10, 0.085);

    // Studio IBL environment map for authentic glass, brass, and porcelain reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    this.camera.position.set(0, 2.35, 3.25);
    this.camera.lookAt(0, 0.4, -0.35);

    this.textures = createTableTextures(this.renderer.capabilities.getMaxAnisotropy());

    // 3-Point Warm Candlelight + Cool Fill Lighting Rig
    const hemi = new THREE.HemisphereLight(0x8899cc, 0x3b1f14, 0.65);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffdca8, 1.9);
    keyLight.position.set(2.8, 5.2, 3.1);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6b779, 0.85);
    rimLight.position.set(-3.2, 3.4, -3.5);
    this.scene.add(rimLight);

    this.candleLight = new THREE.PointLight(0xffa94d, 3.2, 7.5, 1.6);
    this.candleLight.position.set(0, 1.05, -0.78);
    this.scene.add(this.candleLight);

    // Cannon-es Physics World
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -14.5, 0),
    });
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = false;

    const tableMat = new CANNON.Material('table');
    const propMat = new CANNON.Material('prop');
    const contactMat = new CANNON.ContactMaterial(tableMat, propMat, {
      friction: 0.46,
      restitution: 0.24,
    });
    const propPropMat = new CANNON.ContactMaterial(propMat, propMat, {
      friction: 0.32,
      restitution: 0.36,
    });
    this.world.addContactMaterial(contactMat);
    this.world.addContactMaterial(propPropMat);

    // Table collider plane (y = 0)
    const tableBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      material: tableMat,
      shape: new CANNON.Box(new CANNON.Vec3(2.9, 0.2, 1.65)),
      position: new CANNON.Vec3(0, -0.2, 0.05),
    });
    this.world.addBody(tableBody);

    // Subtle invisible far guardrail so chaos stays visually on screen
    const backRail = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Box(new CANNON.Vec3(3.1, 1.5, 0.1)),
      position: new CANNON.Vec3(0, 1.2, -1.65),
    });
    this.world.addBody(backRail);

    // Build static table + dining room architecture
    this.buildFestiveTable();
    this.scene.add(buildDiningRoomBackdrop(this.textures));

    // Candelabra centerpiece
    this.candelabra = buildCandelabraMesh();
    this.candelabra.group.position.set(0, 0.012, -0.82);
    this.scene.add(this.candelabra.group);
    const candShadow = createContactShadow(this.textures.contactShadow, 0.26);
    candShadow.position.set(0, 0.015, -0.82);
    this.scene.add(candShadow);

    // Static dinner place settings
    const playerPlate = buildDinnerSettingMesh();
    playerPlate.position.set(0, 0.012, 1.05);
    this.scene.add(playerPlate);

    const cunadoPlate = buildDinnerSettingMesh();
    cunadoPlate.position.set(-1.35, 0.012, -0.58);
    cunadoPlate.scale.setScalar(0.9);
    this.scene.add(cunadoPlate);

    const abuelaPlate = buildDinnerSettingMesh();
    abuelaPlate.position.set(0.32, 0.012, -0.55);
    abuelaPlate.scale.setScalar(0.88);
    this.scene.add(abuelaPlate);

    // Porcelain polvoron platter (static base on table)
    const platter = buildPorcelainPlatterMesh();
    platter.position.set(0.06, 0.012, 0.14);
    this.scene.add(platter);
    const platShadow = createContactShadow(this.textures.contactShadow, 0.44);
    platShadow.position.set(0.06, 0.014, 0.14);
    this.scene.add(platShadow);

    // Turron carving board (static under turron halves)
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.024, 0.34),
      new THREE.MeshStandardMaterial({
        map: this.textures.woodMap,
        color: 0xffffff,
        roughness: 0.6,
      }),
    );
    board.position.set(-0.84, 0.014, 0.46);
    board.receiveShadow = true;
    this.scene.add(board);

    // Seated Family Guests across the table
    this.guests = {
      cunado: buildGuestCharacterMesh('cunado', new THREE.Vector3(-1.42, -0.35, -1.85), 0.32),
      abuela: buildGuestCharacterMesh('abuela', new THREE.Vector3(0.24, -0.38, -1.92), -0.08),
      tio: buildGuestCharacterMesh('tio', new THREE.Vector3(1.62, -0.35, -1.78), -0.36),
    };
    this.scene.add(this.guests.cunado.group, this.guests.abuela.group, this.guests.tio.group);

    // Dynamic Physics Props
    // 1. Your Wine Glass (front center-right)
    this.playerGlassRig = buildWineGlassMesh(this.isSoftwareGl, 0x6f0b1f);
    this.playerGlassRig.setFill(this.playerFillLevel);
    this.playerGlassProp = this.addDynamicProp({
      mesh: this.playerGlassRig.group,
      shape: new CANNON.Cylinder(0.105, 0.095, 0.48, 12),
      mass: 0.72,
      pos: new CANNON.Vec3(0.46, 0.245, 0.86),
      syncOffsetY: -0.24,
      material: propMat,
      shadowRadius: 0.16,
    });

    // 2. El Cuñado's Wine Glass (left across table)
    this.cunadoGlassRig = buildWineGlassMesh(this.isSoftwareGl, 0x6f0b1f);
    this.cunadoGlassRig.setFill(this.cunadoFillLevel);
    this.cunadoGlassProp = this.addDynamicProp({
      mesh: this.cunadoGlassRig.group,
      shape: new CANNON.Cylinder(0.105, 0.095, 0.48, 12),
      mass: 0.72,
      pos: new CANNON.Vec3(-1.02, 0.245, -0.28),
      syncOffsetY: -0.24,
      material: propMat,
      shadowRadius: 0.16,
    });

    // 3. Rioja Wine Bottle (center-left)
    this.riojaProp = this.addDynamicProp({
      mesh: buildWineBottleMesh(this.textures),
      shape: new CANNON.Cylinder(0.085, 0.115, 0.76, 12),
      mass: 1.5,
      pos: new CANNON.Vec3(-0.62, 0.385, -0.18),
      syncOffsetY: -0.38,
      material: propMat,
      shadowRadius: 0.2,
    });

    // 4. Cava Bottle (far right near El Tío)
    this.cavaProp = this.addDynamicProp({
      mesh: buildCavaBottleMesh(this.textures),
      shape: new CANNON.Cylinder(0.09, 0.125, 0.76, 12),
      mass: 1.65,
      pos: new CANNON.Vec3(1.18, 0.385, -0.38),
      syncOffsetY: -0.38,
      material: propMat,
      shadowRadius: 0.22,
    });

    // 5. Flying Cava Cork
    this.corkProp = this.addDynamicProp({
      mesh: buildCorkMesh(),
      shape: new CANNON.Sphere(0.055),
      mass: 0.18,
      pos: new CANNON.Vec3(1.18, 0.83, -0.38),
      syncOffsetY: -0.05,
      material: propMat,
      shadowRadius: 0.08,
    });

    // 6. Five Physics Polvorones arranged on the porcelain platter
    const wrapperPalette = [0xf4e4c1, 0xd8a84a, 0xa82230, 0xe8d5b2, 0x226842];
    const polvOffsets: [number, number, number][] = [
      [-0.14, 0.09, 0.04],
      [0.08, 0.09, 0.06],
      [-0.02, 0.09, -0.08],
      [0.16, 0.09, -0.06],
      [-0.02, 0.19, 0.0],
    ];
    polvOffsets.forEach(([ox, oy, oz], idx) => {
      const p = this.addDynamicProp({
        mesh: buildPolvoronMesh(wrapperPalette[idx % wrapperPalette.length]),
        shape: new CANNON.Box(new CANNON.Vec3(0.09, 0.048, 0.058)),
        mass: 0.22,
        pos: new CANNON.Vec3(0.06 + ox, oy, 0.14 + oz),
        syncOffsetY: -0.048,
        material: propMat,
        shadowRadius: 0.11,
      });
      p.body.quaternion.setFromEuler(0, idx * 0.55 - 0.8, 0);
      p.homeQuat.copy(p.body.quaternion);
      this.polvoronProps.push(p);
    });

    // 7. Split-ready Turrón de Alicante halves on carving board
    this.turronLeftProp = this.addDynamicProp({
      mesh: buildTurronHalfMesh(this.textures),
      shape: new CANNON.Box(new CANNON.Vec3(0.11, 0.04, 0.085)),
      mass: 0.5,
      pos: new CANNON.Vec3(-0.96, 0.075, 0.46),
      syncOffsetY: -0.04,
      material: propMat,
      shadowRadius: 0.14,
    });

    this.turronRightProp = this.addDynamicProp({
      mesh: buildTurronHalfMesh(this.textures),
      shape: new CANNON.Box(new CANNON.Vec3(0.11, 0.04, 0.085)),
      mass: 0.5,
      pos: new CANNON.Vec3(-0.72, 0.075, 0.46),
      syncOffsetY: -0.04,
      material: propMat,
      shadowRadius: 0.14,
    });

    // 8. Golden Tambourine (front-right festive prop)
    this.tambourineProp = this.addDynamicProp({
      mesh: buildTambourineMesh(),
      shape: new CANNON.Cylinder(0.22, 0.22, 0.06, 12),
      mass: 0.42,
      pos: new CANNON.Vec3(1.16, 0.05, 0.52),
      syncOffsetY: -0.04,
      material: propMat,
      shadowRadius: 0.25,
    });

    // Pooled InstancedMesh Particles (wine droplets, sugar crumbs, sparkles, candle embers)
    const pGeo = new THREE.SphereGeometry(0.024, 6, 6);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.1,
    });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, this.particleCapacity);
    this.particleMesh.frustumCulled = false;
    for (let i = 0; i < this.particleCapacity; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        pos: new THREE.Vector3(0, -10, 0),
        vel: new THREE.Vector3(),
        scale: 0,
        gravity: 9.8,
      });
      _mat4.makeTranslation(0, -10, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setHex(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.particleMesh);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
  }

  private buildFestiveTable(): void {
    // Solid carved walnut table slab beneath tablecloth
    const woodMat = new THREE.MeshStandardMaterial({
      map: this.textures.woodMap,
      bumpMap: this.textures.woodBump,
      bumpScale: 0.015,
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.05,
    });
    const tableSlab = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 3.2), woodMat);
    tableSlab.position.set(0, -0.12, 0.05);
    tableSlab.receiveShadow = true;
    this.scene.add(tableSlab);

    // Cream damask linen tablecloth sitting cleanly atop table (Y = 0.0)
    const linenMat = new THREE.MeshStandardMaterial({
      map: this.textures.linenMap,
      bumpMap: this.textures.linenBump,
      bumpScale: 0.01,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.0,
    });
    const clothTop = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.02, 3.12), linenMat);
    clothTop.position.set(0, -0.01, 0.05);
    clothTop.receiveShadow = true;
    this.scene.add(clothTop);

    // Draped tablecloth skirt along front and sides
    const frontSkirt = new THREE.Mesh(new THREE.BoxGeometry(5.72, 1.2, 0.04), linenMat);
    frontSkirt.position.set(0, -0.6, 1.61);
    this.scene.add(frontSkirt);

    // Burgundy & gold embroidered table runner offset by 0.012m to avoid Z-fighting
    const runnerMat = new THREE.MeshStandardMaterial({
      map: this.textures.runnerMap,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.08,
    });
    const runner = new THREE.Mesh(new THREE.BoxGeometry(5.74, 0.008, 0.86), runnerMat);
    runner.position.set(0, 0.004, -0.18);
    runner.receiveShadow = true;
    this.scene.add(runner);
  }

  private addDynamicProp(opts: {
    mesh: THREE.Object3D;
    shape: CANNON.Shape;
    mass: number;
    pos: CANNON.Vec3;
    syncOffsetY: number;
    material: CANNON.Material;
    shadowRadius: number;
  }): DynamicProp {
    const body = new CANNON.Body({
      mass: opts.mass,
      material: opts.material,
      shape: opts.shape,
      position: opts.pos.clone(),
      linearDamping: 0.28,
      angularDamping: 0.36,
    });
    this.world.addBody(body);
    this.scene.add(opts.mesh);

    const shadow = createContactShadow(this.textures.contactShadow, opts.shadowRadius);
    shadow.position.set(opts.pos.x, 0.015, opts.pos.z);
    this.scene.add(shadow);

    const prop: DynamicProp = {
      mesh: opts.mesh,
      body,
      shadow,
      homePos: opts.pos.clone(),
      homeQuat: new CANNON.Quaternion(),
      syncOffsetY: opts.syncOffsetY,
    };
    this.props.push(prop);
    this.syncPropMesh(prop);
    return prop;
  }

  private syncPropMesh(prop: DynamicProp): void {
    prop.mesh.position.set(
      prop.body.position.x,
      prop.body.position.y + prop.syncOffsetY,
      prop.body.position.z,
    );
    prop.mesh.quaternion.set(
      prop.body.quaternion.x,
      prop.body.quaternion.y,
      prop.body.quaternion.z,
      prop.body.quaternion.w,
    );
    if (prop.shadow) {
      const height = Math.max(0, prop.body.position.y + prop.syncOffsetY);
      prop.shadow.position.set(prop.body.position.x, 0.015, prop.body.position.z);
      const fade = THREE.MathUtils.clamp(1 - height * 0.65, 0.12, 1);
      (prop.shadow.material as THREE.MeshBasicMaterial).opacity = fade * 0.65;
      prop.shadow.scale.setScalar(1 + height * 0.25);
    }
  }

  public setPointerTilt(nx: number, ny: number): void {
    this.pointerTiltX = THREE.MathUtils.clamp(nx, -1, 1);
    this.pointerTiltY = THREE.MathUtils.clamp(ny, -1, 1);
  }

  public setGamePhase(phase: GamePhase): void {
    this.gamePhase = phase;
  }

  public handleTrigger(trigger: PhysicsTrigger): void {
    switch (trigger.type) {
      case 'game-reset':
        this.resetTableProps();
        this.activeScenario = null;
        this.trauma = 0;
        break;

      case 'round-start':
        this.setupScenarioPhysics(trigger.scenarioId, trigger.speedMultiplier);
        break;

      case 'tap-progress':
        this.handleTapVisual(trigger.scenarioId, trigger.progress);
        break;

      case 'hold-state':
        this.scenarioHolding = trigger.holding;
        break;

      case 'round-win':
        this.handleWinVisual(trigger.scenarioId);
        break;

      case 'round-fail':
        this.handleFailVisual(trigger.scenarioId);
        break;

      case 'speed-up':
        this.trauma = Math.min(1, this.trauma + 0.35);
        this.spawnBurst(new THREE.Vector3(0, 0.9, 0), 22, 0xf6c959, 2.8, 4.5);
        break;

      case 'grandma-wine':
        this.tipsyTimer = trigger.duration;
        this.grandmaPourTimer = 1.15;
        this.playerFillLevel = 0.98;
        this.playerGlassRig.setFill(this.playerFillLevel);
        this.spawnBurst(new THREE.Vector3(0.46, 0.56, 0.86), 24, 0x99122b, 1.9, 7.5);
        this.trauma = Math.min(1, this.trauma + 0.3);
        break;
    }
  }

  private resetTableProps(): void {
    for (const p of this.props) {
      p.body.position.copy(p.homePos);
      p.body.quaternion.copy(p.homeQuat);
      p.body.velocity.setZero();
      p.body.angularVelocity.setZero();
      p.mesh.visible = true;
      this.syncPropMesh(p);
    }
    this.cunadoFillLevel = 0.25;
    this.playerFillLevel = 0.78;
    this.cunadoGlassRig.setFill(this.cunadoFillLevel);
    this.playerGlassRig.setFill(this.playerFillLevel);
    this.wineSpilled = false;
    this.riojaPourTimer = 0;
    this.corkLaunched = false;
    this.corkDeflected = false;
    this.polvoronConsumedCount = 0;
    this.tipsyTimer = 0;
    this.grandmaPourTimer = 0;
  }

  private restoreKeyProp(prop: DynamicProp): void {
    prop.body.position.copy(prop.homePos);
    prop.body.quaternion.copy(prop.homeQuat);
    prop.body.velocity.setZero();
    prop.body.angularVelocity.setZero();
    prop.mesh.visible = true;
  }

  private setupScenarioPhysics(scenarioId: ScenarioId, speedMultiplier: number): void {
    this.activeScenario = scenarioId;
    this.scenarioElapsed = 0;
    this.scenarioHolding = false;
    this.wineSpilled = false;
    this.riojaPourTimer = 0;
    this.corkLaunched = false;
    this.corkDeflected = false;

    // Gently re-seat any fallen key props for the incoming microgame so the challenge is always fair & readable
    if (scenarioId === 'politica') {
      this.restoreKeyProp(this.riojaProp);
      this.restoreKeyProp(this.cunadoGlassProp);
      this.cunadoFillLevel = 0.16;
      this.cunadoGlassRig.setFill(this.cunadoFillLevel);
      // Slight shake on El Cuñado's glass as he starts lecturing
      this.cunadoGlassProp.body.angularVelocity.set(0, 0, 1.2);
    } else if (scenarioId === 'polvoron') {
      this.polvoronConsumedCount = 0;
      this.polvoronProps.forEach((p) => this.restoreKeyProp(p));
    } else if (scenarioId === 'vino') {
      this.restoreKeyProp(this.playerGlassProp);
      this.playerFillLevel = 0.85;
      this.playerGlassRig.setFill(this.playerFillLevel);
      // Someone's elbow bumps your glass! Apply initial angular velocity tilt
      const dir = Math.random() > 0.5 ? 1 : -1;
      const strength = 2.15 * Math.sqrt(speedMultiplier);
      this.playerGlassProp.body.angularVelocity.set(0.35, 0, dir * strength);
      this.playerGlassProp.body.velocity.set(-dir * 0.25, 0.35, 0.08);
    } else if (scenarioId === 'cava') {
      this.restoreKeyProp(this.cavaProp);
      this.restoreKeyProp(this.corkProp);
      this.corkProp.body.position.set(1.18, 0.82, -0.38);
      this.corkProp.body.velocity.setZero();
    } else if (scenarioId === 'turron') {
      this.restoreKeyProp(this.turronLeftProp);
      this.restoreKeyProp(this.turronRightProp);
    } else if (scenarioId === 'villancico') {
      this.restoreKeyProp(this.tambourineProp);
      this.tambourineBeatTimer = 0;
    }
  }

  private handleTapVisual(scenarioId: ScenarioId, progress: number): void {
    if (scenarioId === 'polvoron') {
      const idx = Math.min(this.polvoronProps.length - 1, this.polvoronConsumedCount);
      const target = this.polvoronProps[idx];
      if (target) {
        // Launch polvoron toward player mouth with powdered-sugar puff!
        target.body.velocity.set(
          (Math.random() - 0.5) * 0.6,
          2.6,
          3.4,
        );
        target.body.angularVelocity.set(8, 5, 6);
        this.spawnBurst(
          new THREE.Vector3(target.body.position.x, target.body.position.y + 0.06, target.body.position.z),
          14,
          0xf8efe0,
          1.9,
          5.2,
        );
      }
      this.polvoronConsumedCount += 1;
      this.trauma = Math.min(1, this.trauma + 0.2);
    } else if (scenarioId === 'turron') {
      this.turronLeftProp.body.velocity.y = 1.2 + progress * 0.8;
      this.turronRightProp.body.velocity.y = 1.2 + progress * 0.8;
      this.spawnBurst(new THREE.Vector3(-0.84, 0.14, 0.46), 12, 0xf2dbb0, 2.2, 7.5);
      this.trauma = Math.min(1, this.trauma + 0.22);
    } else if (scenarioId === 'whatsapp') {
      // Buzzing phone tap sparks on the right edge of the table
      this.tambourineProp.body.velocity.y = 0.9;
      this.spawnBurst(new THREE.Vector3(0.75, 0.18, 0.62), 10, 0x34d399, 2.0, 5.0);
      this.trauma = Math.min(1, this.trauma + 0.14);
    }
  }

  private handleWinVisual(scenarioId: ScenarioId): void {
    this.hitstopTimer = 0.045;
    if (scenarioId === 'politica' || scenarioId === 'ia') {
      // Start pouring wine animation from Rioja bottle into El Cuñado's glass
      this.riojaPourTimer = 0.72;
      this.spawnBurst(new THREE.Vector3(-1.02, 0.56, -0.28), 20, 0x8e1227, 1.5, 8.5);
    } else if (scenarioId === 'polvoron') {
      this.spawnBurst(new THREE.Vector3(0.06, 0.4, 0.35), 24, 0xfff8ea, 2.5, 4.0);
    } else if (scenarioId === 'vino' || scenarioId === 'discurso') {
      // Crisp upright snap & golden chime sparkle
      this.playerGlassProp.body.angularVelocity.scale(0.1, this.playerGlassProp.body.angularVelocity);
      this.spawnBurst(new THREE.Vector3(0.46, 0.56, 0.86), 18, 0xf7d26a, 1.9, 3.8);
    } else if (scenarioId === 'cava') {
      this.corkDeflected = true;
      this.corkProp.body.velocity.set(4.8, 3.2, -1.6);
      this.corkProp.body.angularVelocity.set(14, 10, -12);
      this.spawnBurst(new THREE.Vector3(1.18, 0.92, -0.38), 24, 0xffe49e, 3.0, 5.0);
    } else if (scenarioId === 'platos') {
      this.spawnBurst(new THREE.Vector3(0.25, 0.32, 0.42), 22, 0xfdf5e6, 2.4, 4.5);
    } else if (scenarioId === 'turron') {
      // Clean split of the two halves!
      this.turronLeftProp.body.velocity.set(-1.35, 1.9, 0.15);
      this.turronLeftProp.body.angularVelocity.set(2, 3, 5);
      this.turronRightProp.body.velocity.set(1.35, 1.9, -0.15);
      this.turronRightProp.body.angularVelocity.set(-2, -3, -5);
      this.spawnBurst(new THREE.Vector3(-0.84, 0.18, 0.46), 24, 0xe8c78b, 2.8, 6.5);
    } else if (scenarioId === 'villancico') {
      this.tambourineProp.body.velocity.set(0, 2.6, 0);
      this.tambourineProp.body.angularVelocity.set(0, 12, 0);
      this.spawnBurst(new THREE.Vector3(1.16, 0.35, 0.52), 20, 0xf7cb5c, 2.4, 4.0);
    } else if (scenarioId === 'whatsapp') {
      this.spawnBurst(new THREE.Vector3(0.75, 0.28, 0.62), 20, 0x34d399, 2.6, 4.5);
    }
  }

  private handleFailVisual(scenarioId: ScenarioId): void {
    this.hitstopTimer = 0.06;
    this.trauma = Math.min(1, this.trauma + 0.78);

    // Real Cannon-es table slam shockwave rattling props across the table!
    for (const p of this.props) {
      const rx = (Math.random() - 0.5) * 1.4;
      const rz = (Math.random() - 0.5) * 1.2;
      p.body.velocity.x += rx;
      p.body.velocity.y += 1.6 + Math.random() * 1.4;
      p.body.velocity.z += rz;
      p.body.angularVelocity.x += (Math.random() - 0.5) * 5;
      p.body.angularVelocity.z += (Math.random() - 0.5) * 5;
    }

    if (scenarioId === 'vino') {
      // Dramatic wine glass spill!
      this.wineSpilled = true;
      this.playerGlassProp.body.angularVelocity.set(0.5, 0, -6.5);
      this.playerFillLevel = 0.08;
      this.playerGlassRig.setFill(this.playerFillLevel);
      this.spawnBurst(new THREE.Vector3(0.46, 0.42, 0.86), 34, 0x7d0a1f, 2.6, 9.5);
    } else if (scenarioId === 'cava') {
      this.corkProp.body.velocity.set(-2.5, 4.4, 2.8);
      this.spawnBurst(new THREE.Vector3(1.18, 0.9, -0.38), 28, 0xfff5d6, 3.2, 6.0);
    } else {
      this.spawnBurst(new THREE.Vector3(0, 0.45, 0.1), 22, 0xc81e32, 2.6, 7.0);
    }
  }

  private spawnBurst(
    origin: THREE.Vector3,
    count: number,
    hexColor: number,
    speed: number,
    gravity: number,
  ): void {
    _color.setHex(hexColor);
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particleCapacity;

      p.active = true;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.55;
      p.pos.copy(origin);
      const theta = Math.random() * Math.PI * 2;
      const spread = 0.35 + Math.random() * 0.65;
      p.vel.set(
        Math.cos(theta) * speed * spread,
        speed * (0.55 + Math.random() * 0.65),
        Math.sin(theta) * speed * spread,
      );
      p.scale = 0.75 + Math.random() * 0.85;
      p.gravity = gravity;

      this.particleMesh.setColorAt(this.particleCursor === 0 ? this.particleCapacity - 1 : this.particleCursor - 1, _color);
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  public startLoop(onTick: (dt: number) => void): void {
    this.onTickCallback = onTick;
    this.lastNow = performance.now();

    const tick = () => {
      if (this.disposed) return;

      const now = performance.now();
      const realDt = Math.min(Math.max((now - this.lastNow) / 1000, 0), 0.22);
      const animDt = Math.min(realDt, 0.08);
      this.lastNow = now;
      this.totalTime += realDt;

      // Advance decoupled game rules in true real-time
      if (this.onTickCallback) {
        this.onTickCallback(realDt);
      }

      // Hitstop pauses physics briefly for crunchy impact feel while camera & shake keep ticking
      let simDt = realDt;
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - realDt);
        simDt = realDt * 0.12;
      }

      if (this.gamePhase !== 'paused') {
        this.updateScenarioDynamics(simDt);
        this.world.step(1 / 60, simDt, 8);
        for (const prop of this.props) {
          this.syncPropMesh(prop);
        }
        this.updateParticles(animDt);
        this.updateGuestsAndCandles(animDt);
      }

      this.updateCamera(animDt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = requestAnimationFrame(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateScenarioDynamics(dt: number): void {
    this.scenarioElapsed += dt;
    if (this.tipsyTimer > 0) {
      this.tipsyTimer = Math.max(0, this.tipsyTimer - dt);
    }
    if (this.grandmaPourTimer > 0) {
      this.grandmaPourTimer = Math.max(0, this.grandmaPourTimer - dt);
      if (Math.random() < 0.45) {
        this.spawnBurst(new THREE.Vector3(0.46, 0.55, 0.86), 2, 0x8f0d26, 0.7, 9.5);
      }
    }

    // Rioja pouring choreography on politica win
    if (this.riojaPourTimer > 0) {
      this.riojaPourTimer = Math.max(0, this.riojaPourTimer - dt);
      const t = 1 - this.riojaPourTimer / 0.72;
      const lift = Math.sin(t * Math.PI);
      this.riojaProp.body.position.set(
        THREE.MathUtils.lerp(-0.62, -0.78, lift),
        0.385 + lift * 0.44,
        THREE.MathUtils.lerp(-0.18, -0.28, lift),
      );
      this.riojaProp.body.velocity.setZero();
      this.riojaProp.body.angularVelocity.setZero();
      this.riojaProp.body.quaternion.setFromEuler(0, 0, lift * 1.18);

      this.cunadoFillLevel = Math.min(0.92, this.cunadoFillLevel + dt * 1.15);
      this.cunadoGlassRig.setFill(this.cunadoFillLevel);

      if (Math.random() < 0.65) {
        this.spawnBurst(new THREE.Vector3(-1.02, 0.54, -0.28), 2, 0x7b0c20, 0.6, 11);
      }
    }

    // Active wine glass tipping physics during 'vino'
    if (this.gamePhase === 'playing' && this.activeScenario === 'vino' && !this.wineSpilled) {
      const body = this.playerGlassProp.body;
      if (this.scenarioHolding) {
        // Spring torque restores glass upright while player holds!
        const euler = new CANNON.Vec3();
        body.quaternion.toEuler(euler);
        body.angularVelocity.x += (-euler.x * 18 - body.angularVelocity.x * 7) * dt;
        body.angularVelocity.z += (-euler.z * 18 - body.angularVelocity.z * 7) * dt;
        // Subtle nervous wobble to resist
        body.angularVelocity.z += Math.sin(this.totalTime * 19) * 1.8 * dt;
        body.position.x = THREE.MathUtils.damp(body.position.x, 0.46, 8, dt);
        body.position.z = THREE.MathUtils.damp(body.position.z, 0.86, 8, dt);
      } else {
        // Gravity + tilt torque threatens to topple the glass!
        body.angularVelocity.z += -2.8 * dt;
        this.wineSpillDropletTimer -= dt;
        if (this.wineSpillDropletTimer <= 0) {
          this.wineSpillDropletTimer = 0.16;
          this.spawnBurst(
            new THREE.Vector3(body.position.x, body.position.y + 0.2, body.position.z),
            2,
            0x7c0b20,
            0.9,
            9.5,
          );
        }
      }
    }

    // Shaking cava bottle & launching cork during 'cava'
    if (this.gamePhase === 'playing' && this.activeScenario === 'cava' && !this.corkDeflected) {
      this.cavaProp.body.angularVelocity.z = Math.sin(this.totalTime * 36) * 2.1;
      if (!this.corkLaunched && this.scenarioElapsed > 0.35) {
        this.corkLaunched = true;
        this.corkProp.body.velocity.set(-0.85, 3.6, 1.25);
        this.corkProp.body.angularVelocity.set(6, 4, 8);
        this.spawnBurst(new THREE.Vector3(1.18, 0.85, -0.38), 10, 0xfff2cc, 2.2, 4.5);
      }
    }

    // Rhythmic tambourine bounce during 'villancico'
    if (this.gamePhase === 'playing' && this.activeScenario === 'villancico') {
      this.tambourineBeatTimer -= dt;
      if (this.tambourineBeatTimer <= 0) {
        this.tambourineBeatTimer = 0.34;
        this.tambourineProp.body.velocity.y = 1.9;
        this.tambourineProp.body.angularVelocity.y = this.scenarioHolding ? 5 : 11;
        this.spawnBurst(
          new THREE.Vector3(
            this.tambourineProp.body.position.x,
            this.tambourineProp.body.position.y + 0.1,
            this.tambourineProp.body.position.z,
          ),
          4,
          0xf2c85b,
          1.4,
          3.5,
        );
      }
    }
  }

  private updateParticles(dt: number): void {
    let anyDirty = false;
    for (let i = 0; i < this.particleCapacity; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyDirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeTranslation(0, -10, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.02) {
        p.pos.y = 0.02;
        p.vel.y *= -0.3;
        p.vel.x *= 0.7;
        p.vel.z *= 0.7;
      }
      const s = p.scale * (1 - p.life / p.maxLife);
      _scaleVec.setScalar(Math.max(0.001, s));
      _quatA.identity();
      _mat4.compose(p.pos, _quatA, _scaleVec);
      this.particleMesh.setMatrixAt(i, _mat4);
    }
    if (anyDirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private updateGuestsAndCandles(dt: number): void {
    const t = this.totalTime;

    // Flickering warm candelabra flames
    this.candleLight.intensity = 3.0 + Math.sin(t * 11) * 0.25 + Math.cos(t * 17.3) * 0.18;
    this.candelabra.flames.forEach((flame, idx) => {
      const s = 0.92 + Math.sin(t * 14 + idx * 2.1) * 0.12;
      flame.scale.set(1, s, 1);
      flame.rotation.z = Math.sin(t * 9 + idx) * 0.08;
    });

    // Subtle idle breathing & active character lean-in!
    const animateGuest = (
      rig: GuestCharacterRig,
      active: boolean,
      gesturing: boolean,
      phaseOffset: number,
    ) => {
      const targetZ = rig.basePosition.z + (active ? 0.34 : 0);
      const targetY = rig.basePosition.y + Math.sin(t * 1.9 + phaseOffset) * 0.022;
      rig.group.position.z = THREE.MathUtils.damp(rig.group.position.z, targetZ, 6, dt);
      rig.group.position.y = targetY;

      const headNod = active ? Math.sin(t * 11) * 0.12 : Math.sin(t * 1.5 + phaseOffset) * 0.04;
      rig.headGroup.rotation.x = THREE.MathUtils.damp(
        rig.headGroup.rotation.x,
        (active ? 0.14 : 0) + headNod,
        8,
        dt,
      );
      rig.headGroup.rotation.z = Math.sin(t * 2.2 + phaseOffset) * 0.05;

      const armTargetX = gesturing ? -0.78 + Math.sin(t * 14) * 0.22 : 0;
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, armTargetX, 10, dt);
    };

    const isPlaying = this.gamePhase === 'playing';
    animateGuest(
      this.guests.cunado,
      isPlaying && (this.activeScenario === 'politica' || this.activeScenario === 'ia'),
      isPlaying && (this.activeScenario === 'politica' || this.activeScenario === 'ia'),
      0,
    );
    animateGuest(
      this.guests.abuela,
      isPlaying &&
        (this.activeScenario === 'polvoron' ||
          this.activeScenario === 'villancico' ||
          this.grandmaPourTimer > 0),
      isPlaying && (this.activeScenario === 'villancico' || this.grandmaPourTimer > 0),
      2.1,
    );
    animateGuest(
      this.guests.tio,
      isPlaying && (this.activeScenario === 'cava' || this.activeScenario === 'discurso'),
      isPlaying && this.activeScenario === 'cava',
      4.2,
    );
  }

  private updateCamera(dt: number): void {
    const t = this.totalTime;

    if (this.gamePhase === 'title') {
      // Gentle cinematic candlelight showcase sway over the Christmas table
      this.camTargetPos.set(
        Math.sin(t * 0.35) * 0.55 + this.pointerTiltX * 0.22,
        2.32 + Math.cos(t * 0.28) * 0.08 - this.pointerTiltY * 0.1,
        3.22 + Math.cos(t * 0.35) * 0.14,
      );
      this.camTargetLook.set(0, 0.38, -0.35);
    } else {
      // Subtle focus framing toward the active table microgame!
      let fx = 0;
      let fz = 0;
      let lx = 0;
      let lz = -0.3;
      if (this.activeScenario === 'politica') {
        fx = -0.38;
        lx = -0.78;
        lz = -0.5;
      } else if (this.activeScenario === 'polvoron') {
        fx = 0.08;
        fz = -0.14;
        lx = 0.12;
        lz = -0.15;
      } else if (this.activeScenario === 'vino') {
        fx = 0.28;
        fz = -0.12;
        lx = 0.38;
        lz = 0.55;
      } else if (this.activeScenario === 'cava') {
        fx = 0.45;
        lx = 0.95;
        lz = -0.45;
      } else if (this.activeScenario === 'turron') {
        fx = -0.35;
        fz = -0.1;
        lx = -0.72;
        lz = 0.35;
      } else if (this.activeScenario === 'villancico') {
        fx = 0.35;
        lx = 0.65;
        lz = 0.15;
      }
      this.camTargetPos.set(
        this.camBasePos.x + fx + this.pointerTiltX * 0.09,
        this.camBasePos.y - this.pointerTiltY * 0.05,
        this.camBasePos.z + fz,
      );
      this.camTargetLook.set(this.camBaseTarget.x + lx * 0.65, this.camBaseTarget.y, lz);
    }

    const dampK = this.gamePhase === 'title' ? 3.2 : 5.5;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, dampK, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, dampK, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, dampK, dt);

    this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, this.camTargetLook.x, dampK, dt);
    this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, this.camTargetLook.y, dampK, dt);
    this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, this.camTargetLook.z, dampK, dt);

    // Decaying trauma^2 camera shake + subtle dizzy sway when tipsy from Grandma's wine
    const tipsyFactor = this.tipsyTimer > 0 ? Math.min(1, this.tipsyTimer / 1.5) : 0;
    const swayX = tipsyFactor * Math.sin(t * 2.9) * 0.22;
    const swayY = tipsyFactor * Math.cos(t * 2.1) * 0.1;

    if (this.trauma > 0 || tipsyFactor > 0) {
      if (this.trauma > 0) {
        this.trauma = Math.max(0, this.trauma - dt * 2.1);
      }
      const shake = this.trauma * this.trauma;
      _vec3A.set(
        Math.sin(t * 47.3) * 0.14 * shake + swayX,
        Math.cos(t * 53.7) * 0.11 * shake + swayY,
        0,
      );
      _vec3B.copy(this.camCurrentLook).add(_vec3A);
      this.camera.lookAt(_vec3B);
      if (tipsyFactor > 0) {
        this.camera.rotateZ(Math.sin(t * 2.4) * 0.065 * tipsyFactor);
      }
    } else {
      this.camera.lookAt(this.camCurrentLook);
    }
  }

  private handleResize(): void {
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    // Slightly widen FOV on narrow portrait mobile so the whole table stays framed!
    this.camera.fov = width < 540 ? 56 : 42;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.textures.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
