export const ACTIONS = Object.freeze([
  'Unwrap your gift.',
  'Choose 2 players to unwrap.',
  'Swap with anyone.',
  'Give Sunnie a command!',
  'Move all gifts left.',
  'Move all gifts right.',
  'Swap with your left neighbor.',
  'Swap with your right neighbor.',
  'Choose 2 players to swap gifts.',
  'Swap for a wrapped gift.',
  'Your choice: unwrap or swap.',
  'Give Sunnie a treat!'
]);

// Rejection sampling avoids the small modulo bias of a 32-bit random value.
export function randomAction(random = buffer => crypto.getRandomValues(buffer)) {
  const buffer = new Uint32Array(1);
  const limit = 2 ** 32 - (2 ** 32 % ACTIONS.length);
  do { random(buffer); } while (buffer[0] >= limit);
  return buffer[0] % ACTIONS.length;
}

export const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
export const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
export const normalize = a => a.map(n => n / Math.hypot(...a));
const subtract = (a,b) => a.map((n,i)=>n-b[i]);

// The dual of an icosahedron: 20 vertices, 30 edges, 12 pentagonal faces.
export function makeDodecahedron() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const normals = [];
  for (const a of [-1,1]) for (const b of [-phi,phi]) {
    normals.push(normalize([0,a,b]),normalize([a,b,0]),normalize([b,0,a]));
  }
  const vertices = [], adjacent = normals.map(()=>[]);
  const edge = Math.min(...normals.slice(1).map(v=>Math.hypot(...subtract(v,normals[0]))));
  const neighbors = (a,b) => Math.abs(Math.hypot(...subtract(normals[a],normals[b]))-edge)<1e-6;
  for(let a=0;a<12;a++) for(let b=a+1;b<12;b++) for(let c=b+1;c<12;c++) {
    if(neighbors(a,b)&&neighbors(b,c)&&neighbors(a,c)) {
      const index=vertices.length;
      vertices.push(normalize(normals[a].map((v,i)=>v+normals[b][i]+normals[c][i])));
      for(const face of [a,b,c]) adjacent[face].push(index);
    }
  }
  const faces=normals.map((normal,index)=>{
    const up=normalize(cross(normal,Math.abs(normal[1])>.9?[1,0,0]:[0,1,0]));
    const right=cross(up,normal);
    const indices=adjacent[index].sort((a,b)=>Math.atan2(dot(vertices[a],up),dot(vertices[a],right))-Math.atan2(dot(vertices[b],up),dot(vertices[b],right)));
    return {normal,indices,up,right};
  });
  return {vertices,faces};
}

export function faceOrientation(face) {
  // A rotation matrix placing this face directly toward the viewer.
  return [face.right,face.up,face.normal];
}
export const transform = (matrix, point) => matrix.map(row=>dot(row,point));
export function rotation(x,y,z) {
  const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
  return [[cz*cy,cz*sy*sx-sz*cx,cz*sy*cx+sz*sx],[sz*cy,sz*sy*sx+cz*cx,sz*sy*cx-cz*sx],[-sy,cy*sx,cy*cx]];
}
export const multiply = (a,b) => a.map(row=>[0,1,2].map(i=>dot(row,b.map(r=>r[i]))));
