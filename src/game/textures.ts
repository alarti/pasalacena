import * as THREE from 'three';

export interface TableTextureSet {
  linenMap: THREE.CanvasTexture;
  linenBump: THREE.CanvasTexture;
  runnerMap: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  riojaLabel: THREE.CanvasTexture;
  cavaLabel: THREE.CanvasTexture;
  turronMap: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createTableTextures(maxAnisotropy: number): TableTextureSet {
  const textures: THREE.Texture[] = [];
  const register = (tex: THREE.CanvasTexture, isColor: boolean, repeatX = 1, repeatY = 1) => {
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
    tex.needsUpdate = true;
    textures.push(tex);
    return tex;
  };

  // 1. Cream Damask Linen Tablecloth (Albedo + Bump)
  const [linenCanvas, lctx] = makeCanvas(512, 512);
  lctx.fillStyle = '#efe5d6';
  lctx.fillRect(0, 0, 512, 512);

  // Subtle woven linen threads
  for (let y = 0; y < 512; y += 4) {
    lctx.fillStyle = y % 8 === 0 ? 'rgba(180,162,138,0.12)' : 'rgba(255,252,245,0.15)';
    lctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 4) {
    lctx.fillStyle = x % 8 === 0 ? 'rgba(180,162,138,0.10)' : 'rgba(255,252,245,0.10)';
    lctx.fillRect(x, 0, 2, 512);
  }
  // Damask festive diamond motifs
  lctx.strokeStyle = 'rgba(205, 186, 156, 0.34)';
  lctx.lineWidth = 2;
  const step = 128;
  for (let y = 0; y <= 512; y += step) {
    for (let x = 0; x <= 512; x += step) {
      lctx.beginPath();
      lctx.moveTo(x, y - 34);
      lctx.lineTo(x + 34, y);
      lctx.lineTo(x, y + 34);
      lctx.lineTo(x - 34, y);
      lctx.closePath();
      lctx.stroke();

      lctx.fillStyle = 'rgba(218, 200, 170, 0.25)';
      lctx.beginPath();
      lctx.arc(x, y, 8, 0, Math.PI * 2);
      lctx.fill();
    }
  }
  const linenMap = register(new THREE.CanvasTexture(linenCanvas), true, 4, 3);

  const [linenBumpCanvas, lbctx] = makeCanvas(256, 256);
  lbctx.fillStyle = '#808080';
  lbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    lbctx.fillStyle = y % 6 === 0 ? '#969696' : '#6c6c6c';
    lbctx.fillRect(0, y, 256, 1);
  }
  for (let x = 0; x < 256; x += 3) {
    lbctx.fillStyle = x % 6 === 0 ? 'rgba(170,170,170,0.4)' : 'rgba(90,90,90,0.4)';
    lbctx.fillRect(x, 0, 1, 256);
  }
  const linenBump = register(new THREE.CanvasTexture(linenBumpCanvas), false, 8, 6);

  // 2. Burgundy Festive Table Runner with Gold Embroidery
  const [runnerCanvas, rctx] = makeCanvas(512, 256);
  const rGrad = rctx.createLinearGradient(0, 0, 0, 256);
  rGrad.addColorStop(0, '#6a1220');
  rGrad.addColorStop(0.5, '#7f1626');
  rGrad.addColorStop(1, '#5e0f1c');
  rctx.fillStyle = rGrad;
  rctx.fillRect(0, 0, 512, 256);

  // Gold embroidered border strips
  rctx.fillStyle = '#d4a64a';
  rctx.fillRect(0, 14, 512, 7);
  rctx.fillRect(0, 26, 512, 2);
  rctx.fillRect(0, 235, 512, 7);
  rctx.fillRect(0, 228, 512, 2);

  // Subtle gold festive stars along center
  rctx.fillStyle = 'rgba(222, 180, 92, 0.22)';
  for (let x = 32; x < 512; x += 64) {
    rctx.beginPath();
    rctx.moveTo(x, 108);
    rctx.lineTo(x + 14, 128);
    rctx.lineTo(x, 148);
    rctx.lineTo(x - 14, 128);
    rctx.closePath();
    rctx.fill();
  }
  const runnerMap = register(new THREE.CanvasTexture(runnerCanvas), true, 3, 1);

  // 3. Dark Walnut Wood Grain (Albedo + Bump)
  const [woodCanvas, wctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#361f14';
  wctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.04) * 14 + Math.cos(y * 0.13) * 6;
    const tone = Math.floor(38 + (Math.sin(y * 0.07) + 1) * 14);
    wctx.fillStyle = `rgb(${tone + 18}, ${Math.floor(tone * 0.65)}, ${Math.floor(tone * 0.42)})`;
    wctx.fillRect(0, y, 512, 2);
    wctx.fillStyle = 'rgba(20, 10, 5, 0.16)';
    wctx.fillRect((wave + 512) % 512, y, 140, 1);
  }
  const woodMap = register(new THREE.CanvasTexture(woodCanvas), true, 2, 2);

  const [woodBumpCanvas, wbctx] = makeCanvas(256, 256);
  wbctx.fillStyle = '#808080';
  wbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 115 + Math.floor(Math.sin(y * 0.25) * 20);
    wbctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    wbctx.fillRect(0, y, 256, 1);
  }
  const woodBump = register(new THREE.CanvasTexture(woodBumpCanvas), false, 2, 2);

  // 4. Rioja Vintage Wine Label
  const [riojaCanvas, rj] = makeCanvas(512, 256);
  rj.fillStyle = '#f6ecd7';
  rj.fillRect(0, 0, 512, 256);
  rj.strokeStyle = '#b48735';
  rj.lineWidth = 8;
  rj.strokeRect(14, 14, 484, 228);
  rj.strokeStyle = '#7a1924';
  rj.lineWidth = 3;
  rj.strokeRect(26, 26, 460, 204);

  rj.fillStyle = '#7a1924';
  rj.font = 'bold 26px Georgia, serif';
  rj.textAlign = 'center';
  rj.fillText('BODEGAS DE LA SOBREMESA', 256, 78);

  rj.fillStyle = '#231410';
  rj.font = 'bold 50px Georgia, serif';
  rj.fillText('GRAN RIOJA', 256, 140);

  rj.fillStyle = '#9c6e22';
  rj.font = 'bold 24px Georgia, serif';
  rj.fillText('RESERVA FAMILIAR · 1984', 256, 186);

  rj.fillStyle = '#5a3b2b';
  rj.font = '18px Georgia, serif';
  rj.fillText('Ideal para distraer cuñados', 256, 216);
  const riojaLabel = register(new THREE.CanvasTexture(riojaCanvas), true);

  // 5. Cava Gold Foil Label
  const [cavaCanvas, cv] = makeCanvas(512, 256);
  cv.fillStyle = '#181410';
  cv.fillRect(0, 0, 512, 256);
  cv.strokeStyle = '#e5be65';
  cv.lineWidth = 8;
  cv.strokeRect(14, 14, 484, 228);
  cv.fillStyle = '#e5be65';
  cv.font = 'bold 54px Georgia, serif';
  cv.textAlign = 'center';
  cv.fillText('CAVA BRUT', 256, 128);
  cv.font = 'bold 24px Georgia, serif';
  cv.fillText('NOCHEBUENA · CUIDADO LÁMPARA', 256, 178);
  const cavaLabel = register(new THREE.CanvasTexture(cavaCanvas), true);

  // 6. Turrón de Alicante (Nougat + Toasted Almonds)
  const [turronCanvas, tc] = makeCanvas(256, 256);
  tc.fillStyle = '#f2e6cf';
  tc.fillRect(0, 0, 256, 256);
  const almonds = [
    [35, 42, 18, 10, 0.3],
    [95, 36, 20, 11, -0.4],
    [168, 48, 17, 10, 0.6],
    [220, 38, 16, 10, -0.2],
    [52, 105, 19, 11, -0.5],
    [126, 98, 22, 12, 0.2],
    [195, 112, 18, 10, 0.8],
    [32, 168, 17, 10, 0.4],
    [102, 172, 20, 11, -0.3],
    [172, 164, 19, 11, 0.1],
    [224, 180, 16, 10, -0.6],
    [66, 224, 19, 10, 0.5],
    [146, 222, 21, 11, -0.2],
    [212, 232, 16, 10, 0.3],
  ];
  for (const [x, y, rx, ry, rot] of almonds) {
    tc.save();
    tc.translate(x, y);
    tc.rotate(rot);
    tc.fillStyle = '#c99352';
    tc.beginPath();
    tc.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    tc.fill();
    tc.fillStyle = '#e4bc80';
    tc.beginPath();
    tc.ellipse(-2, -1, rx * 0.72, ry * 0.64, 0, 0, Math.PI * 2);
    tc.fill();
    tc.restore();
  }
  const turronMap = register(new THREE.CanvasTexture(turronCanvas), true, 1, 1);

  // 7. Radial Contact Shadow
  const [shadowCanvas, sctx] = makeCanvas(128, 128);
  const sGrad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sGrad.addColorStop(0, 'rgba(18, 8, 6, 0.55)');
  sGrad.addColorStop(0.55, 'rgba(18, 8, 6, 0.24)');
  sGrad.addColorStop(1, 'rgba(18, 8, 6, 0)');
  sctx.fillStyle = sGrad;
  sctx.fillRect(0, 0, 128, 128);
  const contactShadow = register(new THREE.CanvasTexture(shadowCanvas), true);

  return {
    linenMap,
    linenBump,
    runnerMap,
    woodMap,
    woodBump,
    riojaLabel,
    cavaLabel,
    turronMap,
    contactShadow,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}
