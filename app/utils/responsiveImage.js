import variants from "~/data/image-variants.json";

// srcset de una foto con sus versiones más chicas (las genera
// scripts/image-variants.py en data/image-variants.json):
//
//   <img :src="post.image" :srcset="imageSrcset(post.image)" sizes="…">
//
// El navegador elige la versión según `sizes`, el ancho que ocupa la foto en
// pantalla. Una foto sin versiones (o de otro origen, como el CMS) devuelve
// undefined y el <img> queda solo con src.
export const imageSrcset = (src) => variants[src]?.map(([file, width]) => `${file} ${width}w`).join(", ");
