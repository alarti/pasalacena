import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as CANNON from 'cannon-es';
import type { ControlMode, CrazyEventId, GamePhase, LightsState, PhysicsTrigger, ScenarioId } from './types';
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
  buildRoadTripVignette,
  buildSurpriseVisitVignette,
  buildTambourineMesh,
  buildTurronHalfMesh,
  buildWineBottleMesh,
  buildWineGlassMesh,
  createContactShadow,
  type CandelabraRig,
  type GuestCharacterRig,
  type RoadTripRig,
  type SurpriseVisitRig,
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
const _vec3Proj = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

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
  private readonly surpriseVisit: SurpriseVisitRig;
  private readonly partyDoorLight: THREE.PointLight;
  private readonly roadTrip: RoadTripRig;
  private readonly policeBlueLight: THREE.PointLight;
  private readonly roadAmbientLight: THREE.PointLight;
  private readonly candelabra: CandelabraRig;
  private readonly candleLight: THREE.PointLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly platterMesh: THREE.Object3D;
  private readonly turronBoardMesh: THREE.Object3D;
  private readonly objectBeaconGroup: THREE.Group;
  private readonly objectBeaconRing: THREE.Mesh;
  private readonly objectBeaconDiamond: THREE.Mesh;
  private readonly targetSpotLight: THREE.PointLight;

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
  private persistentDrunkLevel = 0;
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
  private wifeLungeProgress = 0.25;
  private surpriseVisitOutcome: 'active' | 'win' | 'fail' | 'idle' = 'idle';
  private wifeSparkTimer = 0;
  private roadOutcome: 'active' | 'win' | 'fail' | 'idle' = 'idle';
  private roadSteerTarget = 0;
  private breathProgress = 0;
  private activeCrazyEvent: CrazyEventId | null = null;
  private lightsState: LightsState = 'normal';
  private controlMode: ControlMode = 'dock';
  private blackoutActive = false;
  private partyBurstTimer = 0;
  private crazyHopTimer = 0;
  private baseFov = 42;
  private projectedTarget = { x: 0, y: 0, visible: false };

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
    this.hemiLight = new THREE.HemisphereLight(0x8899cc, 0x3b1f14, 0.65);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffdca8, 1.9);
    this.keyLight.position.set(2.8, 5.2, 3.1);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.left = -3.2;
    this.keyLight.shadow.camera.right = 3.2;
    this.keyLight.shadow.camera.top = 3.2;
    this.keyLight.shadow.camera.bottom = -3.2;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 14;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xf6b779, 0.85);
    this.rimLight.position.set(-3.2, 3.4, -3.5);
    this.scene.add(this.rimLight);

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
    this.platterMesh = platter;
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
    this.turronBoardMesh = board;

    // 3D Diegetic Interactive Object Highlight Beacon (illuminates the clickable 3D prop in 'object' mode!)
    this.objectBeaconGroup = new THREE.Group();
    this.objectBeaconGroup.visible = false;
    this.objectBeaconRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.022, 10, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.88,
      }),
    );
    this.objectBeaconRing.rotation.x = Math.PI / 2;
    this.objectBeaconGroup.add(this.objectBeaconRing);

    this.objectBeaconDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.065, 0),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
      }),
    );
    this.objectBeaconDiamond.position.set(0, 0.42, 0);
    this.objectBeaconGroup.add(this.objectBeaconDiamond);

    this.targetSpotLight = new THREE.PointLight(0xfde047, 0, 2.4, 1.5);
    this.targetSpotLight.position.set(0, 0.45, 0.25);
    this.objectBeaconGroup.add(this.targetSpotLight);
    this.scene.add(this.objectBeaconGroup);

    // Seated Family Guests across the table
    this.guests = {
      cunado: buildGuestCharacterMesh('cunado', new THREE.Vector3(-1.42, -0.35, -1.85), 0.32),
      abuela: buildGuestCharacterMesh('abuela', new THREE.Vector3(0.24, -0.38, -1.92), -0.08),
      tio: buildGuestCharacterMesh('tio', new THREE.Vector3(1.62, -0.35, -1.78), -0.36),
    };
    this.scene.add(this.guests.cunado.group, this.guests.abuela.group, this.guests.tio.group);

    // Surprise Visit 3D Vignette: Doorway, La Novia del Sobrino, El Sobrino, & Tu Mujer
    this.surpriseVisit = buildSurpriseVisitVignette(this.textures);
    this.scene.add(this.surpriseVisit.root);

    this.partyDoorLight = new THREE.PointLight(0xff3b9a, 0, 5.5, 1.5);
    this.partyDoorLight.position.set(2.35, 1.45, -1.0);
    this.scene.add(this.partyDoorLight);

    // Night Highway + Guardia Civil Checkpoint 3D Vignette (elevated at Y=14 for instant zero-collision scene swap!)
    this.roadTrip = buildRoadTripVignette();
    this.scene.add(this.roadTrip.root);

    this.policeBlueLight = new THREE.PointLight(0x2563eb, 0, 12, 1.4);
    this.policeBlueLight.position.set(1.2, 16.0, -2.5);
    this.scene.add(this.policeBlueLight);

    this.roadAmbientLight = new THREE.PointLight(0xdbeafe, 0, 14, 1.3);
    this.roadAmbientLight.position.set(-0.6, 16.4, 0.8);
    this.scene.add(this.roadAmbientLight);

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

  public setChaosState(drunkLevel: number, lightsState: LightsState, controlMode?: ControlMode): void {
    this.persistentDrunkLevel = Math.max(0, Math.min(1, drunkLevel));
    this.lightsState = lightsState;
    if (controlMode) {
      this.controlMode = controlMode;
    }
    if (lightsState === 'blackout') {
      this.blackoutActive = true;
    } else if (this.activeScenario !== 'plomos') {
      this.blackoutActive = false;
    }
  }

  public getProjectedTargetScreenPos(): { x: number; y: number; visible: boolean } {
    return this.projectedTarget;
  }

  private getTargetObject3D(scenarioId: ScenarioId): {
    object: THREE.Object3D;
    yOffset: number;
    ringRadius: number;
  } {
    switch (scenarioId) {
      case 'politica':
      case 'ia':
      case 'cripto_primo':
        return { object: this.riojaProp.mesh, yOffset: 0.32, ringRadius: 0.24 };
      case 'polvoron':
      case 'gambas':
      case 'perro_jamon':
      case 'loteria':
      case 'platos':
        return { object: this.platterMesh, yOffset: 0.14, ringRadius: 0.36 };
      case 'vino':
      case 'pacharan':
      case 'discurso':
        return { object: this.playerGlassProp.mesh, yOffset: 0.24, ringRadius: 0.22 };
      case 'cava':
        return { object: this.cavaProp.mesh, yOffset: 0.36, ringRadius: 0.25 };
      case 'turron':
        return { object: this.turronBoardMesh, yOffset: 0.12, ringRadius: 0.34 };
      case 'villancico':
      case 'bingo':
      case 'karaoke_micro':
      case 'cunado_guitarra':
      case 'whatsapp':
      case 'policia':
        return { object: this.tambourineProp.mesh, yOffset: 0.14, ringRadius: 0.28 };
      case 'plomos':
        return { object: this.candelabra.group, yOffset: 0.44, ringRadius: 0.28 };
      case 'suegra_receta':
      case 'amigo_invisible':
      case 'sobras_taper':
        return { object: this.guests.abuela.headGroup, yOffset: 0.05, ringRadius: 0.36 };
      case 'cuentachistes':
      case 'suegro_siesta':
        return { object: this.guests.tio.headGroup, yOffset: 0.05, ringRadius: 0.36 };
      case 'novia_sobrino':
        return { object: this.surpriseVisit.wifeGroup, yOffset: 0.58, ringRadius: 0.38 };
      case 'vuelta_casa':
        return { object: this.roadTrip.tupperGroup, yOffset: 0.12, ringRadius: 0.26 };
      case 'guardia_civil':
        return { object: this.roadTrip.steeringWheel, yOffset: 0.04, ringRadius: 0.32 };
      case 'alcoholemia':
        return { object: this.roadTrip.breathalyzerGroup, yOffset: 0.06, ringRadius: 0.22 };
    }
  }

  public hitTestTargetObject(clientX: number, clientY: number): boolean {
    if (this.gamePhase !== 'playing' || !this.activeScenario || this.controlMode !== 'object') {
      return false;
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);

    const target = this.getTargetObject3D(this.activeScenario);
    const hits = _raycaster.intersectObjects([target.object, this.objectBeaconGroup], true);
    if (hits.length > 0) {
      target.object.getWorldPosition(_vec3Proj);
      this.spawnBurst(_vec3Proj.clone().add(new THREE.Vector3(0, target.yOffset, 0)), 10, 0xfef08a, 1.8, 3.2);
      return true;
    }
    return false;
  }

  public handleTrigger(trigger: PhysicsTrigger): void {
    switch (trigger.type) {
      case 'game-reset':
        this.resetTableProps();
        this.activeScenario = null;
        this.trauma = 0;
        break;

      case 'round-start':
        this.activeCrazyEvent = trigger.crazyEvent ?? null;
        this.lightsState = trigger.lightsState ?? 'normal';
        this.controlMode = trigger.controlMode ?? 'dock';
        this.setupScenarioPhysics(trigger.scenarioId, trigger.speedMultiplier);
        if (this.lightsState === 'blackout') {
          this.blackoutActive = true;
        }
        break;

      case 'lights-change':
        this.lightsState = trigger.state;
        this.blackoutActive = trigger.state === 'blackout';
        if (trigger.state === 'blackout') {
          this.spawnBurst(new THREE.Vector3(0, 1.15, -0.6), 16, 0xfef08a, 2.5, 5.2);
          this.trauma = Math.min(1, this.trauma + 0.22);
        }
        break;

      case 'million-victory':
        this.lightsState = 'normal';
        this.blackoutActive = false;
        this.persistentDrunkLevel = 0;
        this.tipsyTimer = 0;
        this.partyBurstTimer = 999;
        this.roadTrip.root.visible = false;
        this.policeBlueLight.intensity = 0;
        this.roadAmbientLight.intensity = 0;
        (this.scene.background as THREE.Color).setHex(0x1c0d10);
        (this.scene.fog as THREE.FogExp2).color.setHex(0x1c0d10);
        this.spawnBurst(new THREE.Vector3(-0.9, 1.1, 0), 30, 0xfacc15, 3.4, 2.8);
        this.spawnBurst(new THREE.Vector3(0.9, 1.1, 0), 30, 0xfef08a, 3.4, 2.8);
        this.spawnBurst(new THREE.Vector3(0, 1.2, -0.3), 24, 0xf472b6, 3.2, 2.8);
        break;

      case 'tap-progress':
        this.handleTapVisual(trigger.scenarioId, trigger.progress);
        break;

      case 'hold-state':
        this.scenarioHolding = trigger.holding;
        break;

      case 'round-win':
        this.handleWinVisual(trigger.scenarioId, trigger.partyMode, trigger.perfect);
        break;

      case 'round-fail':
        this.handleFailVisual(trigger.scenarioId);
        break;

      case 'shield-saved':
        this.hitstopTimer = 0.04;
        this.blackoutActive = false;
        this.spawnBurst(new THREE.Vector3(0, 0.72, 0.35), 26, 0x4ade80, 2.5, 4.2);
        this.spawnBurst(new THREE.Vector3(0, 0.72, 0.35), 14, 0xf6c959, 2.2, 3.8);
        break;

      case 'fever-start':
        this.partyBurstTimer = 1.9;
        this.trauma = Math.min(1, this.trauma + 0.35);
        this.spawnBurst(new THREE.Vector3(-0.7, 0.95, 0), 22, 0xf97316, 3.2, 4.0);
        this.spawnBurst(new THREE.Vector3(0.7, 0.95, 0), 22, 0xfacc15, 3.2, 4.0);
        break;

      case 'mission-complete':
        this.spawnBurst(new THREE.Vector3(0, 0.9, 0.2), 24, 0x34d399, 2.8, 3.6);
        this.spawnBurst(new THREE.Vector3(0, 0.9, 0.2), 14, 0xfde047, 2.4, 3.4);
        break;

      case 'speed-up':
        this.trauma = Math.min(1, this.trauma + 0.35);
        this.spawnBurst(new THREE.Vector3(0, 0.9, 0), 22, 0xf6c959, 2.8, 4.5);
        break;

      case 'grandma-wine':
        this.tipsyTimer = trigger.duration;
        this.persistentDrunkLevel = Math.max(this.persistentDrunkLevel, trigger.drunkLevel);
        this.grandmaPourTimer = 1.15;
        this.playerFillLevel = 0.98;
        this.playerGlassRig.setFill(this.playerFillLevel);
        this.spawnBurst(new THREE.Vector3(0.46, 0.56, 0.86), 24, 0x99122b, 1.9, 7.5);
        this.trauma = Math.min(1, this.trauma + 0.3);
        break;

      case 'powerup-used':
        if (trigger.powerUpId === 'cafe_anis') {
          this.tipsyTimer = 0;
          this.spawnBurst(new THREE.Vector3(0, 0.65, 0.3), 24, 0xf59e0b, 2.4, 3.5);
        } else if (trigger.powerUpId === 'taper_croquetas') {
          this.spawnBurst(new THREE.Vector3(0, 0.65, 0.3), 24, 0x22c55e, 2.4, 4.0);
        } else if (trigger.powerUpId === 'zambomba_loca') {
          this.partyBurstTimer = 1.4;
          this.trauma = Math.min(1, this.trauma + 0.32);
          // Joyful fiesta prop dance!
          for (const p of this.props) {
            p.body.velocity.y += 1.4 + Math.random() * 1.1;
            p.body.angularVelocity.y += (Math.random() - 0.5) * 9;
          }
          this.spawnBurst(new THREE.Vector3(-0.6, 0.85, 0.1), 20, 0xf472b6, 3.1, 4.2);
          this.spawnBurst(new THREE.Vector3(0.6, 0.85, 0.1), 20, 0xfacc15, 3.1, 4.2);
          this.spawnBurst(new THREE.Vector3(0, 0.95, -0.2), 18, 0x38bdf8, 3.0, 4.0);
        }
        break;

      case 'powerup-earned':
        this.spawnBurst(new THREE.Vector3(0, 0.85, 0.25), 16, 0xfde047, 2.2, 3.2);
        break;

      case 'crazy-event':
        if (trigger.eventId === 'fiesta' || trigger.eventId === 'doble_puntos') {
          this.spawnBurst(new THREE.Vector3(0, 0.95, 0), 22, 0xfacc15, 2.8, 3.8);
        }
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
    this.persistentDrunkLevel = 0;
    this.lightsState = 'normal';
    this.grandmaPourTimer = 0;
    this.wifeLungeProgress = 0.25;
    this.surpriseVisitOutcome = 'idle';
    this.surpriseVisit.girlfriendGroup.visible = false;
    this.surpriseVisit.nephewGroup.visible = false;
    this.surpriseVisit.wifeGroup.visible = false;
    this.surpriseVisit.policeOfficerGroup.visible = false;
    this.surpriseVisit.doorPivot.rotation.y = 0;
    this.partyDoorLight.intensity = 0;
    this.roadOutcome = 'idle';
    this.roadSteerTarget = 0;
    this.breathProgress = 0;
    this.activeCrazyEvent = null;
    this.blackoutActive = false;
    this.partyBurstTimer = 0;
    this.crazyHopTimer = 0;
    this.roadTrip.root.visible = false;
    this.policeBlueLight.intensity = 0;
    this.roadAmbientLight.intensity = 0;
    (this.scene.background as THREE.Color).setHex(0x1c0d10);
    (this.scene.fog as THREE.FogExp2).color.setHex(0x1c0d10);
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
    } else if (scenarioId === 'villancico' || scenarioId === 'bingo' || scenarioId === 'karaoke_micro') {
      this.restoreKeyProp(this.tambourineProp);
      this.tambourineBeatTimer = 0;
    } else if (scenarioId === 'suegro_siesta') {
      // Snoring rattles the crystal glasses!
      this.playerGlassProp.body.angularVelocity.set(0.3, 0, 1.1);
      this.cunadoGlassProp.body.angularVelocity.set(-0.3, 0, -1.1);
      this.trauma = Math.min(1, this.trauma + 0.16);
    } else if (scenarioId === 'pacharan') {
      this.restoreKeyProp(this.playerGlassProp);
      this.playerFillLevel = 0.96;
      this.playerGlassRig.setFill(this.playerFillLevel);
      this.spawnBurst(new THREE.Vector3(0.46, 0.56, 0.86), 14, 0xbe123c, 1.8, 6.5);
    } else if (scenarioId === 'plomos') {
      this.blackoutActive = true;
      this.spawnBurst(new THREE.Vector3(0, 1.1, -0.8), 18, 0xfacc15, 2.4, 5.5);
      this.trauma = Math.min(1, this.trauma + 0.25);
    } else if (scenarioId === 'gambas' || scenarioId === 'perro_jamon' || scenarioId === 'loteria') {
      this.polvoronProps.forEach((p) => this.restoreKeyProp(p));
      this.spawnBurst(
        new THREE.Vector3(0.06, 0.28, 0.14),
        14,
        scenarioId === 'gambas' ? 0xf97316 : scenarioId === 'loteria' ? 0xfacc15 : 0xdc2626,
        2.0,
        5.5,
      );
      if (scenarioId === 'perro_jamon') {
        this.trauma = Math.min(1, this.trauma + 0.2);
      }
    } else if (scenarioId === 'novia_sobrino') {
      this.surpriseVisitOutcome = 'active';
      this.wifeLungeProgress = 0.28;
      this.wifeSparkTimer = 0;
      this.surpriseVisit.girlfriendGroup.visible = true;
      this.surpriseVisit.nephewGroup.visible = true;
      this.surpriseVisit.wifeGroup.visible = true;
      this.surpriseVisit.policeOfficerGroup.visible = false;
      (this.surpriseVisit.hallwayGlow.material as THREE.MeshBasicMaterial).color.setHex(0x5c1158);
      this.partyDoorLight.color.setHex(0xf472b6);
      // Cleanly behind the dining table (z <= -1.52) so ZERO plates/bottles clip through characters!
      this.surpriseVisit.girlfriendGroup.position.set(2.15, -0.02, -1.65);
      this.surpriseVisit.nephewGroup.position.set(1.12, -0.08, -1.86);
      this.surpriseVisit.wifeGroup.position.set(-0.45, -0.02, -1.52);
      // Burst of party confetti sparkles as the girlfriend bursts through the doorway!
      this.spawnBurst(new THREE.Vector3(2.35, 1.05, -1.75), 18, 0xf472b6, 2.2, 3.8);
      this.trauma = Math.min(1, this.trauma + 0.25);
    } else if (scenarioId === 'policia') {
      this.restoreKeyProp(this.tambourineProp);
      this.surpriseVisitOutcome = 'active';
      this.surpriseVisit.girlfriendGroup.visible = false;
      this.surpriseVisit.nephewGroup.visible = false;
      this.surpriseVisit.wifeGroup.visible = false;
      this.surpriseVisit.policeOfficerGroup.visible = true;
      this.surpriseVisit.policeOfficerGroup.position.set(2.35, -0.02, -1.72);
      this.surpriseVisit.policeFlashlightBeam.visible = true;
      this.spawnBurst(new THREE.Vector3(2.2, 1.05, -1.7), 16, 0x3b82f6, 2.0, 3.5);
      this.trauma = Math.min(1, this.trauma + 0.2);
    } else if (
      scenarioId === 'vuelta_casa' ||
      scenarioId === 'guardia_civil' ||
      scenarioId === 'alcoholemia'
    ) {
      this.roadOutcome = 'active';
      this.roadSteerTarget = scenarioId === 'vuelta_casa' ? -0.52 : 0;
      this.breathProgress = 0;
      this.roadTrip.root.visible = true;
      this.roadTrip.tupperGroup.position.set(0.66, 0.72, 0.02);
      this.roadTrip.tupperGroup.rotation.set(0, 0, 0);
      this.roadTrip.curveSignGroup.visible = scenarioId === 'vuelta_casa';
      this.roadTrip.patrolCarGroup.visible = scenarioId !== 'vuelta_casa';
      this.roadTrip.conesGroup.visible = scenarioId !== 'vuelta_casa';
      this.roadTrip.officerGroup.visible = scenarioId !== 'vuelta_casa';
      this.roadTrip.trafficWand.visible = scenarioId === 'guardia_civil';
      this.roadTrip.breathalyzerGroup.visible = scenarioId === 'alcoholemia';
      this.roadTrip.officerGroup.position.set(
        scenarioId === 'alcoholemia' ? -0.34 : -0.56,
        scenarioId === 'alcoholemia' ? 0.06 : 0.08,
        scenarioId === 'alcoholemia' ? -0.82 : -1.85,
      );
      this.roadTrip.setBreathDisplay('SOPLA!', '#f59e0b');
      this.roadAmbientLight.intensity = 2.8;
      (this.scene.background as THREE.Color).setHex(0x08101c);
      (this.scene.fog as THREE.FogExp2).color.setHex(0x08101c);
      // Snap camera immediately to driver POV with sky band clear for top HUD card
      this.camera.position.set(0, 15.22, 2.52);
      this.camCurrentLook.set(0, 15.08, -2.2);
    }

    if (scenarioId !== 'plomos') {
      this.blackoutActive = false;
    }
    if (scenarioId !== 'novia_sobrino' && scenarioId !== 'policia') {
      this.surpriseVisitOutcome = 'idle';
    }
    if (
      scenarioId !== 'vuelta_casa' &&
      scenarioId !== 'guardia_civil' &&
      scenarioId !== 'alcoholemia'
    ) {
      this.roadOutcome = 'idle';
      this.roadTrip.root.visible = false;
      this.policeBlueLight.intensity = 0;
      this.roadAmbientLight.intensity = 0;
      (this.scene.background as THREE.Color).setHex(0x1c0d10);
      (this.scene.fog as THREE.FogExp2).color.setHex(0x1c0d10);
      if (this.camera.position.y > 6) {
        this.camera.position.copy(this.camBasePos);
        this.camCurrentLook.copy(this.camBaseTarget);
      }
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
    } else if (scenarioId === 'gambas') {
      this.polvoronProps.forEach((p, i) => {
        if (i % 2 === 0) p.body.velocity.y = 1.3 + progress * 0.6;
      });
      this.spawnBurst(new THREE.Vector3(0.06, 0.24, 0.14), 14, 0xf97316, 2.3, 6.5);
      this.trauma = Math.min(1, this.trauma + 0.16);
    } else if (scenarioId === 'plomos') {
      // Electric breaker spark flickers the room briefly with each tap!
      this.spawnBurst(new THREE.Vector3(0, 0.85, -0.4), 14, 0xfef08a, 2.6, 4.5);
      this.keyLight.intensity = 1.4;
      this.trauma = Math.min(1, this.trauma + 0.15);
    } else if (scenarioId === 'cunado_guitarra' || scenarioId === 'karaoke_micro') {
      this.tambourineProp.body.velocity.y = 1.2 + progress * 0.7;
      this.spawnBurst(
        new THREE.Vector3(0.2, 0.45, 0.25),
        12,
        scenarioId === 'karaoke_micro' ? 0xd946ef : 0xf59e0b,
        2.4,
        4.5,
      );
      this.trauma = Math.min(1, this.trauma + 0.15);
    } else if (scenarioId === 'alcoholemia') {
      this.breathProgress = progress;
      const reading = Math.max(0, (1 - progress) * 0.48).toFixed(2).replace('.', ',');
      this.roadTrip.setBreathDisplay(reading, progress > 0.72 ? '#4ade80' : '#facc15');
      this.spawnBurst(new THREE.Vector3(-0.18, 15.05, 0.35), 8, 0x93c5fd, 1.8, 2.5);
      this.trauma = Math.min(1, this.trauma + 0.12);
    }
  }

  private handleWinVisual(scenarioId: ScenarioId, partyMode = false, perfect = false): void {
    this.hitstopTimer = 0.045;
    this.blackoutActive = false;
    if (partyMode || perfect) {
      this.partyBurstTimer = Math.max(this.partyBurstTimer, partyMode ? 0.75 : 0.35);
      this.spawnBurst(new THREE.Vector3(0, 0.92, -0.1), perfect ? 20 : 14, 0xfde047, 2.9, 4.0);
    }
    if (scenarioId === 'politica' || scenarioId === 'ia' || scenarioId === 'cripto_primo') {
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
    } else if (scenarioId === 'villancico' || scenarioId === 'bingo') {
      this.tambourineProp.body.velocity.set(0, 2.6, 0);
      this.tambourineProp.body.angularVelocity.set(0, 12, 0);
      this.spawnBurst(new THREE.Vector3(1.16, 0.35, 0.52), 20, 0xf7cb5c, 2.4, 4.0);
    } else if (scenarioId === 'gambas' || scenarioId === 'perro_jamon' || scenarioId === 'loteria') {
      this.spawnBurst(
        new THREE.Vector3(0.06, 0.4, 0.2),
        24,
        scenarioId === 'gambas' ? 0xfb923c : scenarioId === 'loteria' ? 0xfacc15 : 0xf43f5e,
        2.7,
        4.2,
      );
    } else if (scenarioId === 'plomos') {
      // Lights burst triumphantly back on!
      this.keyLight.intensity = 2.6;
      this.spawnBurst(new THREE.Vector3(0, 1.05, -0.2), 28, 0xfef08a, 3.0, 3.8);
    } else if (scenarioId === 'cuentachistes' || scenarioId === 'suegra_receta') {
      this.spawnBurst(new THREE.Vector3(0.2, 0.55, -0.3), 22, 0xf6c959, 2.4, 4.0);
    } else if (scenarioId === 'whatsapp') {
      this.spawnBurst(new THREE.Vector3(0.75, 0.28, 0.62), 20, 0x34d399, 2.6, 4.5);
    } else if (scenarioId === 'novia_sobrino') {
      this.surpriseVisitOutcome = 'win';
      this.wifeLungeProgress = 0.05;
      this.spawnBurst(new THREE.Vector3(1.85, 0.72, -0.58), 24, 0xf472b6, 2.6, 3.5);
      this.spawnBurst(new THREE.Vector3(0.25, 0.65, 0.1), 16, 0xf7d26a, 2.2, 4.0);
    } else if (scenarioId === 'policia') {
      this.surpriseVisitOutcome = 'win';
      // Hide tambourine off the table swiftly as the 3D Police officer nods and leaves!
      this.tambourineProp.body.velocity.set(4.5, 1.4, 1.6);
      this.tambourineProp.body.angularVelocity.set(6, 12, -8);
      this.surpriseVisit.policeFlashlightBeam.visible = false;
      this.spawnBurst(new THREE.Vector3(1.35, 0.85, -1.35), 22, 0x22c55e, 2.4, 3.8);
    } else if (scenarioId === 'vuelta_casa') {
      this.roadOutcome = 'win';
      this.roadSteerTarget = 1.05;
      this.spawnBurst(new THREE.Vector3(0.55, 14.9, 1.25), 18, 0xf7d26a, 2.2, 4.0);
    } else if (scenarioId === 'guardia_civil') {
      this.roadOutcome = 'win';
      this.spawnBurst(new THREE.Vector3(-0.6, 15.2, -0.8), 20, 0x22c55e, 2.4, 3.8);
    } else if (scenarioId === 'alcoholemia') {
      this.roadOutcome = 'win';
      this.roadTrip.setBreathDisplay('0,00 OK', '#22c55e');
      this.spawnBurst(new THREE.Vector3(-0.18, 15.08, 0.35), 24, 0x22c55e, 2.6, 3.5);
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
    } else if (scenarioId === 'novia_sobrino') {
      this.surpriseVisitOutcome = 'fail';
      this.wifeLungeProgress = 1.15;
      // Blonde hair extensions & magenta party glitter flying over the Christmas roast!
      this.spawnBurst(new THREE.Vector3(1.35, 0.82, -0.32), 26, 0xdca048, 3.1, 6.5);
      this.spawnBurst(new THREE.Vector3(1.55, 0.78, -0.45), 18, 0xec4899, 2.8, 5.5);
    } else if (scenarioId === 'policia') {
      this.surpriseVisitOutcome = 'fail';
      this.spawnBurst(new THREE.Vector3(1.42, 0.9, -1.35), 22, 0xef4444, 2.6, 4.5);
      this.spawnBurst(new THREE.Vector3(1.42, 0.9, -1.35), 16, 0x3b82f6, 2.4, 4.5);
    } else if (
      scenarioId === 'vuelta_casa' ||
      scenarioId === 'guardia_civil' ||
      scenarioId === 'alcoholemia'
    ) {
      this.roadOutcome = 'fail';
      if (scenarioId === 'alcoholemia') {
        this.roadTrip.setBreathDisplay('0,68 !!', '#ef4444');
      }
      this.spawnBurst(new THREE.Vector3(0, 15.05, 0.4), 24, 0xef4444, 2.8, 5.5);
      this.spawnBurst(new THREE.Vector3(0.58, 14.98, 1.15), 16, 0xe8b86d, 2.6, 6.5);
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
      this.updateObjectTargetBeacon();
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

    // Crazy Festive Fiesta / Mesa Bailona physics hops & confetti!
    if (this.partyBurstTimer > 0) {
      this.partyBurstTimer = Math.max(0, this.partyBurstTimer - dt);
      if (Math.random() < 0.3) {
        const palette = [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80];
        const col = palette[Math.floor(Math.random() * palette.length)];
        this.spawnBurst(
          new THREE.Vector3((Math.random() - 0.5) * 2.1, 1.05, (Math.random() - 0.5) * 0.8),
          3,
          col,
          1.9,
          3.2,
        );
      }
    }

    if (
      this.gamePhase === 'playing' &&
      (this.activeCrazyEvent === 'mesa_loca' || this.activeCrazyEvent === 'fiesta') &&
      this.activeScenario !== 'vuelta_casa' &&
      this.activeScenario !== 'guardia_civil' &&
      this.activeScenario !== 'alcoholemia'
    ) {
      this.crazyHopTimer -= dt;
      if (this.crazyHopTimer <= 0) {
        this.crazyHopTimer = 0.55;
        if (this.activeCrazyEvent === 'mesa_loca') {
          const hopProp = this.polvoronProps[Math.floor(Math.random() * this.polvoronProps.length)];
          if (hopProp) hopProp.body.velocity.y = 1.45;
          this.tambourineProp.body.velocity.y = 1.25;
        } else {
          this.spawnBurst(
            new THREE.Vector3((Math.random() - 0.5) * 1.8, 1.0, 0),
            6,
            Math.random() > 0.5 ? 0xfacc15 : 0xf472b6,
            2.1,
            3.5,
          );
        }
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

    // Doorway 3D Choreography: Surprise Visit (La Novia + Madre del Sobrino) OR 3D Police Officer!
    const sv = this.surpriseVisit;
    const isVisitScene =
      this.gamePhase === 'playing' &&
      this.activeScenario === 'novia_sobrino';
    const isPoliceDoorScene =
      this.gamePhase === 'playing' &&
      this.activeScenario === 'policia';

    if (isVisitScene) {
      // Swing wooden doorway wide open and pulse magenta party hallway glow
      sv.doorPivot.rotation.y = THREE.MathUtils.damp(sv.doorPivot.rotation.y, 1.48, 7, dt);
      const pulse = 2.6 + Math.sin(this.totalTime * 10) * 0.85;
      this.partyDoorLight.intensity = THREE.MathUtils.damp(this.partyDoorLight.intensity, pulse, 8, dt);

      if (this.surpriseVisitOutcome === 'active') {
        if (this.scenarioHolding) {
          // Player holds la madre del sobrino back while she strains angrily!
          this.wifeLungeProgress = THREE.MathUtils.damp(this.wifeLungeProgress, 0.12, 5.5, dt);
        } else {
          // Without holding, she lunges fiercely toward the girlfriend's hair!
          this.wifeLungeProgress = Math.min(0.95, this.wifeLungeProgress + dt * 0.48);
          this.wifeSparkTimer -= dt;
          if (this.wifeSparkTimer <= 0) {
            this.wifeSparkTimer = 0.22;
            this.spawnBurst(
              new THREE.Vector3(sv.wifeGroup.position.x + 0.18, 0.78, sv.wifeGroup.position.z - 0.1),
              4,
              0xff4d6d,
              1.4,
              4.2,
            );
          }
        }
      }

      // Position La Madre del Sobrino cleanly behind the dining table (z ~ -1.52) lunging rightward toward La Novia!
      const lunge = this.wifeLungeProgress;
      const wifeTargetX = THREE.MathUtils.lerp(-0.48, 0.96, lunge);
      const wifeTargetZ = THREE.MathUtils.lerp(-1.52, -1.56, lunge);
      const strainShake = this.surpriseVisitOutcome === 'active'
        ? Math.sin(this.totalTime * (this.scenarioHolding ? 26 : 19)) * (this.scenarioHolding ? 0.055 : 0.03)
        : 0;
      sv.wifeGroup.position.x = THREE.MathUtils.damp(sv.wifeGroup.position.x, wifeTargetX + strainShake, 10, dt);
      sv.wifeGroup.position.z = THREE.MathUtils.damp(sv.wifeGroup.position.z, wifeTargetZ, 10, dt);
      sv.wifeGroup.position.y = -0.02 + Math.abs(Math.sin(this.totalTime * 11)) * (this.surpriseVisitOutcome === 'win' ? 0.01 : 0.045);
      const wifeLean = this.surpriseVisitOutcome === 'win'
        ? -0.04
        : this.scenarioHolding
          ? -0.2
          : 0.22 + lunge * 0.16;
      sv.wifeGroup.rotation.z = THREE.MathUtils.damp(sv.wifeGroup.rotation.z, -wifeLean, 9, dt);
      sv.wifeHead.rotation.y = Math.sin(this.totalTime * 14) * (this.surpriseVisitOutcome === 'win' ? 0.05 : 0.14);

      const armReach = this.surpriseVisitOutcome === 'win' ? 0.45 : -0.28 + Math.sin(this.totalTime * 22) * 0.25;
      sv.wifeLeftArm.rotation.x = THREE.MathUtils.damp(sv.wifeLeftArm.rotation.x, armReach, 12, dt);
      sv.wifeRightArm.rotation.x = THREE.MathUtils.damp(
        sv.wifeRightArm.rotation.x,
        this.surpriseVisitOutcome === 'win' ? 0.45 : -0.28 - Math.sin(this.totalTime * 22) * 0.25,
        12,
        dt,
      );

      // Position La Novia del Sobrino & El Sobrino clearly behind the right side of the table
      const gfTargetX = this.surpriseVisitOutcome === 'win' ? 2.58 : 1.88;
      const gfTargetZ = this.surpriseVisitOutcome === 'win' ? -1.95 : -1.62;
      sv.girlfriendGroup.position.x = THREE.MathUtils.damp(sv.girlfriendGroup.position.x, gfTargetX, 6, dt);
      sv.girlfriendGroup.position.z = THREE.MathUtils.damp(sv.girlfriendGroup.position.z, gfTargetZ, 6, dt);
      sv.girlfriendGroup.position.y = -0.02 + Math.sin(this.totalTime * 5.2) * 0.02;
      sv.girlfriendWaveArm.rotation.x = -0.82 + Math.sin(this.totalTime * 12) * 0.28;

      const hairWhipFreq = this.surpriseVisitOutcome === 'fail' ? 28 : 9 + lunge * 10;
      const hairWhipAmp = this.surpriseVisitOutcome === 'fail' ? 0.65 : 0.14 + lunge * 0.24;
      sv.girlfriendHair.rotation.z = Math.sin(this.totalTime * hairWhipFreq) * hairWhipAmp;
      sv.girlfriendHair.rotation.x = this.surpriseVisitOutcome === 'fail' ? -0.45 : 0.05 + lunge * 0.15;

      const nephTargetX = this.surpriseVisitOutcome === 'win' ? 2.2 : 1.06;
      const nephTargetZ = this.surpriseVisitOutcome === 'win' ? -2.02 : -1.86;
      sv.nephewGroup.position.x = THREE.MathUtils.damp(sv.nephewGroup.position.x, nephTargetX, 6, dt);
      sv.nephewGroup.position.z = THREE.MathUtils.damp(sv.nephewGroup.position.z, nephTargetZ, 6, dt);
      sv.nephewGroup.position.y = -0.08 + Math.abs(Math.sin(this.totalTime * 7.5)) * 0.025;
      sv.nephewHead.rotation.y = Math.sin(this.totalTime * 6.5) * 0.42;
    } else if (isPoliceDoorScene) {
      // Swing wooden doorway open with flashing BLUE / RED police patrol strobe!
      sv.doorPivot.rotation.y = THREE.MathUtils.damp(sv.doorPivot.rotation.y, 1.5, 7, dt);
      const bluePhase = Math.floor(this.totalTime * 7.5) % 2 === 0;
      (sv.hallwayGlow.material as THREE.MeshBasicMaterial).color.setHex(bluePhase ? 0x1d4ed8 : 0xb91c1c);
      this.partyDoorLight.color.setHex(bluePhase ? 0x3b82f6 : 0xef4444);
      this.partyDoorLight.intensity = THREE.MathUtils.damp(this.partyDoorLight.intensity, 4.2, 10, dt);

      const pTargetX = this.surpriseVisitOutcome === 'win' ? 2.42 : 1.44;
      const pTargetZ = this.surpriseVisitOutcome === 'win' ? -1.85 : -1.54;
      sv.policeOfficerGroup.position.x = THREE.MathUtils.damp(sv.policeOfficerGroup.position.x, pTargetX, 6.5, dt);
      sv.policeOfficerGroup.position.z = THREE.MathUtils.damp(sv.policeOfficerGroup.position.z, pTargetZ, 6.5, dt);
      sv.policeOfficerGroup.position.y = -0.02 + Math.sin(this.totalTime * 4.5) * 0.018;
      // Sternly scanning the table with his flashlight!
      sv.policeOfficerHead.rotation.y =
        this.surpriseVisitOutcome === 'win'
          ? 0.05
          : Math.sin(this.totalTime * 3.8) * 0.34;
      sv.policeOfficerHead.rotation.x =
        this.surpriseVisitOutcome === 'win' ? Math.sin(this.totalTime * 9) * 0.14 : 0.06;
      sv.policeOfficerArm.rotation.y =
        this.surpriseVisitOutcome === 'win' ? -0.4 : -0.18 + Math.sin(this.totalTime * 4.2) * 0.42;
      sv.policeOfficerArm.rotation.x = this.surpriseVisitOutcome === 'win' ? 0.5 : -0.12;
      // Nervous rattling tambourine until player hides it!
      if (this.surpriseVisitOutcome === 'active' && Math.random() < 0.08) {
        this.tambourineProp.body.velocity.y = 0.7;
      }
    } else {
      sv.doorPivot.rotation.y = THREE.MathUtils.damp(sv.doorPivot.rotation.y, 0, 6, dt);
      this.partyDoorLight.intensity = THREE.MathUtils.damp(this.partyDoorLight.intensity, 0, 8, dt);
      if (sv.doorPivot.rotation.y < 0.08) {
        sv.girlfriendGroup.visible = false;
        sv.nephewGroup.visible = false;
        sv.wifeGroup.visible = false;
        sv.policeOfficerGroup.visible = false;
      }
    }

    // Night Highway + Guardia Civil Checkpoint 3D Dynamics
    const isRoadScene =
      this.gamePhase === 'playing' &&
      (this.activeScenario === 'vuelta_casa' ||
        this.activeScenario === 'guardia_civil' ||
        this.activeScenario === 'alcoholemia');

    if (isRoadScene && this.roadTrip.root.visible) {
      const rt = this.roadTrip;
      const t = this.totalTime;

      // Scroll dashed highway center lines fast during driving, brake smoothly during Guardia Civil stop
      const roadSpeed =
        this.activeScenario === 'vuelta_casa'
          ? 14
          : this.activeScenario === 'guardia_civil'
            ? this.scenarioHolding
              ? 1.5
              : 6.5
            : 0;
      if (roadSpeed > 0) {
        for (const dash of rt.roadDashes) {
          dash.position.z += roadSpeed * dt;
          if (dash.position.z > 3.2) {
            dash.position.z -= 8 * 2.8;
          }
        }
      }

      // Swaying dashboard pine air freshener & steering wheel
      rt.airFreshener.rotation.z = Math.sin(t * 4.2) * 0.24 - this.roadSteerTarget * 0.35;
      const steerWobble =
        this.activeScenario === 'vuelta_casa' ? Math.sin(t * 14) * 0.08 : Math.sin(t * 8) * 0.03;
      rt.steeringWheel.rotation.z = THREE.MathUtils.damp(
        rt.steeringWheel.rotation.z,
        -this.roadSteerTarget + steerWobble,
        9,
        dt,
      );

      // Grandma's croquetas tupperware sliding across the dashboard on curves / flipping on fail!
      if (this.activeScenario === 'vuelta_casa') {
        const slideX = this.roadOutcome === 'fail' ? -0.05 : this.roadOutcome === 'win' ? 0.6 : 0.58 - this.scenarioElapsed * 0.13;
        rt.tupperGroup.position.x = THREE.MathUtils.damp(rt.tupperGroup.position.x, slideX, 7, dt);
        rt.tupperGroup.rotation.z = THREE.MathUtils.damp(
          rt.tupperGroup.rotation.z,
          this.roadOutcome === 'fail' ? 1.85 : 0.06 * Math.sin(t * 12),
          8,
          dt,
        );
      }

      // Flashing alternating BLUE Guardia Civil patrol beacons + halo glow!
      if (this.activeScenario === 'guardia_civil' || this.activeScenario === 'alcoholemia') {
        const flashPhase = Math.floor(t * 7.5) % 2 === 0;
        (rt.sirenBlueL.material as THREE.MeshBasicMaterial).color.setHex(
          flashPhase ? 0x60a5fa : 0x0f1f44,
        );
        (rt.sirenBlueR.material as THREE.MeshBasicMaterial).color.setHex(
          flashPhase ? 0x0f1f44 : 0x60a5fa,
        );
        (rt.sirenHaloL.material as THREE.MeshBasicMaterial).opacity = flashPhase ? 0.95 : 0.12;
        (rt.sirenHaloR.material as THREE.MeshBasicMaterial).opacity = flashPhase ? 0.12 : 0.95;
        this.policeBlueLight.intensity = flashPhase ? 5.6 : 2.6;
        this.policeBlueLight.position.x = flashPhase ? 0.85 : 1.55;

        // Officer positioning: centered cleanly in open windshield so full 3D body, Tricornio & hi-vis vest shine!
        const offTargetX = this.activeScenario === 'alcoholemia' ? -0.34 : -0.56;
        const offTargetY = this.activeScenario === 'alcoholemia' ? 0.06 : 0.08;
        const offTargetZ = this.activeScenario === 'alcoholemia' ? -0.82 : -1.85;
        rt.officerGroup.position.x = THREE.MathUtils.damp(rt.officerGroup.position.x, offTargetX, 6, dt);
        rt.officerGroup.position.y = THREE.MathUtils.damp(rt.officerGroup.position.y, offTargetY, 6, dt);
        rt.officerGroup.position.z = THREE.MathUtils.damp(rt.officerGroup.position.z, offTargetZ, 6, dt);
        rt.officerHead.rotation.y = Math.sin(t * 3.1) * 0.12;

        if (this.activeScenario === 'guardia_civil') {
          rt.officerArm.rotation.x = -0.45 + Math.sin(t * 9) * 0.28;
          rt.officerArm.rotation.z = Math.sin(t * 9) * 0.22;
        } else {
          // Extending big digital LCD breathalyzer right toward driver!
          rt.officerArm.rotation.x = THREE.MathUtils.damp(
            rt.officerArm.rotation.x,
            -0.22 + Math.sin(t * 18) * (this.breathProgress * 0.04),
            10,
            dt,
          );
          rt.officerArm.rotation.z = THREE.MathUtils.damp(rt.officerArm.rotation.z, -0.14, 8, dt);
        }
      } else {
        this.policeBlueLight.intensity = 0;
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

    // Dynamic 3D room lighting: blackout, flickering bulbs, disco mode, or cozy Christmas glow!
    let targetKey = 1.9;
    let targetHemi = 0.65;
    let targetRim = 0.85;
    let candleBase = 3.0;

    if (this.gamePhase === 'victory') {
      targetKey = 2.2;
      targetHemi = 0.72;
      targetRim = 1.15;
      candleBase = 3.6;
      this.keyLight.color.setHex(0xffdfa0);
      this.rimLight.color.setHex(0xf6c959);
    } else if (this.blackoutActive || this.lightsState === 'blackout') {
      targetKey = 0.1;
      targetHemi = 0.08;
      targetRim = 0.1;
      candleBase = 4.6;
      this.keyLight.color.setHex(0xffdca8);
      this.rimLight.color.setHex(0xf6b779);
    } else if (this.lightsState === 'flicker') {
      const stutter = Math.sin(t * 29) * Math.cos(t * 17.3);
      const isDarkDip = stutter > 0.25;
      targetKey = isDarkDip ? 0.18 : 1.85;
      targetHemi = isDarkDip ? 0.14 : 0.62;
      targetRim = isDarkDip ? 0.2 : 0.82;
      candleBase = isDarkDip ? 4.2 : 3.0;
      this.keyLight.color.setHex(0xffdca8);
      this.rimLight.color.setHex(0xf6b779);
    } else if (this.lightsState === 'disco') {
      const hueKey = (t * 0.42) % 1;
      const hueRim = (t * 0.42 + 0.5) % 1;
      this.keyLight.color.setHSL(hueKey, 0.78, 0.65);
      this.rimLight.color.setHSL(hueRim, 0.85, 0.62);
      targetKey = 1.55 + Math.sin(t * 12) * 0.55;
      targetHemi = 0.45;
      targetRim = 1.5;
      candleBase = 3.2;
    } else {
      this.keyLight.color.setHex(0xffdca8);
      this.rimLight.color.setHex(0xf6b779);
    }

    const lightDamp = this.lightsState === 'flicker' ? 24 : 9;
    this.keyLight.intensity = THREE.MathUtils.damp(this.keyLight.intensity, targetKey, lightDamp, dt);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, targetHemi, lightDamp, dt);
    this.rimLight.intensity = THREE.MathUtils.damp(this.rimLight.intensity, targetRim, lightDamp, dt);

    // Flickering warm candelabra flames (brighter cozy candlelight during blackout!)
    this.candleLight.intensity = candleBase + Math.sin(t * 11) * 0.28 + Math.cos(t * 17.3) * 0.2;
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
      const bounceSpeed = this.activeCrazyEvent === 'mesa_loca' ? 6.5 : 1.9;
      const bounceAmp = this.activeCrazyEvent === 'mesa_loca' ? 0.055 : 0.022;
      const targetY = rig.basePosition.y + Math.sin(t * bounceSpeed + phaseOffset) * bounceAmp;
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
    const isVisit = isPlaying && this.activeScenario === 'novia_sobrino';
    const isPoliceDoor = isPlaying && this.activeScenario === 'policia';
    animateGuest(
      this.guests.cunado,
      isPlaying &&
        (this.activeScenario === 'politica' ||
          this.activeScenario === 'ia' ||
          this.activeScenario === 'gambas' ||
          this.activeScenario === 'cripto_primo' ||
          this.activeScenario === 'cunado_guitarra'),
      isPlaying &&
        (this.activeScenario === 'politica' ||
          this.activeScenario === 'ia' ||
          this.activeScenario === 'gambas' ||
          this.activeScenario === 'cripto_primo' ||
          this.activeScenario === 'cunado_guitarra'),
      0,
    );
    animateGuest(
      this.guests.abuela,
      isPlaying &&
        (this.activeScenario === 'polvoron' ||
          this.activeScenario === 'villancico' ||
          this.activeScenario === 'loteria' ||
          this.activeScenario === 'suegra_receta' ||
          this.activeScenario === 'bingo' ||
          this.activeScenario === 'amigo_invisible' ||
          this.activeScenario === 'sobras_taper' ||
          this.grandmaPourTimer > 0),
      isPlaying &&
        (this.activeScenario === 'villancico' ||
          this.activeScenario === 'bingo' ||
          this.activeScenario === 'sobras_taper' ||
          this.grandmaPourTimer > 0),
      2.1,
    );
    animateGuest(
      this.guests.tio,
      isPlaying &&
        (this.activeScenario === 'cava' ||
          this.activeScenario === 'discurso' ||
          this.activeScenario === 'cuentachistes' ||
          this.activeScenario === 'pacharan' ||
          this.activeScenario === 'suegro_siesta'),
      isPlaying &&
        (this.activeScenario === 'cava' ||
          this.activeScenario === 'cuentachistes' ||
          this.activeScenario === 'pacharan'),
      4.2,
    );
    // Tuck Grandma & Uncle slightly back during doorway scenes so they don't overlap!
    if (isVisit) {
      this.guests.abuela.group.position.z = THREE.MathUtils.damp(this.guests.abuela.group.position.z, -2.85, 6, dt);
      this.guests.tio.group.position.z = THREE.MathUtils.damp(this.guests.tio.group.position.z, -2.85, 6, dt);
    } else if (isPoliceDoor) {
      this.guests.tio.group.position.z = THREE.MathUtils.damp(this.guests.tio.group.position.z, -2.85, 6, dt);
    }
  }

  private updateCamera(dt: number): void {
    const t = this.totalTime;

    const isRoadScene =
      this.gamePhase !== 'title' &&
      (this.activeScenario === 'vuelta_casa' ||
        this.activeScenario === 'guardia_civil' ||
        this.activeScenario === 'alcoholemia');

    if (this.gamePhase === 'title' || this.gamePhase === 'victory') {
      // Gentle cinematic candlelight showcase / movie-credits sweeping dolly over the Christmas table
      const orbitAmp = this.gamePhase === 'victory' ? 1.15 : 0.55;
      const orbitSpeed = this.gamePhase === 'victory' ? 0.24 : 0.35;
      this.camTargetPos.set(
        Math.sin(t * orbitSpeed) * orbitAmp + this.pointerTiltX * 0.22,
        (this.gamePhase === 'victory' ? 2.15 : 2.32) + Math.cos(t * 0.28) * 0.1 - this.pointerTiltY * 0.1,
        (this.gamePhase === 'victory' ? 3.55 : 3.22) + Math.cos(t * orbitSpeed) * 0.24,
      );
      this.camTargetLook.set(0, 0.42, -0.35);
    } else if (isRoadScene) {
      // Driver-seat POV looking out windshield onto foggy night highway & Guardia Civil checkpoint!
      const roadBump =
        this.activeScenario === 'vuelta_casa' ? Math.sin(t * 22) * 0.025 : 0;
      const focusX =
        this.activeScenario === 'alcoholemia'
          ? -0.18
          : this.activeScenario === 'guardia_civil'
            ? -0.04
            : 0;
      const lookX =
        this.activeScenario === 'alcoholemia'
          ? -0.28
          : this.activeScenario === 'guardia_civil'
            ? 0.05
            : 0;
      this.camTargetPos.set(
        focusX + this.pointerTiltX * 0.08,
        15.22 + roadBump - this.pointerTiltY * 0.04,
        2.52,
      );
      this.camTargetLook.set(lookX, 15.08, -2.2);
    } else {
      // Subtle focus framing toward the active table microgame!
      let fx = 0;
      let fy = 0;
      let fz = 0;
      let lx = 0;
      let ly = this.camBaseTarget.y;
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
      } else if (this.activeScenario === 'novia_sobrino') {
        fx = 0.42;
        fy = -0.18;
        fz = 0.15;
        lx = 0.85;
        ly = 0.62;
        lz = -1.65;
      } else if (this.activeScenario === 'policia') {
        fx = 0.45;
        fy = -0.16;
        fz = 0.1;
        lx = 0.95;
        ly = 0.58;
        lz = -1.55;
      }
      this.camTargetPos.set(
        this.camBasePos.x + fx + this.pointerTiltX * 0.09,
        this.camBasePos.y + fy - this.pointerTiltY * 0.05,
        this.camBasePos.z + fz,
      );
      this.camTargetLook.set(this.camBaseTarget.x + lx * 0.65, ly, lz);
    }

    const dampK = this.gamePhase === 'title' || this.gamePhase === 'victory' ? 2.6 : 5.5;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, dampK, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, dampK, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, dampK, dt);

    this.camCurrentLook.x = THREE.MathUtils.damp(this.camCurrentLook.x, this.camTargetLook.x, dampK, dt);
    this.camCurrentLook.y = THREE.MathUtils.damp(this.camCurrentLook.y, this.camTargetLook.y, dampK, dt);
    this.camCurrentLook.z = THREE.MathUtils.damp(this.camCurrentLook.z, this.camTargetLook.z, dampK, dt);

    // Persistent escalating drunk camera sway, roll, and woozy FOV breathing!
    const pulseTipsy = this.tipsyTimer > 0 ? Math.min(1, this.tipsyTimer / 1.5) : 0;
    const drunkIntensity =
      this.gamePhase === 'playing'
        ? Math.max(this.persistentDrunkLevel, pulseTipsy * 0.7)
        : 0;
    const swayFreq = 1.85 + drunkIntensity * 1.45;
    const swayX = drunkIntensity * Math.sin(t * swayFreq) * (0.16 + drunkIntensity * 0.24);
    const swayY = drunkIntensity * Math.cos(t * (swayFreq * 0.78)) * (0.08 + drunkIntensity * 0.14);

    // Woozy FOV breathing when heavily drunk
    const targetFov = this.baseFov + (drunkIntensity > 0.25 ? Math.sin(t * 1.9) * 3.8 * drunkIntensity : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.08) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
      this.camera.updateProjectionMatrix();
    }

    if (this.trauma > 0 || drunkIntensity > 0.02) {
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
      if (drunkIntensity > 0.02) {
        this.camera.rotateZ(Math.sin(t * (1.7 + drunkIntensity * 1.1)) * (0.045 + drunkIntensity * 0.085));
      }
    } else {
      this.camera.lookAt(this.camCurrentLook);
    }
  }

  private updateObjectTargetBeacon(): void {
    const showObjectMode =
      this.gamePhase === 'playing' &&
      this.controlMode === 'object' &&
      this.activeScenario !== null;

    if (!showObjectMode || !this.activeScenario) {
      this.objectBeaconGroup.visible = false;
      this.targetSpotLight.intensity = 0;
      this.projectedTarget.visible = false;
      return;
    }

    const target = this.getTargetObject3D(this.activeScenario);
    target.object.updateWorldMatrix(true, false);
    target.object.getWorldPosition(_vec3Proj);

    // Position the pulsing 3D golden beacon ring & diamond right around the target prop
    this.objectBeaconGroup.visible = true;
    this.objectBeaconGroup.position.set(_vec3Proj.x, _vec3Proj.y + 0.03, _vec3Proj.z);
    const pulse = 1 + Math.sin(this.totalTime * 6.5) * 0.1;
    const ringScale = (target.ringRadius / 0.32) * pulse;
    this.objectBeaconRing.scale.set(ringScale, ringScale, 1);
    this.objectBeaconRing.rotation.z = this.totalTime * 1.8;
    this.objectBeaconDiamond.position.y = target.yOffset + 0.24 + Math.sin(this.totalTime * 7.5) * 0.05;
    this.objectBeaconDiamond.rotation.y = this.totalTime * 3.2;
    this.targetSpotLight.intensity = this.blackoutActive ? 3.4 : 1.7;

    // Project target center to viewport CSS pixels (zero GC!)
    _vec3Proj.y += target.yOffset;
    this.camera.updateMatrixWorld();
    _vec3Proj.project(this.camera);

    const w = Math.max(this.container.clientWidth, 320);
    const h = Math.max(this.container.clientHeight, 240);
    const rawX = (_vec3Proj.x * 0.5 + 0.5) * w;
    const rawY = (-_vec3Proj.y * 0.5 + 0.5) * h;

    // Keep diegetic object button safely inside playable screen area (never colliding with top HUD or bottom Mejoras)
    const padX = w < 540 ? 94 : 132;
    const minY = w < 540 ? Math.max(225, h * 0.34) : Math.max(205, h * 0.29);
    const maxY = h - (w < 540 ? 118 : 112);

    this.projectedTarget.x = Math.max(padX, Math.min(w - padX, rawX));
    this.projectedTarget.y = Math.max(minY, Math.min(maxY, rawY));
    this.projectedTarget.visible = _vec3Proj.z < 1;
  }

  private handleResize(): void {
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    // Slightly widen FOV on narrow portrait mobile so the whole table stays framed!
    this.baseFov = width < 540 ? 56 : 42;
    this.camera.fov = this.baseFov;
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
