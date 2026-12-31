import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRecord,canRead,canUpdate,canDelete,canCreate,matches,sortRows} from '../backend/lib/entities.js';
const owner={id:'owner',role:'user'}, other={id:'other',role:'user'}, admin={id:'admin',role:'admin'};
test('server owns record metadata even if supplied by client',()=>{
 const row=makeRecord({id:'spoof',created_by_id:'other',created_date:'old',updated_date:'old',destination:'Vizag'},owner);
 assert.equal(row.created_by_id,'owner'); assert.notEqual(row.id,'spoof'); assert.notEqual(row.created_date,'old'); assert.notEqual(row.updated_date,'old'); assert.equal(row.destination,'Vizag');
});
test('private trip ownership and administrator access',()=>{
 const row=makeRecord({destination:'Vizag'},owner);
 assert.equal(canRead('Trip',row,owner),true); assert.equal(canRead('Trip',row,other),false); assert.equal(canRead('Guide',row,null),true);
 assert.equal(canUpdate('Trip',row,other),false); assert.equal(canDelete('Trip',row,other),false); assert.equal(canDelete('Trip',row,admin),true);
 assert.equal(canCreate('DestinationImage',owner),false);
});
test('query bounds and sorting',()=>{
 assert.equal(matches({price:8},{price:{$gt:5,$lt:10}}),true); assert.equal(matches({price:12},{price:{$gt:5,$lt:10}}),false);
 assert.deepEqual(sortRows([{price:1},{price:2}],'-price'),[{price:2},{price:1}]);
});
