import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {otpCode, safeReturnTo} from '../backend/lib/auth.js';

test('OTP codes are six numeric digits',()=>{
  for(let n=0;n<100;n++) assert.match(otpCode(),/^\d{6}$/);
});
test('return URLs remain same-origin',()=>{
  assert.equal(safeReturnTo('/trip/1'),'/trip/1');
  assert.equal(safeReturnTo('https://example.com'),'/');
  assert.equal(safeReturnTo('//example.com'),'/');
  assert.equal(safeReturnTo('/\\example.com'),'/');
});
test('production startup rejects the default development secret',()=>{
  const r=spawnSync(process.execPath,['--input-type=module','-e','import "./backend/lib/auth.js"'],{
    cwd:new URL('..',import.meta.url),
    env:{...process.env,NODE_ENV:'production',JWT_SECRET:'development-only-change-me'},
    encoding:'utf8'
  });
  assert.notEqual(r.status,0);
  assert.match(r.stderr,/Set a unique JWT_SECRET/);
});
