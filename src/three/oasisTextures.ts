import * as THREE from 'three';

export type OasisLightingMode = 'twilight' | 'golden' | 'morning';

export interface TowerFacadePack {
  dayMap: THREE.CanvasTexture;
  twilightMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface ContextFacadePack {
  dayMap: THREE.CanvasTexture;
  twilightMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface CityTerrainPack {
  twilightMap: THREE.CanvasTexture;
  dayMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates an equirectangular procedural sky dome with the blazing burnt-orange/amber
 * western sunset aligned precisely on the North-West left horizon (u ~ 0.84) when
 * viewed from our South-West Oasis Aerial camera, matching Illuminated Skyline Residential Oasis.png.
 */
export function createSkyDomeTexture(mode: OasisLightingMode): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (mode === 'twilight') {
    grad.addColorStop(0.0, '#020614');
    grad.addColorStop(0.24, '#051029');
    grad.addColorStop(0.41, '#0B1E46');
    grad.addColorStop(0.485, '#193563');
    grad.addColorStop(0.515, '#1B2D52');
    grad.addColorStop(0.58, '#081022');
    grad.addColorStop(1.0, '#03060E');
  } else if (mode === 'golden') {
    grad.addColorStop(0.0, '#2B4E7E');
    grad.addColorStop(0.28, '#5E7FA6');
    grad.addColorStop(0.46, '#D9A77C');
    grad.addColorStop(0.51, '#F6C17D');
    grad.addColorStop(0.58, '#B8946D');
    grad.addColorStop(1.0, '#5A5043');
  } else {
    grad.addColorStop(0.0, '#2C69A8');
    grad.addColorStop(0.3, '#6FA8D9');
    grad.addColorStop(0.49, '#CBE2F5');
    grad.addColorStop(0.56, '#DCE8EF');
    grad.addColorStop(1.0, '#6B7E68');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Horizon line sits at y = 256 (theta = PI/2).
  // u = 0.84 (x = 860) points North-West = LEFT side of viewport from camera [-48, 34, 68] -> [1, 1.5, 1]!
  const sunsetCenterX = 868;

  if (mode === 'twilight') {
    // Blazing burnt-orange & molten-gold sunset wedge hugging the left-west horizon
    const drawSunsetAt = (cx: number) => {
      const outer = ctx.createRadialGradient(cx, 258, 12, cx, 258, 220);
      outer.addColorStop(0.0, 'rgba(255, 186, 86, 0.98)');
      outer.addColorStop(0.2, 'rgba(246, 114, 34, 0.88)');
      outer.addColorStop(0.44, 'rgba(176, 56, 28, 0.48)');
      outer.addColorStop(0.72, 'rgba(66, 36, 62, 0.22)');
      outer.addColorStop(1.0, 'rgba(10, 24, 56, 0)');
      ctx.save();
      ctx.translate(cx, 258);
      ctx.scale(1.35, 0.42);
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(0, 0, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Brilliant hot horizon core ribbon
      const core = ctx.createRadialGradient(cx, 256, 4, cx, 256, 95);
      core.addColorStop(0.0, 'rgba(255, 232, 168, 0.96)');
      core.addColorStop(0.35, 'rgba(255, 146, 44, 0.82)');
      core.addColorStop(1.0, 'rgba(255, 100, 24, 0)');
      ctx.save();
      ctx.translate(cx, 256);
      ctx.scale(1.6, 0.2);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawSunsetAt(sunsetCenterX);
    drawSunsetAt(sunsetCenterX - W); // seamless wrap across u = 1 -> 0

    // Metropolitan city-glow horizon haze along the full 360-degree horizon
    const cityGlow = ctx.createLinearGradient(0, 226, 0, 274);
    cityGlow.addColorStop(0, 'rgba(18, 42, 86, 0)');
    cityGlow.addColorStop(0.62, 'rgba(116, 152, 212, 0.28)');
    cityGlow.addColorStop(0.84, 'rgba(255, 178, 92, 0.26)');
    cityGlow.addColorStop(1, 'rgba(8, 16, 36, 0)');
    ctx.fillStyle = cityGlow;
    ctx.fillRect(0, 226, W, 48);

    // Subtle crisp night stars in upper zenith
    for (let i = 0; i < 180; i++) {
      const sx = seededRand(i * 3.1) * W;
      const sy = seededRand(i * 7.7) * 175;
      const alpha = 0.22 + seededRand(i * 11.3) * 0.58;
      const r = seededRand(i * 5.9) > 0.86 ? 1.45 : 0.85;
      ctx.fillStyle = `rgba(225, 240, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === 'golden') {
    const sunGlow = ctx.createRadialGradient(sunsetCenterX, 242, 16, sunsetCenterX, 242, 220);
    sunGlow.addColorStop(0.0, 'rgba(255, 248, 222, 0.96)');
    sunGlow.addColorStop(0.28, 'rgba(255, 192, 110, 0.68)');
    sunGlow.addColorStop(0.65, 'rgba(235, 145, 76, 0.22)');
    sunGlow.addColorStop(1.0, 'rgba(235, 145, 76, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunsetCenterX - 240, 80, 480, 250);
  }

  // Dramatic dark-cobalt backlit stratified dusk clouds across the twilight sky
  const cloudCount = mode === 'twilight' ? 46 : 32;
  for (let i = 0; i < cloudCount; i++) {
    const cx = seededRand(i * 17.3 + 4) * W;
    const cy = 152 + seededRand(i * 23.1 + 9) * 94;
    const cw = 85 + seededRand(i * 9.7) * 195;
    const ch = 7 + seededRand(i * 13.5) * 18;

    const dxWrap = Math.min(Math.abs(cx - sunsetCenterX), Math.abs(cx - (sunsetCenterX - W)));
    const nearSunset = dxWrap < 210 && cy > 200;

    const cGrad = ctx.createRadialGradient(cx, cy, ch * 0.15, cx, cy, cw * 0.55);
    if (mode === 'twilight') {
      cGrad.addColorStop(
        0,
        nearSunset ? 'rgba(255, 134, 58, 0.52)' : 'rgba(18, 36, 74, 0.68)'
      );
      cGrad.addColorStop(
        0.55,
        nearSunset ? 'rgba(84, 34, 48, 0.44)' : 'rgba(8, 18, 42, 0.46)'
      );
      cGrad.addColorStop(1, 'rgba(5, 12, 32, 0)');
    } else if (mode === 'golden') {
      cGrad.addColorStop(0, 'rgba(255, 224, 182, 0.45)');
      cGrad.addColorStop(0.6, 'rgba(232, 178, 134, 0.22)');
      cGrad.addColorStop(1, 'rgba(232, 178, 134, 0)');
    } else {
      cGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      cGrad.addColorStop(0.6, 'rgba(232, 244, 255, 0.24)');
      cGrad.addColorStop(1, 'rgba(232, 244, 255, 0)');
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ch / (cw * 0.5));
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, cw * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates high-resolution 512x1536 PBR & emissive maps for Mohak Garden City's 7 iconic 22-storey towers:
 * refined warm bronze-sandstone cladding, deep glass balconies, and authentic per-apartment 2700K-3200K warm glow.
 */
export function createTowerFacadePack(maxAnisotropy: number): TowerFacadePack {
  const W = 512;
  const H = 1536;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = W;
  dayCanvas.height = H;
  const dCtx = dayCanvas.getContext('2d')!;

  const twiCanvas = document.createElement('canvas');
  twiCanvas.width = W;
  twiCanvas.height = H;
  const tCtx = twiCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d')!;

  // Rich champagne sandstone by day, deep architectural warm-bronze stone at twilight
  dCtx.fillStyle = '#DBD0BE';
  dCtx.fillRect(0, 0, W, H);
  tCtx.fillStyle = '#4B4036';
  tCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#C8C8C8';
  bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#CECECE';
  rCtx.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 12) {
    dCtx.fillStyle = y % 24 === 0 ? 'rgba(90, 68, 44, 0.06)' : 'rgba(255, 250, 240, 0.05)';
    dCtx.fillRect(0, y, W, 6);
    tCtx.fillStyle = y % 24 === 0 ? 'rgba(22, 16, 12, 0.24)' : 'rgba(255, 214, 158, 0.04)';
    tCtx.fillRect(0, y, W, 6);
  }

  const floors = 22;
  const cols = 4;
  const floorH = H / floors;
  const colW = W / cols;

  for (let f = 0; f < floors; f++) {
    const y = f * floorH;
    const isRefuge = f === 7 || f === 14;

    // Horizontal protruding slab cornice + dark shadow recess
    dCtx.fillStyle = '#EDE4D6';
    dCtx.fillRect(0, y, W, 6);
    dCtx.fillStyle = '#8F7B64';
    dCtx.fillRect(0, y + 6, W, 4);

    tCtx.fillStyle = '#6E5B47';
    tCtx.fillRect(0, y, W, 6);
    tCtx.fillStyle = '#241C16';
    tCtx.fillRect(0, y + 6, W, 4);

    // Subtle warm linear accent graze on refuge slabs
    eCtx.fillStyle = isRefuge ? '#B57B32' : '#1E1409';
    eCtx.fillRect(0, y + 6, W, isRefuge ? 4 : 2);

    bCtx.fillStyle = '#FFFFFF';
    bCtx.fillRect(0, y, W, 6);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, y + 6, W, 4);

    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      const wx = x + 13;
      const wy = y + 13;
      const ww = colW - 26;
      const wh = floorH - 18;

      // Dark bronze architectural window frame
      dCtx.fillStyle = '#2E261E';
      dCtx.fillRect(wx - 3, wy - 2, ww + 6, wh + 4);
      tCtx.fillStyle = '#181412';
      tCtx.fillRect(wx - 3, wy - 2, ww + 6, wh + 4);
      bCtx.fillStyle = '#1D1D1D';
      bCtx.fillRect(wx - 2, wy - 1, ww + 4, wh + 2);
      rCtx.fillStyle = '#242424';
      rCtx.fillRect(wx, wy, ww, wh);

      // Daylight tinted architectural glass
      const dayGrad = dCtx.createLinearGradient(wx, wy, wx + ww, wy + wh);
      dayGrad.addColorStop(0, '#364A5E');
      dayGrad.addColorStop(0.45, '#59748A');
      dayGrad.addColorStop(1, '#263442');
      dCtx.fillStyle = dayGrad;
      dCtx.fillRect(wx, wy, ww, wh);

      // Authentic ~58% illuminated calm warm residential apartments (50% softer dusk luminance)
      const rVal = seededRand(f * 31.7 + c * 17.3 + 5);
      const isLit = isRefuge || rVal > 0.40;

      if (isLit) {
        const tempChoice = seededRand(f * 13.1 + c * 29.3);
        const topColor =
          tempChoice > 0.76 ? '#E6D8BA' : tempChoice > 0.35 ? '#CFAF7A' : '#B58B54';
        const midColor =
          tempChoice > 0.76 ? '#C4A672' : tempChoice > 0.35 ? '#A67E46' : '#8C6232';
        const botColor = '#4D3219';

        const twiGrad = tCtx.createLinearGradient(wx, wy, wx, wy + wh);
        twiGrad.addColorStop(0, topColor);
        twiGrad.addColorStop(0.58, midColor);
        twiGrad.addColorStop(1, botColor);
        tCtx.fillStyle = twiGrad;
        tCtx.fillRect(wx, wy, ww, wh);

        const emGrad = eCtx.createLinearGradient(wx, wy, wx, wy + wh);
        const bright = 0.36 + seededRand(f * 7.3 + c * 41.1) * 0.34;
        const rC = Math.round(235 * bright);
        const gC = Math.round((tempChoice > 0.5 ? 186 : 162) * bright);
        const bC = Math.round((tempChoice > 0.76 ? 124 : 84) * bright);
        emGrad.addColorStop(0, `rgb(${rC}, ${gC}, ${bC})`);
        emGrad.addColorStop(0.65, `rgb(${Math.round(rC * 0.78)}, ${Math.round(gC * 0.65)}, ${Math.round(bC * 0.45)})`);
        emGrad.addColorStop(1, `rgb(${Math.round(rC * 0.32)}, ${Math.round(gC * 0.22)}, ${Math.round(bC * 0.14)})`);
        eCtx.fillStyle = emGrad;
        eCtx.fillRect(wx, wy, ww, wh);

        if (seededRand(f * 19 + c * 11) > 0.45) {
          eCtx.fillStyle = 'rgba(255, 248, 224, 0.55)';
          eCtx.fillRect(wx + ww * 0.24, wy + 2, ww * 0.52, 4);
        }
        if (seededRand(f * 23 + c * 5) > 0.45) {
          tCtx.fillStyle = 'rgba(38, 24, 14, 0.45)';
          tCtx.fillRect(wx, wy, ww * 0.22, wh);
          eCtx.fillStyle = 'rgba(0, 0, 0, 0.52)';
          eCtx.fillRect(wx, wy, ww * 0.22, wh);
        }
      } else {
        // Dark nocturnal blue-slate reflective glass
        const darkGrad = tCtx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        darkGrad.addColorStop(0, '#131F34');
        darkGrad.addColorStop(0.5, '#0B1322');
        darkGrad.addColorStop(1, '#070D18');
        tCtx.fillStyle = darkGrad;
        tCtx.fillRect(wx, wy, ww, wh);
      }

      // Crisp dark-bronze sliding door mullions
      for (const mPos of [0.33, 0.67]) {
        const mx = wx + ww * mPos - 1;
        dCtx.fillStyle = '#2E261E';
        dCtx.fillRect(mx, wy, 2.2, wh);
        tCtx.fillStyle = '#18130F';
        tCtx.fillRect(mx, wy, 2.2, wh);
        eCtx.fillStyle = '#000000';
        eCtx.fillRect(mx, wy, 2.2, wh);
      }

      // Tinted glass balcony balustrade on lower 36%
      const railY = wy + wh * 0.64;
      dCtx.fillStyle = 'rgba(206, 226, 238, 0.25)';
      dCtx.fillRect(wx - 2, railY, ww + 4, wh * 0.36);
      dCtx.fillStyle = '#6A5339';
      dCtx.fillRect(wx - 2, railY, ww + 4, 2.5);

      tCtx.fillStyle = 'rgba(14, 20, 32, 0.45)';
      tCtx.fillRect(wx - 2, railY, ww + 4, wh * 0.36);
      tCtx.fillStyle = '#4A3826';
      tCtx.fillRect(wx - 2, railY, ww + 4, 2.5);

      eCtx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      eCtx.fillRect(wx - 2, railY, ww + 4, wh * 0.36);
    }
  }

  const configure = (canvas: HTMLCanvasElement, isSRGB: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    return tex;
  };

  const dayMap = configure(dayCanvas, true);
  const twilightMap = configure(twiCanvas, true);
  const emissiveMap = configure(emCanvas, true);
  const bumpMap = configure(bumpCanvas, false);
  const roughnessMap = configure(roughCanvas, false);

  return {
    dayMap,
    twilightMap,
    emissiveMap,
    bumpMap,
    roughnessMap,
    dispose: () => {
      dayMap.dispose();
      twilightMap.dispose();
      emissiveMap.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Separate, realistic dark-slate Virar East neighbourhood mid-rise building facade pack:
 * subtle sparse lit windows (~24% occupancy, mixed warm & cool tones) so the surrounding
 * cityscape sits back naturally while Mohak Garden City's 7 hero towers command focus.
 */
export function createContextFacadePack(maxAnisotropy: number): ContextFacadePack {
  const W = 256;
  const H = 512;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = W;
  dayCanvas.height = H;
  const dCtx = dayCanvas.getContext('2d')!;

  const twiCanvas = document.createElement('canvas');
  twiCanvas.width = W;
  twiCanvas.height = H;
  const tCtx = twiCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d')!;

  dCtx.fillStyle = '#C9C1B4';
  dCtx.fillRect(0, 0, W, H);
  tCtx.fillStyle = '#121926';
  tCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  const floors = 12;
  const cols = 6;
  const fH = H / floors;
  const cW = W / cols;

  for (let f = 0; f < floors; f++) {
    const y = f * fH;
    dCtx.fillStyle = '#B5ADA0';
    dCtx.fillRect(0, y, W, 3);
    tCtx.fillStyle = '#1B2538';
    tCtx.fillRect(0, y, W, 3);

    for (let c = 0; c < cols; c++) {
      const x = c * cW;
      const wx = x + 6;
      const wy = y + 8;
      const ww = cW - 12;
      const wh = fH - 14;

      dCtx.fillStyle = '#4B5E72';
      dCtx.fillRect(wx, wy, ww, wh);

      const roll = seededRand(f * 41.3 + c * 23.7 + 19);
      if (roll > 0.74) {
        const isCool = seededRand(f * 13.7 + c * 31.1) > 0.65;
        const col = isCool ? '#B8D4F8' : '#F4BF72';
        tCtx.fillStyle = col;
        tCtx.fillRect(wx, wy, ww, wh);
        eCtx.fillStyle = isCool ? '#7AA4DE' : '#D99B48';
        eCtx.fillRect(wx, wy, ww, wh);
      } else {
        tCtx.fillStyle = '#090F1A';
        tCtx.fillRect(wx, wy, ww, wh);
      }
    }
  }

  const make = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(maxAnisotropy, 4);
    return tex;
  };

  const dayMap = make(dayCanvas);
  const twilightMap = make(twiCanvas);
  const emissiveMap = make(emCanvas);

  return {
    dayMap,
    twilightMap,
    emissiveMap,
    dispose: () => {
      dayMap.dispose();
      twilightMap.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates a landscaped dark architectural basalt & botanical courtyard ground texture
 * for the 16-acre estate podium so dusk pathways, planting bays, and illuminated plazas read
 * with luxury nocturnal richness instead of a flat white slab.
 */
export function createEstatePodiumTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d')!;

  // Rich landscaped slate-stone plaza base
  ctx.fillStyle = '#464C54';
  ctx.fillRect(0, 0, S, S);

  // Subtle architectural stone paver grid
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= S; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(S, i);
    ctx.stroke();
  }

  // Soft dark-botanical landscaped garden pockets across the courtyard corners & perimeter
  for (let i = 0; i < 65; i++) {
    const gx = seededRand(i * 19.3) * S;
    const gy = seededRand(i * 29.7) * S;
    const gr = 28 + seededRand(i * 11.1) * 66;
    const g = ctx.createRadialGradient(gx, gy, 6, gx, gy, gr);
    g.addColorStop(0, 'rgba(34, 58, 36, 0.72)');
    g.addColorStop(0.7, 'rgba(30, 50, 34, 0.35)');
    g.addColorStop(1, 'rgba(30, 50, 34, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle stone aggregate micro-texture
  for (let i = 0; i < 4200; i++) {
    const x = seededRand(i * 7.1) * S;
    const y = seededRand(i * 13.9) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

/**
 * Generates an aerial Virar East & distant metropolitan horizon terrain texture
 * with dark forest belts, urban avenues, and thousands of sparkling distant city lights.
 */
export function createCityTerrainPack(maxAnisotropy: number): CityTerrainPack {
  const S = 1024;
  const twiCanvas = document.createElement('canvas');
  twiCanvas.width = S;
  twiCanvas.height = S;
  const tCtx = twiCanvas.getContext('2d')!;

  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = S;
  dayCanvas.height = S;
  const dCtx = dayCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = S;
  emCanvas.height = S;
  const eCtx = emCanvas.getContext('2d')!;

  tCtx.fillStyle = '#070E0D';
  tCtx.fillRect(0, 0, S, S);
  dCtx.fillStyle = '#4B6345';
  dCtx.fillRect(0, 0, S, S);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, S, S);

  for (let i = 0; i < 160; i++) {
    const px = seededRand(i * 11.3) * S;
    const py = seededRand(i * 17.9) * S;
    const pr = 20 + seededRand(i * 23.7) * 68;
    const isForest = seededRand(i * 5.3) > 0.44;

    tCtx.fillStyle = isForest ? 'rgba(10, 24, 15, 0.78)' : 'rgba(16, 22, 32, 0.65)';
    tCtx.beginPath();
    tCtx.arc(px, py, pr, 0, Math.PI * 2);
    tCtx.fill();

    dCtx.fillStyle = isForest ? 'rgba(54, 82, 50, 0.55)' : 'rgba(118, 114, 102, 0.42)';
    dCtx.beginPath();
    dCtx.arc(px, py, pr, 0, Math.PI * 2);
    dCtx.fill();
  }

  const cx = S / 2;
  const cy = S / 2;
  for (let i = 0; i < 32; i++) {
    const pos = (i / 32) * S;
    tCtx.strokeStyle = 'rgba(28, 34, 44, 0.6)';
    tCtx.lineWidth = i % 4 === 0 ? 3 : 1.4;
    tCtx.beginPath();
    tCtx.moveTo(pos, 0);
    tCtx.lineTo(pos, S);
    tCtx.stroke();

    tCtx.beginPath();
    tCtx.moveTo(0, pos);
    tCtx.lineTo(S, pos);
    tCtx.stroke();

    dCtx.strokeStyle = 'rgba(130, 126, 118, 0.35)';
    dCtx.lineWidth = i % 4 === 0 ? 3 : 1.4;
    dCtx.beginPath();
    dCtx.moveTo(pos, 0);
    dCtx.lineTo(pos, S);
    dCtx.stroke();

    if (i % 3 === 0) {
      for (let b = 0; b < S; b += 11) {
        const dist = Math.hypot(pos - cx, b - cy);
        if (dist > 145 && dist < 500) {
          eCtx.fillStyle = 'rgba(255, 178, 76, 0.85)';
          eCtx.fillRect(pos - 1, b - 1, 2.2, 2.2);
          eCtx.fillRect(b - 1, pos - 1, 2.2, 2.2);
        }
      }
    }
  }

  for (let i = 0; i < 3600; i++) {
    const angle = seededRand(i * 19.1) * Math.PI * 2;
    const radius = 140 + Math.pow(seededRand(i * 31.7), 0.68) * 366;
    const lx = cx + Math.cos(angle) * radius;
    const ly = cy + Math.sin(angle) * radius;
    if (lx < 4 || lx > S - 4 || ly < 4 || ly > S - 4) continue;

    const fade = Math.max(0.15, 1 - (radius - 140) / 390);
    const tone = seededRand(i * 43.3);
    const size = tone > 0.91 ? 3.2 : tone > 0.65 ? 2.1 : 1.3;
    if (tone > 0.84) {
      eCtx.fillStyle = `rgba(148, 206, 255, ${(0.55 + fade * 0.42).toFixed(2)})`;
    } else if (tone > 0.3) {
      eCtx.fillStyle = `rgba(255, 194, 96, ${(0.62 + fade * 0.38).toFixed(2)})`;
    } else {
      eCtx.fillStyle = `rgba(255, 134, 48, ${(0.54 + fade * 0.44).toFixed(2)})`;
    }
    eCtx.fillRect(lx - size / 2, ly - size / 2, size, size);
  }

  const makeTex = (canvas: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    return tex;
  };

  const twilightMap = makeTex(twiCanvas);
  const dayMap = makeTex(dayCanvas);
  const emissiveMap = makeTex(emCanvas);

  return {
    twilightMap,
    dayMap,
    emissiveMap,
    dispose: () => {
      twilightMap.dispose();
      dayMap.dispose();
      emissiveMap.dispose();
    },
  };
}

/**
 * Generates a realistic manicured deep-emerald central oval lawn texture with subtle perimeter uplight glow.
 */
export function createManicuredLawnTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(S / 2, S / 2, 18, S / 2, S / 2, S / 2);
  grad.addColorStop(0.0, '#365E24');
  grad.addColorStop(0.58, '#284C1C');
  grad.addColorStop(0.86, '#487630');
  grad.addColorStop(1.0, '#6B9944');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  ctx.strokeStyle = 'rgba(170, 220, 120, 0.06)';
  ctx.lineWidth = 10;
  for (let r = 36; r < S / 2; r += 28) {
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 2000; i++) {
    const gx = seededRand(i * 13.7) * S;
    const gy = seededRand(i * 29.3) * S;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 220, 0.05)' : 'rgba(10, 24, 8, 0.1)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

/**
 * Generates a multi-lane dark nocturnal asphalt boulevard texture with crisp lane markings.
 */
export function createAsphaltRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181A20';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = seededRand(i * 7.3) * 512;
    const y = seededRand(i * 19.7) * 512;
    const shade = 18 + Math.floor(seededRand(i * 11.1) * 18);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 3})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = 'rgba(220, 214, 198, 0.62)';
  ctx.fillRect(0, 24, 512, 5);
  ctx.fillRect(0, 483, 512, 5);

  ctx.fillStyle = 'rgba(222, 168, 72, 0.72)';
  ctx.fillRect(0, 248, 512, 4);
  ctx.fillRect(0, 260, 512, 4);

  ctx.fillStyle = 'rgba(224, 222, 214, 0.56)';
  for (let x = 16; x < 512; x += 64) {
    ctx.fillRect(x, 134, 34, 4);
    ctx.fillRect(x, 374, 34, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 1);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

/**
 * Soft radial light-pool texture used for warm streetlamp ground pools,
 * perimeter lawn floodlights, city-light sprites, and aqua swimming pool glow.
 */
export function createLightPoolTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba: string
): THREE.CanvasTexture {
  const S = 128;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(S / 2, S / 2, 3, S / 2, S / 2, S / 2);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1.0, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Luminous resort swimming pool mosaic & underwater lighting caustics texture.
 */
export function createResortPoolTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(S / 2, S / 2, 24, S / 2, S / 2, S * 0.62);
  grad.addColorStop(0.0, '#92F9FF');
  grad.addColorStop(0.4, '#1FD4FF');
  grad.addColorStop(0.8, '#0898DE');
  grad.addColorStop(1.0, '#045E9E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= S; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(S, i);
    ctx.stroke();
  }

  for (let i = 0; i < 45; i++) {
    const cx = seededRand(i * 19.3) * S;
    const cy = seededRand(i * 31.1) * S;
    const r = 14 + seededRand(i * 7.7) * 28;
    ctx.strokeStyle = 'rgba(224, 254, 255, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}
