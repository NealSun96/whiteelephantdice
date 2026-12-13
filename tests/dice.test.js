import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, randomAction, makeDodecahedron, faceOrientation, transform, dot, cross } from '../dice.js';
test('all twelve possible outcomes are reachable, with rejection of biased tail',()=>{
  assert.equal(ACTIONS.length,12);assert.equal(new Set(ACTIONS).size,12);
  for(let i=0;i<12;i++)assert.equal(randomAction(buffer=>buffer[0]=i),i);
  let calls=0;assert.equal(randomAction(buffer=>buffer[0]=calls++?7:0xffffffff),7);assert.equal(calls,2);
});
test('die has twelve regular pentagonal faces and thirty shared edges',()=>{
  const {vertices,faces}=makeDodecahedron();assert.equal(vertices.length,20);assert.equal(faces.length,12);
  const edges=new Map();let edgeLength;
  for(const face of faces){
    assert.equal(face.indices.length,5);
    for(let i=0;i<5;i++){
      const a=face.indices[i],b=face.indices[(i+1)%5];
      const key=[a,b].sort((x,y)=>x-y).join(',');edges.set(key,(edges.get(key)||0)+1);
      const length=Math.hypot(...vertices[a].map((v,j)=>v-vertices[b][j]));edgeLength??=length;assert.ok(Math.abs(length-edgeLength)<1e-10);
    }
    const matrix=faceOrientation(face),normal=transform(matrix,face.normal);
    assert.ok(Math.abs(normal[0])<1e-10&&Math.abs(normal[1])<1e-10&&Math.abs(normal[2]-1)<1e-10);
    assert.ok(Math.abs(dot(cross(matrix[0],matrix[1]),matrix[2])-1)<1e-10);
  }
  assert.equal(edges.size,30);assert.ok([...edges.values()].every(n=>n===2));
});
