uniform float uTime;
uniform vec2 uVelocity;
uniform float uStrength;
uniform float uOpacity;
uniform float uTransition;
uniform vec2 uRippleOrigin;
uniform float uRippleAge;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Center coordinates (-1..1) for smooth flowing edge curvature
  vec2 centered = uv * 2.0 - 1.0;
  float edgeWeight = smoothstep(0.0, 1.0, length(centered));

  vec2 vel = clamp(uVelocity, -1.2, 1.2);
  float speed = length(vel);

  // Flowing directional liquid bend as the image glides across the screen
  float waveX = sin(uv.y * 4.71239 + uTime * 3.8) * vel.x;
  float waveY = sin(uv.x * 4.71239 + uTime * 3.4) * vel.y;

  // Secondary cross-wave for authentic water surface motion
  float swell = sin(uv.x * 6.28318 - uTime * 2.6) * cos(uv.y * 6.28318 + uTime * 2.2);

  // Bell curve surges during entrance, exit & service morphs
  float transitionPulse = sin(uTransition * 3.14159265);
  float entrancePulse = (1.0 - uOpacity) * 0.7;
  float organicAmp = uStrength * 1.15 + transitionPulse * 0.048 + entrancePulse * 0.038;

  // Displace XY edges so the photo bends like a sheet of flowing water
  pos.x += (waveX * 0.11 + swell * organicAmp * 0.42) * edgeWeight;
  pos.y += (waveY * 0.11 + sin(uv.x * 6.28318 + uTime * 3.2) * organicAmp * 0.38) * edgeWeight;

  // Soft 3D water surface undulation + expanding concentric ripple
  float dist = distance(uv, uRippleOrigin);
  float ripple = sin(dist * 24.0 - uRippleAge * 10.5) * exp(-dist * 2.6 - uRippleAge * 1.8);
  pos.z += (speed * 0.1 + organicAmp * 0.55) * sin(uv.x * 3.14159) * sin(uv.y * 3.14159);
  pos.z += ripple * 0.07 * smoothstep(0.0, 0.05, uRippleAge);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
