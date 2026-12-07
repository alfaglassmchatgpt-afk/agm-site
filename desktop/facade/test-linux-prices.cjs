const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {syncSharedPrices} = require('./linux-prices.cjs');
(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'rf-linux-prices-'));
 try {
  const resources=path.join(root,'Versions','1.0','Resources'), data=path.join(root,'user');
  await fs.mkdir(resources,{recursive:true}); await fs.mkdir(data);
  await fs.writeFile(path.join(root,'release.json'),JSON.stringify({version:'1.0'}));
  await fs.writeFile(path.join(resources,'catalog.json'),JSON.stringify({schemaVersion:1,items:[],rules:{}}));
  await fs.writeFile(path.join(resources,'current.json'),JSON.stringify({items:[],revision:'one'}));
  await fs.writeFile(path.join(data,'project.json'),'untouched');
  assert.equal((await syncSharedPrices(root,data)).glass.revision,'one');
  await fs.writeFile(path.join(resources,'current.json'),JSON.stringify({items:[],revision:'two'}));
  await syncSharedPrices(root,data);
  assert.equal(JSON.parse(await fs.readFile(path.join(data,'pricing/catalog.json.previous'))).glass.revision,'one');
  await fs.writeFile(path.join(resources,'current.json'),'{}');
  await assert.rejects(syncSharedPrices(root,data));
  assert.equal(JSON.parse(await fs.readFile(path.join(data,'pricing/catalog.json'))).glass.revision,'two');
  await fs.writeFile(path.join(root,'release.json'),JSON.stringify({version:'../../other'}));
  await assert.rejects(syncSharedPrices(root,data));
  assert.equal(await fs.readFile(path.join(data,'project.json'),'utf8'),'untouched');
  console.log('PASS Linux price sync, bounded backup, corrupt source, path traversal, project preservation');
 } finally { await fs.rm(root,{recursive:true,force:true}); }
})().catch(error=>{console.error(error);process.exitCode=1;});
