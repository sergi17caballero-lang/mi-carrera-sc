// @ts-check
/**
 * Posiciones (v7): atributos iniciales, ataques iniciales, papel en el partido (role), perfiles y textos de la guía.
 * Cada posición influye en el partido de una forma propia (role); el motor lo lee de aquí, nunca pregunta el nombre.
 * @typedef {import('../types').Position} Position
 * @typedef {import('../types').Role} Role
 * @typedef {import('../types').Plan} Plan
 */
/** Tamaño de cada posición (1 base … 5 pívot). @type {Record<string, number>} */
export const SIZE={'Base':1,'Escolta':2,'Alero':3,'Ala-pívot':4,'Pívot':5};

/** Papel por defecto: lo que hace cualquier jugador. Cada posición cambia solo lo suyo.
 * @type {Role} */
export const ROLE0 = {
  astB: 8,      // + % al siguiente ataque tras una asistencia tuya
  pressRes: 0,  // parte (0–1) de las pérdidas extra contra la presión que te ahorras
  steal: 0,     // + % de pérdidas del rival (manos rápidas)
  sigCut: 0,    // − % al ataque firma de la estrella rival
  hot: 0,       // + % por cada canasta seguida tuya (racha, máximo 3)
  vers: 0,      // + % si alternas dentro y fuera
  perim: 0,     // − % a los triples y penetraciones del rival (defensa exterior)
  oreb: 0,      // + % de rebote ofensivo tras tu fallo
  orebMine: 35, // % de esos rebotes que coges tú
  dreb: 18,     // % de rebotes defensivos que coges tú
  drebB: 0,     // + % a tu siguiente ataque tras tu rebote defensivo (salir corriendo)
  orcCut: 0,    // − % de rebote ofensivo del rival
  rimCut: 0,    // − % a los tiros del rival cerca del aro (protección del aro)
};

/** @type {Record<string, Position>} */
export const POS={
 'Base':{attr:{tiro:58,pase:62,fin:48,fis:48,def:50},eq:['pen','pnr','t3','pull'],
   mech:'Director: tus asistencias dan +12 % al siguiente ataque (los demás, +8 %), la presión casi no te roba y tus manos rápidas fuerzan más pérdidas del rival.',
   role:{astB:12,pressRes:.6,steal:3},
   w:{tiro:.22,pase:.32,fin:.18,fis:.1,def:.18},
   tag:'El que manda',
   job:'Sube el balón, decide la jugada y marca el ritmo. Que el equipo juegue mejor depende de ti.',
   key:['pase','tiro'],
   strong:['Asistencias que valen más que las de nadie','Casi no pierde balones contra la presión','Roba balones: el rival pierde más'],
   weak:['El más pequeño: los grandes le tapan cerca del aro','Poco rebote'],
   style:'Si te gusta pensar cada jugada y hacer mejores a los demás.',
   arch:[{id:'dir',name:'Director',desc:'Pase +4. Tiro −2, Finalización −2.',mod:{pase:4,tiro:-2,fin:-2}},
         {id:'eq',name:'Equilibrado',desc:'Los atributos de siempre.',mod:{}},
         {id:'anot',name:'Anotador',desc:'Tiro +4. Pase −4.',mod:{tiro:4,pase:-4}}]},
 'Escolta':{attr:{tiro:59,pase:48,fin:48,fis:50,def:55},eq:['off3','cas','mids','pens'],
   mech:'Tirador y defensor: cada canasta seguida tuya te da +4 % en la siguiente (racha, hasta +12 %), y defiendes a la estrella: su ataque firma, −6 %.',
   role:{hot:4,sigCut:6},
   w:{tiro:.32,pase:.12,fin:.18,fis:.14,def:.24},
   tag:'El tirador que defiende',
   job:'Anotar desde fuera y defender al mejor exterior rival. Cuando entras en racha, nadie te para.',
   key:['tiro','def'],
   strong:['Racha: cada canasta seguida, más acierto','Frena el ataque firma de la estrella rival','Mejor tirador de triples'],
   weak:['Pasa poco: sin asistencias, depende de su acierto','Si falla, pierde la racha'],
   style:'Si te gusta tirar, meter seguidas y ganar los duelos en defensa.',
   arch:[{id:'tir',name:'Tirador',desc:'Tiro +4. Defensa −4.',mod:{tiro:4,def:-4}},
         {id:'eq',name:'Equilibrado',desc:'Los atributos de siempre.',mod:{}},
         {id:'defe',name:'Defensor',desc:'Defensa +4. Tiro −4.',mod:{def:4,tiro:-4}}]},
 'Alero':{attr:{tiro:54,pase:50,fin:56,fis:54,def:54},eq:['pena','t3a','cut','iso'],
   mech:'Versatilidad: si alternas un ataque de dentro y uno de fuera, el siguiente gana +5 %. En defensa cierras las alas: triples y penetraciones del rival, −2 %.',
   role:{vers:5,perim:2},
   w:{tiro:.22,pase:.14,fin:.26,fis:.18,def:.2},
   tag:'El comodín',
   job:'Atacar por dentro y por fuera, y defender a cualquiera. El que más opciones tiene en cada jugada.',
   key:['fin','tiro'],
   strong:['Premio por variar: dentro, fuera, dentro…','Defiende las alas: el rival anota menos desde fuera y en penetración','Sin un punto flojo claro'],
   weak:['No destaca en nada concreto al empezar','Si repites el mismo tipo de ataque, pierdes su premio'],
   style:'Si te gusta leer al rival y cambiar de plan en cada posesión.',
   arch:[{id:'sla',name:'Slasher',desc:'Finalización +4. Tiro −4.',mod:{fin:4,tiro:-4}},
         {id:'eq',name:'Equilibrado',desc:'Los atributos de siempre.',mod:{}},
         {id:'td',name:'3&D',desc:'Tiro +2, Defensa +2. Finalización −4.',mod:{tiro:2,def:2,fin:-4}}]},
 'Ala-pívot':{attr:{tiro:54,pase:56,fin:48,fis:58,def:52},eq:['pop4','mid4','hpost','roll4'],
   mech:'Rebote para correr: coges muchos rebotes defensivos y cada uno da +8 % a tu siguiente ataque. También ayudas en el rebote de ataque.',
   role:{dreb:45,drebB:8,oreb:6},
   w:{tiro:.2,pase:.2,fin:.18,fis:.26,def:.16},
   tag:'El grande que abre la pista',
   job:'Rebotear, abrirse al tiro y pasar desde arriba. Un grande que juega como un exterior.',
   key:['fis','tiro'],
   strong:['Rebote defensivo que se convierte en ataque','Tira y pasa mejor que un pívot','Castiga a los pívots que no salen'],
   weak:['Menos fuerte que un pívot cerca del aro','Los pequeños rápidos le roban la línea de pase'],
   style:'Si te gusta ser grande pero jugar lejos del aro.',
   arch:[{id:'str',name:'Stretch',desc:'Tiro +4. Físico −4.',mod:{tiro:4,fis:-4}},
         {id:'eq',name:'Equilibrado',desc:'Los atributos de siempre.',mod:{}},
         {id:'pf',name:'Point forward',desc:'Pase +4. Finalización −4.',mod:{pase:4,fin:-4}}]},
 'Pívot':{attr:{tiro:44,pase:50,fin:59,fis:61,def:53},eq:['post','roll','hook','mid5'],
   mech:'Dueño de la zona: muchas segundas oportunidades cuando fallas, coges más de la mitad de los rebotes defensivos, el rival saca menos rebotes de ataque y tira peor cerca del aro (−4 %).',
   role:{oreb:18,orebMine:75,dreb:55,orcCut:8,rimCut:4},
   w:{tiro:.1,pase:.12,fin:.3,fis:.3,def:.18},
   tag:'El dueño de la zona',
   job:'Anotar cerca del aro, rebotear y proteger tu canasta. Todo pasa por la pintura.',
   key:['fin','fis'],
   strong:['Rebote ofensivo: falla y vuelve a intentarlo','Protege el aro: el rival anota menos cerca','Domina a los pequeños'],
   weak:['Poco tiro: le cuesta lejos del aro','Contra la zona, sus ataques sufren'],
   style:'Si te gusta el contacto, los mates y mandar debajo de los aros.',
   arch:[{id:'dom',name:'Dominador',desc:'Físico +4. Tiro −4.',mod:{fis:4,tiro:-4}},
         {id:'eq',name:'Equilibrado',desc:'Los atributos de siempre.',mod:{}},
         {id:'mod',name:'Moderno',desc:'Tiro +4. Físico −4.',mod:{tiro:4,fis:-4}}]}};

/** @type {Record<import('../types').AttrKey, string>} */
export const ANAMES={tiro:'Tiro',pase:'Pase',fin:'Finalización',fis:'Físico',def:'Defensa'};
export const ATTR_KEYS=/** @type {import('../types').AttrKey[]} */(['tiro','pase','fin','fis','def']);
/** Para qué sirve cada atributo en el partido (guía). */
export const ATTR_USE = /** @type {Record<import('../types').AttrKey, string>} */({
  tiro: 'Acierto en triples y tiros de media, y en los tiros libres.',
  pase: 'Acierto en los pases y menos pérdidas cuando el rival presiona.',
  fin: 'Acierto cerca del aro: entradas, poste, ganchos.',
  fis: 'Rebotes, mates y aguante: con poco Físico te cansas en el 4º cuarto.',
  def: 'Cuánto fallan los rivales cuando atacan, y más aún si defiendes individual.',
});

// Defensas
/** @type {Record<Plan, string>} */
export const PLANS={ind:'Individual',zona:'Zona',pres:'Presión'};
/** @type {Record<Plan, string>} */
export const PLAN_TXT={ind:'Frena a los tiradores y pesa más tu duelo con la estrella.',zona:'Frena a los que juegan dentro: baja su acierto cerca del aro, pero sube en triples.',pres:'Frena a los que pierden balones: fuerza pérdidas, pero si la superan aciertan más. Te desgasta para el 4º cuarto.'};
