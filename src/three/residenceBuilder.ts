import * as THREE from 'three';
import type { ResidenceTexturePack } from './residenceTextures';

export type ResidencePlanKey = '1 BHK' | '2 BHK' | '3 BHK';
export type InteriorLightingMode = 'daylight' | 'warm' | 'evening';
export type ResidenceRoomKey =
  | 'dollhouse'
  | 'living'
  | 'master'
  | 'kitchen'
  | 'bath'
  | 'balcony'
  | 'blueprint';

export function applyResidenceInteriorLighting(
  mode: InteriorLightingMode,
  rig: {
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    hemi: THREE.HemisphereLight;
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    accent: THREE.PointLight;
  }
) {
  const { scene, renderer, hemi, key, fill, accent } = rig;
  if (mode === 'warm') {
    scene.background = new THREE.Color(0x181410);
    scene.fog = new THREE.FogExp2(0x181410, 0.011);
    scene.environmentIntensity = 0.28;
    renderer.toneMappingExposure = 0.88;
    hemi.color.setHex(0xe8d5be);
    hemi.groundColor.setHex(0x261c13);
    hemi.intensity = 0.34;
    key.color.setHex(0xffd7a4);
    key.intensity = 0.82;
    key.position.set(14, 13, 9);
    fill.color.setHex(0x8fa9cc);
    fill.intensity = 0.18;
    accent.color.setHex(0xffbd72);
    accent.intensity = 3.2;
  } else if (mode === 'evening') {
    scene.background = new THREE.Color(0x0f1219);
    scene.fog = new THREE.FogExp2(0x0f1219, 0.012);
    scene.environmentIntensity = 0.18;
    renderer.toneMappingExposure = 0.86;
    hemi.color.setHex(0x5c78a6);
    hemi.groundColor.setHex(0x1b140e);
    hemi.intensity = 0.28;
    key.color.setHex(0x8ba9d8);
    key.intensity = 0.36;
    key.position.set(-10, 14, 12);
    fill.color.setHex(0x3a5480);
    fill.intensity = 0.16;
    accent.color.setHex(0xffb45c);
    accent.intensity = 5.4;
  } else {
    // Glare-free architectural daylight: crisp shaded planes, rich marble & oak tones, zero white blowout
    scene.background = new THREE.Color(0x161412);
    scene.fog = new THREE.FogExp2(0x161412, 0.011);
    scene.environmentIntensity = 0.34;
    renderer.toneMappingExposure = 0.89;
    hemi.color.setHex(0xdce6f2);
    hemi.groundColor.setHex(0x2c2219);
    hemi.intensity = 0.38;
    key.color.setHex(0xfff2e0);
    key.intensity = 0.88;
    key.position.set(15, 14, 9);
    fill.color.setHex(0xaec6e2);
    fill.intensity = 0.22;
    accent.color.setHex(0xffcf94);
    accent.intensity = 2.1;
  }
}

export interface ResidenceMaterials {
  marbleFloor: THREE.MeshStandardMaterial;
  oakFloor: THREE.MeshStandardMaterial;
  bathFloor: THREE.MeshStandardMaterial;
  deckWood: THREE.MeshStandardMaterial;
  wallPlaster: THREE.MeshStandardMaterial;
  wallCutCap: THREE.MeshStandardMaterial;
  baseboardWood: THREE.MeshStandardMaterial;
  flutedWalnut: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  darkBronze: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  boucleCream: THREE.MeshStandardMaterial;
  linenWhite: THREE.MeshStandardMaterial;
  pillowTerracotta: THREE.MeshStandardMaterial;
  pillowSage: THREE.MeshStandardMaterial;
  taupeFabric: THREE.MeshStandardMaterial;
  cabinetSage: THREE.MeshStandardMaterial;
  quartzCounter: THREE.MeshStandardMaterial;
  backsplash: THREE.MeshStandardMaterial;
  ceramicWhite: THREE.MeshStandardMaterial;
  stainlessSteel: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  sheerCurtain: THREE.MeshStandardMaterial;
  rug: THREE.MeshStandardMaterial;
  artLiving: THREE.MeshStandardMaterial;
  artBedroom: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageMid: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  pedestalMat: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createResidenceMaterials(
  tex: ResidenceTexturePack,
  contactShadowTex: THREE.CanvasTexture
): ResidenceMaterials {
  const mats: ResidenceMaterials = {
    marbleFloor: new THREE.MeshStandardMaterial({
      color: 0xeae4da,
      map: tex.marbleMap,
      bumpMap: tex.marbleBump,
      bumpScale: 0.018,
      roughness: 0.28,
      metalness: 0.05,
    }),
    oakFloor: new THREE.MeshStandardMaterial({
      color: 0xe6d9c7,
      map: tex.oakMap,
      roughness: 0.52,
      metalness: 0.04,
    }),
    bathFloor: new THREE.MeshStandardMaterial({
      color: 0xe5e1da,
      map: tex.bathTileMap,
      roughness: 0.64,
      metalness: 0.04,
    }),
    deckWood: new THREE.MeshStandardMaterial({
      color: 0xebd9c4,
      map: tex.deckWoodMap,
      roughness: 0.78,
      metalness: 0.02,
    }),
    wallPlaster: new THREE.MeshStandardMaterial({
      color: 0xded5c7,
      roughness: 0.9,
      metalness: 0.02,
    }),
    wallCutCap: new THREE.MeshStandardMaterial({
      color: 0x241e19,
      roughness: 0.65,
      metalness: 0.08,
    }),
    baseboardWood: new THREE.MeshStandardMaterial({
      color: 0x7c5a3c,
      roughness: 0.55,
    }),
    flutedWalnut: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.flutedWallMap,
      roughness: 0.58,
      metalness: 0.06,
    }),
    walnut: new THREE.MeshStandardMaterial({
      color: 0x5c3c24,
      roughness: 0.46,
      metalness: 0.06,
    }),
    darkBronze: new THREE.MeshStandardMaterial({
      color: 0x26201a,
      roughness: 0.34,
      metalness: 0.68,
    }),
    brushedBrass: new THREE.MeshStandardMaterial({
      color: 0xcda465,
      roughness: 0.24,
      metalness: 0.85,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdce2e8,
      roughness: 0.16,
      metalness: 0.92,
    }),
    boucleCream: new THREE.MeshStandardMaterial({
      color: 0xdcd2c4,
      map: tex.fabricMap,
      roughness: 0.92,
    }),
    linenWhite: new THREE.MeshStandardMaterial({
      color: 0xeae4da,
      map: tex.fabricMap,
      roughness: 0.9,
    }),
    pillowTerracotta: new THREE.MeshStandardMaterial({
      color: 0xb06848,
      map: tex.fabricMap,
      roughness: 0.88,
    }),
    pillowSage: new THREE.MeshStandardMaterial({
      color: 0x6b7c68,
      map: tex.fabricMap,
      roughness: 0.88,
    }),
    taupeFabric: new THREE.MeshStandardMaterial({
      color: 0x7d6e5e,
      map: tex.fabricMap,
      roughness: 0.86,
    }),
    cabinetSage: new THREE.MeshStandardMaterial({
      color: 0x756d62,
      roughness: 0.44,
      metalness: 0.08,
    }),
    quartzCounter: new THREE.MeshStandardMaterial({
      color: 0xe8e2d8,
      roughness: 0.22,
      metalness: 0.04,
    }),
    backsplash: new THREE.MeshStandardMaterial({
      color: 0xeae5dc,
      map: tex.backsplashMap,
      roughness: 0.34,
    }),
    ceramicWhite: new THREE.MeshStandardMaterial({
      color: 0xebe7e0,
      roughness: 0.16,
      metalness: 0.04,
    }),
    stainlessSteel: new THREE.MeshStandardMaterial({
      color: 0xbac2ca,
      roughness: 0.26,
      metalness: 0.82,
    }),
    glassPanel: new THREE.MeshPhysicalMaterial({
      color: 0x9bc8d8,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.38,
      clearcoat: 1.0,
      depthWrite: false,
    }),
    sheerCurtain: new THREE.MeshStandardMaterial({
      color: 0xfaf7f2,
      roughness: 0.92,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
    rug: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.rugMap,
      roughness: 0.94,
    }),
    artLiving: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.artLivingMap,
      roughness: 0.6,
    }),
    artBedroom: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.artBedroomMap,
      roughness: 0.6,
    }),
    tvScreen: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.tvScreenMap,
      emissive: 0x4b5c78,
      emissiveMap: tex.tvScreenMap,
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.25,
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      color: 0xfff3d8,
      emissive: 0xffd28c,
      emissiveIntensity: 1.35,
      roughness: 0.25,
    }),
    foliageDark: new THREE.MeshStandardMaterial({ color: 0x2e522d, roughness: 0.78 }),
    foliageMid: new THREE.MeshStandardMaterial({ color: 0x45703e, roughness: 0.76 }),
    terracottaPot: new THREE.MeshStandardMaterial({ color: 0x9c674c, roughness: 0.72 }),
    pedestalMat: new THREE.MeshStandardMaterial({ color: 0x231e19, roughness: 0.76 }),
    contactShadow: new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.38,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
    dispose: () => {
      Object.values(mats).forEach((v) => {
        if (v && typeof v === 'object' && 'dispose' in v && typeof v.dispose === 'function') {
          v.dispose();
        }
      });
    },
  };
  return mats;
}

/**
 * Helper: Architectural wall with crisp cutaway dark cap + interior wood baseboard skirting.
 */
function addArchitecturalWall(
  parent: THREE.Group,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mats: ResidenceMaterials,
  isSoftwareGl: boolean
) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
    mats.wallPlaster,
    mats.wallPlaster,
    mats.wallCutCap,
    mats.wallPlaster,
    mats.wallPlaster,
    mats.wallPlaster,
  ]);
  wall.position.set(x, h / 2 + 0.07, z);
  wall.castShadow = !isSoftwareGl;
  wall.receiveShadow = true;
  parent.add(wall);

  // Subtle floor baseboard skirting around wall perimeter
  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.03, 0.11, d + 0.03),
    mats.baseboardWood
  );
  skirt.position.set(x, 0.125, z);
  parent.add(skirt);
}

/**
 * Helper: Composite Indoor Potted Ficus Plant (ceramic planter + soil + stem + multi-leaf clusters).
 */
function buildPottedPlant(mats: ResidenceMaterials, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.17 * scale, 0.42 * scale, 14),
    mats.terracottaPot
  );
  pot.position.y = 0.21 * scale;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.24 * scale, 0.025 * scale, 8, 16),
    mats.terracottaPot
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.41 * scale;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025 * scale, 0.035 * scale, 0.6 * scale, 6),
    mats.walnut
  );
  stem.position.y = 0.62 * scale;
  g.add(pot, rim, stem);

  const leafOffsets: Array<[number, number, number, number, boolean]> = [
    [0, 0.96, 0, 0.28, false],
    [0.18, 0.82, 0.14, 0.22, true],
    [-0.17, 0.84, 0.12, 0.21, false],
    [0.08, 0.78, -0.18, 0.2, true],
    [-0.14, 1.05, -0.08, 0.18, true],
  ];
  for (const [lx, ly, lz, lr, mid] of leafOffsets) {
    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(lr * scale, 1),
      mid ? mats.foliageMid : mats.foliageDark
    );
    leaf.position.set(lx * scale, ly * scale, lz * scale);
    leaf.scale.set(1.15, 0.75, 1.15);
    g.add(leaf);
  }
  return g;
}

/**
 * Helper: Sculpted Bedside Lamp (brass base + turned stem + glowing linen shade).
 */
function buildTableLamp(mats: ResidenceMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 14), mats.brushedBrass);
  base.position.y = 0.02;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.26, 8), mats.brushedBrass);
  stem.position.y = 0.16;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.22, 16), mats.lampGlow);
  shade.position.y = 0.34;
  g.add(base, stem, shade);
  return g;
}

/**
 * Helper: Realistic Designer Platform Bed (upholstered plinth, plush tufted headboard,
 * crisp mattress + layered duvet, folded runner, 4 angled pillows, and subtle floor shadow).
 */
function buildLuxuryBed(
  mats: ResidenceMaterials,
  bedW: number,
  bedL: number,
  isSoftwareGl: boolean
): THREE.Group {
  const g = new THREE.Group();

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(bedW + 0.55, bedL + 0.55), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  g.add(shadow);

  // Recessed walnut legs + upholstered frame
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.18, 0.12, bedL - 0.18), mats.walnut);
  plinth.position.y = 0.06;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.26, bedL), mats.taupeFabric);
  frame.position.y = 0.23;
  frame.castShadow = !isSoftwareGl;
  g.add(plinth, frame);

  // Tufted padded headboard with brass accent trim
  const hb = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.16, 1.18, 0.16), mats.taupeFabric);
  hb.position.set(0, 0.68, -bedL / 2 + 0.06);
  hb.castShadow = !isSoftwareGl;
  const hbTrim = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.2, 0.04, 0.18), mats.brushedBrass);
  hbTrim.position.set(0, 1.28, -bedL / 2 + 0.06);
  g.add(hb, hbTrim);

  // Plush white mattress + slightly draped duvet cover
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.12, 0.22, bedL - 0.18), mats.linenWhite);
  mattress.position.set(0, 0.46, 0.04);
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.02, 0.14, bedL * 0.68), mats.boucleCream);
  duvet.position.set(0, 0.53, bedL * 0.14);
  // Folded designer bed runner across the foot
  const runner = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.04, 0.07, 0.58), mats.pillowSage);
  runner.position.set(0, 0.6, bedL * 0.3);
  g.add(mattress, duvet, runner);

  // 2 Back Euro Pillows + 2 Front Accent Cushions
  const pW = bedW * 0.38;
  for (const side of [-1, 1]) {
    const pBack = new THREE.Mesh(new THREE.BoxGeometry(pW, 0.26, 0.18), mats.linenWhite);
    pBack.position.set(side * (bedW * 0.23), 0.67, -bedL / 2 + 0.34);
    pBack.rotation.x = -0.22;
    const pFront = new THREE.Mesh(new THREE.BoxGeometry(pW * 0.78, 0.2, 0.16), mats.pillowTerracotta);
    pFront.position.set(side * (bedW * 0.2), 0.64, -bedL / 2 + 0.52);
    pFront.rotation.x = -0.35;
    g.add(pBack, pFront);
  }

  return g;
}

/**
 * Helper: Sculpted Upholstered Dining Chair (4 tapered bronze legs + seat cushion + curved backrest).
 */
function buildDiningChair(mats: ResidenceMaterials): THREE.Group {
  const g = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.018, 0.014, 0.44, 6);
  for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
    const leg = new THREE.Mesh(legGeo, mats.darkBronze);
    leg.position.set(lx, 0.22, lz);
    g.add(leg);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.44), mats.boucleCream);
  seat.position.y = 0.46;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.07), mats.boucleCream);
  back.position.set(0, 0.67, -0.19);
  back.rotation.x = -0.1;
  g.add(seat, back);
  return g;
}

/**
 * Helper: Complete Designer Bathroom Module (porcelain floor, frameless glass walk-in shower,
 * chrome rain shower, floating walnut vanity + ceramic vessel sink + glowing backlit round mirror, modern WC).
 */
function buildDesignerBathroom(
  mats: ResidenceMaterials,
  bw: number,
  bd: number,
  isSoftwareGl: boolean
): THREE.Group {
  const g = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.045, bd), mats.bathFloor);
  floor.position.y = 0.092;
  floor.receiveShadow = true;
  g.add(floor);

  // Frameless Glass Walk-In Shower Enclosure on left side
  const showerW = Math.min(0.95, bw * 0.46);
  const showerTray = new THREE.Mesh(new THREE.BoxGeometry(showerW, 0.05, bd * 0.56), mats.ceramicWhite);
  showerTray.position.set(-bw / 2 + showerW / 2 + 0.08, 0.12, -bd / 2 + bd * 0.3);
  const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.85, bd * 0.56), mats.glassPanel);
  showerGlass.position.set(-bw / 2 + showerW + 0.08, 1.06, -bd / 2 + bd * 0.3);
  const showerPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.88, 0.05), mats.chrome);
  showerPost.position.set(-bw / 2 + showerW + 0.08, 1.06, -bd / 2 + bd * 0.58);
  const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 8), mats.chrome);
  showerPipe.position.set(-bw / 2 + showerW * 0.5 + 0.08, 1.15, -bd / 2 + 0.12);
  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 14), mats.chrome);
  rainHead.position.set(-bw / 2 + showerW * 0.5 + 0.08, 1.9, -bd / 2 + 0.34);
  g.add(showerTray, showerGlass, showerPost, showerPipe, rainHead);

  // Floating Walnut Vanity + Vessel Basin + Backlit LED Round Mirror
  const vanityX = bw / 2 - 0.54;
  const vanityZ = -bd / 2 + 0.32;
  const vanityCab = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.46, 0.46), mats.walnut);
  vanityCab.position.set(vanityX, 0.58, vanityZ);
  vanityCab.castShadow = !isSoftwareGl;
  const vanityTop = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 0.48), mats.quartzCounter);
  vanityTop.position.set(vanityX, 0.83, vanityZ);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.14, 18), mats.ceramicWhite);
  basin.position.set(vanityX, 0.92, vanityZ + 0.02);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 8), mats.chrome);
  faucet.position.set(vanityX, 0.94, vanityZ - 0.16);

  const mirrorHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 24), mats.lampGlow);
  mirrorHalo.rotation.x = Math.PI / 2;
  mirrorHalo.position.set(vanityX, 1.48, -bd / 2 + 0.08);
  const mirrorFace = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), mats.chrome);
  mirrorFace.rotation.x = Math.PI / 2;
  mirrorFace.position.set(vanityX, 1.48, -bd / 2 + 0.095);
  g.add(vanityCab, vanityTop, basin, faucet, mirrorHalo, mirrorFace);

  // Wall-Hung Sculpted Ceramic WC
  const wcX = bw / 2 - 0.36;
  const wcZ = bd / 2 - 0.42;
  const wcTank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 0.44), mats.wallPlaster);
  wcTank.position.set(bw / 2 - 0.12, 0.58, wcZ);
  const wcBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.32, 16), mats.ceramicWhite);
  wcBowl.position.set(wcX, 0.36, wcZ);
  const wcSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), mats.ceramicWhite);
  wcSeat.position.set(wcX, 0.53, wcZ);
  g.add(wcTank, wcBowl, wcSeat);

  return g;
}

/**
 * Builds a hyper-realistic, fully furnished 1 BHK, 2 BHK, or 3 BHK 3D cutaway residence
 * modeled after Mohak Garden City's E-Block Typical Floor Plan.
 */
export function buildRealisticCutawayHome(
  plan: ResidencePlanKey,
  mats: ResidenceMaterials,
  isSoftwareGl: boolean
): THREE.Group {
  const group = new THREE.Group();
  const isTwoBhk = plan === '2 BHK';
  const isThreeBhk = plan === '3 BHK';
  const hasSecondBed = isTwoBhk || isThreeBhk;

  const width = isThreeBhk ? 14.8 : isTwoBhk ? 12.6 : 9.8;
  const depth = isThreeBhk ? 9.2 : isTwoBhk ? 8.6 : 7.8;
  const wallH = 2.55;

  // 1. Presentation Architectural Base Plinth + Polished Italian Marble Slab
  const basePlinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 2.6, 0.28, depth + 3.4),
    mats.pedestalMat
  );
  basePlinth.position.set(0, -0.21, 0.4);
  basePlinth.receiveShadow = true;
  group.add(basePlinth);

  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, depth), mats.marbleFloor);
  floorSlab.position.set(0, 0, 0);
  floorSlab.receiveShadow = true;
  group.add(floorSlab);

  // 2. Bedroom Engineered Oak Floors
  const masterW = isThreeBhk ? 4.5 : isTwoBhk ? 4.35 : 3.85;
  const masterD = isThreeBhk ? 4.4 : isTwoBhk ? 4.3 : 3.95;
  const masterFloor = new THREE.Mesh(new THREE.BoxGeometry(masterW, 0.04, masterD), mats.oakFloor);
  masterFloor.position.set(width / 2 - masterW / 2 - 0.18, 0.09, -depth / 2 + masterD / 2 + 0.18);
  masterFloor.receiveShadow = true;
  group.add(masterFloor);

  if (hasSecondBed) {
    const bed2Floor = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 3.65), mats.oakFloor);
    bed2Floor.position.set(width / 2 - 2.12, 0.09, depth / 2 - 2.0);
    bed2Floor.receiveShadow = true;
    group.add(bed2Floor);
  }

  if (isThreeBhk) {
    const bed3Floor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.04, 3.45), mats.oakFloor);
    bed3Floor.position.set(-width / 2 + 1.96, 0.09, depth / 2 - 1.9);
    bed3Floor.receiveShadow = true;
    group.add(bed3Floor);
  }

  // 3. Designer Attached Bathroom(s) — Real Luxury Porcelain, Walk-in Glass Shower, Vanity & WC!
  const masterBathW = 2.05;
  const masterBathD = 1.9;
  const masterBath = buildDesignerBathroom(mats, masterBathW, masterBathD, isSoftwareGl);
  masterBath.position.set(width / 2 - masterW - masterBathW / 2 - 0.2, 0, -depth / 2 + masterBathD / 2 + 0.22);
  group.add(masterBath);

  // Bath enclosure partition walls (partial cutaway height so bathroom stays clearly visible!)
  addArchitecturalWall(
    group,
    width / 2 - masterW - masterBathW - 0.22,
    -depth / 2 + masterBathD / 2 + 0.2,
    0.14,
    wallH * 0.72,
    masterBathD + 0.1,
    mats,
    isSoftwareGl
  );
  addArchitecturalWall(
    group,
    width / 2 - masterW - masterBathW / 2 - 0.2,
    -depth / 2 + masterBathD + 0.25,
    masterBathW + 0.1,
    wallH * 0.64,
    0.14,
    mats,
    isSoftwareGl
  );

  // Second Bathroom / Powder Room on 2 BHK & 3 BHK
  if (hasSecondBed) {
    const bath2W = 1.85;
    const bath2D = 1.65;
    const bath2 = buildDesignerBathroom(mats, bath2W, bath2D, isSoftwareGl);
    bath2.position.set(width / 2 - masterW - bath2W / 2 - 0.2, 0, -depth / 2 + masterBathD + bath2D / 2 + 0.42);
    group.add(bath2);
    addArchitecturalWall(
      group,
      width / 2 - masterW - bath2W - 0.22,
      -depth / 2 + masterBathD + bath2D / 2 + 0.42,
      0.14,
      wallH * 0.65,
      bath2D + 0.05,
      mats,
      isSoftwareGl
    );
  }

  // 4. Exterior Teak-Deck Garden Balcony + Sliding Glass Doors + Sheer Drapes + Outdoor Lounge Set
  const deckW = isThreeBhk ? 6.8 : isTwoBhk ? 6.4 : 4.9;
  const deckX = isThreeBhk ? -0.35 : isTwoBhk ? -1.4 : -0.9;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.14, 1.75), mats.deckWood);
  deck.position.set(deckX, -0.02, depth / 2 + 0.88);
  deck.receiveShadow = true;
  group.add(deck);

  // Toughened Glass Balcony Balustrade + Bronze Posts & Handrail
  const railGlass = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.96, 0.05), mats.glassPanel);
  railGlass.position.set(deckX, 0.54, depth / 2 + 1.72);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.1, 0.07, 0.1), mats.darkBronze);
  railTop.position.set(deckX, 1.04, depth / 2 + 1.72);
  group.add(railGlass, railTop);

  for (let i = 0; i <= 4; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.98, 0.06), mats.darkBronze);
    post.position.set(deckX - deckW / 2 + (deckW * i) / 4, 0.54, depth / 2 + 1.72);
    group.add(post);
  }

  // Floor-to-ceiling Sliding Balcony Glass Doors + Gathered Sheer Linen Curtains!
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(deckW * 0.78, 0.09, 0.14), mats.darkBronze);
  doorFrameTop.position.set(deckX, wallH * 0.86, depth / 2 - 0.06);
  const slidingPane1 = new THREE.Mesh(new THREE.BoxGeometry(deckW * 0.36, wallH * 0.82, 0.04), mats.glassPanel);
  slidingPane1.position.set(deckX - deckW * 0.19, wallH * 0.43, depth / 2 - 0.08);
  const slidingPane2 = new THREE.Mesh(new THREE.BoxGeometry(deckW * 0.36, wallH * 0.82, 0.04), mats.glassPanel);
  slidingPane2.position.set(deckX + deckW * 0.14, wallH * 0.43, depth / 2 - 0.02);
  group.add(doorFrameTop, slidingPane1, slidingPane2);

  for (const side of [-1, 1]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, wallH * 0.85, 0.12), mats.darkBronze);
    mullion.position.set(deckX + side * (deckW * 0.38), wallH * 0.44, depth / 2 - 0.06);
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, wallH * 0.84, 10), mats.sheerCurtain);
    drape.position.set(deckX + side * (deckW * 0.34), wallH * 0.44, depth / 2 - 0.22);
    drape.scale.set(0.65, 1, 0.45);
    group.add(mullion, drape);
  }

  // Outdoor Balcony Bistro Set (2 Lounge Chairs + Round Teak Side Table + 2 Potted Ficus Plants)
  for (const side of [-1, 1]) {
    const chair = buildDiningChair(mats);
    chair.position.set(deckX + side * 0.95, 0.05, depth / 2 + 0.92);
    chair.rotation.y = side > 0 ? -Math.PI * 0.65 : Math.PI * 0.65;
    group.add(chair);
  }
  const bistroTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 18), mats.walnut);
  bistroTop.position.set(deckX, 0.54, depth / 2 + 0.95);
  const bistroLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.48, 8), mats.darkBronze);
  bistroLeg.position.set(deckX, 0.29, depth / 2 + 0.95);
  group.add(bistroTop, bistroLeg);

  for (const side of [-1, 1]) {
    const plant = buildPottedPlant(mats, 0.92);
    plant.position.set(deckX + side * (deckW / 2 - 0.55), 0.05, depth / 2 + 1.15);
    group.add(plant);
  }

  // Secondary Private Side Balcony on 3 BHK
  if (isThreeBhk) {
    const sideDeck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 3.8), mats.deckWood);
    sideDeck.position.set(-width / 2 - 0.72, -0.02, -depth / 2 + 2.3);
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.96, 3.8), mats.glassPanel);
    sideRail.position.set(-width / 2 - 1.4, 0.54, -depth / 2 + 2.3);
    const sideTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 3.88), mats.darkBronze);
    sideTop.position.set(-width / 2 - 1.4, 1.04, -depth / 2 + 2.3);
    const sidePlant = buildPottedPlant(mats, 0.85);
    sidePlant.position.set(-width / 2 - 0.75, 0.05, -depth / 2 + 0.95);
    group.add(sideDeck, sideRail, sideTop, sidePlant);
  }

  // 5. Perimeter Cutaway Architectural Walls (Full rear + stepped side cutaway for unobstructed 3D inspection)
  addArchitecturalWall(group, 0, -depth / 2 + 0.11, width, wallH, 0.22, mats, isSoftwareGl);
  addArchitecturalWall(group, -width / 2 + 0.11, 0, 0.22, wallH, depth, mats, isSoftwareGl);
  addArchitecturalWall(group, width / 2 - 0.11, 0, 0.22, wallH * 0.76, depth, mats, isSoftwareGl);

  // Kitchen & Master Suite Interior Partition Walls
  addArchitecturalWall(
    group,
    -width / 2 + 3.2,
    -depth / 2 + 1.65,
    0.16,
    wallH * 0.86,
    3.1,
    mats,
    isSoftwareGl
  );
  addArchitecturalWall(
    group,
    width / 2 - masterW - 0.18,
    -depth / 2 + (masterD - 0.55) / 2 + 0.2,
    0.16,
    wallH * 0.86,
    masterD - 0.55,
    mats,
    isSoftwareGl
  );

  // 6. LIVING & DINING HALL — Real Designer Show Flat (Unobstructed Panoramic Glass Balcony Sightline!)
  const livingX = isThreeBhk ? -0.15 : isTwoBhk ? -1.15 : -0.65;
  const livingZ = depth / 2 - 2.15;

  // Hand-loomed Geometric Designer Area Rug
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.028, 2.55), mats.rug);
  rug.position.set(livingX, 0.086, livingZ - 0.05);
  rug.receiveShadow = true;
  group.add(rug);

  // Fluted Walnut Architectural Media Feature Wall + Floating Credenza + Backlit 65" OLED TV (Interior Spine facing +Z)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(livingX, 0.08, livingZ - 1.38);
  const tvPanel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.88, 0.12), mats.flutedWalnut);
  tvPanel.position.set(0, 0.96, -0.16);
  tvPanel.castShadow = !isSoftwareGl;
  const tvPanelCap = new THREE.Mesh(new THREE.BoxGeometry(2.57, 0.04, 0.14), mats.wallCutCap);
  tvPanelCap.position.set(0, 1.91, -0.16);
  const tvCoveLed = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.035, 0.04), mats.lampGlow);
  tvCoveLed.position.set(0, 0.66, -0.08);
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.4, 0.42), mats.walnut);
  credenza.position.set(0, 0.34, 0.08);
  credenza.castShadow = !isSoftwareGl;
  const credTop = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.04, 0.45), mats.quartzCounter);
  credTop.position.set(0, 0.56, 0.08);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.94, 0.05), mats.darkBronze);
  tvFrame.position.set(0, 1.24, -0.07);
  const tvDisplay = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.86), mats.tvScreen);
  tvDisplay.position.set(0, 1.24, -0.04);
  tvGroup.add(tvPanel, tvPanelCap, tvCoveLed, credenza, credTop, tvFrame, tvDisplay);
  group.add(tvGroup);

  // L-Shaped Bouclé Sectional Sofa facing the Media Wall (leaving wide open promenade along the glass balcony doors!)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(livingX, 0.1, livingZ + 0.86);
  sofaGroup.rotation.y = Math.PI;

  const sofaShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.95), mats.contactShadow);
  sofaShadow.rotation.x = -Math.PI / 2;
  sofaShadow.position.set(0, 0.008, 0.22);
  sofaGroup.add(sofaShadow);

  const sofaPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.09, 0.9), mats.walnut);
  sofaPlinth.position.y = 0.045;
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.94), mats.boucleCream);
  sofaBase.position.y = 0.21;
  sofaBase.castShadow = !isSoftwareGl;
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.6, 0.22), mats.boucleCream);
  sofaBack.position.set(0, 0.51, -0.37);
  sofaBack.castShadow = !isSoftwareGl;
  sofaGroup.add(sofaPlinth, sofaBase, sofaBack);

  // Chaise Lounge Extension on left side (from camera view) opening toward room
  const chaiseBase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.82), mats.boucleCream);
  chaiseBase.position.set(0.94, 0.22, 0.84);
  chaiseBase.castShadow = !isSoftwareGl;
  sofaGroup.add(chaiseBase);

  // 3 Individual Seat Cushions + 3 Soft Back Cushions + Terracotta/Sage Accent Pillows
  for (let i = -1; i <= 1; i++) {
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.78), mats.linenWhite);
    seatCush.position.set(i * 0.87, 0.38, 0.05);
    const backCush = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.16), mats.linenWhite);
    backCush.position.set(i * 0.87, 0.58, -0.22);
    backCush.rotation.x = -0.15;
    sofaGroup.add(seatCush, backCush);
  }
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.96), mats.boucleCream);
    arm.position.set(side * 1.32, 0.4, 0);
    sofaGroup.add(arm);
  }
  const accent1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.12), mats.pillowTerracotta);
  accent1.position.set(-1.02, 0.56, -0.08);
  accent1.rotation.set(-0.2, 0.35, 0.1);
  const accent2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.12), mats.pillowSage);
  accent2.position.set(1.02, 0.55, -0.08);
  accent2.rotation.set(-0.2, -0.35, -0.08);
  sofaGroup.add(accent1, accent2);
  group.add(sofaGroup);

  // Nested Italian Marble & Brushed Brass Coffee Table + Art Books & Ceramic Vase
  const tableGroup = new THREE.Group();
  tableGroup.position.set(livingX + 0.15, 0.1, livingZ - 0.16);
  const tShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), mats.contactShadow);
  tShadow.rotation.x = -Math.PI / 2;
  tShadow.position.y = 0.012;
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.045, 28), mats.quartzCounter);
  tTop.position.y = 0.4;
  tTop.castShadow = !isSoftwareGl;
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.022, 8, 28), mats.brushedBrass);
  tRim.rotation.x = Math.PI / 2;
  tRim.position.y = 0.4;
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.38, 18), mats.flutedWalnut);
  tBase.position.y = 0.19;
  const t2Top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 22), mats.glassPanel);
  t2Top.position.set(0.56, 0.48, 0.18);
  const t2Leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.46, 10), mats.brushedBrass);
  t2Leg.position.set(0.56, 0.24, 0.18);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.22), mats.pillowTerracotta);
  book.position.set(-0.18, 0.44, 0.08);
  book.rotation.y = 0.25;
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.22, 12), mats.ceramicWhite);
  vase.position.set(0.16, 0.53, -0.08);
  tableGroup.add(tShadow, tTop, tRim, tBase, t2Top, t2Leg, book, vase);
  group.add(tableGroup);

  // Living Room Framed Gallery Artwork mounted on the kitchen-side partition wall + Indoor Corner Plant
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 1.22), mats.brushedBrass);
  artFrame.position.set(-width / 2 + 3.31, 1.56, -depth / 2 + 1.65);
  const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.84, 1.14), mats.artLiving);
  artCanvas.position.set(-width / 2 + 3.32, 1.56, -depth / 2 + 1.65);
  group.add(artFrame, artCanvas);

  const livingPlant = buildPottedPlant(mats, 1.1);
  livingPlant.position.set(livingX + 1.85, 0.08, livingZ - 1.32);
  group.add(livingPlant);

  // 7. DINING ZONE — Solid Walnut Table + Sculpted Chairs + Ceramic Tableware + Glowing Brass Pendant
  const diningX = isThreeBhk ? -width / 2 + 5.15 : isTwoBhk ? -width / 2 + 1.95 : -width / 2 + 1.65;
  const diningZ = isThreeBhk ? -1.45 : depth / 2 - 2.25;
  const diningGroup = new THREE.Group();
  diningGroup.position.set(diningX, 0.08, diningZ);

  const dShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.9), mats.contactShadow);
  dShadow.rotation.x = -Math.PI / 2;
  dShadow.position.y = 0.012;
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.07, 0.92), mats.walnut);
  dTop.position.y = 0.74;
  dTop.castShadow = !isSoftwareGl;
  const dLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.62), mats.darkBronze);
  dLeg1.position.set(-0.54, 0.36, 0);
  const dLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.62), mats.darkBronze);
  dLeg2.position.set(0.54, 0.36, 0);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.09, 0.08, 16), mats.ceramicWhite);
  bowl.position.set(0, 0.81, 0);
  diningGroup.add(dShadow, dTop, dLeg1, dLeg2, bowl);

  // 4 Sculpted Upholstered Dining Chairs
  const chairSpots: Array<[number, number, number]> = [
    [-0.4, -0.54, 0],
    [0.4, -0.54, 0],
    [-0.4, 0.54, Math.PI],
    [0.4, 0.54, Math.PI],
  ];
  for (const [cx, cz, crot] of chairSpots) {
    const ch = buildDiningChair(mats);
    ch.position.set(cx, 0, cz);
    ch.rotation.y = crot;
    diningGroup.add(ch);
  }
  // Floating Warm Brass Linear Dining Pendant Chandelier centered cleanly over table
  const pendantBar = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.08), mats.brushedBrass);
  pendantBar.position.y = 2.02;
  const pendantGlow = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.03, 0.06), mats.lampGlow);
  pendantGlow.position.y = 1.98;
  diningGroup.add(pendantBar, pendantGlow);
  group.add(diningGroup);

  // 8. MODULAR L-SHAPED KITCHEN — Quartz Counters, Sink, Gooseneck Tap, Hob, Chimney, Fridge & Under-Cab LED!
  const kitX = -width / 2 + 1.65;
  const kitZ = -depth / 2 + 1.65;
  const kitGroup = new THREE.Group();

  // Base L-shaped cabinetry + white quartz counters
  const counterBack = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.85, 0.66), mats.cabinetSage);
  counterBack.position.set(kitX, 0.5, kitZ - 1.05);
  const quartzBack = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.055, 0.7), mats.quartzCounter);
  quartzBack.position.set(kitX, 0.955, kitZ - 1.05);

  const counterSide = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.85, 2.2), mats.cabinetSage);
  counterSide.position.set(-width / 2 + 0.58, 0.5, kitZ + 0.16);
  const quartzSide = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.055, 2.24), mats.quartzCounter);
  quartzSide.position.set(-width / 2 + 0.58, 0.955, kitZ + 0.16);

  // Marble Subway Backsplash + Glowing Warm LED Strip
  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.66, 0.04), mats.backsplash);
  backsplash.position.set(kitX, 1.32, -depth / 2 + 0.25);
  const underCabLed = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.03, 0.06), mats.lampGlow);
  underCabLed.position.set(kitX, 1.63, kitZ - 1.18);

  // 4-Burner Glass Induction Hob + Stainless Pyramid Chimney Hood
  const hob = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.48), mats.darkBronze);
  hob.position.set(kitX + 0.22, 0.995, kitZ - 1.05);
  const chimneyBase = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.48), mats.stainlessSteel);
  chimneyBase.position.set(kitX + 0.22, 1.88, kitZ - 1.1);
  const chimneyFlue = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.58, 0.24), mats.stainlessSteel);
  chimneyFlue.position.set(kitX + 0.22, 2.22, kitZ - 1.2);

  // Recessed Stainless Sink & Arched Chrome Faucet on side counter
  const sinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.56), mats.stainlessSteel);
  sinkBasin.position.set(-width / 2 + 0.58, 0.98, kitZ + 0.25);
  const tapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), mats.chrome);
  tapStem.position.set(-width / 2 + 0.34, 1.12, kitZ + 0.25);
  const tapSpout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.025), mats.chrome);
  tapSpout.position.set(-width / 2 + 0.42, 1.26, kitZ + 0.25);

  // Overhead Modular Cabinets + Tall Double-Door Stainless Refrigerator
  const overheadL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.64, 0.38), mats.walnut);
  overheadL.position.set(kitX - 0.78, 1.98, kitZ - 1.18);
  const overheadR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.38), mats.walnut);
  overheadR.position.set(kitX + 1.0, 1.98, kitZ - 1.18);
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.92, 0.72), mats.stainlessSteel);
  fridge.position.set(-width / 2 + 0.62, 1.04, kitZ + 1.62);
  fridge.castShadow = !isSoftwareGl;
  const fridgeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.86, 0.74), mats.darkBronze);
  fridgeSeam.position.set(-width / 2 + 0.62, 1.04, kitZ + 1.62);

  kitGroup.add(
    counterBack,
    quartzBack,
    counterSide,
    quartzSide,
    backsplash,
    underCabLed,
    hob,
    chimneyBase,
    chimneyFlue,
    sinkBasin,
    tapStem,
    tapSpout,
    overheadL,
    overheadR,
    fridge,
    fridgeSeam
  );
  group.add(kitGroup);

  // 9. MASTER BEDROOM SUITE — Fluted Accent Wall, Tufted King Bed, Twin Nightstands + Lamps, Wardrobe & Art!
  const mbX = width / 2 - masterW / 2 - 0.18;
  const mbZ = -depth / 2 + masterD / 2 + 0.18;

  // Fluted Walnut Accent Wall Panel behind Master Headboard + Framed Botanical Artwork
  const flutedPanel = new THREE.Mesh(new THREE.BoxGeometry(masterW - 0.5, wallH * 0.88, 0.08), mats.flutedWalnut);
  flutedPanel.position.set(mbX + 0.1, wallH * 0.44 + 0.08, -depth / 2 + 0.26);
  const mbArtFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.84, 0.05), mats.brushedBrass);
  mbArtFrame.position.set(mbX + 0.18, 1.82, -depth / 2 + 0.32);
  const mbArt = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.76, 0.06), mats.artBedroom);
  mbArt.position.set(mbX + 0.18, 1.82, -depth / 2 + 0.33);
  group.add(flutedPanel, mbArtFrame, mbArt);

  // Luxury Master King Bed
  const masterBed = buildLuxuryBed(mats, 2.05, 2.18, isSoftwareGl);
  masterBed.position.set(mbX + 0.18, 0.11, mbZ - 0.58);
  group.add(masterBed);

  // Twin Floating Walnut Nightstands + Glowing Brass/Linen Bedside Lamps
  for (const side of [-1, 1]) {
    const ns = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.42), mats.walnut);
    ns.position.set(mbX + 0.18 + side * 1.36, 0.34, -depth / 2 + 0.62);
    const lamp = buildTableLamp(mats);
    lamp.position.set(mbX + 0.18 + side * 1.36, 0.56, -depth / 2 + 0.62);
    group.add(ns, lamp);
  }

  // Floor-to-Ceiling Master Wardrobe with Sliding Glass Panel & Brass Handles
  const wardX = width / 2 - masterW + 0.22;
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.15, 2.35), mats.walnut);
  wardrobe.position.set(wardX, 1.18, mbZ + 0.2);
  wardrobe.castShadow = !isSoftwareGl;
  const wardGlass = new THREE.Mesh(new THREE.BoxGeometry(0.63, 1.98, 1.05), mats.glassPanel);
  wardGlass.position.set(wardX, 1.18, mbZ + 0.2);
  const wardPull = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.04), mats.brushedBrass);
  wardPull.position.set(wardX, 1.18, mbZ - 0.35);
  group.add(wardrobe, wardGlass, wardPull);

  // 10. SECOND BEDROOM + STUDY NOOK (2 BHK & 3 BHK)
  if (hasSecondBed) {
    addArchitecturalWall(group, width / 2 - 2.1, 0.42, 3.9, wallH * 0.74, 0.16, mats, isSoftwareGl);

    const bed2 = buildLuxuryBed(mats, 1.72, 2.0, isSoftwareGl);
    bed2.position.set(width / 2 - 1.48, 0.11, depth / 2 - 1.72);
    group.add(bed2);

    const b2Ns = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.4), mats.walnut);
    b2Ns.position.set(width / 2 - 2.66, 0.33, depth / 2 - 2.48);
    const b2Lamp = buildTableLamp(mats);
    b2Lamp.position.set(width / 2 - 2.66, 0.54, depth / 2 - 2.48);
    group.add(b2Ns, b2Lamp);

    // Work-from-home Study Desk + Ergonomic Chair + Open Sleek Laptop
    const deskX = width / 2 - 3.3;
    const deskZ = depth / 2 - 0.82;
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.54), mats.walnut);
    deskTop.position.set(deskX, 0.76, deskZ);
    const deskLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.48), mats.darkBronze);
    deskLeg1.position.set(deskX - 0.52, 0.42, deskZ);
    const deskLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.48), mats.darkBronze);
    deskLeg2.position.set(deskX + 0.52, 0.42, deskZ);
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.24), mats.stainlessSteel);
    laptopBase.position.set(deskX, 0.8, deskZ);
    const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.02), mats.tvScreen);
    laptopScreen.position.set(deskX, 0.91, deskZ + 0.12);
    laptopScreen.rotation.x = -0.25;
    const deskChair = buildDiningChair(mats);
    deskChair.position.set(deskX, 0.1, deskZ - 0.46);
    group.add(deskTop, deskLeg1, deskLeg2, laptopBase, laptopScreen, deskChair);
  }

  // 11. THIRD BEDROOM CORNER SUITE (3 BHK ONLY — Clean spacious layout with bed flush to west wall & sleek upper wardrobe)
  if (isThreeBhk) {
    addArchitecturalWall(group, -width / 2 + 1.95, 0.68, 3.55, wallH * 0.74, 0.16, mats, isSoftwareGl);
    addArchitecturalWall(
      group,
      -width / 2 + 3.68,
      depth / 2 - 1.9,
      0.16,
      wallH * 0.74,
      2.95,
      mats,
      isSoftwareGl
    );

    const bed3 = buildLuxuryBed(mats, 1.56, 1.92, isSoftwareGl);
    bed3.position.set(-width / 2 + 1.24, 0.11, depth / 2 - 1.48);
    bed3.rotation.y = Math.PI / 2;
    group.add(bed3);

    const b3Ns = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.4), mats.walnut);
    b3Ns.position.set(-width / 2 + 0.52, 0.33, depth / 2 - 2.66);
    const b3Lamp = buildTableLamp(mats);
    b3Lamp.position.set(-width / 2 + 0.52, 0.54, depth / 2 - 2.66);

    const b3Ward = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.95, 0.52), mats.walnut);
    b3Ward.position.set(-width / 2 + 2.25, 1.08, 1.06);
    const b3WardGlass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.8, 0.55), mats.glassPanel);
    b3WardGlass.position.set(-width / 2 + 2.25, 1.08, 1.06);
    group.add(b3Ns, b3Lamp, b3Ward, b3WardGlass);
  }

  return group;
}

/**
 * Calibrated interior camera coordinates for every room & view mode across 1, 2 & 3 BHK cutaways.
 */
export function getResidenceCameraView(
  plan: ResidencePlanKey,
  room: ResidenceRoomKey
): { pos: [number, number, number]; target: [number, number, number] } {
  const isThree = plan === '3 BHK';
  const isTwo = plan === '2 BHK';
  const s = isThree ? 1.24 : isTwo ? 1.12 : 0.94;

  switch (room) {
    case 'blueprint':
      return {
        pos: [0, isThree ? 18.8 : isTwo ? 16.5 : 14.0, 0.3],
        target: [0, 0, 0.2],
      };
    case 'living':
      return {
        pos: [isThree ? 1.6 : 0.6, 3.2, 6.2 * s],
        target: [isThree ? -0.4 : -1.1, 0.9, 1.1],
      };
    case 'master':
      return {
        pos: [isThree ? 6.4 : isTwo ? 5.6 : 4.4, 3.1, 0.6],
        target: [isThree ? 4.8 : isTwo ? 4.0 : 2.9, 0.9, -2.3],
      };
    case 'kitchen':
      return {
        pos: [isThree ? -4.2 : isTwo ? -3.4 : -2.6, 3.1, 1.8],
        target: [isThree ? -5.6 : isTwo ? -4.5 : -3.3, 1.0, -2.6],
      };
    case 'bath':
      return {
        pos: [isThree ? 1.2 : isTwo ? 0.5 : 0.0, 3.5, 1.2],
        target: [isThree ? 1.6 : isTwo ? 0.8 : 0.1, 0.9, -3.2],
      };
    case 'balcony':
      return {
        pos: [isThree ? -2.8 : -3.2, 2.7, 7.6 * s],
        target: [isThree ? -0.4 : -1.2, 0.7, 4.4],
      };
    case 'dollhouse':
    default:
      return {
        pos: [10.9 * s, 9.7 * s, 11.5 * s],
        target: [0, 0.35, 0.92],
      };
  }
}
