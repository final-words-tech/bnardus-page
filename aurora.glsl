precision highp float;

/** @resolution
*/
uniform vec2 u_resolution;
/** @time
*/
uniform float u_time;
/**
 * @label Aurora Purple
 * @color
 * @default #7c5cff
 */
uniform vec3 u_colA;
/**
 * @label Aurora Teal
 * @color
 * @default #21d4b4
 */
uniform vec3 u_colB;
/**
 * @label Base
 * @color
 * @default #0b0d12
 */
uniform vec3 u_base;
/**
 * @label Intensity
 * @default 0.9
 * @range 0.0, 2.0
 */
uniform float u_intensity;
/**
 * @label Speed
 * @default 1.0
 * @range 0.0, 3.0
 */
uniform float u_speed;
/**
 * @label Scale
 * @default 1.35
 * @range 0.2, 4.0
 */
uniform float u_scale;
/**
 * @label Warp
 * @default 2.6
 * @range 0.0, 6.0
 */
uniform float u_warp;

vec2 hash(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123) * 2.0 - 1.0;
}

float noise(in vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
                 dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
                 dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p){
  float v = 0.0;
  float a = 0.55;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++){
    v += a * noise(p);
    p = m * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main(){
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * 0.06 * u_speed;

  vec2 q = vec2(fbm(p * u_scale + vec2(0.0, t)),
                fbm(p * u_scale + vec2(5.2, 1.3) - vec2(t * 0.7, 0.0)));

  vec2 r = vec2(fbm(p * u_scale * 1.7 + u_warp * q + vec2(1.7, 9.2) + vec2(0.18 * t, -0.1 * t)),
                fbm(p * u_scale * 1.7 + u_warp * q + vec2(8.3, 2.8) + vec2(0.12 * t, 0.15 * t)));

  float f = fbm(p * u_scale * 1.3 + u_warp * r * 0.9);

  float bandA = smoothstep(-0.35, 0.9, f);
  float bandB = smoothstep(0.55, 0.98, q.x * q.y * 1.6 + f * 0.5 + 0.35);
  float streak = smoothstep(0.86, 0.995, 1.0 - abs(q.y + q.x * 0.5) * 1.4);

  vec3 col = u_base;
  col = mix(col, u_colA, clamp(bandA * u_intensity, 0.0, 1.0) * 0.8);
  col = mix(col, u_colB, clamp(bandB * u_intensity, 0.0, 1.0) * 0.5);
  col = mix(col, u_colB * 1.35, clamp(streak * u_intensity, 0.0, 1.0) * 0.5);
  col = mix(col, u_colA * 1.3, clamp(pow(max(f, 0.0), 2.4) * 0.7, 0.0, 1.0));

  float vig = smoothstep(1.35, 0.3, length(p * vec2(0.9, 1.05)));
  col *= mix(0.45, 1.0, vig);
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 1.15);

  float g = fract(sin(dot(uv, vec2(12.9898, 78.233)) + u_time) * 43758.5453);
  col += (g - 0.5) * 0.03;

  gl_FragColor = vec4(col, 1.0);
}
