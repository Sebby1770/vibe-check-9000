// The generator banks frame the walk from the yard door to the Seam.
// These local footprints also drive collisions in openworld/layout.js.
export const banks = [-13,-1].flatMap(x=>[-1,1].map(side=>({x,z:side*8.65,w:4.72,d:3.18})));
