import {test, after} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {MongoMemoryServer} from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
const args = ['--setParameter', 'diagnosticDataCollectionEnabled=false'];
if (process.platform !== 'win32') args.push('--nounixsocket');
const db = await MongoMemoryServer.create({instance:{args}});
Object.assign(process.env,{NODE_ENV:'test', JWT_SECRET:randomUUID(), MONGODB_URI:db.getUri(),UPLOAD_DIR:'uploads/test'});
const {app,io} = await import('../server.js');
await mongoose.connect(db.getUri());
after(async()=>{await io.close();await mongoose.disconnect();await db.stop()});
const api=request(app);
const person = name => ({email:name+'@example.test',password:'OnlyForTests42!',firstName:name,lastName:'Shah',companyName:name,baseCurrency:'INR'});
const signup=async name=>(await api.post('/api/auth/signup').send(person(name)).expect(201)).body.data;
const a=await signup('One'), b=await signup('Two');
const auth=(req,who=a)=>req.set('Authorization','Bearer '+who.token);
const claim={amount:123,currency:'INR',convertedAmount:1,date:'2025-01-12',description:'Team lunch',category:'food'};
test('new claims cannot skip approval',async()=>{
 await auth(api.post('/api/expenses')).send({...claim,status:'approved'}).expect(400);
});
test('company isolation and amount integrity',async()=>{
 const {body:{data}}=await auth(api.post('/api/expenses')).send(claim).expect(201);
 assert.equal(data.convertedAmount,123);
 const path='/api/expenses/'+data._id;
 await auth(api.get(path),b).expect(404);
 await auth(api.put(path),b).send(claim).expect(404);
 await auth(api.post('/api/approvals/'+data._id+'/approve'),b).send({}).expect(404);
 await auth(api.delete(path),b).expect(404);
 await auth(api.put(path)).send({amount:140}).expect(200);
 const result=await auth(api.get('/api/analytics/dashboard')).expect(200);
 assert.equal(result.body.data.summary.totalAmount,140);
});
test('private receipt upload and access',async()=>{
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const r=await auth(api.post('/api/expenses/upload-receipt')).attach('receipt',png,'receipt.png').expect(200);
 const receiptUrl=r.body.data.url;
 await auth(api.post('/api/expenses')).send({...claim,receiptUrl}).expect(201);
 await api.get(receiptUrl).expect(401);
 await auth(api.get(receiptUrl),b).expect(404);
 await auth(api.get(receiptUrl)).expect(200);
 await auth(api.post('/api/expenses'),b).send({...claim,receiptUrl}).expect(400);
});
test('employee submission and administrator review',async()=>{
 const employee=person('Employee');
 await auth(api.post('/api/users')).send({...employee,role:'employee',managerId:a.user._id}).expect(201);
 const who=(await api.post('/api/auth/login').send(employee).expect(200)).body.data;
 const res=await auth(api.post('/api/expenses'),who).send({...claim,status:'pending'}).expect(201);
 const path='/api/approvals/'+res.body.data._id+'/approve';
 await auth(api.post(path),who).send({}).expect(403);
 await auth(api.post(path)).send({comment:'Reviewed'}).expect(200);
 await auth(api.post(path)).send({}).expect(400);
});
for(const format of ['pdf','excel','csv']) test('export '+format,async()=>{
 await auth(api.get('/api/analytics/export?format='+format)).expect(200);
});
test('admin must have a separate reviewer',async()=>{
 await auth(api.post('/api/expenses'),b).send({...claim,status:'pending'}).expect(409);
});
test('manager searches stay within the assigned team',async()=>{
 const profile=person('Manager');
 await auth(api.post('/api/users')).send({...profile,role:'manager'}).expect(201);
 const manager=(await api.post('/api/auth/login').send(profile).expect(200)).body.data;
 const rows=await auth(api.get('/api/users?search=Employee'),manager).expect(200);
 assert.equal(rows.body.data.length,0);
 await auth(api.get('/api/users/'+a.user._id),manager).expect(403);
});
test('paginated results remain stable across equal dates',async()=>{
 const page=async n=>(await auth(api.get('/api/expenses?limit=1&page='+n)).expect(200)).body;
 const first=await page(1), second=await page(2);
 assert.equal(first.data.length,1);
 assert.equal(second.page,2);
 assert.notEqual(first.data[0]._id, second.data[0]._id);
});
