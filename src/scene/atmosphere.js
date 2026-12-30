import * as THREE from 'three';

/**
 * Subtle floating basement dust motes catching the warm table-lamp glow,
 * RCA CRT radiance, and arcade marquee light.
 * Uses a custom GLSL shader for soft circular bokeh falloff, slow thermal drift,
 * and gentle light-pool catchlight shimmer (never harsh or snowstorm-heavy).
 */
export function buildDustAtmosphere(scene) {
  const count = 340;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const warmGold = new THREE.Color(0xffdba6);
  const softAmber = new THREE.Color(0xffc078);
  const coolTint = new THREE.Color(0xd8e8ff);

  // Deterministic placement so motes look balanced and natural
  let seed = 198808;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    let x;
    let y;
    let z;

    // 45% gently clustered around warm lamp / CRT / arcade light pools, 55% throughout room
    const r = rand();
    if (r < 0.22) {
      // Near the two warm lounge table lamps & U-shaped couches
      const lampX = rand() > 0.5 ? -2.08 : 1.28;
      x = lampX + (rand() - 0.5) * 2.6;
      y = 0.45 + rand() * 1.85;
      z = 0.25 + (rand() - 0.5) * 2.6;
    } else if (r < 0.34) {
      // Near the RCA CRT TV & Media Wall
      x = -0.4 + (rand() - 0.5) * 2.6;
      y = 0.35 + rand() * 1.7;
      z = 2.6 + (rand() - 0.5) * 1.6;
    } else if (r < 0.45) {
      // Near the Arcade Wall
      x = 3.1 + (rand() - 0.5) * 1.8;
      y = 0.5 + rand() * 2.0;
      z = (rand() - 0.5) * 6.0;
    } else {
      // Ambient across the full basement volume
      x = -4.5 + rand() * 8.9;
      y = 0.28 + rand() * 2.42;
      z = -3.7 + rand() * 7.4;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    scales[i] = 0.55 + rand() * 1.15;
    phases[i] = rand() * Math.PI * 2;

    // Subtle warm color variation (slight cool tint only very close to the CRT/arcade)
    const c = r > 0.22 && r < 0.34 && rand() > 0.55
      ? coolTint
      : rand() > 0.45
        ? warmGold
        : softAmber;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

  const uniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uOpacity: { value: 0.34 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPixelRatio;
      attribute float aScale;
      attribute float aPhase;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        // Very slow, organic thermal air-current drift
        p.x += sin(uTime * 0.16 + aPhase) * 0.16 + cos(uTime * 0.09 + aPhase * 1.7) * 0.07;
        p.y += sin(uTime * 0.12 + aPhase * 1.3) * 0.11;
        p.z += cos(uTime * 0.14 + aPhase * 0.85) * 0.16;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        float dist = max(0.6, -mvPosition.z);

        // Soft perspective size, clamped so close motes stay delicate and never look huge
        gl_PointSize = clamp((13.5 * aScale * uPixelRatio) / dist, 1.4, 9.5);
        gl_Position = projectionMatrix * mvPosition;

        // Gentle catchlight shimmer + soft near/far distance fade
        float shimmer = 0.55 + 0.45 * sin(uTime * 0.65 + aPhase * 3.1);
        float nearFade = smoothstep(0.45, 1.35, dist);
        float farFade = 1.0 - smoothstep(5.5, 10.5, dist);

        vColor = aColor;
        vAlpha = shimmer * nearFade * farFade;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;

        // Soft gaussian-like bokeh falloff for warm, delicate air motes
        float softness = pow(1.0 - d * 2.0, 2.2);
        gl_FragColor = vec4(vColor, softness * vAlpha * uOpacity);
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'DustAtmosphere';
  points.frustumCulled = false;
  scene.add(points);

  return {
    points,
    setOverheadMode(overheadOn) {
      // Slightly warmer & more noticeable in dim lamp/arcade glow; extra delicate under bright fluorescents
      uniforms.uOpacity.value = overheadOn ? 0.22 : 0.36;
    },
    update(t) {
      uniforms.uTime.value = t;
    },
  };
}
