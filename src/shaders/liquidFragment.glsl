uniform sampler2D uTexture;
uniform sampler2D uNextTexture;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uVelocity;
uniform float uProgress;
uniform float uTransition;
uniform float uOpacity;
uniform float uStrength;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform vec2 uNextImageSize;
uniform vec2 uPlaneSize;
uniform vec2 uRippleOrigin;
uniform float uRippleAge;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 coverUv(vec2 uv, vec2 planeSize, vec2 imgSize) {
  float planeAspect = planeSize.x / max(planeSize.y, 1.0);
  float imgAspect = imgSize.x / max(imgSize.y, 1.0);
  vec2 scale = vec2(1.0);
  if (planeAspect > imgAspect) {
    scale.y = imgAspect / planeAspect;
  } else {
    scale.x = planeAspect / imgAspect;
  }
  return (uv - 0.5) * scale + 0.5;
}

void main() {
  vec2 uv = vUv;
  vec2 vel = clamp(uVelocity, -1.2, 1.2);
  float speed = length(vel);

  float transWave = sin(uTransition * 3.14159265);
  float activeStrength = clamp(uStrength, 0.0, 0.11);

  // Subtle ambient water shimmer when hovered + stronger flow when moving
  float ambientFlow = 0.0028 * uOpacity;

  // Dual-layer domain-warped water noise for authentic fluid movement
  vec2 flowOffset = vec2(uTime * 0.72, -uTime * 0.55);
  float n1 = noise(uv * 4.8 + flowOffset) - 0.5;
  float n2 = noise(uv * 8.6 - flowOffset * 1.15 + vec2(n1 * 1.2, -n1 * 0.9)) - 0.5;

  // Directional fluid drag following cursor movement
  float edgeMask = smoothstep(0.0, 0.55, length(uv - 0.5));
  vec2 dirDisp = vel * (activeStrength * 0.85) * (0.4 + edgeMask * 0.95);

  // Flowing sine/cosine water waves across both axes
  vec2 waveDisp = vec2(
    sin(uv.y * 13.0 + uTime * 3.6 + n1 * 3.0),
    cos(uv.x * 11.5 - uTime * 3.1 + n2 * 2.5)
  ) * (ambientFlow + activeStrength * 0.34);

  // Dual concentric ripples radiating smoothly from pointer entry / movement point
  float dist = distance(uv, uRippleOrigin);
  float env = exp(-dist * 3.2) * exp(-uRippleAge * 1.55);
  float ripple1 = sin(dist * 32.0 - uRippleAge * 12.5) * env;
  float ripple2 = sin(dist * 19.0 - uRippleAge * 8.0 + 1.2) * env * 0.55;
  vec2 rippleDir = normalize(uv - uRippleOrigin + vec2(0.0001));
  vec2 rippleDisp = rippleDir * (ripple1 + ripple2) * (0.018 * (0.45 + speed * 1.1 + transWave));

  // Combined liquid displacement (gracefully calms when cursor rests)
  float noiseAmt = ambientFlow * 1.6 + activeStrength * 0.5 + transWave * 0.032;
  vec2 totalDisp = dirDisp + waveDisp + rippleDisp + vec2(n1, n2) * noiseAmt;

  vec2 baseUv1 = coverUv(uv, uPlaneSize, uImageSize);
  vec2 baseUv2 = coverUv(uv, uPlaneSize, uNextImageSize);

  // Whisper-subtle water refraction chromatic split strictly during fast motion
  float refractAmt = min(0.0038, (speed * 0.0022 + transWave * 0.0028));
  vec2 chromaShift = normalize(vel + vec2(0.001)) * refractAmt;

  vec2 uv1 = clamp(baseUv1 + totalDisp + vel * (uTransition * 0.022), 0.002, 0.998);
  vec2 uv2 = clamp(baseUv2 + totalDisp - vel * ((1.0 - uTransition) * 0.022), 0.002, 0.998);

  vec4 colorA = vec4(
    texture2D(uTexture, clamp(uv1 + chromaShift, 0.002, 0.998)).r,
    texture2D(uTexture, uv1).g,
    texture2D(uTexture, clamp(uv1 - chromaShift, 0.002, 0.998)).b,
    1.0
  );
  vec4 colorB = vec4(
    texture2D(uNextTexture, clamp(uv2 + chromaShift, 0.002, 0.998)).r,
    texture2D(uNextTexture, uv2).g,
    texture2D(uNextTexture, clamp(uv2 - chromaShift, 0.002, 0.998)).b,
    1.0
  );

  // Organic liquid wave morph between previous and next service photo
  float blendMask = smoothstep(
    uTransition * 1.25 - 0.25,
    uTransition * 1.25 + 0.05,
    (uv.y * 0.65 + uv.x * 0.35) + (n1 * 0.26 + waveDisp.x * 2.0)
  );
  float mixAmount = uTransition >= 0.999 ? 1.0 : (uTransition <= 0.001 ? 0.0 : (1.0 - blendMask));
  vec4 finalColor = mix(colorA, colorB, clamp(mixAmount, 0.0, 1.0));

  // Subtle flowing edge soften on entrance/exit while keeping image crisp at rest
  float liquidEdge = 1.0 - (1.0 - uOpacity) * 0.045;
  float edgeFeather = 0.004 + (1.0 - uOpacity) * 0.065;
  vec2 d = abs(uv - 0.5) * 2.0 + vec2(n1, n2) * (0.015 * speed + (1.0 - uOpacity) * 0.14);
  float mask = (1.0 - smoothstep(liquidEdge - edgeFeather, liquidEdge, d.x))
             * (1.0 - smoothstep(liquidEdge - edgeFeather, liquidEdge, d.y));

  float alpha = mask * uOpacity;
  if (alpha < 0.002) discard;

  gl_FragColor = vec4(finalColor.rgb, alpha);
}
