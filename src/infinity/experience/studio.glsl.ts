/** Éclairage de studio : boîtes à lumière rectangulaires, décrites analytiquement puis lues par le verre et les documents. */
export const LIGHTS = 9;

export const STUDIO_GLSL = /* glsl */ `
#define LIGHTS ${LIGHTS}
uniform mat3 uLm[LIGHTS];   // colonnes : droite, haut, axe
uniform vec4 uLs[LIGHTS];   // demi-largeur, demi-hauteur, douceur, dégradé
uniform vec3 uLc[LIGHTS];   // couleur linéaire
uniform vec3 uAmbient;
uniform vec3 uAmbientTop;

vec3 studio(vec3 d) {
  vec3 c = mix(uAmbient, uAmbientTop, smoothstep(-0.35, 0.9, d.y));
  for (int i = 0; i < LIGHTS; i++) {
    float k = dot(d, uLm[i][2]);
    if (k <= 0.02) continue;
    vec2 q = vec2(dot(d, uLm[i][0]), dot(d, uLm[i][1])) / k;
    vec2 e = smoothstep(uLs[i].xy + uLs[i].z, uLs[i].xy - uLs[i].z, abs(q));
    float g = 1.0 - uLs[i].w * (0.5 + 0.5 * clamp(q.y / uLs[i].y, -1.0, 1.0));
    c += uLc[i] * e.x * e.y * g;
  }
  return c;
}
`;

export const EQUIRECT_GLSL = /* glsl */ `
vec2 dirToUv(vec3 d) { return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5); }
vec3 uvToDir(vec2 uv) {
  float a = (uv.x - 0.5) * 6.2831853;
  float e = (uv.y - 0.5) * 3.14159265;
  return vec3(cos(e) * cos(a), sin(e), cos(e) * sin(a));
}
`;
