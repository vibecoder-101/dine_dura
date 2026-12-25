import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const jar = new Map();
const loaded = new Map();
function load(path) {
  if (loaded.has(path)) return loaded.get(path);
  const code = ts.transpileModule(readFileSync(path + '.ts', 'utf8'), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  const exports = {};
  loaded.set(path, exports);
  function local(name) {
    if (name === 'next/headers')
      return {
        cookies: async () => ({
          get: (k) => ({ value: jar.get(k) }),
          set: (k, v) => jar.set(k, v),
          delete: (k) => jar.delete(k),
        }),
      };
    if (name.startsWith('@/')) return load(resolve('src', name.slice(2)));
    if (name.startsWith('.')) return load(resolve(dirname(path), name));
    return require(name);
  }
  new Function('exports', 'require', code)(exports, local);
  return exports;
}
export { jar, loaded, load };
