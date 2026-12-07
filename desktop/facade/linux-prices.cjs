const fs = require('node:fs/promises');
const path = require('node:path');

async function readSharedPrices(root) {
  let base = root;
  try {
    const manifest = JSON.parse(await fs.readFile(path.join(root, 'release.json'), 'utf8'));
    if (!/^[0-9][0-9A-Za-z._-]*$/.test(manifest.version)) throw Error('Некорректная версия общего комплекта');
    base = path.join(root, 'Versions', manifest.version);
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const catalog = JSON.parse(await fs.readFile(path.join(base, 'Resources', 'catalog.json'), 'utf8'));
  const glass = JSON.parse(await fs.readFile(path.join(base, 'Resources', 'current.json'), 'utf8'));
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.items) || !catalog.rules || !Array.isArray(glass.items)) {
    throw Error('В общей папке нет корректного комплекта прайсов');
  }
  return { ...catalog, glass };
}

async function syncSharedPrices(root, userData) {
  // Validate both sources before replacing the local snapshot; never touch projects.
  const catalog = await readSharedPrices(root);
  const folder = path.join(userData, 'pricing');
  await fs.mkdir(folder, { recursive: true });
  const target = path.join(folder, 'catalog.json');
  const content = JSON.stringify(catalog);
  let previous;
  try { previous = await fs.readFile(target, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (content !== previous) {
    if (previous !== undefined) await fs.writeFile(target + '.previous', previous);
    const tmp = target + '.tmp';
    await fs.writeFile(tmp, content);
    await fs.rename(tmp, target);
  }
  return catalog;
}
module.exports = { readSharedPrices, syncSharedPrices };
