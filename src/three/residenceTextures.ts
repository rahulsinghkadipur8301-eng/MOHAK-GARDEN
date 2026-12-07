import * as THREE from 'three';

function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export interface ResidenceTexturePack {
  marbleMap: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  oakMap: THREE.CanvasTexture;
  bathTileMap: THREE.CanvasTexture;
  deckWoodMap: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  fabricMap: THREE.CanvasTexture;
  backsplashMap: THREE.CanvasTexture;
  flutedWallMap: THREE.CanvasTexture;
  artLivingMap: THREE.CanvasTexture;
  artBedroomMap: THREE.CanvasTexture;
  tvScreenMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates high-resolution procedural PBR architectural interior textures
 * (veined Italian Calacatta marble, herringbone oak, luxury porcelain bathroom tiles,
 * hand-loomed woven area rug, bouclé fabric, fluted walnut slats, and framed gallery art)
 * so 1 BHK, 2 BHK, and 3 BHK cutaways look like real designer show-flat interiors.
 */
export function createResidenceTexturePack(maxAnisotropy: number): ResidenceTexturePack {
  const aniso = Math.min(maxAnisotropy, 8);

  const finalize = (
    canvas: HTMLCanvasElement,
    isSRGB: boolean,
    repeatX = 1,
    repeatY = 1
  ) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = aniso;
    return tex;
  };

  // 1. Polished Book-Matched Cream Calacatta Marble Floor + Tile Grout Bump
  const mCan = document.createElement('canvas');
  mCan.width = 512;
  mCan.height = 512;
  const mCtx = mCan.getContext('2d')!;
  const mbCan = document.createElement('canvas');
  mbCan.width = 512;
  mbCan.height = 512;
  const mbCtx = mbCan.getContext('2d')!;

  mCtx.fillStyle = '#EFE9DF';
  mCtx.fillRect(0, 0, 512, 512);
  mbCtx.fillStyle = '#E0E0E0';
  mbCtx.fillRect(0, 0, 512, 512);

  // Subtle organic marble clouding & warm gold-grey veining
  for (let i = 0; i < 42; i++) {
    const x = rand(i * 11.3) * 512;
    const y = rand(i * 19.7) * 512;
    const r = 40 + rand(i * 7.1) * 90;
    const g = mCtx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(208, 194, 174, 0.22)' : 'rgba(255, 252, 246, 0.25)');
    g.addColorStop(1, 'rgba(239, 233, 223, 0)');
    mCtx.fillStyle = g;
    mCtx.beginPath();
    mCtx.arc(x, y, r, 0, Math.PI * 2);
    mCtx.fill();
  }
  for (let v = 0; v < 24; v++) {
    mCtx.strokeStyle = v % 3 === 0 ? 'rgba(176, 152, 120, 0.22)' : 'rgba(148, 140, 130, 0.16)';
    mCtx.lineWidth = 0.8 + rand(v * 5.3) * 1.8;
    mCtx.beginPath();
    let vx = rand(v * 23.1) * 512;
    let vy = rand(v * 13.7) * 512;
    mCtx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += 32 + (rand(v * 17 + s * 9) - 0.35) * 48;
      vy += (rand(v * 29 + s * 11) - 0.5) * 44;
      mCtx.lineTo(vx, vy);
    }
    mCtx.stroke();
  }
  // Large-format 2x2 ft luxury vitrified marble grout lines
  mCtx.strokeStyle = 'rgba(150, 138, 122, 0.28)';
  mCtx.lineWidth = 2;
  mbCtx.strokeStyle = '#707070';
  mbCtx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    mCtx.beginPath();
    mCtx.moveTo(i, 0);
    mCtx.lineTo(i, 512);
    mCtx.stroke();
    mCtx.beginPath();
    mCtx.moveTo(0, i);
    mCtx.lineTo(512, i);
    mCtx.stroke();

    mbCtx.beginPath();
    mbCtx.moveTo(i, 0);
    mbCtx.lineTo(i, 512);
    mbCtx.stroke();
    mbCtx.beginPath();
    mbCtx.moveTo(0, i);
    mbCtx.lineTo(512, i);
    mbCtx.stroke();
  }

  // 2. Warm Engineered Oak Plank Bedroom Floor
  const oCan = document.createElement('canvas');
  oCan.width = 512;
  oCan.height = 512;
  const oCtx = oCan.getContext('2d')!;
  oCtx.fillStyle = '#B99268';
  oCtx.fillRect(0, 0, 512, 512);
  const plankH = 32;
  for (let r = 0; r < 16; r++) {
    const y = r * plankH;
    const shift = Math.floor((rand(r * 17.3) - 0.5) * 26);
    oCtx.fillStyle = `rgb(${182 + shift}, ${144 + Math.floor(shift * 0.85)}, ${104 + Math.floor(shift * 0.7)})`;
    oCtx.fillRect(0, y + 1, 512, plankH - 2);
    // Fine natural wood grain streaks
    for (let g = 0; g < 6; g++) {
      oCtx.fillStyle = g % 2 === 0 ? 'rgba(92, 62, 34, 0.08)' : 'rgba(240, 214, 178, 0.07)';
      oCtx.fillRect(0, y + 3 + g * 4.5, 512, 1.5);
    }
    oCtx.fillStyle = 'rgba(72, 48, 26, 0.24)';
    oCtx.fillRect(0, y, 512, 1.5);
    const seam = Math.floor(rand(r * 41.7) * 380) + 60;
    oCtx.fillRect(seam, y, 1.5, plankH);
  }

  // 3. Luxury Bathroom Porcelain Matte Slate Tile
  const bCan = document.createElement('canvas');
  bCan.width = 256;
  bCan.height = 256;
  const bCtx = bCan.getContext('2d')!;
  bCtx.fillStyle = '#CFC9BF';
  bCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = Math.floor((rand(row * 11 + col * 23) - 0.5) * 14);
      bCtx.fillStyle = `rgb(${205 + shade}, ${199 + shade}, ${190 + shade})`;
      bCtx.fillRect(col * 64 + 2, row * 64 + 2, 60, 60);
    }
  }

  // 4. Exterior Teak Balcony Decking Slats
  const dCan = document.createElement('canvas');
  dCan.width = 256;
  dCan.height = 256;
  const dCtx = dCan.getContext('2d')!;
  dCtx.fillStyle = '#6C4F38';
  dCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) {
    const shade = Math.floor((rand(y * 7.3) - 0.5) * 18);
    dCtx.fillStyle = `rgb(${112 + shade}, ${82 + shade}, ${58 + shade})`;
    dCtx.fillRect(0, y + 2, 256, 18);
    dCtx.fillStyle = '#2E2016';
    dCtx.fillRect(0, y, 256, 2);
  }

  // 5. Hand-Loomed Geometric Designer Area Rug
  const rugCan = document.createElement('canvas');
  rugCan.width = 512;
  rugCan.height = 384;
  const rugCtx = rugCan.getContext('2d')!;
  rugCtx.fillStyle = '#DFD6C7';
  rugCtx.fillRect(0, 0, 512, 384);
  // Subtle woven textile warp/weft grain
  for (let y = 0; y < 384; y += 4) {
    rugCtx.fillStyle = y % 8 === 0 ? 'rgba(128, 114, 98, 0.08)' : 'rgba(255, 250, 242, 0.09)';
    rugCtx.fillRect(0, y, 512, 2);
  }
  // Architectural minimalist double border + subtle geometric diamond motif
  rugCtx.strokeStyle = 'rgba(138, 116, 92, 0.45)';
  rugCtx.lineWidth = 6;
  rugCtx.strokeRect(24, 24, 464, 336);
  rugCtx.strokeStyle = 'rgba(166, 134, 96, 0.35)';
  rugCtx.lineWidth = 3;
  rugCtx.strokeRect(38, 38, 436, 308);
  rugCtx.strokeStyle = 'rgba(120, 102, 82, 0.25)';
  rugCtx.lineWidth = 2.5;
  for (let x = 96; x <= 416; x += 80) {
    rugCtx.beginPath();
    rugCtx.moveTo(x, 60);
    rugCtx.lineTo(x + 40, 192);
    rugCtx.lineTo(x, 324);
    rugCtx.lineTo(x - 40, 192);
    rugCtx.closePath();
    rugCtx.stroke();
  }

  // 6. Tactile Bouclé / Linen Upholstery Weave
  const fabCan = document.createElement('canvas');
  fabCan.width = 256;
  fabCan.height = 256;
  const fabCtx = fabCan.getContext('2d')!;
  fabCtx.fillStyle = '#EAE4DA';
  fabCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const v = rand(x * 13 + y * 31);
      fabCtx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(110,96,80,0.09)';
      fabCtx.fillRect(x, y, 2, 2);
    }
  }

  // 7. Kitchen Marble Subway Backsplash
  const bsCan = document.createElement('canvas');
  bsCan.width = 256;
  bsCan.height = 256;
  const bsCtx = bsCan.getContext('2d')!;
  bsCtx.fillStyle = '#F2EDE4';
  bsCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const s = Math.floor((rand(r * 19 + c * 7) - 0.5) * 10);
      bsCtx.fillStyle = `rgb(${242 + s}, ${237 + s}, ${229 + s})`;
      bsCtx.fillRect(c * 64 + off + 1, r * 16 + 1, 62, 14);
    }
  }

  // 8. Fluted Architectural Walnut Wood Slats (TV & Headboard Feature Wall)
  const flCan = document.createElement('canvas');
  flCan.width = 256;
  flCan.height = 256;
  const flCtx = flCan.getContext('2d')!;
  for (let x = 0; x < 256; x += 12) {
    flCtx.fillStyle = '#6A472D';
    flCtx.fillRect(x, 0, 8, 256);
    flCtx.fillStyle = '#845A3B';
    flCtx.fillRect(x + 1, 0, 3, 256);
    flCtx.fillStyle = '#2B1B10';
    flCtx.fillRect(x + 8, 0, 4, 256);
  }

  // 9. Minimalist Gallery Wall Art (Living Room Warm Abstract & Bedroom Botanical)
  const makeArt = (palette: [string, string, string, string]) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#F7F3EC';
    ctx.fillRect(0, 0, 256, 192);
    ctx.fillStyle = palette[0];
    ctx.beginPath();
    ctx.arc(88, 96, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette[1];
    ctx.beginPath();
    ctx.arc(166, 114, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette[2];
    ctx.fillRect(46, 128, 168, 24);
    ctx.strokeStyle = palette[3];
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(42, 72);
    ctx.bezierCurveTo(100, 32, 155, 140, 214, 62);
    ctx.stroke();
    return finalize(c, true, 1, 1);
  };

  // 10. Sleek OLED TV Architectural Screen Graphic
  const tvCan = document.createElement('canvas');
  tvCan.width = 256;
  tvCan.height = 144;
  const tvCtx = tvCan.getContext('2d')!;
  const tvGrad = tvCtx.createLinearGradient(0, 0, 256, 144);
  tvGrad.addColorStop(0, '#0F1B2E');
  tvGrad.addColorStop(0.5, '#1D3354');
  tvGrad.addColorStop(1, '#36271C');
  tvCtx.fillStyle = tvGrad;
  tvCtx.fillRect(0, 0, 256, 144);
  const sunG = tvCtx.createRadialGradient(184, 54, 4, 184, 54, 64);
  sunG.addColorStop(0, 'rgba(255, 206, 132, 0.85)');
  sunG.addColorStop(1, 'rgba(255, 160, 80, 0)');
  tvCtx.fillStyle = sunG;
  tvCtx.fillRect(0, 0, 256, 144);
  tvCtx.fillStyle = '#09111E';
  tvCtx.beginPath();
  tvCtx.moveTo(0, 144);
  tvCtx.lineTo(0, 108);
  tvCtx.lineTo(74, 86);
  tvCtx.lineTo(148, 102);
  tvCtx.lineTo(256, 78);
  tvCtx.lineTo(256, 144);
  tvCtx.closePath();
  tvCtx.fill();

  const marbleMap = finalize(mCan, true, 4, 3);
  const marbleBump = finalize(mbCan, false, 4, 3);
  const oakMap = finalize(oCan, true, 2, 2);
  const bathTileMap = finalize(bCan, true, 2, 2);
  const deckWoodMap = finalize(dCan, true, 3, 1);
  const rugMap = finalize(rugCan, true, 1, 1);
  const fabricMap = finalize(fabCan, true, 4, 4);
  const backsplashMap = finalize(bsCan, true, 2, 1);
  const flutedWallMap = finalize(flCan, true, 2, 1);
  const artLivingMap = makeArt(['#D9B892', '#8B684B', '#3E4C43', '#1F1B18']);
  const artBedroomMap = makeArt(['#C9D4C5', '#8C9E88', '#D8C3A5', '#3A322A']);
  const tvScreenMap = finalize(tvCan, true, 1, 1);

  return {
    marbleMap,
    marbleBump,
    oakMap,
    bathTileMap,
    deckWoodMap,
    rugMap,
    fabricMap,
    backsplashMap,
    flutedWallMap,
    artLivingMap,
    artBedroomMap,
    tvScreenMap,
    dispose: () => {
      marbleMap.dispose();
      marbleBump.dispose();
      oakMap.dispose();
      bathTileMap.dispose();
      deckWoodMap.dispose();
      rugMap.dispose();
      fabricMap.dispose();
      backsplashMap.dispose();
      flutedWallMap.dispose();
      artLivingMap.dispose();
      artBedroomMap.dispose();
      tvScreenMap.dispose();
    },
  };
}
