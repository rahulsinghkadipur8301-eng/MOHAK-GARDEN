import * as THREE from 'three';
import type { TowerSpec } from '../data/propertyData';
import type {
  CityTerrainPack,
  ContextFacadePack,
  OasisLightingMode,
  TowerFacadePack,
} from './oasisTextures';

export interface OasisMaterialLibrary {
  facadePack: TowerFacadePack;
  contextFacadePack: ContextFacadePack;
  cityTerrainPack: CityTerrainPack;
  towerFacadeMat: THREE.MeshStandardMaterial;
  sandstoneMat: THREE.MeshStandardMaterial;
  bronzeMat: THREE.MeshStandardMaterial;
  champagneMat: THREE.MeshStandardMaterial;
  darkGlassMat: THREE.MeshPhysicalMaterial;
  warmLobbyGlowMat: THREE.MeshStandardMaterial;
  coveLedMat: THREE.MeshStandardMaterial;
  beaconRedMat: THREE.MeshStandardMaterial;
  podiumStoneMat: THREE.MeshStandardMaterial;
  curbStoneMat: THREE.MeshStandardMaterial;
  lawnMat: THREE.MeshStandardMaterial;
  asphaltMat: THREE.MeshStandardMaterial;
  timberMat: THREE.MeshStandardMaterial;
  poolWaterMat: THREE.MeshPhysicalMaterial;
  poolGlowDecalMat: THREE.MeshBasicMaterial;
  warmGlowDecalMat: THREE.MeshBasicMaterial;
  lampHeadMat: THREE.MeshStandardMaterial;
  perimeterRibbonMat: THREE.MeshStandardMaterial;
  cityTerrainMat: THREE.MeshStandardMaterial;
  contextBuildingMat: THREE.MeshStandardMaterial;
  selectionRingMat: THREE.MeshStandardMaterial;
  headlightTrailMat: THREE.MeshBasicMaterial;
  taillightTrailMat: THREE.MeshBasicMaterial;
  contactShadowTex: THREE.CanvasTexture;
  cityLightSpriteTex: THREE.CanvasTexture;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Builds a single organic ruffled foliage cluster geometry (subtle vertex jitter)
 * so instanced trees read as rich natural botanical canopies rather than geometric spheres.
 */
function createOrganicFoliageGeometry(radius: number, seedOffset: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 0.8 + seeded(vx * 3.7 + vy * 5.3 + vz * 7.1 + seedOffset) * 0.42;
    // Slightly flatten bottom & broaden mid-canopy like tropical rain trees
    const yScale = vy < 0 ? 0.65 : 0.88;
    pos.setXYZ(i, vx * n, vy * n * yScale, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sculpted 7-frond arching tropical royal palm crown BufferGeometry
 * (individual gracefully drooping tapered fronds radiating from the crown tip).
 */
function createArchingPalmCrownGeometry(): THREE.BufferGeometry {
  const frondCount = 7;
  const positions: number[] = [];
  const normals: number[] = [];

  const pushTri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3
  ) => {
    const ab = new THREE.Vector3().subVectors(b, a);
    const ac = new THREE.Vector3().subVectors(c, a);
    const n = new THREE.Vector3().crossVectors(ab, ac).normalize();
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z);
  };

  for (let tier = 0; tier < 2; tier++) {
    const count = tier === 0 ? frondCount : 5;
    const baseLen = tier === 0 ? 1.65 : 1.15;
    const archRise = tier === 0 ? 0.34 : 0.56;
    const tipDrop = tier === 0 ? -0.45 : -0.05;
    const width = tier === 0 ? 0.34 : 0.25;
    const yStart = tier === 0 ? 3.55 : 3.72;
    const angleOff = tier === 0 ? 0 : Math.PI / frondCount;

    for (let i = 0; i < count; i++) {
      const a = angleOff + (i / count) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const px = -sinA;
      const pz = cosA;

      const root = new THREE.Vector3(0, yStart, 0);
      const midL = new THREE.Vector3(
        cosA * baseLen * 0.52 + px * width,
        yStart + archRise,
        sinA * baseLen * 0.52 + pz * width
      );
      const midR = new THREE.Vector3(
        cosA * baseLen * 0.52 - px * width,
        yStart + archRise,
        sinA * baseLen * 0.52 - pz * width
      );
      const tip = new THREE.Vector3(
        cosA * baseLen,
        yStart + tipDrop,
        sinA * baseLen
      );

      // Upper & lower face of frond blade
      pushTri(root, midL, midR);
      pushTri(midL, tip, midR);
      pushTri(root, midR, midL);
      pushTri(midR, tip, midL);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

/**
 * Builds an articulated, 11-part architectural 22-storey luxury residential tower
 * with sleek cruciform stepped corner wings, refined dark-bronze pilasters, refuge bands,
 * double-height glowing lobby atrium, and warm stepped rooftop sky-lounge crown.
 */
export function buildIconic22StoreyTower(
  spec: TowerSpec,
  mats: OasisMaterialLibrary,
  isSoftwareGl: boolean
): {
  group: THREE.Group;
  highlightRing: THREE.Mesh;
  proxy: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.position.set(spec.x, 0.9, spec.z);
  group.rotation.y = spec.rotationY;

  const w = spec.width;
  const d = spec.depth;
  const h = spec.height;
  const lobbyH = 2.25;
  const shaftH = h - lobbyH - 1.0;

  // 1. Ground Contact Shadow Disc
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.65, d * 1.65),
    new THREE.MeshBasicMaterial({
      map: mats.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  group.add(contactShadow);

  // 2. Warm Architectural Base Wash
  const baseGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 2.2, d * 2.2),
    mats.warmGlowDecalMat
  );
  baseGlow.rotation.x = -Math.PI / 2;
  baseGlow.position.y = 0.04;
  group.add(baseGlow);

  // 3. Double-Height Bronze & Glowing Glass Lobby Plinth + Porte-Cochere
  const lobbyBase = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.45, lobbyH, d + 0.45),
    mats.bronzeMat
  );
  lobbyBase.position.y = lobbyH / 2;
  lobbyBase.castShadow = !isSoftwareGl;
  lobbyBase.receiveShadow = true;
  group.add(lobbyBase);

  const lobbyAtrium = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.72, lobbyH * 0.72, d + 0.52),
    mats.warmLobbyGlowMat
  );
  lobbyAtrium.position.y = lobbyH * 0.44;
  group.add(lobbyAtrium);

  const lobbyAtriumCross = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.52, lobbyH * 0.72, d * 0.58),
    mats.warmLobbyGlowMat
  );
  lobbyAtriumCross.position.y = lobbyH * 0.44;
  group.add(lobbyAtriumCross);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, 0.22, 1.65),
    mats.bronzeMat
  );
  canopy.position.set(0, lobbyH - 0.14, d * 0.5 + 0.78);
  group.add(canopy);

  const canopyLed = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.52, 0.07, 1.54),
    mats.coveLedMat
  );
  canopyLed.position.set(0, lobbyH - 0.28, d * 0.5 + 0.78);
  group.add(canopyLed);

  // 4. Primary Cruciform Stepped Residential Shaft
  const coreMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.92, shaftH, d * 0.92),
    mats.towerFacadeMat
  );
  coreMesh.position.y = lobbyH + shaftH / 2;
  coreMesh.castShadow = !isSoftwareGl;
  coreMesh.receiveShadow = true;
  group.add(coreMesh);

  const wingEW = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.04, shaftH * 0.96, d * 0.54),
    mats.towerFacadeMat
  );
  wingEW.position.y = lobbyH + (shaftH * 0.96) / 2;
  wingEW.castShadow = !isSoftwareGl;
  wingEW.receiveShadow = true;
  group.add(wingEW);

  const wingNS = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, shaftH * 0.985, d * 1.04),
    mats.towerFacadeMat
  );
  wingNS.position.y = lobbyH + (shaftH * 0.985) / 2;
  wingNS.castShadow = !isSoftwareGl;
  wingNS.receiveShadow = true;
  group.add(wingNS);

  // 5. Crisp Vertical Architectural Pilasters (Champagne Sandstone)
  const finGeo = new THREE.BoxGeometry(0.2, shaftH + 0.35, 0.22);
  const finPositions: Array<[number, number]> = [
    [-w * 0.46, d * 0.47],
    [w * 0.46, d * 0.47],
    [-w * 0.46, -d * 0.47],
    [w * 0.46, -d * 0.47],
    [-w * 0.26, d * 0.52],
    [w * 0.26, d * 0.52],
    [-w * 0.26, -d * 0.52],
    [w * 0.26, -d * 0.52],
  ];
  for (const [fx, fz] of finPositions) {
    const fin = new THREE.Mesh(finGeo, mats.sandstoneMat);
    fin.position.set(fx, lobbyH + shaftH / 2, fz);
    group.add(fin);
  }

  // 6. Refined Physical Refuge Floor Cornice Bands (Floors 1, 8, 15)
  const bandHeights = [lobbyH + 0.1, lobbyH + shaftH * 0.34, lobbyH + shaftH * 0.68];
  for (const by of bandHeights) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.06, 0.22, d * 1.06),
      mats.sandstoneMat
    );
    slab.position.y = by;
    group.add(slab);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.075, 0.06, d * 1.075),
      mats.coveLedMat
    );
    ledStrip.position.y = by - 0.13;
    group.add(ledStrip);
  }

  // 7. Sleek Stepped Champagne-Bronze Rooftop Crown (No harsh bright white cap!)
  const topY = lobbyH + shaftH;
  const crownCornice = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.05, 0.36, d * 1.05),
    mats.bronzeMat
  );
  crownCornice.position.y = topY + 0.18;
  group.add(crownCornice);

  const crownLed = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.06, 0.1, d * 1.06),
    mats.coveLedMat
  );
  crownLed.position.y = topY + 0.39;
  group.add(crownLed);

  const skyParapet = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.96, 0.52, d * 0.96),
    mats.sandstoneMat
  );
  skyParapet.position.y = topY + 0.66;
  group.add(skyParapet);

  const mainPenthouse = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.44, 1.35, d * 0.44),
    mats.bronzeMat
  );
  mainPenthouse.position.set(-w * 0.08, topY + 1.05, 0);
  group.add(mainPenthouse);

  const subPenthouse = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.28, 0.92, d * 0.32),
    mats.sandstoneMat
  );
  subPenthouse.position.set(w * 0.2, topY + 0.85, -d * 0.08);
  group.add(subPenthouse);

  const roofTrim = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.46, 0.1, d * 0.46),
    mats.champagneMat
  );
  roofTrim.position.set(-w * 0.08, topY + 1.76, 0);
  group.add(roofTrim);

  // Twin Rooftop Aviation Warning Beacons
  const beaconGeo = new THREE.SphereGeometry(0.1, 8, 8);
  for (const bx of [-w * 0.24, w * 0.1]) {
    const beacon = new THREE.Mesh(beaconGeo, mats.beaconRedMat);
    beacon.position.set(bx, topY + 1.9, 0);
    group.add(beacon);
  }

  // 8. Active Selection Base Halo Ring
  const ringRadius = Math.max(w, d) * 0.74;
  const highlightRing = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius, ringRadius + 0.5, 40),
    mats.selectionRingMat
  );
  highlightRing.rotation.x = -Math.PI / 2;
  highlightRing.position.y = 0.09;
  highlightRing.visible = spec.id === 'tower-e';
  group.add(highlightRing);

  // 9. Simplified Raycast Proxy on Layer 1
  const proxy = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.2, h + 1.5, d + 1.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  proxy.position.set(spec.x, 0.9 + h / 2, spec.z);
  proxy.rotation.y = spec.rotationY;
  proxy.userData = { tower: spec };
  proxy.layers.set(1);

  return { group, highlightRing, proxy };
}

/**
 * Builds the 16-acre illuminated central oasis heart directly modeled after
 * Illuminated Skyline Residential Oasis.png:
 * - Dark landscaped architectural basalt plinth with dramatic glowing golden perimeter ribbon
 * - Twin luminous central emerald oval lawns with glowing walkway rims & perimeter floodlights
 * - Central garden water pavilion
 * - Prominent unobstructed glowing turquoise resort pool, timber sun-deck, cabanas & loungers
 * - Multi-wing terraced contemporary clubhouse complex + West Arrival Boutique Pavilion
 * - Grand circular entry fountain roundabout & palm-lined arrival gateway
 */
export function buildCentralOasisPodium(
  mats: OasisMaterialLibrary,
  isSoftwareGl: boolean
): THREE.Group {
  const podium = new THREE.Group();

  // 1. Main Elevated 16-Acre Landscaped Estate Plinth (68 x 58 units)
  const mainDeck = new THREE.Mesh(
    new THREE.BoxGeometry(68, 0.9, 58),
    mats.podiumStoneMat
  );
  mainDeck.position.set(0, 0.45, -0.5);
  mainDeck.receiveShadow = true;
  podium.add(mainDeck);

  // Subtle Perimeter Retaining Wall Curb
  const outerCurb = new THREE.Mesh(
    new THREE.BoxGeometry(68.8, 0.28, 58.8),
    mats.curbStoneMat
  );
  outerCurb.position.set(0, 0.86, -0.5);
  podium.add(outerCurb);

  // 2. Iconic Continuous Glowing Golden Perimeter Promenade Ribbon + Ground Light Wash
  const perimeterPts: THREE.Vector3[] = [];
  const rx = 33.4;
  const rz = 28.4;
  const cornerR = 4.6;
  const cornerCenters: Array<[number, number, number, number]> = [
    [rx - cornerR, rz - cornerR, 0, Math.PI * 0.5],
    [-(rx - cornerR), rz - cornerR, Math.PI * 0.5, Math.PI],
    [-(rx - cornerR), -(rz - cornerR), Math.PI, Math.PI * 1.5],
    [rx - cornerR, -(rz - cornerR), Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [cx, cz, a0, a1] of cornerCenters) {
    for (let s = 0; s <= 6; s++) {
      const a = a0 + ((a1 - a0) * s) / 6;
      perimeterPts.push(
        new THREE.Vector3(cx + Math.cos(a) * cornerR, 1.09, cz + Math.sin(a) * cornerR - 0.5)
      );
    }
  }
  const perimeterCurve = new THREE.CatmullRomCurve3(perimeterPts, true, 'centripetal', 0.25);
  const perimeterRibbon = new THREE.Mesh(
    new THREE.TubeGeometry(perimeterCurve, 136, 0.28, 6, true),
    mats.perimeterRibbonMat
  );
  podium.add(perimeterRibbon);

  // Warm golden ambient ground glow pools hugging the perimeter promenade ribbon
  for (let i = 0; i < 32; i++) {
    const pt = perimeterCurve.getPoint(i / 32);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), mats.warmGlowDecalMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(pt.x, 0.99, pt.z);
    podium.add(glow);
  }

  // Internal Curved Driveway Loop
  const internalRoadBand = new THREE.Mesh(
    new THREE.RingGeometry(24.6, 27.6, 56),
    mats.asphaltMat
  );
  internalRoadBand.rotation.x = -Math.PI / 2;
  internalRoadBand.scale.set(1.16, 0.94, 1);
  internalRoadBand.position.set(0, 0.93, -0.5);
  podium.add(internalRoadBand);

  // 3. Twin Luminous Central Emerald Oval Lawns
  const buildOvalLawn = (
    cx: number,
    cz: number,
    radX: number,
    radZ: number,
    lampCount: number
  ) => {
    const lawnGroup = new THREE.Group();
    lawnGroup.position.set(cx, 0.96, cz);

    const curb = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.08, 0.14, 48),
      mats.curbStoneMat
    );
    curb.scale.set(radX, 1, radZ);
    curb.position.y = 0.05;
    lawnGroup.add(curb);

    const turf = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.01, 0.18, 48),
      mats.lawnMat
    );
    turf.scale.set(radX, 1, radZ);
    turf.position.y = 0.1;
    turf.receiveShadow = true;
    lawnGroup.add(turf);

    const rimPts: THREE.Vector3[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      rimPts.push(new THREE.Vector3(Math.cos(a) * (radX + 0.45), 0.22, Math.sin(a) * (radZ + 0.45)));
    }
    const rimCurve = new THREE.CatmullRomCurve3(rimPts, true);
    const rimMesh = new THREE.Mesh(
      new THREE.TubeGeometry(rimCurve, 72, 0.13, 5, true),
      mats.coveLedMat
    );
    lawnGroup.add(rimMesh);

    for (let i = 0; i < lampCount; i++) {
      const a = (i / lampCount) * Math.PI * 2;
      const lx = Math.cos(a) * (radX - 0.55);
      const lz = Math.sin(a) * (radZ - 0.55);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), mats.warmGlowDecalMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(lx, 0.21, lz);
      lawnGroup.add(glow);
    }

    podium.add(lawnGroup);
  };

  buildOvalLawn(0.6, 1.6, 12.0, 7.3, 10);
  buildOvalLawn(1.2, -11.6, 7.6, 4.7, 6);

  // 4. Sculptural Central Garden Pavilion bridging the Two Oval Lawns
  const gardenPavilion = new THREE.Group();
  gardenPavilion.position.set(1.0, 0.96, -5.8);

  const pavPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 3.4), mats.curbStoneMat);
  pavPlinth.position.y = 0.17;
  gardenPavilion.add(pavPlinth);

  const pavCore = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 2.3), mats.warmLobbyGlowMat);
  pavCore.position.y = 1.3;
  gardenPavilion.add(pavCore);

  const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 4.2), mats.timberMat);
  pavRoof.position.y = 2.45;
  pavRoof.castShadow = !isSoftwareGl;
  gardenPavilion.add(pavRoof);

  const pavRoofLed = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 4.0), mats.coveLedMat);
  pavRoofLed.position.y = 2.3;
  gardenPavilion.add(pavRoofLed);

  const pavDeckGlow = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 7.0), mats.warmGlowDecalMat);
  pavDeckGlow.rotation.x = -Math.PI / 2;
  pavDeckGlow.position.y = 0.04;
  gardenPavilion.add(pavDeckGlow);
  podium.add(gardenPavilion);

  // 5. Prominent Luminous Turquoise Resort Swimming Pool & Sun-Deck (Unobstructed Front-Left Jewel!)
  const poolGroup = new THREE.Group();
  poolGroup.position.set(-14.6, 0.96, 13.8);

  const poolTerrace = new THREE.Mesh(
    new THREE.BoxGeometry(14.2, 0.24, 9.6),
    mats.curbStoneMat
  );
  poolTerrace.position.y = 0.12;
  poolTerrace.receiveShadow = true;
  poolGroup.add(poolTerrace);

  // Crisp glowing pool coping frame
  const poolCoping = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.12, 6.8),
    mats.sandstoneMat
  );
  poolCoping.position.set(-0.4, 0.23, 0);
  poolGroup.add(poolCoping);

  const poolWater = new THREE.Mesh(
    new THREE.PlaneGeometry(10.8, 6.0),
    mats.poolWaterMat
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(-0.4, 0.31, 0);
  poolGroup.add(poolWater);

  // Vivid Turquoise Underwater Radiance Glow Halo
  const poolHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(21.5, 16.0),
    mats.poolGlowDecalMat
  );
  poolHalo.rotation.x = -Math.PI / 2;
  poolHalo.position.set(-0.4, 0.33, 0);
  poolGroup.add(poolHalo);

  // Poolside timber sun-deck + loungers + 3 shaded cabanas
  const timberDeck = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 8.2),
    mats.timberMat
  );
  timberDeck.position.set(5.8, 0.26, 0);
  poolGroup.add(timberDeck);

  const loungerGeo = new THREE.BoxGeometry(1.15, 0.18, 0.56);
  for (let i = 0; i < 5; i++) {
    const lounger = new THREE.Mesh(loungerGeo, mats.sandstoneMat);
    lounger.position.set(5.8, 0.38, -3.0 + i * 1.5);
    poolGroup.add(lounger);
  }
  for (let i = 0; i < 3; i++) {
    const cabX = -3.8 + i * 3.4;
    const cabZ = -4.1;
    const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 1.5), mats.sandstoneMat);
    canopyTop.position.set(cabX, 1.65, cabZ);
    poolGroup.add(canopyTop);
    for (const [px, pz] of [[-0.8, -0.65], [0.8, -0.65], [-0.8, 0.65], [0.8, 0.65]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.5, 0.09), mats.timberMat);
      post.position.set(cabX + px, 0.9, cabZ + pz);
      poolGroup.add(post);
    }
  }
  podium.add(poolGroup);

  // 5b. South-West Boutique Sales & Welcome Pavilion (Matches lower-left architectural wing in reference!)
  const westWing = new THREE.Group();
  westWing.position.set(-25.8, 0.96, 13.6);
  const wShaft = new THREE.Mesh(new THREE.BoxGeometry(5.0, 8.2, 4.4), mats.towerFacadeMat);
  wShaft.position.y = 4.1;
  wShaft.castShadow = !isSoftwareGl;
  const wCrown = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.34, 4.7), mats.bronzeMat);
  wCrown.position.y = 8.35;
  const wLed = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.08, 4.75), mats.coveLedMat);
  wLed.position.y = 8.54;
  const wGlow = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.5), mats.warmGlowDecalMat);
  wGlow.rotation.x = -Math.PI / 2;
  wGlow.position.y = 0.04;
  westWing.add(wShaft, wCrown, wLed, wGlow);
  podium.add(westWing);

  // 6. Multi-Wing Luxury Resort Clubhouse Complex (Framing the Pool & Southern Lawn)
  const buildClubhouseWing = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    rotY = 0
  ) => {
    const wing = new THREE.Group();
    wing.position.set(x, 0.96, z);
    wing.rotation.y = rotY;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, d + 0.8), mats.curbStoneMat);
    plinth.position.y = 0.18;
    wing.add(plinth);

    const glassCore = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.88, h - 0.5, d * 0.82),
      mats.warmLobbyGlowMat
    );
    glassCore.position.y = 0.36 + (h - 0.5) / 2;
    wing.add(glassCore);

    const midSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.22, d + 0.5), mats.timberMat);
    midSlab.position.y = 0.36 + (h - 0.5) * 0.52;
    wing.add(midSlab);

    const roofOverhang = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1.1, 0.26, d + 1.1),
      mats.timberMat
    );
    roofOverhang.position.y = h + 0.08;
    roofOverhang.castShadow = !isSoftwareGl;
    wing.add(roofOverhang);

    const greenRoof = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.82, 0.16, d * 0.72),
      mats.lawnMat
    );
    greenRoof.position.y = h + 0.28;
    wing.add(greenRoof);

    const roofLed = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.95, 0.08, d + 0.95),
      mats.coveLedMat
    );
    roofLed.position.y = h - 0.08;
    wing.add(roofLed);

    const colGeo = new THREE.BoxGeometry(0.2, h, 0.2);
    const colsX = [-w * 0.46, -w * 0.15, w * 0.15, w * 0.46];
    for (const cx of colsX) {
      for (const cz of [-d * 0.44, d * 0.44]) {
        const col = new THREE.Mesh(colGeo, mats.bronzeMat);
        col.position.set(cx, h / 2 + 0.14, cz);
        wing.add(col);
      }
    }

    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.85, d * 1.85), mats.warmGlowDecalMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.04;
    wing.add(glow);

    podium.add(wing);
  };

  buildClubhouseWing(-1.6, 13.0, 9.0, 4.4, 3.6, 0.02);
  buildClubhouseWing(6.0, 17.6, 7.6, 4.6, 3.2, -0.04);

  // 7. Grand Circular Arrival Fountain Plaza & Boulevard Entry Gate
  const fountainPlaza = new THREE.Group();
  fountainPlaza.position.set(-5.2, 0.96, 23.2);

  const plazaRing = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.6, 0.16, 36),
    mats.curbStoneMat
  );
  plazaRing.position.y = 0.08;
  fountainPlaza.add(plazaRing);

  const fountainBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.7, 0.34, 32),
    mats.sandstoneMat
  );
  fountainBasin.position.y = 0.25;
  fountainPlaza.add(fountainBasin);

  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.08, 32),
    mats.poolWaterMat
  );
  fountainWater.position.y = 0.42;
  fountainPlaza.add(fountainWater);

  const fountainTier = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.3, 0.55, 24),
    mats.sandstoneMat
  );
  fountainTier.position.y = 0.68;
  fountainPlaza.add(fountainTier);

  const fountainJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.45, 0.9, 16),
    mats.coveLedMat
  );
  fountainJet.position.y = 1.25;
  fountainPlaza.add(fountainJet);

  const plazaGlow = new THREE.Mesh(new THREE.PlaneGeometry(13.0, 13.0), mats.warmGlowDecalMat);
  plazaGlow.rotation.x = -Math.PI / 2;
  plazaGlow.position.y = 0.18;
  fountainPlaza.add(plazaGlow);
  podium.add(fountainPlaza);

  const entryDrive = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 7.2), mats.asphaltMat);
  entryDrive.position.set(-5.2, 0.18, 29.8);
  podium.add(entryDrive);

  const gatePortal = new THREE.Group();
  gatePortal.position.set(-5.2, 0.9, 28.4);
  for (const gx of [-4.6, 4.6]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.2, 1.2), mats.sandstoneMat);
    pier.position.set(gx, 1.6, 0);
    gatePortal.add(pier);
  }
  const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.4, 2.2), mats.bronzeMat);
  gateRoof.position.set(0, 3.35, 0);
  const gateLed = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.12, 2.0), mats.coveLedMat);
  gateLed.position.set(0, 3.12, 0);
  gatePortal.add(gateRoof, gateLed);
  podium.add(gatePortal);

  // 8. Instanced Architectural Podium Bollard Lamps (68 warm pathway lamps)
  const bollardCoords: Array<[number, number]> = [];
  for (let i = 0; i < 40; i++) {
    const pt = perimeterCurve.getPoint(i / 40);
    bollardCoords.push([pt.x, pt.z]);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    bollardCoords.push([0.6 + Math.cos(a) * 12.8, 1.6 + Math.sin(a) * 8.1]);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    bollardCoords.push([1.2 + Math.cos(a) * 8.4, -11.6 + Math.sin(a) * 5.5]);
  }

  const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6);
  poleGeo.translate(0, 0.675, 0);
  const bulbGeo = new THREE.SphereGeometry(0.15, 8, 6);
  bulbGeo.translate(0, 1.38, 0);

  const poleInst = new THREE.InstancedMesh(poleGeo, mats.bronzeMat, bollardCoords.length);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, mats.lampHeadMat, bollardCoords.length);
  const dummy = new THREE.Object3D();

  bollardCoords.forEach(([bx, bz], idx) => {
    dummy.position.set(bx, 0.92, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);
    bulbInst.setMatrixAt(idx, dummy.matrix);
  });
  poleInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  poleInst.computeBoundingSphere();
  bulbInst.computeBoundingSphere();
  podium.add(poleInst, bulbInst);

  return podium;
}

/**
 * Builds the 360-degree realistic surrounding Virar East & metropolitan skyline environment:
 * - Endless illuminated aerial city & forest basin terrain + 2,600 sparkling 3D city-light points
 * - Illuminated 6-lane corner arterial boulevards (Virar-Nalasopara Link Road + East Avenue)
 * - Dual-arm highway streetlamps + warm road light pools + composite cars + long-exposure light trails
 * - Multi-cluster organic dark-emerald broadleaf trees & genuine 7-frond arching royal palms
 * - 115 surrounding dark-slate Virar East mid-rise buildings & distant metropolitan skyline cluster
 */
export function buildSurroundingVirarContext(
  mats: OasisMaterialLibrary,
  isSoftwareGl: boolean
): {
  group: THREE.Group;
  treeCanopyMat: THREE.MeshStandardMaterial;
  palmCrownMat: THREE.MeshStandardMaterial;
  skylineMat: THREE.MeshStandardMaterial;
  cityLightsPoints: THREE.Points;
} {
  const group = new THREE.Group();

  // 1. Wide Horizon Terrain with Illuminated Virar/Mumbai City Basin
  const terrain = new THREE.Mesh(
    new THREE.CircleGeometry(285, 64),
    mats.cityTerrainMat
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.18;
  terrain.receiveShadow = true;
  group.add(terrain);

  // 1b. Sparkling 3D Metropolitan City-Lights Starfield Carpet extending to the Horizon (2,600 lights!)
  const lightCount = 2600;
  const lightPositions = new Float32Array(lightCount * 3);
  const lightColors = new Float32Array(lightCount * 3);
  const colorObj = new THREE.Color();

  for (let i = 0; i < lightCount; i++) {
    const angle = seeded(i * 19.3 + 1.1) * Math.PI * 2;
    const radius = 52 + Math.pow(seeded(i * 37.7 + 2.3), 0.72) * 210;
    const lx = Math.cos(angle) * radius;
    const lz = Math.sin(angle) * radius;
    const ly = 0.25 + (seeded(i * 53.1) > 0.72 ? seeded(i * 11.9) * 5.5 : 0.15);

    lightPositions[i * 3] = lx;
    lightPositions[i * 3 + 1] = ly;
    lightPositions[i * 3 + 2] = lz;

    const paletteRoll = seeded(i * 29.7);
    if (paletteRoll > 0.85) {
      colorObj.setHex(0x88c8ff); // cool metropolitan white-blue accent
    } else if (paletteRoll > 0.35) {
      colorObj.setHex(0xffc970); // warm sodium-gold streetlight
    } else {
      colorObj.setHex(0xff963c); // rich amber city light
    }
    lightColors[i * 3] = colorObj.r;
    lightColors[i * 3 + 1] = colorObj.g;
    lightColors[i * 3 + 2] = colorObj.b;
  }

  const cityLightGeo = new THREE.BufferGeometry();
  cityLightGeo.setAttribute('position', new THREE.BufferAttribute(lightPositions, 3));
  cityLightGeo.setAttribute('color', new THREE.BufferAttribute(lightColors, 3));
  const cityLightMat = new THREE.PointsMaterial({
    size: 1.9,
    map: mats.cityLightSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const cityLightsPoints = new THREE.Points(cityLightGeo, cityLightMat);
  group.add(cityLightsPoints);

  // 2. Multi-Lane Illuminated Corner Arterial Boulevards (South Link Road + East Avenue)
  const southRoad = new THREE.Mesh(new THREE.BoxGeometry(270, 0.16, 11.2), mats.asphaltMat);
  southRoad.position.set(-10, -0.04, 36.2);
  southRoad.receiveShadow = true;
  group.add(southRoad);

  const eastRoad = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.16, 230), mats.asphaltMat);
  eastRoad.position.set(41.5, -0.04, -18);
  eastRoad.receiveShadow = true;
  group.add(eastRoad);

  const junctionPad = new THREE.Mesh(
    new THREE.CylinderGeometry(8.2, 8.2, 0.17, 28),
    mats.asphaltMat
  );
  junctionPad.position.set(41.5, -0.035, 36.2);
  group.add(junctionPad);

  const southMedian = new THREE.Mesh(new THREE.BoxGeometry(185, 0.24, 0.9), mats.curbStoneMat);
  southMedian.position.set(-56, 0.06, 36.2);
  group.add(southMedian);

  const eastMedian = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 155), mats.curbStoneMat);
  eastMedian.position.set(41.5, 0.06, -46);
  group.add(eastMedian);

  // 3. Instanced Dual-Arm Highway Streetlamps + Warm Asphalt Light Pools
  const lampPositions: Array<{ x: number; z: number; rotY: number }> = [];
  for (let x = -94; x <= 32; x += 9.5) {
    lampPositions.push({ x, z: 36.2, rotY: 0 });
  }
  for (let z = 24; z >= -100; z -= 9.5) {
    lampPositions.push({ x: 41.5, z, rotY: Math.PI / 2 });
  }

  const hPoleGeo = new THREE.CylinderGeometry(0.08, 0.12, 4.2, 6);
  hPoleGeo.translate(0, 2.1, 0);
  const hArmGeo = new THREE.BoxGeometry(0.1, 0.1, 2.4);
  hArmGeo.translate(0, 4.15, 0);
  const hHeadGeo = new THREE.BoxGeometry(0.34, 0.15, 2.55);
  hHeadGeo.translate(0, 4.08, 0);

  const hPoleInst = new THREE.InstancedMesh(hPoleGeo, mats.bronzeMat, lampPositions.length);
  const hArmInst = new THREE.InstancedMesh(hArmGeo, mats.bronzeMat, lampPositions.length);
  const hHeadInst = new THREE.InstancedMesh(hHeadGeo, mats.lampHeadMat, lampPositions.length);

  const dummy = new THREE.Object3D();
  lampPositions.forEach((lp, idx) => {
    dummy.position.set(lp.x, 0.08, lp.z);
    dummy.rotation.set(0, lp.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    hPoleInst.setMatrixAt(idx, dummy.matrix);
    hArmInst.setMatrixAt(idx, dummy.matrix);
    hHeadInst.setMatrixAt(idx, dummy.matrix);

    if (idx % 2 === 0) {
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 12.0), mats.warmGlowDecalMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lp.x, 0.07, lp.z);
      group.add(pool);
    }
  });
  hPoleInst.instanceMatrix.needsUpdate = true;
  hArmInst.instanceMatrix.needsUpdate = true;
  hHeadInst.instanceMatrix.needsUpdate = true;
  hPoleInst.computeBoundingSphere();
  hArmInst.computeBoundingSphere();
  hHeadInst.computeBoundingSphere();
  group.add(hPoleInst, hArmInst, hHeadInst);

  // 4. Composite Boulevard Vehicles + Cinematic Long-Exposure Traffic Light Trails
  const carSpecs: Array<{ x: number; z: number; rotY: number; color: number }> = [];
  for (let i = 0; i < 15; i++) {
    const laneOffset = i % 2 === 0 ? -2.7 : 2.7;
    carSpecs.push({
      x: -74 + i * 9.5 + (i % 3) * 1.4,
      z: 36.2 + laneOffset,
      rotY: laneOffset > 0 ? 0 : Math.PI,
      color: i % 3 === 0 ? 0xcac6be : i % 3 === 1 ? 0x1e2430 : 0x5d2424,
    });
  }
  for (let i = 0; i < 12; i++) {
    const laneOffset = i % 2 === 0 ? -2.5 : 2.5;
    carSpecs.push({
      x: 41.5 + laneOffset,
      z: 24 - i * 9.5,
      rotY: laneOffset > 0 ? -Math.PI / 2 : Math.PI / 2,
      color: i % 3 === 0 ? 0xcfcac2 : i % 3 === 1 ? 0x1c2330 : 0x32404f,
    });
  }

  const carBodyGeo = new THREE.BoxGeometry(2.05, 0.5, 0.94);
  carBodyGeo.translate(0, 0.32, 0);
  const carCabinGeo = new THREE.BoxGeometry(1.06, 0.36, 0.82);
  carCabinGeo.translate(-0.1, 0.68, 0);
  const carHeadGeo = new THREE.BoxGeometry(0.14, 0.16, 0.8);
  carHeadGeo.translate(1.04, 0.34, 0);
  const carTailGeo = new THREE.BoxGeometry(0.14, 0.16, 0.8);
  carTailGeo.translate(-1.04, 0.34, 0);

  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.65 });
  const carCabinMat = new THREE.MeshStandardMaterial({ color: 0x141a26, roughness: 0.18, metalness: 0.4 });

  const bodyInst = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carSpecs.length);
  const cabinInst = new THREE.InstancedMesh(carCabinGeo, carCabinMat, carSpecs.length);
  const headInst = new THREE.InstancedMesh(carHeadGeo, mats.lampHeadMat, carSpecs.length);
  const tailInst = new THREE.InstancedMesh(carTailGeo, mats.beaconRedMat, carSpecs.length);

  const tmpColor = new THREE.Color();
  carSpecs.forEach((c, idx) => {
    dummy.position.set(c.x, 0.05, c.z);
    dummy.rotation.set(0, c.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(idx, dummy.matrix);
    cabinInst.setMatrixAt(idx, dummy.matrix);
    headInst.setMatrixAt(idx, dummy.matrix);
    tailInst.setMatrixAt(idx, dummy.matrix);
    tmpColor.setHex(c.color);
    bodyInst.setColorAt(idx, tmpColor);
  });
  bodyInst.instanceMatrix.needsUpdate = true;
  cabinInst.instanceMatrix.needsUpdate = true;
  headInst.instanceMatrix.needsUpdate = true;
  tailInst.instanceMatrix.needsUpdate = true;
  if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
  bodyInst.computeBoundingSphere();
  cabinInst.computeBoundingSphere();
  headInst.computeBoundingSphere();
  tailInst.computeBoundingSphere();
  group.add(bodyInst, cabinInst, headInst, tailInst);

  // Architectural Long-Exposure Golden & Crimson Boulevard Traffic Streaks
  const trailStrips: Array<{ x: number; z: number; w: number; d: number; mat: THREE.MeshBasicMaterial }> = [
    { x: -18, z: 33.4, w: 126, d: 0.28, mat: mats.headlightTrailMat },
    { x: -24, z: 34.1, w: 96, d: 0.2, mat: mats.taillightTrailMat },
    { x: -12, z: 38.6, w: 122, d: 0.28, mat: mats.headlightTrailMat },
    { x: -30, z: 39.2, w: 90, d: 0.2, mat: mats.taillightTrailMat },
    { x: 39.0, z: -26, w: 0.26, d: 124, mat: mats.headlightTrailMat },
    { x: 43.8, z: -32, w: 0.22, d: 112, mat: mats.taillightTrailMat },
  ];
  for (const t of trailStrips) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(t.w, t.d), t.mat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(t.x, 0.08, t.z);
    group.add(strip);
  }

  // 5. Lush Organic Tropical Broadleaf Trees & Sculpted 7-Frond Arching Royal Palms
  const broadleafSpots: Array<{ x: number; y: number; z: number; s: number }> = [];
  const palmSpots: Array<{ x: number; y: number; z: number; s: number }> = [];

  // Curated podium palms framing the turquoise pool, clubhouse, fountain & walkways (zero sightline blockage!)
  const podiumPalmCoords: Array<[number, number]> = [
    [-21.8, 19.6], [-17.5, 20.5], [-11.5, 20.6], [-10.0, 25.5], [-0.4, 25.5],
    [1.4, 21.8], [12.0, 21.5], [15.2, 23.2], [25.2, 21.0], [27.6, 11.5], [27.8, 4.5],
    [-29.2, 18.0], [-29.2, 5.5], [-28.8, -14.0], [-14.2, 8.2], [-6.2, 9.6], [13.2, 9.8],
    [-13.8, -2.5], [14.4, -2.5], [-11.0, -14.8], [12.2, -14.2], [-15.8, -24.8], [0.0, -25.8],
    [13.5, -24.8], [27.5, -11.5], [27.8, -21.0],
  ];
  for (let i = 0; i < podiumPalmCoords.length; i++) {
    const [px, pz] = podiumPalmCoords[i];
    palmSpots.push({ x: px, y: 0.92, z: pz, s: 0.78 + seeded(i * 9.3) * 0.24 });
  }

  // Boulevard-lining Royal Palms along South Link Road & East Avenue
  for (let x = -78; x <= 32; x += 6.2) {
    if (Math.abs(x + 5.2) < 6.5) continue;
    palmSpots.push({ x, y: -0.1, z: 30.1, s: 0.84 + seeded(x * 3.1) * 0.22 });
    palmSpots.push({ x: x + 2.5, y: -0.1, z: 42.6, s: 0.88 + seeded(x * 5.7) * 0.24 });
  }
  for (let z = 28; z >= -80; z -= 6.5) {
    palmSpots.push({ x: 35.6, y: -0.1, z, s: 0.84 + seeded(z * 4.3) * 0.22 });
    palmSpots.push({ x: 47.6, y: -0.1, z: z + 2.5, s: 0.88 + seeded(z * 7.1) * 0.22 });
  }

  // Podium lush broadleaf garden pockets tucked neatly around edges & between towers
  const podiumBroadleaf: Array<[number, number]> = [
    [-30.2, 22.8], [-30.2, 8.2], [-29.8, -8.5], [-28.8, -22.5], [-16.0, -25.8],
    [-1.5, -26.2], [11.8, -25.5], [26.8, -24.2], [29.4, -14.5], [29.6, 2.5], [29.2, 17.5],
    [13.8, 23.2], [-18.2, -5.8], [15.5, -8.5], [14.8, 6.2], [-14.6, 6.4],
    [-7.8, -6.5], [9.2, -5.8], [25.0, 23.5],
  ];
  for (let i = 0; i < podiumBroadleaf.length; i++) {
    const [tx, tz] = podiumBroadleaf[i];
    broadleafSpots.push({ x: tx, y: 0.92, z: tz, s: 0.65 + seeded(i * 17.1) * 0.28 });
  }

  // Dense outer botanical forest belts framing the foreground & flanks
  for (let i = 0; i < 290; i++) {
    const angle = seeded(i * 11.7) * Math.PI * 2;
    const radius = 44 + Math.pow(seeded(i * 23.3), 0.76) * 86;
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;
    if (Math.abs(tx) < 36.8 && tz > -31.8 && tz < 30.8) continue;
    if (Math.abs(tz - 36.2) < 7.8) continue;
    if (Math.abs(tx - 41.5) < 7.4) continue;
    broadleafSpots.push({
      x: tx,
      y: -0.16,
      z: tz,
      s: 0.78 + seeded(i * 31.9) * 0.72,
    });
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x382a1e, roughness: 0.94 });
  const treeCanopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });

  const bTrunkGeo = new THREE.CylinderGeometry(0.11, 0.22, 1.85, 6);
  bTrunkGeo.translate(0, 0.925, 0);
  const bCrown1Geo = createOrganicFoliageGeometry(1.25, 1.3);
  bCrown1Geo.translate(0, 2.35, 0);
  const bCrown2Geo = createOrganicFoliageGeometry(1.0, 5.7);
  bCrown2Geo.translate(0.62, 2.05, 0.42);
  const bCrown3Geo = createOrganicFoliageGeometry(0.95, 9.1);
  bCrown3Geo.translate(-0.56, 2.08, -0.38);

  const bTrunkInst = new THREE.InstancedMesh(bTrunkGeo, trunkMat, broadleafSpots.length);
  const bC1Inst = new THREE.InstancedMesh(bCrown1Geo, treeCanopyMat, broadleafSpots.length);
  const bC2Inst = new THREE.InstancedMesh(bCrown2Geo, treeCanopyMat, broadleafSpots.length);
  const bC3Inst = new THREE.InstancedMesh(bCrown3Geo, treeCanopyMat, broadleafSpots.length);
  bC1Inst.castShadow = !isSoftwareGl;

  const lushGreens = [0x1b3a1c, 0x244823, 0x152f16, 0x2d5429, 0x1e3f1f];
  broadleafSpots.forEach((tp, idx) => {
    dummy.position.set(tp.x, tp.y, tp.z);
    dummy.rotation.set(0, idx * 1.9, 0);
    dummy.scale.set(tp.s, tp.s * (0.82 + seeded(idx * 5.3) * 0.32), tp.s);
    dummy.updateMatrix();
    bTrunkInst.setMatrixAt(idx, dummy.matrix);
    bC1Inst.setMatrixAt(idx, dummy.matrix);
    bC2Inst.setMatrixAt(idx, dummy.matrix);
    bC3Inst.setMatrixAt(idx, dummy.matrix);
    tmpColor.setHex(lushGreens[idx % lushGreens.length]);
    bC1Inst.setColorAt(idx, tmpColor);
    tmpColor.offsetHSL(0.01, 0.02, 0.02);
    bC2Inst.setColorAt(idx, tmpColor);
    tmpColor.offsetHSL(-0.01, 0, -0.02);
    bC3Inst.setColorAt(idx, tmpColor);
  });
  for (const inst of [bTrunkInst, bC1Inst, bC2Inst, bC3Inst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  }
  group.add(bTrunkInst, bC1Inst, bC2Inst, bC3Inst);

  // Sculpted 7-Frond Arching Coastal Royal Palms
  const palmCrownMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const pTrunkGeo = new THREE.CylinderGeometry(0.07, 0.16, 3.65, 6);
  pTrunkGeo.translate(0, 1.825, 0);
  const pCrownGeo = createArchingPalmCrownGeometry();

  const pTrunkInst = new THREE.InstancedMesh(pTrunkGeo, trunkMat, palmSpots.length);
  const pCrownInst = new THREE.InstancedMesh(pCrownGeo, palmCrownMat, palmSpots.length);

  const palmGreens = [0x264b24, 0x2f5a2b, 0x1f411e, 0x376430];
  palmSpots.forEach((pp, idx) => {
    dummy.position.set(pp.x, pp.y, pp.z);
    dummy.rotation.set(0, idx * 2.1, (seeded(idx * 3.7) - 0.5) * 0.08);
    dummy.scale.set(pp.s, pp.s * (0.9 + seeded(idx * 7.3) * 0.25), pp.s);
    dummy.updateMatrix();
    pTrunkInst.setMatrixAt(idx, dummy.matrix);
    pCrownInst.setMatrixAt(idx, dummy.matrix);
    tmpColor.setHex(palmGreens[idx % palmGreens.length]);
    pCrownInst.setColorAt(idx, tmpColor);
  });
  for (const inst of [pTrunkInst, pCrownInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  }
  group.add(pTrunkInst, pCrownInst);

  // 6. Surrounding Dark-Slate Virar East Neighbourhood Mid-Rise Context (118 Buildings)
  const ctxBlocks: Array<{ x: number; z: number; w: number; h: number; d: number; rotY: number }> = [];
  for (let i = 0; i < 135; i++) {
    const angle = seeded(i * 13.9) * Math.PI * 2;
    const dist = 54 + seeded(i * 29.1) * 108;
    const bx = Math.cos(angle) * dist;
    const bz = Math.sin(angle) * dist;
    // Keep foreground South-West camera corridor unobstructed
    if (bz > 42 && bx < 22 && dist < 96) continue;
    if (Math.abs(bz - 36.2) < 11) continue;
    if (Math.abs(bx - 41.5) < 11) continue;
    if (Math.abs(bx) < 42 && bz > -36 && bz < 34) continue;

    ctxBlocks.push({
      x: bx,
      z: bz,
      w: 4.8 + seeded(i * 7.7) * 5.6,
      h: 3.8 + seeded(i * 19.3) * 8.2,
      d: 4.4 + seeded(i * 11.1) * 4.6,
      rotY: Math.floor(seeded(i * 5.3) * 4) * (Math.PI / 2),
    });
  }

  const ctxGeo = new THREE.BoxGeometry(1, 1, 1);
  ctxGeo.translate(0, 0.5, 0);
  const ctxInst = new THREE.InstancedMesh(ctxGeo, mats.contextBuildingMat, ctxBlocks.length);
  ctxBlocks.forEach((b, idx) => {
    dummy.position.set(b.x, -0.18, b.z);
    dummy.rotation.set(0, b.rotY, 0);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.updateMatrix();
    ctxInst.setMatrixAt(idx, dummy.matrix);
  });
  ctxInst.instanceMatrix.needsUpdate = true;
  ctxInst.computeBoundingSphere();
  group.add(ctxInst);

  // 7. Crisp Distant Metropolitan Skyline Cluster along the Far Northern / North-West Horizon
  const skylineMat = new THREE.MeshStandardMaterial({
    color: 0x0e192e,
    emissive: 0x263c66,
    emissiveIntensity: 0.28,
    roughness: 0.88,
  });
  const skylineCount = 86;
  const skylineInst = new THREE.InstancedMesh(ctxGeo, skylineMat, skylineCount);
  for (let i = 0; i < skylineCount; i++) {
    const a = -Math.PI * 0.96 + (i / (skylineCount - 1)) * Math.PI * 0.9;
    const r = 185 + seeded(i * 17.7) * 38;
    // Create a downtown skyline peak cluster near center-left horizon like the reference image!
    const distFromDowntown = Math.abs(a - -Math.PI * 0.58);
    const clusterBoost = Math.max(0, 1 - distFromDowntown * 2.8) * 14;
    const sw = 2.4 + seeded(i * 9.1) * 4.2;
    const sh = 4.5 + Math.pow(seeded(i * 23.9), 1.65) * 16 + clusterBoost * seeded(i * 7.1);
    const sd = 2.4 + seeded(i * 13.3) * 3.6;
    dummy.position.set(Math.cos(a) * r, -0.2, Math.sin(a) * r);
    dummy.rotation.set(0, seeded(i * 3.3) * Math.PI, 0);
    dummy.scale.set(sw, sh, sd);
    dummy.updateMatrix();
    skylineInst.setMatrixAt(i, dummy.matrix);
  }
  skylineInst.instanceMatrix.needsUpdate = true;
  skylineInst.computeBoundingSphere();
  group.add(skylineInst);

  return { group, treeCanopyMat, palmCrownMat, skylineMat, cityLightsPoints };
}

/**
 * Switches every material, emissive, foliage tone, podium tint, and city-light carpet
 * across Illuminated Oasis Dusk, Golden Hour, and Morning modes.
 */
export function applyMaterialLightingMode(
  mode: OasisLightingMode,
  mats: OasisMaterialLibrary,
  extras: {
    treeCanopyMat: THREE.MeshStandardMaterial;
    palmCrownMat: THREE.MeshStandardMaterial;
    skylineMat: THREE.MeshStandardMaterial;
    cityLightsPoints: THREE.Points;
  }
) {
  const isTwilight = mode === 'twilight';
  const isGolden = mode === 'golden';

  // Hero 22-Storey Tower Facades (50% reduced warm luminance for realistic architectural balance)
  mats.towerFacadeMat.map = isTwilight ? mats.facadePack.twilightMap : mats.facadePack.dayMap;
  mats.towerFacadeMat.emissiveMap = mats.facadePack.emissiveMap;
  mats.towerFacadeMat.emissive.setHex(isTwilight ? 0xe8bc7a : isGolden ? 0xe0b26e : 0x000000);
  mats.towerFacadeMat.emissiveIntensity = isTwilight ? 0.76 : isGolden ? 0.18 : 0.0;
  mats.towerFacadeMat.needsUpdate = true;

  // Architectural Trim & Podium Stone (Dark Basalt at Dusk -> Warm Travertine by Day!)
  mats.podiumStoneMat.color.setHex(isTwilight ? 0x3b434f : isGolden ? 0xd8c7b0 : 0xe4dcd0);
  mats.curbStoneMat.color.setHex(isTwilight ? 0x524c44 : isGolden ? 0xd9cbb6 : 0xe2d8c8);
  mats.sandstoneMat.color.setHex(isTwilight ? 0x7d7060 : isGolden ? 0xdfc7a6 : 0xe4d8c6);

  // Surrounding Dark-Slate Context Buildings (50% calmer sparse lit windows)
  mats.contextBuildingMat.map = isTwilight
    ? mats.contextFacadePack.twilightMap
    : mats.contextFacadePack.dayMap;
  mats.contextBuildingMat.emissiveMap = mats.contextFacadePack.emissiveMap;
  mats.contextBuildingMat.emissive.setHex(isTwilight ? 0xe6be82 : isGolden ? 0xe0aa64 : 0x000000);
  mats.contextBuildingMat.emissiveIntensity = isTwilight ? 0.46 : isGolden ? 0.08 : 0.0;
  mats.contextBuildingMat.color.setHex(isTwilight ? 0x848fa3 : 0xd9d2c7);
  mats.contextBuildingMat.needsUpdate = true;

  // Warm Architectural Lighting, Golden Perimeter Ribbon & Bollards (reduced 50%+ for refined dusk balance)
  mats.warmLobbyGlowMat.emissiveIntensity = isTwilight ? 0.78 : isGolden ? 0.38 : 0.1;
  mats.coveLedMat.emissiveIntensity = isTwilight ? 0.98 : isGolden ? 0.32 : 0.05;
  mats.perimeterRibbonMat.emissiveIntensity = isTwilight ? 0.95 : isGolden ? 0.28 : 0.04;
  mats.lampHeadMat.emissiveIntensity = isTwilight ? 1.15 : isGolden ? 0.36 : 0.04;
  mats.beaconRedMat.emissiveIntensity = isTwilight ? 2.0 : isGolden ? 1.0 : 0.35;

  // Resort Turquoise Pool Radiance & Softened Warm Ground Glow Decals
  mats.poolWaterMat.emissive.setHex(isTwilight ? 0x12d8ff : isGolden ? 0x0b9bc8 : 0x056a8c);
  mats.poolWaterMat.emissiveIntensity = isTwilight ? 1.55 : isGolden ? 0.35 : 0.12;
  mats.poolGlowDecalMat.opacity = isTwilight ? 0.65 : isGolden ? 0.16 : 0.0;
  mats.warmGlowDecalMat.opacity = isTwilight ? 0.28 : isGolden ? 0.08 : 0.0;
  mats.headlightTrailMat.opacity = isTwilight ? 0.48 : isGolden ? 0.1 : 0.0;
  mats.taillightTrailMat.opacity = isTwilight ? 0.45 : isGolden ? 0.08 : 0.0;

  // Manicured Emerald Central Oval Lawns
  mats.lawnMat.emissive.setHex(isTwilight ? 0x1e4014 : 0x000000);
  mats.lawnMat.emissiveIntensity = isTwilight ? 0.44 : 0.0;

  // Panoramic City Terrain & Sparkling 3D City-Lights Starfield (50% softer warm glow)
  mats.cityTerrainMat.map = isTwilight
    ? mats.cityTerrainPack.twilightMap
    : mats.cityTerrainPack.dayMap;
  mats.cityTerrainMat.emissiveMap = mats.cityTerrainPack.emissiveMap;
  mats.cityTerrainMat.emissive.setHex(isTwilight ? 0xebbd78 : isGolden ? 0xe0aa60 : 0x000000);
  mats.cityTerrainMat.emissiveIntensity = isTwilight ? 0.82 : isGolden ? 0.14 : 0.0;
  mats.cityTerrainMat.needsUpdate = true;

  extras.cityLightsPoints.visible = isTwilight;
  extras.treeCanopyMat.color.setHex(isTwilight ? 0x5c7c52 : 0xffffff);
  extras.palmCrownMat.color.setHex(isTwilight ? 0x6a8c5c : 0xffffff);
  extras.skylineMat.color.setHex(isTwilight ? 0x0c162b : isGolden ? 0x8b7e78 : 0x8ca2b8);
  extras.skylineMat.emissive.setHex(isTwilight ? 0x2b4578 : 0x000000);
  extras.skylineMat.emissiveIntensity = isTwilight ? 0.32 : 0.0;
}
