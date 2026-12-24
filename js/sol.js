/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Solens läge över Årsta. y uppåt, trädgården ses mot norr (-z), öster är +x.
const LAT=59.30,LON=18.05,r=Math.PI/180;
export function sol(d){
  const n=d/864e5-10957.5,L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*r;
  const l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r;
  const dek=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l));
  const H=((280.46062+360.98564737*n+LON)*r-ra);
  const hojd=Math.asin(Math.sin(LAT*r)*Math.sin(dek)+Math.cos(LAT*r)*Math.cos(dek)*Math.cos(H));
  const az=Math.atan2(-Math.sin(H),Math.tan(dek)*Math.cos(LAT*r)-Math.sin(LAT*r)*Math.cos(H));
  return{hojd:hojd/r,x:Math.sin(az)*Math.cos(hojd),y:Math.sin(hojd),z:-Math.cos(az)*Math.cos(hojd)};
}
