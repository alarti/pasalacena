import type { RunSummary } from './types';

export function buildViralShareText(summary: RunSummary): string {
  const wineNote =
    summary.wineCups > 0
      ? ` y ${summary.wineCups} ${summary.wineCups === 1 ? 'copa' : 'copas'} de la abuela 🍷`
      : '';
  return `🎄 ¡He sobrevivido ${summary.roundsCleared} rondas (${summary.score} pts${wineNote}) en «Sobrevive a la Sobremesa»! Mi rango: ${summary.rankTitle}. ¿Cuánto aguantas tú al cuñado y a la abuela? 👇`;
}

export function getShareUrl(): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  return url.toString();
}

export function buildSocialShareLinks(summary: RunSummary): {
  whatsapp: string;
  facebook: string;
  twitter: string;
} {
  const text = buildViralShareText(summary);
  const url = getShareUrl();
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(url);
  const encodedCombined = encodeURIComponent(`${text} ${url}`);

  return {
    whatsapp: `https://api.whatsapp.com/send?text=${encodedCombined}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
  };
}

/**
 * Generates a 1080x1350 Instagram Story / Feed ready PNG score card directly in the browser.
 */
export function generateInstagramScoreCardDataUrl(summary: RunSummary): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Rich festive burgundy background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#1d0b0f');
  bg.addColorStop(0.5, '#3b111a');
  bg.addColorStop(1, '#19090d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // Ornate gold double frame
  ctx.strokeStyle = '#e5be62';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, 984, 1254);
  ctx.strokeStyle = 'rgba(229, 190, 98, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, 936, 1206);

  // Top festive star
  ctx.fillStyle = '#f4cf75';
  ctx.beginPath();
  ctx.moveTo(540, 110);
  ctx.lineTo(554, 146);
  ctx.lineTo(590, 160);
  ctx.lineTo(554, 174);
  ctx.lineTo(540, 210);
  ctx.lineTo(526, 174);
  ctx.lineTo(490, 160);
  ctx.lineTo(526, 146);
  ctx.closePath();
  ctx.fill();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ebd091';
  ctx.font = '700 32px sans-serif';
  ctx.fillText('EDICIÓN NOCHEBUENA', 540, 265);

  ctx.fillStyle = '#fdf5e6';
  ctx.font = '800 76px Georgia, serif';
  ctx.fillText('Sobrevive a la', 540, 355);
  ctx.fillStyle = '#f4c96b';
  ctx.font = '800 92px Georgia, serif';
  ctx.fillText('Sobremesa', 540, 452);

  // Rank Banner
  ctx.fillStyle = 'rgba(20, 8, 10, 0.72)';
  ctx.fillRect(120, 515, 840, 195);
  ctx.strokeStyle = '#e5be62';
  ctx.lineWidth = 4;
  ctx.strokeRect(120, 515, 840, 195);

  ctx.fillStyle = '#f0a56b';
  ctx.font = '700 28px sans-serif';
  ctx.fillText('RANGO DE SUPERVIVENCIA', 540, 568);

  ctx.fillStyle = '#fdf6ea';
  ctx.font = '800 58px Georgia, serif';
  ctx.fillText(summary.rankTitle, 540, 638);

  ctx.fillStyle = '#e6d0b1';
  ctx.font = '500 26px sans-serif';
  ctx.fillText(summary.levelName, 540, 686);

  // Score Hero Stat
  ctx.fillStyle = '#f4c96b';
  ctx.font = '800 144px monospace';
  ctx.fillText(String(summary.score), 540, 868);
  ctx.fillStyle = '#e8cf9d';
  ctx.font = '700 30px sans-serif';
  ctx.fillText('PUNTOS DE PACIENCIA FAMILIAR', 540, 916);

  // 3 Secondary Stats Row
  const stats: [string, string][] = [
    ['RONDAS', String(summary.roundsCleared)],
    ['COPAS ABUELA', String(summary.wineCups)],
    ['RACHA MÁX', `×${summary.maxStreak}`],
  ];
  stats.forEach(([label, val], i) => {
    const cx = 240 + i * 300;
    ctx.fillStyle = '#d7bc95';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(label, cx, 1018);
    ctx.fillStyle = '#fdf5e6';
    ctx.font = '800 60px monospace';
    ctx.fillText(val, cx, 1085);
  });

  // Viral challenge footer + Credits
  ctx.fillStyle = '#f5e6cf';
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText('¿Aguantas más que yo al cuñado y a la abuela?', 540, 1185);

  ctx.fillStyle = 'rgba(235, 208, 145, 0.75)';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(
    'Project Mánager: Mario Arce · Asesor: Alberto · Agentes de Antigravity',
    540,
    1248,
  );

  return canvas.toDataURL('image/png');
}
