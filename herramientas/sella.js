// Pone en sw.js una versión calculada a partir del contenido, para que los móviles se enteren de los cambios.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const raiz = new URL('../', import.meta.url);
export const lista = () => [...readFileSync(new URL('sw.js', raiz), 'utf8').match(/const LISTA = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
export function version() {
  const h = createHash('sha256');
  for (const f of lista()) h.update(f).update(readFileSync(new URL(f, raiz)));
  h.update(readFileSync(new URL('sw.js', raiz), 'utf8').replace(/const VERSION = '.*?';/, ''));
  return h.digest('hex').slice(0, 10);
}
export const sellada = () => readFileSync(new URL('sw.js', raiz), 'utf8').match(/const VERSION = '(.*?)';/)[1];
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const v = version(), f = new URL('sw.js', raiz);
  writeFileSync(f, readFileSync(f, 'utf8').replace(/const VERSION = '.*?';/, `const VERSION = '${v}';`));
  console.log('versión', v);
}
