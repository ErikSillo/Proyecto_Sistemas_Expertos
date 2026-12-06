const atlas = [
  ['ASCUALAR', 'BRASARIN', 'PIROLING', 'COLMIBRASA'],
  ['VULKANIS', 'IGNAROK', 'TERROZ', 'MUSGRANO'],
  ['PIEDRIX', 'RAIGRUM', 'GOLEMYR', 'ANCESTRAIZ'],
  ['MAREJIL', 'GOTARIS', 'ONDINA_MENOR', 'CORRIENTA'],
  ['ABISMIR', 'THALASSOR', 'BRISALIN', 'PLUMAVID'],
  ['VENTISCA_MENOR', 'ALAZAR', 'TORBELLINTH', 'ZEPHYRION'],
]
const miranALaIzquierda = new Set(['PIROLING', 'VULKANIS'])

export const spritesCombate = Object.fromEntries(atlas.flatMap((criaturas, pagina) =>
  criaturas.map((codigo, celda) => [codigo, {
    imagen: `url('/imagenes/combate/criaturas-${pagina + 1}.png')`,
    posicion: `${celda % 2 * 100}% ${Math.floor(celda / 2) * 100}%`,
    orientacion: miranALaIzquierda.has(codigo) ? -1 : 1,
  }]),
))
