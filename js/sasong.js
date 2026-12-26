/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Vad som står eller blommar i Stockholm, månad för månad.
// trad: b=blom k=kal l=löv h=höst u=utslag s=sensommar, de första höstlöven. kvar: några träd har fått behålla en del av höstlöven. Blommor: [namn, kronblad, färg, mitt, höjd, storlek]
const lingon=['Lingonris',0,0xb3202a,0,.1,.03],ljung=['Ljung',-1,0xb06aa5,0,.2,.035];
export const SASONG=[
 {gras:0x7b7a55,korsbar:'k',lonn:'k',bjork:'k',strand:['Kaveldun','kaveldun'],smatt:lingon,is:1},
 {gras:0x7d7a55,korsbar:'k',lonn:'k',bjork:'k',strand:['Kaveldun','kaveldun'],smatt:['Snödroppe',3,0xffffff,0xdfe8c0,.13,.05],is:1},
 {gras:0x7f8052,korsbar:'k',lonn:'k',bjork:'k',strand:['Kaveldun','kaveldun'],smatt:['Krokus',6,0x8a6cc4,0xf0a020,.11,.06]},
 {gras:0x72884a,korsbar:'b',lonn:'u',bjork:'u',strand:['Kabbleka','lag',0xf5c518],smatt:['Blåsippa',7,0x6678d8,0xf4f2ff,.11,.055]},
 {gras:0x5f8a3c,korsbar:'l',lonn:'l',bjork:'l',strand:['Kabbleka','lag',0xf5c518],smatt:['Vitsippa',6,0xffffff,0xf2d24a,.15,.06],azalea:0xe0609a,nack:1},
 {gras:0x557f36,korsbar:'l',lonn:'l',bjork:'l',strand:['Strandiris','iris',0x5d55b8],smatt:['Styvmorsviol',5,0x7a50b0,0xf5d040,.13,.055],azalea:0xd84c7c,nack:1},
 {gras:0x597d38,korsbar:'l',lonn:'l',bjork:'l',strand:['Japansk iris','iris',0x7b3fa0],smatt:['Rödklöver',-1,0xc0557f,0,.17,.045],nack:1},
 {gras:0x667c3c,korsbar:'l',lonn:'l',bjork:'l',strand:['Fackelblomster','spira',0xb0409a],smatt:ljung,nack:1},
 {gras:0x707c3d,korsbar:'s',lonn:'s',bjork:'s',strand:['Kaveldun','kaveldun'],smatt:ljung,nack:1,lov:.12},
 {gras:0x76803f,korsbar:'h',lonn:'h',bjork:'h',strand:['Kaveldun','kaveldun'],smatt:['Höstanemon',5,0xeec0d0,0xe8c040,.3,.075],lov:1},
 {gras:0x7a784a,korsbar:'k',lonn:'k',bjork:'k',strand:['Kaveldun','kaveldun'],smatt:lingon,lov:1,kvar:1},
 {gras:0x74744e,korsbar:'k',lonn:'k',bjork:'k',strand:['Kaveldun','kaveldun'],smatt:lingon},
];
