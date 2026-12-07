import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function createFacadeTexture(maxAnisotropy: number, litWindows = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Warm sandstone base
  ctx.fillStyle = '#D9C4A7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal masonry variation
  for (let y = 0; y < canvas.height; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(122, 92, 58, 0.08)' : 'rgba(255, 250, 240, 0.07)';
    ctx.fillRect(0, y, canvas.width, 8);
  }

  const floors = 16;
  const cols = 4;
  const floorH = canvas.height / floors;
  const colW = canvas.width / cols;

  for (let f = 0; f < floors; f++) {
    const y = f * floorH;

    // Horizontal architectural slab band
    ctx.fillStyle = '#EFE4D4';
    ctx.fillRect(0, y, canvas.width, 7);
    ctx.fillStyle = '#8F704B';
    ctx.fillRect(0, y + 7, canvas.width, 3);

    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      // Recessed window bay
      const wx = x + 16;
      const wy = y + 14;
      const ww = colW - 32;
      const wh = floorH - 22;

      // Dark bronze frame
      ctx.fillStyle = '#3B3026';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

      // Glass interior (warm glow in twilight or reflective tinted slate in daylight)
      const seed = (f * 13 + c * 7) % 11;
      if (litWindows && seed > 3) {
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, '#FFE4A8');
        grad.addColorStop(0.65, '#F2B866');
        grad.addColorStop(1, '#B37338');
        ctx.fillStyle = grad;
      } else {
        const grad = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        grad.addColorStop(0, litWindows ? '#222834' : '#3C4E5E');
        grad.addColorStop(0.5, litWindows ? '#1A202B' : '#586D7D');
        grad.addColorStop(1, litWindows ? '#161B24' : '#2C3A47');
        ctx.fillStyle = grad;
      }
      ctx.fillRect(wx, wy, ww, wh);

      // Mullion divider
      ctx.fillStyle = '#3B3026';
      ctx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);

      // Subtle balcony glass rail across bottom third
      ctx.fillStyle = 'rgba(218, 232, 240, 0.22)';
      ctx.fillRect(wx - 2, wy + wh * 0.66, ww + 4, wh * 0.34);
      ctx.fillStyle = '#7C5D3B';
      ctx.fillRect(wx - 2, wy + wh * 0.66, ww + 4, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  return texture;
}

export function createStonePavingTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#D0D0D0';
  bCtx.fillRect(0, 0, 512, 512);

  const tile = 64;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const offset = (row % 2) * 32;
      const x = (col * tile + offset) % 512;
      const y = row * tile;
      const shade = ((row * 7 + col * 11) % 14) - 7;
      ctx.fillStyle = `rgb(${232 + shade}, ${222 + shade}, ${206 + shade})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);

      bCtx.fillStyle = `rgb(${215 + shade}, ${215 + shade}, ${215 + shade})`;
      bCtx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      bCtx.strokeStyle = '#606060';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 8);
  map.anisotropy = Math.min(maxAnisotropy, 8);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 8);

  return { map, bumpMap };
}

export function createWaterTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#2B8E9B');
  grad.addColorStop(0.5, '#36A3AE');
  grad.addColorStop(1, '#1F7685');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Soft caustic rings
  for (let i = 0; i < 18; i++) {
    const cx = (i * 47 + 23) % 256;
    const cy = (i * 83 + 17) % 256;
    const r = 14 + (i % 4) * 6;
    ctx.strokeStyle = 'rgba(220, 252, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

export function createWoodFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C7A986';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let row = 0; row < 16; row++) {
    const y = row * plankH;
    const tone = ((row * 13) % 16) - 8;
    ctx.fillStyle = `rgb(${198 + tone}, ${167 + tone}, ${130 + tone})`;
    ctx.fillRect(0, y + 1, 512, plankH - 2);

    ctx.fillStyle = 'rgba(92, 66, 40, 0.14)';
    ctx.fillRect(0, y, 512, 1.5);
    const seamX = ((row * 137) % 380) + 60;
    ctx.fillRect(seamX, y, 1.5, plankH);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(20, 16, 12, 0.45)');
  grad.addColorStop(0.6, 'rgba(20, 16, 12, 0.16)');
  grad.addColorStop(1, 'rgba(20, 16, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}
