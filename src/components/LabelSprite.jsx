import { useMemo } from 'react';
import * as THREE from 'three';

function createLabelTexture(line1, line2, line3, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(8, 15, 30, 0.94)';
  ctx.fillRect(4, 4, 504, 172);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 502, 170);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (line1) {
    ctx.fillStyle = color;
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(line1, 256, 42);
  }
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText(line2, 256, line1 ? 94 : 72);
  if (line3) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText(line3, 256, line1 ? 144 : 122);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function LabelSprite({ position, line1, line2, line3, color, scale = [3.8, 1.35, 1] }) {
  const texture = useMemo(
    () => createLabelTexture(line1, line2, line3, color),
    [line1, line2, line3, color]
  );

  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}
