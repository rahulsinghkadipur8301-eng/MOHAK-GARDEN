import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  ArrowLeft,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  DoorOpen,
  RotateCw,
} from 'lucide-react';
import { TOWNSHIP_TOWERS, type TowerSpec } from '../data/propertyData';
import {
  createContactShadowTexture,
  detectSoftwareGl,
} from './proceduralTextures';
import {
  createAsphaltRoadTexture,
  createCityTerrainPack,
  createContextFacadePack,
  createEstatePodiumTexture,
  createLightPoolTexture,
  createManicuredLawnTexture,
  createResortPoolTexture,
  createSkyDomeTexture,
  createTowerFacadePack,
  type OasisLightingMode,
} from './oasisTextures';
import {
  applyMaterialLightingMode,
  buildCentralOasisPodium,
  buildIconic22StoreyTower,
  buildSurroundingVirarContext,
  type OasisMaterialLibrary,
} from './oasisBuilders';
import { createResidenceTexturePack } from './residenceTextures';
import {
  applyResidenceInteriorLighting,
  buildRealisticCutawayHome,
  createResidenceMaterials,
  getResidenceCameraView,
  type InteriorLightingMode,
  type ResidencePlanKey,
  type ResidenceRoomKey,
} from './residenceBuilder';

export type LightingPreset = OasisLightingMode;
export type CameraPreset = 'masterplan' | 'clubhouse' | 'skyline' | 'garden';
export type MasterplanStageMode = 'exterior' | 'interior';

interface TownshipCanvasProps {
  onBookTower: (towerName: string) => void;
}

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  masterplan: {
    label: 'Oasis Aerial',
    pos: [-46, 33, 66],
    target: [0.5, 2.2, 1.5],
  },
  clubhouse: {
    label: 'Pool & Clubhouse',
    pos: [-28, 17, 36],
    target: [-7.5, 1.5, 11.5],
  },
  skyline: {
    label: '22-Storey Skyline',
    pos: [52, 20, 48],
    target: [0, 9.5, -5],
  },
  garden: {
    label: 'Central Oval Lawns',
    pos: [-18, 15, 25],
    target: [0.8, 3.2, -5.5],
  },
};

const INTERIOR_ROOM_BUTTONS: Array<{ key: ResidenceRoomKey; label: string }> = [
  { key: 'dollhouse', label: '3D Home' },
  { key: 'living', label: 'Living' },
  { key: 'master', label: 'Master' },
  { key: 'kitchen', label: 'Kitchen' },
  { key: 'bath', label: 'Bath' },
  { key: 'balcony', label: 'Balcony' },
  { key: 'blueprint', label: 'Top Plan' },
];

const FLOOR_LEVEL_OPTIONS = [8, 14, 21] as const;

const _scratchPos = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();

function defaultPlanForTower(tower: TowerSpec | null): ResidencePlanKey {
  if (!tower) return '2 BHK';
  if (tower.configurations.includes('3 BHK') && !tower.configurations.includes('1 BHK')) {
    return '3 BHK';
  }
  return '2 BHK';
}

export function TownshipCanvas({ onBookTower }: TownshipCanvasProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [stageMode, setStageMode] = useState<MasterplanStageMode>('exterior');
  const lighting: LightingPreset = 'twilight';
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('masterplan');
  const [selectedTower, setSelectedTower] = useState<TowerSpec | null>(TOWNSHIP_TOWERS[4]);
  const [interiorPlan, setInteriorPlan] = useState<ResidencePlanKey>('2 BHK');
  const [interiorRoom, setInteriorRoom] = useState<ResidenceRoomKey>('dollhouse');
  const [interiorLighting, setInteriorLighting] = useState<InteriorLightingMode>('daylight');
  const [activeFloor, setActiveFloor] = useState<number>(14);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [webglReady, setWebglReady] = useState(true);

  const controlsApiRef = useRef<{
    setLighting: (mode: LightingPreset) => void;
    setInteriorLighting: (mode: InteriorLightingMode) => void;
    flyToPreset: (preset: CameraPreset) => void;
    focusTower: (tower: TowerSpec) => void;
    setAutoOrbit: (enabled: boolean) => void;
    enterTowerInterior: (tower: TowerSpec, plan: ResidencePlanKey, floorNum?: number) => void;
    exitTowerInterior: () => void;
    setInteriorPlanView: (plan: ResidencePlanKey, room: ResidenceRoomKey) => void;
  } | null>(null);

  const onSelectTowerRef = useRef(setSelectedTower);
  onSelectTowerRef.current = setSelectedTower;
  const onStageModeRef = useRef(setStageMode);
  onStageModeRef.current = setStageMode;
  const onInteriorPlanRef = useRef(setInteriorPlan);
  onInteriorPlanRef.current = setInteriorPlan;
  const onInteriorRoomRef = useRef(setInteriorRoom);
  onInteriorRoomRef.current = setInteriorRoom;
  const onActiveFloorRef = useRef(setActiveFloor);
  onActiveFloorRef.current = setActiveFloor;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = mount.clientWidth || 1200;
    const initHeight = mount.clientHeight || 660;
    renderer.setSize(initWidth, initHeight);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050d22);
    scene.fog = new THREE.FogExp2(0x071228, 0.0021);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.22;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, initWidth / initHeight, 0.25, 680);
    camera.position.set(...CAMERA_PRESETS.masterplan.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.masterplan.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.468;
    controls.minPolarAngle = 0.16;
    controls.minDistance = 8; // Allows zooming deep into a 22-storey tower to enter floor cutaway!
    controls.maxDistance = 128;
    controls.enablePan = true;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.45;
    controls.update();

    // =========================================================================
    // STAGE A: EXTERIOR 16-ACRE 7-TOWER ILLUMINATED OASIS MASTERPLAN
    // =========================================================================
    const exteriorGroup = new THREE.Group();
    scene.add(exteriorGroup);

    const skyTextures: Partial<Record<LightingPreset, THREE.CanvasTexture>> = {
      twilight: createSkyDomeTexture('twilight'),
    };
    const getSkyTexture = (mode: LightingPreset): THREE.CanvasTexture => {
      if (!skyTextures[mode]) {
        skyTextures[mode] = createSkyDomeTexture(mode);
      }
      return skyTextures[mode]!;
    };
    const skyDomeMat = new THREE.MeshBasicMaterial({
      map: getSkyTexture('twilight'),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(340, 48, 28), skyDomeMat);
    skyDome.rotation.y = 0;
    exteriorGroup.add(skyDome);

    // Exterior Lights (Warm lighting reduced by 50% per user request!)
    const hemiLight = new THREE.HemisphereLight(0x2d4e8a, 0x14100c, 0.34);
    exteriorGroup.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf0a060, 0.38);
    keyLight.position.set(-72, 24, -46);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 190;
    const shadowSpan = 56;
    keyLight.shadow.camera.left = -shadowSpan;
    keyLight.shadow.camera.right = shadowSpan;
    keyLight.shadow.camera.top = shadowSpan;
    keyLight.shadow.camera.bottom = -shadowSpan;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    exteriorGroup.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4b74b8, 0.46);
    rimLight.position.set(55, 36, 48);
    exteriorGroup.add(rimLight);

    const lawnPointLight = new THREE.PointLight(0xf0be78, 14, 42, 1.5);
    lawnPointLight.position.set(0.6, 6.2, 1.6);
    exteriorGroup.add(lawnPointLight);

    const poolPointLight = new THREE.PointLight(0x28dcff, 30, 28, 1.5);
    poolPointLight.position.set(-14.6, 3.8, 13.8);
    exteriorGroup.add(poolPointLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const facadePack = createTowerFacadePack(maxAniso);
    const contextFacadePack = createContextFacadePack(maxAniso);
    const cityTerrainPack = createCityTerrainPack(maxAniso);
    const estatePodiumTex = createEstatePodiumTexture(maxAniso);
    const lawnTex = createManicuredLawnTexture(maxAniso);
    const asphaltTex = createAsphaltRoadTexture(maxAniso);
    const poolTex = createResortPoolTexture(maxAniso);
    const contactShadowTex = createContactShadowTexture();
    const warmGlowTex = createLightPoolTexture(
      'rgba(245, 200, 118, 0.65)',
      'rgba(240, 158, 62, 0.22)',
      'rgba(240, 140, 42, 0)'
    );
    const poolGlowTex = createLightPoolTexture(
      'rgba(62, 230, 255, 0.68)',
      'rgba(18, 178, 242, 0.25)',
      'rgba(10, 120, 210, 0)'
    );
    const cityLightSpriteTex = createLightPoolTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(255, 236, 195, 0.42)',
      'rgba(255, 216, 155, 0)'
    );

    const mats: OasisMaterialLibrary = {
      facadePack,
      contextFacadePack,
      cityTerrainPack,
      contactShadowTex,
      cityLightSpriteTex,
      towerFacadeMat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: facadePack.twilightMap,
        emissive: new THREE.Color(0xe8bc7a),
        emissiveMap: facadePack.emissiveMap,
        emissiveIntensity: 0.76,
        bumpMap: facadePack.bumpMap,
        bumpScale: 0.14,
        roughnessMap: facadePack.roughnessMap,
        roughness: 0.72,
        metalness: 0.16,
      }),
      sandstoneMat: new THREE.MeshStandardMaterial({
        color: 0x7d7060,
        roughness: 0.78,
        metalness: 0.06,
      }),
      bronzeMat: new THREE.MeshStandardMaterial({
        color: 0x2c231b,
        roughness: 0.36,
        metalness: 0.72,
      }),
      champagneMat: new THREE.MeshStandardMaterial({
        color: 0xc9a063,
        roughness: 0.28,
        metalness: 0.82,
      }),
      darkGlassMat: new THREE.MeshPhysicalMaterial({
        color: 0x22364d,
        roughness: 0.12,
        metalness: 0.22,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.78,
      }),
      warmLobbyGlowMat: new THREE.MeshStandardMaterial({
        color: 0xf5dfb6,
        emissive: 0xe8ae5c,
        emissiveIntensity: 1.1,
        roughness: 0.22,
        metalness: 0.12,
      }),
      coveLedMat: new THREE.MeshStandardMaterial({
        color: 0xf7e6c4,
        emissive: 0xebb866,
        emissiveIntensity: 1.28,
        roughness: 0.22,
      }),
      beaconRedMat: new THREE.MeshStandardMaterial({
        color: 0xff4d4d,
        emissive: 0xff2222,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
      podiumStoneMat: new THREE.MeshStandardMaterial({
        color: 0x3b434f,
        map: estatePodiumTex,
        roughness: 0.88,
        metalness: 0.04,
      }),
      curbStoneMat: new THREE.MeshStandardMaterial({
        color: 0x524c44,
        roughness: 0.86,
        metalness: 0.02,
      }),
      lawnMat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: lawnTex,
        emissive: 0x1e4014,
        emissiveIntensity: 0.44,
        roughness: 0.92,
        metalness: 0.0,
      }),
      asphaltMat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: asphaltTex,
        roughness: 0.84,
        metalness: 0.06,
      }),
      timberMat: new THREE.MeshStandardMaterial({
        color: 0x5c3a20,
        roughness: 0.68,
        metalness: 0.05,
      }),
      poolWaterMat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: poolTex,
        emissive: 0x12d8ff,
        emissiveMap: poolTex,
        emissiveIntensity: 1.55,
        roughness: 0.1,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      poolGlowDecalMat: new THREE.MeshBasicMaterial({
        map: poolGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.65,
      }),
      warmGlowDecalMat: new THREE.MeshBasicMaterial({
        map: warmGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.28,
      }),
      lampHeadMat: new THREE.MeshStandardMaterial({
        color: 0xf7ebd2,
        emissive: 0xebb968,
        emissiveIntensity: 1.55,
        roughness: 0.18,
      }),
      perimeterRibbonMat: new THREE.MeshStandardMaterial({
        color: 0xf7e8c6,
        emissive: 0xebb65e,
        emissiveIntensity: 1.65,
        roughness: 0.2,
      }),
      cityTerrainMat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: cityTerrainPack.twilightMap,
        emissive: 0xebbd78,
        emissiveMap: cityTerrainPack.emissiveMap,
        emissiveIntensity: 0.82,
        roughness: 0.95,
        metalness: 0.0,
      }),
      contextBuildingMat: new THREE.MeshStandardMaterial({
        color: 0x848fa3,
        map: contextFacadePack.twilightMap,
        emissive: 0xe6be82,
        emissiveMap: contextFacadePack.emissiveMap,
        emissiveIntensity: 0.46,
        roughness: 0.86,
        metalness: 0.06,
      }),
      selectionRingMat: new THREE.MeshStandardMaterial({
        color: 0xf7d08a,
        emissive: 0xd99e46,
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.6,
      }),
      headlightTrailMat: new THREE.MeshBasicMaterial({
        color: 0xf5d494,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.48,
      }),
      taillightTrailMat: new THREE.MeshBasicMaterial({
        color: 0xf24a3a,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.45,
      }),
    };

    const surrounding = buildSurroundingVirarContext(mats, isSoftwareGl);
    exteriorGroup.add(surrounding.group);

    const oasisPodium = buildCentralOasisPodium(mats, isSoftwareGl);
    exteriorGroup.add(oasisPodium);

    const towerHighlightRings = new Map<string, THREE.Mesh>();
    const raycastProxies: THREE.Mesh[] = [];
    for (const spec of TOWNSHIP_TOWERS) {
      const built = buildIconic22StoreyTower(spec, mats, isSoftwareGl);
      exteriorGroup.add(built.group);
      exteriorGroup.add(built.proxy);
      towerHighlightRings.set(spec.id, built.highlightRing);
      raycastProxies.push(built.proxy);
    }

    applyMaterialLightingMode('twilight', mats, surrounding);

    // =========================================================================
    // STAGE B: ZOOM-INSIDE 22-STOREY FLOOR CUTAWAY HOMES (1 BHK / 2 BHK / 3 BHK)
    // =========================================================================
    const interiorGroup = new THREE.Group();
    interiorGroup.visible = false;
    scene.add(interiorGroup);

    const intHemi = new THREE.HemisphereLight(0xf3f6fc, 0x352b22, 0.58);
    const intKey = new THREE.DirectionalLight(0xfff1dc, 1.28);
    intKey.position.set(14, 15, 10);
    intKey.castShadow = !isSoftwareGl;
    intKey.shadow.mapSize.set(1024, 1024);
    intKey.shadow.camera.near = 2;
    intKey.shadow.camera.far = 48;
    intKey.shadow.camera.left = -12;
    intKey.shadow.camera.right = 12;
    intKey.shadow.camera.top = 12;
    intKey.shadow.camera.bottom = -12;
    intKey.shadow.bias = -0.0005;
    intKey.shadow.normalBias = 0.02;
    const intFill = new THREE.DirectionalLight(0xbcd4ef, 0.42);
    intFill.position.set(-12, 11, -8);
    const intWarmAccent = new THREE.PointLight(0xffdcb0, 3.8, 16, 1.6);
    intWarmAccent.position.set(0, 3.2, 0.5);
    interiorGroup.add(intHemi, intKey, intFill, intWarmAccent);

    const resTex = createResidenceTexturePack(maxAniso);
    const resMats = createResidenceMaterials(resTex, contactShadowTex);
    const home1Bhk = buildRealisticCutawayHome('1 BHK', resMats, isSoftwareGl);
    const home2Bhk = buildRealisticCutawayHome('2 BHK', resMats, isSoftwareGl);
    const home3Bhk = buildRealisticCutawayHome('3 BHK', resMats, isSoftwareGl);
    home1Bhk.visible = false;
    home2Bhk.visible = true;
    home3Bhk.visible = false;
    interiorGroup.add(home1Bhk, home2Bhk, home3Bhk);

    // Subtle GPU Bloom (50% softer strength)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(initWidth, initHeight),
        0.19,
        0.48,
        0.86
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      renderer.compile(scene, camera);
    }

    // Scene Mode & Zoom-Inside Engine State
    let currentStage: MasterplanStageMode = 'exterior';
    let currentLighting: LightingPreset = 'twilight';
    let currentInteriorLighting: InteriorLightingMode = 'daylight';
    let currentFocusedTower: TowerSpec = TOWNSHIP_TOWERS[4];
    let savedExtPos = new THREE.Vector3(...CAMERA_PRESETS.masterplan.pos);
    let savedExtTarget = new THREE.Vector3(...CAMERA_PRESETS.masterplan.target);
    let lastStageSwitchAt = 0;

    let desiredPos: THREE.Vector3 | null = null;
    let desiredTarget: THREE.Vector3 | null = null;
    let autoOrbitActive = false;
    let lastFrameTime = performance.now();
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (disposed) return;
        polls += 1;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED && polls < 18) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function applyExteriorAtmosphere(mode: LightingPreset) {
      skyDomeMat.map = getSkyTexture(mode);
      skyDomeMat.needsUpdate = true;

      if (mode === 'twilight') {
        scene.background = new THREE.Color(0x050d22);
        scene.fog = new THREE.FogExp2(0x071228, 0.0021);
        scene.environmentIntensity = 0.22;
        keyLight.color.setHex(0xf0a060);
        keyLight.intensity = 0.38;
        keyLight.position.set(-72, 24, -46);
        hemiLight.color.setHex(0x2d4e8a);
        hemiLight.groundColor.setHex(0x14100c);
        hemiLight.intensity = 0.34;
        rimLight.color.setHex(0x4b74b8);
        rimLight.intensity = 0.46;
        lawnPointLight.intensity = 14;
        poolPointLight.intensity = 30;
        renderer.toneMappingExposure = 1.08;
        if (bloomPass) bloomPass.strength = 0.19;
      } else if (mode === 'golden') {
        scene.background = new THREE.Color(0xdcb890);
        scene.fog = new THREE.FogExp2(0xd8b893, 0.0024);
        scene.environmentIntensity = 0.78;
        keyLight.color.setHex(0xffd596);
        keyLight.intensity = 2.25;
        keyLight.position.set(-64, 30, -24);
        hemiLight.color.setHex(0xd4e2f4);
        hemiLight.groundColor.setHex(0x6e5942);
        hemiLight.intensity = 0.86;
        rimLight.color.setHex(0x9dc2eb);
        rimLight.intensity = 0.68;
        lawnPointLight.intensity = 3;
        poolPointLight.intensity = 3;
        renderer.toneMappingExposure = 1.06;
        if (bloomPass) bloomPass.strength = 0.1;
      } else {
        scene.background = new THREE.Color(0xcde2f2);
        scene.fog = new THREE.FogExp2(0xd4e4f0, 0.0022);
        scene.environmentIntensity = 0.92;
        keyLight.color.setHex(0xfff6e6);
        keyLight.intensity = 2.6;
        keyLight.position.set(44, 62, 42);
        hemiLight.color.setHex(0xd8eeff);
        hemiLight.groundColor.setHex(0x636e54);
        hemiLight.intensity = 0.95;
        rimLight.color.setHex(0xa8ccf0);
        rimLight.intensity = 0.62;
        lawnPointLight.intensity = 0;
        poolPointLight.intensity = 0;
        renderer.toneMappingExposure = 1.05;
        if (bloomPass) bloomPass.strength = 0.06;
      }
      applyMaterialLightingMode(mode, mats, surrounding);
    }

    function setInteriorPlanVisible(plan: ResidencePlanKey) {
      home1Bhk.visible = plan === '1 BHK';
      home2Bhk.visible = plan === '2 BHK';
      home3Bhk.visible = plan === '3 BHK';
    }

    function enterTowerInterior(
      tower: TowerSpec,
      plan: ResidencePlanKey,
      floorNum?: number
    ) {
      if (currentStage === 'exterior') {
        savedExtPos.copy(camera.position);
        savedExtTarget.copy(controls.target);
      }
      currentStage = 'interior';
      currentFocusedTower = tower;
      lastStageSwitchAt = performance.now();

      exteriorGroup.visible = false;
      interiorGroup.visible = true;
      setInteriorPlanVisible(plan);

      applyResidenceInteriorLighting(currentInteriorLighting, {
        scene,
        renderer,
        hemi: intHemi,
        key: intKey,
        fill: intFill,
        accent: intWarmAccent,
      });
      if (bloomPass) bloomPass.strength = 0.05;

      controls.minDistance = 2.8;
      controls.maxDistance = 26;
      controls.autoRotate = false;
      autoOrbitActive = false;

      const view = getResidenceCameraView(plan, 'dollhouse');
      // Place camera cleanly at interior dollhouse angle
      camera.position.set(view.pos[0] * 1.15, view.pos[1] * 1.15, view.pos[2] * 1.15);
      controls.target.set(...view.target);
      desiredPos = new THREE.Vector3(...view.pos);
      desiredTarget = new THREE.Vector3(...view.target);

      onSelectTowerRef.current(tower);
      onInteriorPlanRef.current(plan);
      onInteriorRoomRef.current('dollhouse');
      if (typeof floorNum === 'number') onActiveFloorRef.current(floorNum);
      onStageModeRef.current('interior');
      lastFrameTime = performance.now();
      requestRender();
    }

    function exitTowerInterior() {
      if (currentStage === 'exterior') return;
      currentStage = 'exterior';
      lastStageSwitchAt = performance.now();

      interiorGroup.visible = false;
      exteriorGroup.visible = true;
      applyExteriorAtmosphere(currentLighting);

      controls.minDistance = 8;
      controls.maxDistance = 128;

      // Return cleanly outside the inspected tower (slightly pulled back so zoom-in won't immediately retrigger)
      const backPos = savedExtPos.clone();
      const dir = backPos.clone().sub(savedExtTarget);
      if (dir.length() < 28) {
        dir.normalize().multiplyScalar(32);
        backPos.copy(savedExtTarget).add(dir);
      }
      camera.position.copy(backPos);
      controls.target.copy(savedExtTarget);
      desiredPos = null;
      desiredTarget = null;

      onStageModeRef.current('exterior');
      lastFrameTime = performance.now();
      requestRender();
    }

    function setInteriorPlanView(plan: ResidencePlanKey, room: ResidenceRoomKey) {
      setInteriorPlanVisible(plan);
      const view = getResidenceCameraView(plan, room);
      desiredPos = new THREE.Vector3(...view.pos);
      desiredTarget = new THREE.Vector3(...view.target);
      lastFrameTime = performance.now();
      requestRender();
    }

    let canvasInView = true;

    function requestRender() {
      if (disposed || !canvasInView || document.hidden) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed || !canvasInView || document.hidden) {
          renderBusy = false;
          return;
        }
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastFrameTime) / 1000, 0.08);
        lastFrameTime = now;

        let animating = autoOrbitActive && !isSoftwareGl && currentStage === 'exterior';
        if (desiredPos && desiredTarget) {
          if (isSoftwareGl) {
            camera.position.copy(desiredPos);
            controls.target.copy(desiredTarget);
            desiredPos = null;
            desiredTarget = null;
          } else {
            const alpha = 1 - Math.exp(-5.5 * dt);
            camera.position.lerp(desiredPos, alpha);
            controls.target.lerp(desiredTarget, alpha);
            if (
              camera.position.distanceTo(desiredPos) < 0.12 &&
              controls.target.distanceTo(desiredTarget) < 0.12
            ) {
              camera.position.copy(desiredPos);
              controls.target.copy(desiredTarget);
              desiredPos = null;
              desiredTarget = null;
            } else {
              animating = true;
            }
          }
        }

        controls.update();
        if (composer) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }

        const done = () => {
          renderBusy = false;
          if (renderDirty || animating) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    // Automatic Zoom-In -> Inside 22-Storey Floor Cutaway & Zoom-Out -> Back to Masterplan!
    controls.addEventListener('start', () => {
      desiredPos = null;
      desiredTarget = null;
    });
    controls.addEventListener('change', () => {
      const now = performance.now();
      if (now - lastStageSwitchAt > 900 && !desiredPos) {
        if (currentStage === 'exterior') {
          // Check if user zoomed deeply into ANY of the seven 22-storey towers
          let closestTower: TowerSpec | null = null;
          let minDist = Infinity;
          for (const t of TOWNSHIP_TOWERS) {
            const d = Math.hypot(
              camera.position.x - t.x,
              (camera.position.y - Math.min(t.height, Math.max(4, camera.position.y))) * 0.7,
              camera.position.z - t.z
            );
            if (d < minDist) {
              minDist = d;
              closestTower = t;
            }
          }
          const orbitDist = camera.position.distanceTo(controls.target);
          if (closestTower && (minDist < 16.5 || (orbitDist < 18.5 && minDist < 25))) {
            const estFloor = Math.max(
              2,
              Math.min(22, Math.round((camera.position.y / Math.max(1, closestTower.height)) * 22))
            );
            enterTowerInterior(closestTower, defaultPlanForTower(closestTower), estFloor);
            return;
          }
        } else {
          // If user zooms far out inside the home cutaway, smoothly step back out to the 7-tower masterplan
          const orbitDist = camera.position.distanceTo(controls.target);
          if (orbitDist > 24.2) {
            exitTowerInterior();
            return;
          }
        }
      }
      requestRender();
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (currentStage !== 'exterior') return;
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastProxies, false);
      if (hits.length > 0) {
        const tower = hits[0].object.userData.tower as TowerSpec;
        if (tower) {
          onSelectTowerRef.current(tower);
          applyTowerFocus(tower);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    function applyTowerFocus(tower: TowerSpec) {
      if (currentStage === 'interior') {
        exitTowerInterior();
      }
      currentFocusedTower = tower;
      for (const [id, ring] of towerHighlightRings) {
        ring.visible = id === tower.id;
      }
      _scratchTarget.set(tower.x, tower.height * 0.48, tower.z);
      const radialLen = Math.hypot(tower.x, tower.z) || 1;
      const outX = (tower.x / radialLen) * 20;
      const outZ = (tower.z / radialLen) * 20 + 10;
      _scratchPos.set(
        tower.x + outX * 0.65,
        tower.height * 0.72 + 5,
        tower.z + Math.max(17, outZ)
      );
      desiredTarget = _scratchTarget.clone();
      desiredPos = _scratchPos.clone();
      lastFrameTime = performance.now();
      requestRender();
    }

    function applyLightingPreset(mode: LightingPreset) {
      currentLighting = mode;
      if (currentStage === 'exterior') {
        applyExteriorAtmosphere(mode);
        requestRender();
      }
    }

    function flyToCameraPreset(preset: CameraPreset) {
      if (currentStage === 'interior') {
        exitTowerInterior();
      }
      const cfg = CAMERA_PRESETS[preset];
      desiredPos = new THREE.Vector3(...cfg.pos);
      desiredTarget = new THREE.Vector3(...cfg.target);
      lastFrameTime = performance.now();
      requestRender();
    }

    function toggleAutoOrbit(enabled: boolean) {
      autoOrbitActive = enabled;
      controls.autoRotate = enabled && !isSoftwareGl && currentStage === 'exterior';
      lastFrameTime = performance.now();
      requestRender();
    }

    function applyInteriorLightMode(mode: InteriorLightingMode) {
      currentInteriorLighting = mode;
      if (currentStage === 'interior') {
        applyResidenceInteriorLighting(mode, {
          scene,
          renderer,
          hemi: intHemi,
          key: intKey,
          fill: intFill,
          accent: intWarmAccent,
        });
        requestRender();
      }
    }

    controlsApiRef.current = {
      setLighting: applyLightingPreset,
      setInteriorLighting: applyInteriorLightMode,
      flyToPreset: flyToCameraPreset,
      focusTower: applyTowerFocus,
      setAutoOrbit: toggleAutoOrbit,
      enterTowerInterior,
      exitTowerInterior,
      setInteriorPlanView,
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const handleContextRestored = () => {
      setWebglReady(true);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!mount || disposed) return;
      const w = mount.clientWidth || 1200;
      const h = mount.clientHeight || 660;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const handleVisibilityChange = () => {
      if (!document.hidden && canvasInView && !disposed) {
        lastFrameTime = performance.now();
        requestRender();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let visibilityObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          const inView = entries.some((entry) => entry.isIntersecting);
          canvasInView = inView;
          if (inView && !document.hidden && !disposed) {
            lastFrameTime = performance.now();
            requestRender();
          }
        },
        { rootMargin: '120px 0px', threshold: 0.01 }
      );
      visibilityObserver.observe(mount);
    }

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      composer?.dispose();
      facadePack.dispose();
      contextFacadePack.dispose();
      cityTerrainPack.dispose();
      Object.values(skyTextures).forEach((tex) => tex?.dispose());
      estatePodiumTex.dispose();
      lawnTex.dispose();
      asphaltTex.dispose();
      poolTex.dispose();
      contactShadowTex.dispose();
      warmGlowTex.dispose();
      poolGlowTex.dispose();
      cityLightSpriteTex.dispose();
      resTex.dispose();
      resMats.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  const handleCameraChange = (preset: CameraPreset) => {
    setCameraPreset(preset);
    controlsApiRef.current?.flyToPreset(preset);
  };

  const handleSelectTower = (tower: TowerSpec) => {
    setSelectedTower(tower);
    controlsApiRef.current?.focusTower(tower);
  };

  const handleStepInsideTower = (planOverride?: ResidencePlanKey) => {
    const tower = selectedTower ?? TOWNSHIP_TOWERS[4];
    const plan = planOverride ?? defaultPlanForTower(tower);
    setInteriorPlan(plan);
    setInteriorRoom('dollhouse');
    controlsApiRef.current?.enterTowerInterior(tower, plan, activeFloor);
  };

  const handleExitInterior = () => {
    controlsApiRef.current?.exitTowerInterior();
  };

  const handleInteriorPlanSwitch = (plan: ResidencePlanKey) => {
    setInteriorPlan(plan);
    controlsApiRef.current?.setInteriorPlanView(plan, interiorRoom);
  };

  const handleInteriorRoomSwitch = (room: ResidenceRoomKey) => {
    setInteriorRoom(room);
    controlsApiRef.current?.setInteriorPlanView(interiorPlan, room);
  };

  const handleInteriorLightingSwitch = (mode: InteriorLightingMode) => {
    setInteriorLighting(mode);
    controlsApiRef.current?.setInteriorLighting(mode);
  };

  const handleToggleOrbit = () => {
    setAutoOrbit((prev) => {
      const next = !prev;
      controlsApiRef.current?.setAutoOrbit(next);
      return next;
    });
  };

  return (
    <div
      className="relative w-full h-[465px] sm:h-[620px] lg:h-[680px] overflow-hidden rounded-2xl border border-[#CFC2AE] bg-[#050D22] shadow-2xl"
      data-testid="township-3d-stage"
      data-stage={stageMode}
      data-lighting={lighting}
      data-camera={cameraPreset}
      data-interior-plan={interiorPlan}
    >
      {/* Dedicated isolated WebGL Canvas Mount */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {!webglReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A1326] p-8 text-center text-[#FAF7F2]">
          <Building2 className="w-10 h-10 text-[#E6C07B] mb-3" />
          <p className="font-display text-2xl font-semibold">
            Mohak Garden City · 16-Acre 7-Tower 3D Masterplan
          </p>
          <p className="text-sm text-[#C8BFA8] mt-2 max-w-md">
            Interactive 3D view is temporarily paused on this device. You can still inspect all seven 22-storey towers and schedule your visit below.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Orientation Caption */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 max-w-[calc(100%-24px)] rounded-lg border border-[#E4BA6C]/30 bg-[#0A101D]/90 px-3 py-1.5 text-[#FAF7F2]">
        {stageMode === 'exterior' ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-medium tracking-wide leading-snug">
            <Compass className="w-3.5 h-3.5 text-[#E6C07B] shrink-0" />
            <span className="md:hidden">Pinch &amp; zoom into any tower for 1, 2 &amp; 3 BHK</span>
            <span className="hidden md:inline">16-Acre Illuminated 3D Oasis · 7 Towers</span>
            <span aria-hidden="true" className="hidden lg:inline text-[#8B7D6E]">
              ·
            </span>
            <span className="hidden lg:inline text-[#D8CBB8]">
              Zoom into any tower to step inside 1, 2 &amp; 3 BHK
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-medium tracking-wide leading-snug">
            <DoorOpen className="w-3.5 h-3.5 text-[#E6C07B] shrink-0" />
            <span>
              {selectedTower?.name ?? 'Tower E — E-Block'} · Fl {activeFloor} · {interiorPlan}
            </span>
            <span aria-hidden="true" className="hidden md:inline text-[#8B7D6E]">
              ·
            </span>
            <span className="hidden md:inline text-[#D8CBB8]">
              Zoom out to return to 7-Tower Masterplan
            </span>
          </div>
        )}
      </div>

      {/* EXTERIOR DOCK: Desktop-only (completely hidden on mobile so 3D towers stay 100% unobstructed; Golden Hour & Morning removed) */}
      {stageMode === 'exterior' && (
        <div
          data-testid="masterplan-exterior-dock"
          className="hidden md:block absolute bottom-3 left-1/2 z-20 w-[min(1020px,calc(100%-24px))] -translate-x-1/2"
        >
          <div className="flex justify-center mb-1">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              aria-expanded={!dockCollapsed}
              className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#E4BA6C]/30 bg-[#0A101D]/94 px-3.5 py-1 text-xs font-medium text-[#FAF7F2] hover:bg-[#192235] transition-colors whitespace-nowrap"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-[#E6C07B]" />
                  Show 3D Controls
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-[#E6C07B]" />
                  Hide Controls
                </>
              )}
            </button>
          </div>

          {!dockCollapsed && (
            <div className="rounded-xl border border-[#E4BA6C]/30 bg-[#0A101D]/94 px-3.5 py-2.5 text-[#FAF7F2] shadow-2xl">
              <div className="flex flex-col gap-2">
                {/* Row 1: Camera Presets + Orbit Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    role="group"
                    aria-label="3D Camera Views"
                  >
                    {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
                      const active = cameraPreset === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleCameraChange(key)}
                          className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#D8AA5B] text-[#14110E]'
                              : 'bg-white/8 text-[#E8DFD2] hover:bg-white/16'
                          }`}
                        >
                          {CAMERA_PRESETS[key].label}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleToggleOrbit}
                      aria-pressed={autoOrbit}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        autoOrbit
                          ? 'bg-white text-[#14110E]'
                          : 'bg-white/8 text-[#D8CBB8] hover:bg-white/16'
                      }`}
                    >
                      <RotateCw className="w-3 h-3" />
                      Orbit
                    </button>
                  </div>

                  <span className="text-xs tracking-[0.14em] uppercase text-[#E6C07B] whitespace-nowrap">
                    Royal Oasis Dusk
                  </span>
                </div>

                {/* Row 2: Compact Tower Switcher + Zoom Inside Floor CTA + Enquire */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className="flex flex-wrap items-center gap-1"
                    role="group"
                    aria-label="Select Township Tower"
                  >
                    {TOWNSHIP_TOWERS.map((tower) => {
                      const isSelected = selectedTower?.id === tower.id;
                      const shortCode = tower.name.split(' — ')[0].replace('Tower ', 'T-');
                      return (
                        <button
                          key={tower.id}
                          type="button"
                          aria-label={tower.name}
                          onClick={() => handleSelectTower(tower)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#FAF7F2] text-[#14110E]'
                              : 'bg-white/6 text-[#D6C9B8] hover:bg-white/14'
                          }`}
                        >
                          {shortCode}
                        </button>
                      );
                    })}
                  </div>

                  {selectedTower && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <div className="text-[#E8DFD2]">
                        <span className="font-semibold text-white">{selectedTower.name}</span>
                        <span className="mx-1.5 text-[#8B7D6E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums text-[#E6C07B]">
                          {selectedTower.floors}F
                        </span>
                        <span className="mx-1.5 text-[#8B7D6E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums text-white font-semibold">
                          {selectedTower.startingPrice}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStepInsideTower()}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E6C07B]/55 bg-[#1B2335] px-2.5 py-1 text-xs font-semibold text-[#F6DFAC] hover:bg-[#27334B] transition-colors whitespace-nowrap shrink-0"
                      >
                        <DoorOpen className="w-3.5 h-3.5 text-[#E6C07B]" />
                        Zoom Inside Floor
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookTower(selectedTower.name)}
                        className="rounded-md bg-[#D8AA5B] px-3 py-1 text-xs font-semibold text-[#14110E] hover:bg-[#EBC47D] transition-colors whitespace-nowrap shrink-0"
                      >
                        Enquire
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* INTERIOR BHK DOCK: Visible on BOTH Mobile & Desktop ONLY when zoomed inside a 22-storey tower floor */}
      {stageMode === 'interior' && (
        <div
          data-testid="masterplan-bhk-dock"
          className="absolute bottom-3 left-1/2 z-20 w-[min(1020px,calc(100%-20px))] -translate-x-1/2"
        >
          <div className="rounded-xl border border-[#E4BA6C]/40 bg-[#0A101D]/95 px-2.5 sm:px-3.5 py-2.5 text-[#FAF7F2] shadow-2xl">
            <div className="flex flex-col gap-2">
              {/* Row 1: Back + 1 BHK / 2 BHK / 3 BHK Switcher + Lighting & Elevation */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                  <button
                    type="button"
                    onClick={handleExitInterior}
                    className="inline-flex items-center gap-1.5 min-h-[36px] rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#FAF7F2] hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#E6C07B]" />
                    <span className="sm:hidden">7 Towers</span>
                    <span className="hidden sm:inline">Back to 7-Tower Masterplan</span>
                  </button>

                  {/* Primary 1 BHK / 2 BHK / 3 BHK Selector */}
                  <div
                    className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5"
                    role="group"
                    aria-label="Inside Floor Home Configuration"
                  >
                    {(['1 BHK', '2 BHK', '3 BHK'] as const).map((plan) => (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => handleInteriorPlanSwitch(plan)}
                        className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                          interiorPlan === plan
                            ? 'bg-[#D8AA5B] text-[#14110E]'
                            : 'text-[#D6C9B8] hover:text-white'
                        }`}
                      >
                        {plan}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Room Lighting & Floor Elevation (Tablet/Desktop) */}
                <div className="hidden sm:flex items-center justify-end gap-2 text-xs">
                  <div
                    className="flex items-center gap-0.5 rounded-lg bg-white/8 p-0.5"
                    role="group"
                    aria-label="Room Interior Lighting"
                  >
                    {(
                      [
                        { id: 'daylight', label: 'Soft White' },
                        { id: 'warm', label: 'Warm' },
                        { id: 'evening', label: 'Evening' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleInteriorLightingSwitch(opt.id)}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          interiorLighting === opt.id
                            ? 'bg-[#FAF7F2] text-[#14110E] font-semibold'
                            : 'text-[#D6C9B8] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="hidden sm:flex items-center gap-1">
                    <span className="text-[#A89F92]">Elevation:</span>
                    {FLOOR_LEVEL_OPTIONS.map((fl) => (
                      <button
                        key={fl}
                        type="button"
                        onClick={() => setActiveFloor(fl)}
                        className={`px-2 py-1 rounded-md text-xs tabular-nums transition-colors whitespace-nowrap ${
                          activeFloor === fl
                            ? 'bg-[#FAF7F2] text-[#14110E] font-semibold'
                            : 'bg-white/6 text-[#D6C9B8] hover:bg-white/14'
                        }`}
                      >
                        Fl {fl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Room Camera Hotspots (Horizontally Scrollable on Mobile) + Price & Book CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div
                  className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0"
                  role="group"
                  aria-label="Inspect Floor Rooms"
                >
                  {INTERIOR_ROOM_BUTTONS.map((btn) => (
                    <button
                      key={btn.key}
                      type="button"
                      onClick={() => handleInteriorRoomSwitch(btn.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        interiorRoom === btn.key
                          ? 'bg-[#FAF7F2] text-[#14110E] font-semibold'
                          : 'bg-white/6 text-[#D6C9B8] hover:bg-white/14'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 text-xs">
                  <span className="tabular-nums font-semibold text-[#E6C07B]">
                    {interiorPlan === '1 BHK'
                      ? '425+ Sq.ft. · ₹33.90 L*'
                      : interiorPlan === '2 BHK'
                        ? '680+ Sq.ft. · ₹60.00 L*'
                        : '790+ Sq.ft. · ₹77.50 L*'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onBookTower(
                        `${selectedTower?.name ?? 'Tower E'} · Floor ${activeFloor} (${interiorPlan})`
                      )
                    }
                    className="rounded-md bg-[#D8AA5B] px-3 py-1 text-xs font-semibold text-[#14110E] hover:bg-[#EBC47D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Book {interiorPlan}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
