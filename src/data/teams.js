// @ts-check
/**
 * Equipos rivales por categoría y la escalera de ligas.
 * Para añadir o cambiar un equipo, edita solo este archivo.
 * Atributos de equipo (tiro, pase, fin, fis, def) de 0 a 100; ritmo de 1 a 5.
 * plan: probabilidad de cada defensa rival por cuarto (suma 1).
 * short: nombre corto para el mapa de la temporada.
 * star: la estrella, tu rival directo. firma = su ataque especial.
 * @typedef {import('../types').Team} Team
 * @typedef {import('../types').League} League
 */
/** @type {Team[]} */
export const TEAMS3FEB=[
 {id:'tgn',col:['#c62f2f','#fff'],sn:15,name:'CB Tarragona',short:'Tarragona',style:'Muy completo, gran 1c1. Flojo en defensa.',tiro:70,pase:65,fin:70,fis:70,def:50,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Loras',pos:'Pívot',fis:72,def:50,firma:'Pick and pop',pts:3,p:46,near:false,usos:2,ppg:18},tip:'Loras: pívot tirador y muy físico.'},
 {id:'mat',col:['#1d3f94','#ffd23f'],sn:10,name:'Mataró',short:'Mataró',style:'Triplistas y físicos, muy poco defensivos.',tiro:72,pase:50,fin:60,fis:70,def:40,ritmo:4,plan:{ind:.6,zona:.1,pres:.3},
  star:{name:'Joanola',pos:'Alero',fis:58,def:48,firma:'Ataque al aro',pts:2,p:62,near:true,usos:2,ppg:20},tip:'Joanola: finalizador de élite.'},
 {id:'inc',col:['#2b2b2e','#ff8a3d'],sn:33,name:'Inca',short:'Inca',style:'Juegan muy rápido: muchas posesiones y mucho triple.',tiro:68,pase:55,fin:55,fis:60,def:50,ritmo:5,plan:{ind:.3,zona:.2,pres:.5},
  star:{name:'Víctor Serrano',pos:'Pívot',fis:66,def:68,firma:'Dominio del rebote',pts:2,p:52,near:true,usos:2,reb:15,ppg:15},tip:'Víctor Serrano: pívot enorme, domina el rebote.'},
 {id:'mol',col:['#1f7a4d','#fff'],sn:21,name:'Mollet',short:'Mollet',style:'Muy táctico, muchos pases, muy poco físico.',tiro:55,pase:75,fin:60,fis:40,def:60,ritmo:3,plan:{ind:.3,zona:.5,pres:.2},
  star:{name:'Soto',pos:'Pívot',fis:45,def:64,firma:'Poste creador',pts:2,p:58,near:true,usos:2,creator:true,ppg:16},tip:'Soto: pasa muy bien desde el poste y finaliza fuerte.'},
 {id:'esp',col:['#6b2fa0','#fff'],sn:30,name:'Esparreguera',short:'Esparreguera',style:'No defienden, corren mucho, tiran mal pero finalizan y son físicos.',tiro:45,pase:50,fin:68,fis:70,def:35,ritmo:5,plan:{ind:.3,zona:.1,pres:.6},
  star:{name:'Víctor Castellón',pos:'Base',fis:50,def:45,firma:'Triple lejano',pts:3,p:48,near:false,usos:2,hard:true,ppg:22},tip:'Víctor Castellón: tirador de 3 estilo Curry. Duelo de bases.'}
];
/** @type {Team[]} */
export const TEAMS2FEB=[
 {id:'ben',col:['#d71920','#fff'],sn:1,name:'Intermáquinas Benicarló',short:'Benicarló',style:'Líder del grupo B: equipo coral, sin un anotador dominante.',tiro:72,pase:74,fin:70,fis:70,def:70,ritmo:4,plan:{ind:.5,zona:.3,pres:.2},
  star:{name:'David Orrit',pos:'Base',fis:52,def:64,firma:'Dirección de juego',pts:2,p:56,near:false,usos:2,ppg:11.6},tip:'David Orrit: base que reparte juego; el peligro es todo el equipo.'},
 {id:'sab',col:['#00843d','#fff'],sn:5,name:'Class Bàsquet Sant Antoni',short:'Sant Antoni',style:'La mejor defensa del grupo: unos 66 puntos encajados por partido.',tiro:70,pase:66,fin:70,fis:72,def:78,ritmo:3,plan:{ind:.6,zona:.2,pres:.2},
  star:{name:'Kai Johnson',pos:'Escolta',fis:64,def:70,firma:'Aislamiento',pts:2,p:57,near:false,usos:2,ppg:19},tip:'Kai Johnson: escolta anotador, unos 19 puntos por partido.'},
 {id:'zar',col:['#1b3f8b','#fff'],sn:4,name:'CB Zaragoza',short:'Zaragoza',style:'Ataque potente: unos 82 puntos por partido.',tiro:72,pase:68,fin:72,fis:68,def:64,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Japhet Medor',pos:'Base',fis:68,def:50,firma:'Ataque al aro',pts:2,p:60,near:true,usos:2,ppg:19.8},tip:'Japhet Medor: base anotador, máximo anotador del grupo (unos 20 puntos).'},
 {id:'hue',col:['#c8102e','#ffd100'],sn:1,name:'Lobe Huesca La Magia',short:'Huesca',style:'El más anotador del grupo (unos 89 puntos), pero encaja mucho. Partidos rápidos.',tiro:74,pase:64,fin:72,fis:66,def:56,ritmo:5,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'Zion Williams',pos:'Escolta',fis:55,def:48,firma:'Triple en transición',pts:3,p:45,near:false,usos:2,ppg:16.9},tip:'Zion Williams: escolta anotador, unos 17 puntos por partido.'},
 {id:'pra',col:['#0055a5','#fff'],sn:10,name:'TQ-CB Prat',short:'Prat',style:'Equilibrado y con mucho tamaño interior (varios jugadores de más de 2,05).',tiro:66,pase:66,fin:72,fis:76,def:68,ritmo:4,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Adrià Amabilino',pos:'Ala-pívot',fis:72,def:62,firma:'Juego interior',pts:2,p:56,near:true,usos:2,ppg:11.5},tip:'Adrià Amabilino: ala-pívot, máximo anotador del Prat.'}
];
/** @type {Team[]} */
export const TEAMS1FEB=[
 {id:'ali',col:['#003da5','#fff'],sn:'31',name:'HLA Alicante',short:'Alicante',style:'Líder de 1ª FEB (8–1): mucho acierto exterior.',tiro:78,pase:74,fin:74,fis:74,def:74,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Macio Teague',pos:'Escolta',fis:66,def:78,firma:'Triple tras bote',pts:3,p:44,near:false,usos:2,ppg:17.3},tip:'Macio Teague: escolta, máximo anotador del equipo (17,3 ppp).'},
 {id:'pal',col:['#6b2d8f','#fff'],sn:'11',name:'Iberolea Palencia',short:'Palencia',style:'8–1: defensa sólida y juego exterior.',tiro:75,pase:72,fin:72,fis:74,def:78,ritmo:4,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Spencer Littleson',pos:'Escolta',fis:70,def:64,firma:'Catch and shoot',pts:3,p:45,near:false,usos:2,ppg:15.7},tip:'Spencer Littleson: escolta tirador (15,7 ppp).'},
 {id:'gca',col:['#ffd100','#1d4f91'],sn:'3',name:'Cajasiete Gran Canaria',short:'Gran Canaria',style:'7–2: el ataque con más diferencia de puntos de la liga.',tiro:74,pase:76,fin:76,fis:74,def:74,ritmo:5,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'Marques Townes',pos:'Escolta',fis:80,def:72,firma:'Penetración y media',pts:2,p:55,near:false,usos:2,ppg:12.4},tip:'Marques Townes: escolta, máximo anotador de un equipo muy coral.'},
 {id:'est',col:['#00a0e1','#fff'],sn:'51',name:'Movistar Estudiantes',short:'Estudiantes',style:'7–2: equipo físico y agresivo.',tiro:72,pase:72,fin:76,fis:78,def:74,ritmo:4,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'Omar Silverio',pos:'Escolta',fis:84,def:66,firma:'Ataque al aro',pts:2,p:58,near:true,usos:2,ppg:14.9},tip:'Omar Silverio: escolta anotador (14,9 ppp).'},
 {id:'can',col:['#00573f','#fff'],sn:'',name:'Grupo Alega Cantabria',short:'Cantabria',style:'7–2: equilibrado, gana partidos ajustados.',tiro:74,pase:74,fin:74,fis:74,def:74,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Kyler Jenkins',pos:'Escolta',fis:70,def:80,firma:'Tiro tras bote',pts:2,p:54,near:false,usos:2,ppg:15.3},tip:'Kyler Jenkins: escolta, máximo anotador del equipo (15,3 ppp).'}
];
/** @type {Team[]} */
export const TEAMSACB=[
 {id:'rma',col:['#fff','#6b2d8f'],sn:'',name:'Real Madrid',short:'Real Madrid',style:'Líder invicto de la ACB (9–0).',tiro:84,pase:82,fin:84,fis:84,def:84,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Timothé Luwawu-Cabarrot',pos:'Alero',fis:86,def:84,firma:'Triple',pts:3,p:45,near:false,usos:2,ppg:13.7},tip:'Luwawu-Cabarrot: alero tirador, máximo anotador del Madrid en la ACB.'},
 {id:'vbc',col:['#ef7d00','#111'],sn:'',name:'Valencia Basket',short:'Valencia',style:'7–2: el ataque más anotador (unos 104 puntos por partido).',tiro:84,pase:84,fin:82,fis:80,def:78,ritmo:5,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'TJ Shorts',pos:'Base',fis:74,def:72,firma:'Penetración y asistencia',pts:2,p:58,near:true,usos:2,ppg:15.7},tip:'TJ Shorts: base, anota y reparte (≈15,7 puntos y 5,7 asistencias).'},
 {id:'llt',col:['#ffd100','#1d4f91'],sn:'',name:'La Laguna Tenerife',short:'Tenerife',style:'7–2: la mejor defensa de la zona alta.',tiro:82,pase:82,fin:78,fis:78,def:84,ritmo:3,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Kyle Guy',pos:'Escolta',fis:72,def:70,firma:'Triple tras bloqueo',pts:3,p:46,near:false,usos:2,ppg:16.0},tip:'Kyle Guy: escolta tirador (≈16 puntos).'},
 {id:'bar',col:['#a50044','#ffd100'],sn:'',name:'Barça',short:'Barça',style:'6–3: muy fuerte en casa (5–0).',tiro:80,pase:82,fin:80,fis:84,def:80,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Tyrese Martin',pos:'Alero',fis:90,def:80,firma:'Ataque al aro en transición',pts:2,p:58,near:true,usos:2,ppg:10.9},tip:'Tyrese Martin: alero, máximo anotador y reboteador del Barça.'},
 {id:'caz',col:['#c8102e','#fff'],sn:'',name:'Casademont Zaragoza',short:'Zaragoza',style:'6–3: sólido en defensa.',tiro:80,pase:78,fin:78,fis:80,def:82,ritmo:4,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Justin Jaworski',pos:'Escolta',fis:82,def:80,firma:'Triple',pts:3,p:45,near:false,usos:2,ppg:13.7},tip:'Justin Jaworski: escolta tirador (≈13,7 puntos).'}
];
/** @type {Team[]} */
export const TEAMSEURO=[
 {id:'oly',col:['#c8102e','#fff'],sn:'14',name:'Olympiacos',short:'Olympiacos',style:'Líder de la Euroliga (11–3).',tiro:88,pase:86,fin:88,fis:88,def:88,ritmo:3,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Sasha Vezenkov',pos:'Ala-pívot',def:84,firma:'Tiro desde el poste alto',pts:2,p:60,near:false,usos:2,ppg:20.2},tip:'Sasha Vezenkov: ala-pívot, máximo anotador del Olympiacos (20,2 ppp).'},
 {id:'pao',col:['#007a3d','#fff'],sn:'',name:'Panathinaikos',short:'Panathinaikos',style:'10–4: talento exterior.',tiro:88,pase:84,fin:86,fis:86,def:86,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Kendrick Nunn',pos:'Escolta',def:82,firma:'Tiro tras bote',pts:2,p:58,near:false,usos:2,ppg:19.0},tip:'Kendrick Nunn: escolta anotador (19 ppp).'},
 {id:'vbe',col:['#ef7d00','#111'],sn:'',name:'Valencia Basket (Euroliga)',short:'Valencia',style:'10–4: el ataque más anotador de la historia de la Euroliga.',tiro:88,pase:88,fin:86,fis:84,def:82,ritmo:5,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'TJ Shorts',pos:'Base',def:80,firma:'Penetración y asistencia',pts:2,p:58,near:true,usos:2,ppg:16.4},tip:'TJ Shorts: base, líder en asistencias (5,9).'},
 {id:'fen',col:['#002d62','#ffed00'],sn:'',name:'Fenerbahçe',short:'Fenerbahçe',style:'9–5: defensa muy dura y reparto de anotación.',tiro:84,pase:84,fin:86,fis:88,def:90,ritmo:3,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Talen Horton-Tucker',pos:'Alero',def:84,firma:'Aclarado 1c1',pts:2,p:55,near:false,usos:2,ppg:13.2},tip:'Talen Horton-Tucker: alero, máximo anotador de un equipo muy coral.'},
 {id:'rme',col:['#fff','#6b2d8f'],sn:'',name:'Real Madrid (Euroliga)',short:'Real Madrid',style:'8–6: profundidad de plantilla.',tiro:86,pase:86,fin:86,fis:88,def:86,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Théo Maledon',pos:'Base',def:82,firma:'Penetración con falta',pts:2,p:57,near:true,usos:2,ppg:16.8},tip:'Théo Maledon: base anotador (16,8 puntos y 4,9 asistencias).'}
];
/** @type {Team[]} */
export const TEAMSNBA=[
 {id:'sas',col:['#111','#c4ced4'],sn:'1',name:'San Antonio Spurs',short:'Spurs',style:'15–3: dominio interior.',tiro:90,pase:90,fin:94,fis:94,def:94,ritmo:4,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Victor Wembanyama',pos:'Pívot',def:98,firma:'Imparable',pts:2,p:64,near:true,usos:2,hard:true,ppg:29.9},tip:'Victor Wembanyama: pívot, 29,9 puntos y 12,3 rebotes.'},
 {id:'lal',col:['#552583','#fdb927'],sn:'77',name:'Los Angeles Lakers',short:'Lakers',style:'15–3: ataque construido alrededor de su estrella.',tiro:94,pase:94,fin:90,fis:88,def:86,ritmo:4,plan:{ind:.5,zona:.2,pres:.3},
  star:{name:'Luka Dončić',pos:'Base',def:82,firma:'Step-back de 3',pts:3,p:48,near:false,usos:2,hard:true,ppg:37.2},tip:'Luka Dončić: base, 37,2 puntos, 6,8 rebotes y 7,7 asistencias.'},
 {id:'phi',col:['#006bb6','#fff'],sn:'0',name:'Philadelphia 76ers',short:'76ers',style:'14–4: velocidad y presión.',tiro:92,pase:90,fin:90,fis:90,def:90,ritmo:5,plan:{ind:.4,zona:.1,pres:.5},
  star:{name:'Tyrese Maxey',pos:'Base',def:86,firma:'Velocidad al aro',pts:2,p:60,near:true,usos:2,ppg:25.7},tip:'Tyrese Maxey: base, 25,7 puntos.'},
 {id:'min',col:['#0c2340','#78be20'],sn:'3',name:'Minnesota Timberwolves',short:'Wolves',style:'13–5: la defensa más física.',tiro:88,pase:88,fin:90,fis:94,def:96,ritmo:3,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Jaden McDaniels',pos:'Alero',def:94,firma:'Corte y finalización',pts:2,p:56,near:true,usos:2,ppg:18.4},tip:'Jaden McDaniels: alero defensor, máximo anotador (18,4 ppp).'},
 {id:'hou',col:['#ce1141','#fff'],sn:'28',name:'Houston Rockets',short:'Rockets',style:'13–5: juego interior y rebote.',tiro:86,pase:90,fin:92,fis:94,def:92,ritmo:4,plan:{ind:.4,zona:.4,pres:.2},
  star:{name:'Alperen Şengün',pos:'Pívot',def:88,firma:'Poste creador',pts:2,p:60,near:true,usos:2,creator:true,ppg:21.9},tip:'Alperen Şengün: pívot creador, 21,9 puntos, 9,2 rebotes y 7 asistencias.'}
];
/** @type {Record<string, League>} */
export const LEAGUES={'3feb':{name:'3ª FEB',cap:70,teams:TEAMS3FEB,next:'2feb'},'2feb':{name:'2ª FEB',cap:78,teams:TEAMS2FEB,prev:'3feb',next:'1feb'},
 '1feb':{name:'1ª FEB',cap:84,teams:TEAMS1FEB,prev:'2feb',next:'acb'},'acb':{name:'ACB',cap:90,teams:TEAMSACB,prev:'1feb',next:'euro'},
 'euro':{name:'Euroliga',cap:95,teams:TEAMSEURO,prev:'acb',next:'nba'},'nba':{name:'NBA',cap:99,teams:TEAMSNBA,prev:'euro'}};
export const ALL_TEAMS=[...TEAMS3FEB,...TEAMS2FEB,...TEAMS1FEB,...TEAMSACB,...TEAMSEURO,...TEAMSNBA];
/** @param {string} id */
export const findTeam=id=>{const t=ALL_TEAMS.find(x=>x.id===id);if(!t)throw new Error(`Equipo desconocido: ${id}`);return t};

/** Liga de un equipo. @param {string} id */
export const leagueOf = id => /** @type {string} */(Object.keys(LEAGUES).find(k => LEAGUES[k].teams.some(t => t.id === id)));
