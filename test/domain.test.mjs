import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/server.mjs';
delete process.env.APP_API_KEY;
test('domain workflow',async()=>{const app=createApp(':memory:');const call=(path,body={},method='POST')=>app.dispatch(method,'/api/'+path,body);try{
await call('import',{rows:[{category:'A',amount:10,day:'2026-01-01'},{category:'A',amount:20,day:'2026-01-02'}]});const r=await call('query',{question:'Total by category'});assert.equal(r.rows[0].value,30);assert.match(r.sql,/GROUP BY category/);
}finally{app.close();}});
test('health, operation catalogue and HTTP validation',async()=>{const a=createApp(':memory:');await new Promise(r=>a.server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+a.server.address().port;try{assert.equal((await fetch(base+'/health').then(r=>r.json())).ok,true);assert.ok(Array.isArray(await fetch(base+'/api/operations').then(r=>r.json())));assert.equal((await fetch(base+'/api/missing')).status,404);assert.equal((await fetch(base+'/')).status,200);}finally{a.close();}});
