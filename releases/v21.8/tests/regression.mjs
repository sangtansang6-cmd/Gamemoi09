// Run the full release regression suite, including the V21.8 employee management tests.
import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
const dir=dirname(fileURLToPath(import.meta.url));
const tests=readdirSync(dir).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>join(dir,name));
const result=spawnSync(process.execPath,['--test',...tests],{stdio:'inherit'});
if(result.error)throw result.error;process.exitCode=result.status??1;
