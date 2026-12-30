// Quantifie et compresse la scène exportée par Blender.
// node optimise.mjs scene_raw.glb salon.glb
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weld, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const [, , src, dst] = process.argv;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
const root = doc.getRoot();

// Pièces reconstruites côté navigateur : le parquet (lames instanciées) et le tapis (déroulé).
for (const n of root.listNodes()) if (n.getName() === 'rug') n.dispose();
// La quantification déplace l'origine des pièces : on garde leur pivot en mémoire.
for (const n of root.listNodes()) n.setExtras({ pivot: n.getTranslation().map((v) => +v.toFixed(5)) });
// Seule la teinte des livres utilise la couleur de sommet.
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) {
  if (p.getMaterial()?.getName() !== 'book') p.setAttribute('COLOR_0', null);
  if (['gobo', 'tree', 'olive', 'curtainE', 'curtainW', 'frame1', 'frame2', 'frame3'].includes(m.getName())) {
    p.setAttribute('TEXCOORD_1', null);
    if (!m.getName().startsWith('curtain')) p.setAttribute('TEXCOORD_0', null);
  }
}
await doc.transform(
  prune({ propertyTypes: [PropertyType.MESH, PropertyType.ACCESSOR, PropertyType.NODE], keepAttributes: true }),
  weld(), dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH] }),
  reorder({ encoder: MeshoptEncoder, target: 'size' }),
  quantize({ quantizePosition: 14, quantizeNormal: 9, quantizeTexcoord: 16, quantizeColor: 8, quantizationVolume: 'mesh' }),
);
doc.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(dst, doc);
