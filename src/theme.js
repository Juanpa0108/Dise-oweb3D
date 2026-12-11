import * as THREE from 'three';

/* Paleta cálida y sobria: piedra clara, hierba seca, bronce y cielo de tarde. */
export const PALETTE = {
  skyTop: '#9fb2c0',
  skyMid: '#e2d2bf',
  skyHorizon: '#f0cfa8',
  sunGlow: '#ffe2b8',
  fog: '#ead2b3',
  sun: '#ffdcb2',
  skyLight: '#f4e6d4',
  groundLight: '#837355',

  meadow: '#a7a67c',
  meadowDark: '#90916a',
  meadowLight: '#bbb68e',
  islandGrass: '#b9b48a',
  stone: '#e2d6c3',
  stoneShade: '#cbbca3',
  stoneDark: '#a8977c',
  bronze: '#8a6f52',
  ink: '#3a2f26',
  bark: '#6a5444',
  earth: '#8c735a',

  foliage: ['#b9834a', '#a35f40', '#7f7c4b', '#c59a58', '#8e6a3f'],
  cypress: '#6f7a52',
};

export const SUN_DIRECTION = new THREE.Vector3(-0.7, 0.52, -0.22).normalize();

export const SERIF = 'Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif';
