// @ts-check
/**
 * Posiciones: atributos iniciales, ataques iniciales, mecánica propia y las 2 ramas.
 * @typedef {import('../types').Position} Position
 * @typedef {import('../types').Plan} Plan
 */
/** Tamaño de cada posición (1 base … 5 pívot). @type {Record<string, number>} */
export const SIZE={'Base':1,'Escolta':2,'Alero':3,'Ala-pívot':4,'Pívot':5};
/** @type {Record<string, Position>} */
export const POS={
 'Base':{attr:{tiro:58,pase:62,fin:48,fis:48,def:50},eq:['pen','pnr','t3','pull'],mech:'Tiro tras bote y pase: tus asistencias potencian tu siguiente ataque.',
   br:[['Director','Asistencias y potenciar ataques: pick and roll con lectura, pase sin mirar.'],['Anotador','Anotar tú: step-back de 3, eurostep.']]},
 'Escolta':{attr:{tiro:62,pase:50,fin:48,fis:50,def:58},eq:['off3','cas','mids','pens'],mech:'Tirador y defensor: bajas el acierto del ataque firma de la estrella rival (−6 %).',
   br:[['Francotirador','Triple desde muy lejos, triple en transición.'],['Especialista defensivo','Contraataque tras robo, triple de esquina; el ataque firma rival pierde otro −6 % y el rival pierde más balones.']]},
 'Alero':{attr:{tiro:56,pase:52,fin:56,fis:54,def:54},eq:['pena','t3a','cut','iso'],mech:'Versatilidad: si alternas un ataque de dentro y uno de fuera, el siguiente gana +6 %.',
   br:[['Slasher','Más aro y faltas: penetración con contacto, eurostep.'],['3&D','Triple y defensa: triple tras pase extra, contraataque por banda; el ataque firma rival pierde −4 %.']]},
 'Ala-pívot':{attr:{tiro:56,pase:58,fin:46,fis:58,def:52},eq:['pop4','mid4','hpost','roll4'],mech:'Rebote defensivo para correr: cada rebote tuyo da +8 % a tu siguiente ataque.',
   br:[['Stretch','Tiro: triple liberado, triple sobre bote.'],['Point forward','Pase: pase sin mirar, dirigir el contraataque.']]},
 'Pívot':{attr:{tiro:44,pase:50,fin:60,fis:62,def:55},eq:['post','roll','hook','mid5'],mech:'Rebote ofensivo: muchas más segundas oportunidades cuando fallas.',
   br:[['Dominador','Físico y aro: mate, juego de fuerza.'],['Moderno','Poste que piensa: cara al aro, pase desde el poste.']]}};

/** @type {Record<import('../types').AttrKey, string>} */
export const ANAMES={tiro:'Tiro',pase:'Pase',fin:'Finalización',fis:'Físico',def:'Defensa'};
export const ATTR_KEYS=/** @type {import('../types').AttrKey[]} */(['tiro','pase','fin','fis','def']);

// Defensas
/** @type {Record<Plan, string>} */
export const PLANS={ind:'Individual',zona:'Zona',pres:'Presión'};
/** @type {Record<Plan, string>} */
export const PLAN_TXT={ind:'Pesa más tu duelo con la estrella. Sin efectos especiales.',zona:'Baja su acierto cerca del aro, pero sube en triples.',pres:'Fuerza más pérdidas; si la supera, acierta más. Te desgasta para el 4º cuarto.'};
