import { BackSide, FrontSide, GLSL3, Mesh, RawShaderMaterial, Texture, Vector2, Vector3, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, type IUniform } from 'three';
import { ACCENT_FRAG, ACCENT_VERT, GLASS_FRAG, GLASS_VERT } from './glass.glsl';
import { BEVEL, buildAccents, buildRibbon } from './ribbon';
import type { Stage } from './stage';

/** La sculpture : ruban de verre + quatre filets. */
export class Sculpture {
  readonly mesh: Mesh;
  readonly accents: Mesh;
  readonly u: Record<string, IUniform>;

  constructor(stage: Stage, engrave: Texture, words: Texture) {
    this.u = {
      ...stage.lights.uniforms,
      uEnv: { value: stage.envTarget.texture },
      uScene: stage.sceneTex,
      uTint: { value: stage.tint },
      uEngrave: { value: engrave },
      uViewProj: stage.viewProj,
      uBevel: { value: BEVEL },
      uTime: { value: 0 },
      uSweep: { value: 0.1 },
      uDay: { value: 0 },
      uGlow: { value: 0.3 },
      uTintAmount: { value: 0.85 },
      uFlat: { value: 0 },
      uGrow: { value: new Vector2(2, 0.02) },
      uGrowFrom: { value: 0 },
      uOpacity: { value: 1 },
      uAccent: { value: 1 },
      uEngraveOn: { value: 1 },
      uWords: { value: words },
      uWordsAt: { value: new Vector3(0, 2, 0) },
      uPx: stage.pixel,
    };
    const mat = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: GLASS_VERT, fragmentShader: GLASS_FRAG(stage.quality.bounces), uniforms: this.u, side: BackSide,
      transparent: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    });
    this.mesh = new Mesh(buildRibbon(stage.quality.segments), mat);
    this.mesh.frustumCulled = false;
    this.accents = new Mesh(
      buildAccents(16),
      new RawShaderMaterial({
        glslVersion: GLSL3, vertexShader: ACCENT_VERT, fragmentShader: ACCENT_FRAG, uniforms: this.u, side: FrontSide,
        blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, transparent: true,
      }),
    );
    this.accents.frustumCulled = false;
    stage.glass.add(this.mesh, this.accents);
  }
}
