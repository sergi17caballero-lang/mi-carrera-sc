// @ts-check
/**
 * Catálogo de ataques.
 * p = acierto base (%), pts = valor, usos = usos por partido, to = % de pérdida, foul = % de falta.
 * zona/pres = ajuste contra esas defensas. sz = hacia dónde ataca (−1 aro … +1 triple): decide el emparejamiento por tamaño.
 * mm = familia de lectura (si repites la familia, la defensa te lo espera).
 * req = [atributo, mínimo] para desbloquear; br = rama a la que pertenece (base y pívot no tienen: van por el árbol, src/data/tree.js).
 * @typedef {import('../types').Attack} Attack
 */
/** @type {Attack[]} */
export const ATK=[
 {id:'pen',good:'small',bad:'big',pos:'Base',sz:-1,name:'Penetración',attr:'fin',p:56,pts:2,usos:8,to:7,foul:14,zona:-10,pres:0,desc:'Ataque al aro; provoca faltas. Sufre contra zona y grandes.'},
 {id:'pnr',good:'def',bad:'fis',pos:'Base',sz:-0.25,name:'Pick and roll',attr:'pf',p:60,pts:2,usos:6,to:6,foul:8,zona:-4,pres:-2,split:true,desc:'A veces finalizas, a veces asistes (+8 % al siguiente ataque).'},
 {id:'t3',good:'big',bad:'small',pos:'Base',sz:1,name:'Triple tras bote',attr:'tiro',p:35,pts:3,usos:6,to:4,foul:2,zona:6,pres:-3,desc:'3 puntos. Mejor contra zona y contra grandes.'},
 {id:'pull',good:'fis',bad:'def',pos:'Base',sz:.5,name:'Media tras bote',attr:'tiro',p:44,pts:2,usos:6,to:3,foul:3,zona:4,pres:-1,desc:'Tiro de media distancia tras bote: castiga la zona y a los grandes que no salen.'},
 {id:'pnrl',good:'def',bad:'small',pos:'Base',sz:-0.25,name:'Pick and roll con lectura',attr:'pf',p:60,pts:2,usos:6,to:5,foul:8,zona:-3,pres:-1,read:true,mm:'pnr',req:['pase',65],desc:'Tú decides: pasar al que continúa o finalizar.'},
 {id:'nolook',good:'def',bad:'small',pos:'Base',sz:0,name:'Pase sin mirar',attr:'pase',p:64,pts:2,usos:4,to:15,foul:4,zona:-4,pres:4,pass:true,req:['pase',72],desc:'Mucho acierto y asistencia segura, pero más riesgo de pérdida.'},
 {id:'sb3',good:'big',bad:'def',pos:'Base',sz:1,name:'Step-back de 3',attr:'tiro',p:34,pts:3,usos:4,to:4,foul:3,zona:6,pres:-2,mm:'t3',big:4,req:['tiro',62],desc:'Triple que castiga todavía más a los grandes.'},
 {id:'euro',good:'fis',bad:'big',pos:'Base',sz:-0.5,name:'Eurostep',attr:'fin',p:54,pts:2,usos:6,to:6,foul:16,zona:-4,pres:0,mm:'pen',mmHalf:true,req:['fin',60],desc:'Penetración que la zona y los grandes penalizan menos.'},
 {id:'cross',good:'def',bad:'fis',pos:'Base',sz:-0.5,name:'Parar y cruzar pierna',attr:'fin',p:52,pts:2,usos:6,to:5,foul:12,zona:-4,pres:0,req:['fin',52],desc:'Finta de tiro, el defensor salta, cruzas y bandeja. Engaña a los que saltan a todo; los físicos aguantan el choque.'},
 {id:'scr3',good:'big',bad:'fis',pos:'Base',sz:1,name:'Tiro tras bloqueo',attr:'tiro',p:36,pts:3,usos:4,to:3,foul:2,zona:6,pres:-2,req:['tiro',60],desc:'Tu pívot te bloquea y tiras de 3 sin bote. El grande rival se queda atrás; los físicos pasan el bloqueo y te llegan.'},
 {id:'post',good:'small',bad:'fis',pos:'Pívot',sz:-1,name:'Poste bajo',attr:'fin',p:46,pts:2,usos:8,to:6,foul:16,zona:-8,pres:0,desc:'Juego de espaldas; provoca faltas. Brilla contra pequeños, sufre contra la zona.'},
 {id:'roll',good:'fis',bad:'def',pos:'Pívot',sz:-.5,name:'Continuación',attr:'ff',p:54,pts:2,usos:6,to:5,foul:12,zona:-6,pres:-2,desc:'Bloqueas y continúas hacia el aro tras el pase del base.'},
 {id:'hook',good:'def',bad:'fis',pos:'Pívot',sz:-.25,name:'Gancho',attr:'fin',p:47,pts:2,usos:6,to:3,foul:6,zona:-2,pres:0,desc:'Tiro por encima de la defensa; la zona casi no lo frena.'},
 {id:'mid5',good:'fis',bad:'small',pos:'Pívot',sz:.5,name:'Tiro de media',attr:'tiro',p:40,pts:2,usos:6,to:2,foul:2,zona:4,pres:0,desc:'Castiga a la zona y a los pívots que no salen a defender.'},
 {id:'dunk',good:'small',bad:'def',pos:'Pívot',sz:-.75,name:'Mate',attr:'ff',p:62,pts:2,usos:4,to:7,foul:20,zona:-8,pres:0,mm:'roll',req:['fis',64],desc:'Mucho acierto y muchas faltas; sufre contra la zona.'},
 {id:'power',good:'small',bad:'fis',pos:'Pívot',sz:-1,name:'Juego de fuerza',attr:'fis',p:50,pts:2,usos:6,to:6,foul:28,zona:-6,pres:0,mm:'post',req:['fin',66],desc:'Buscas el contacto: muchísimos 2+1 y tiros libres.'},
 {id:'face',good:'fis',bad:'def',pos:'Pívot',sz:-.25,name:'Cara al aro',attr:'tf',p:50,pts:2,usos:6,to:4,foul:10,zona:-3,pres:0,mm:'post',req:['tiro',52],desc:'Desde el poste, te giras: tiro o bote según te defiendan.'},
 {id:'hpass',good:'def',bad:'small',pos:'Pívot',sz:0,name:'Pase desde el poste',attr:'pase',p:60,pts:2,usos:4,to:12,foul:3,zona:2,pres:2,pass:true,req:['pase',58],desc:'Doblan sobre ti y encuentras al tirador: asistencia y +8 % al siguiente ataque.'},
 {id:'spin',good:'fis',bad:'def',pos:'Pívot',sz:-1,name:'Reverso',attr:'fin',p:50,pts:2,usos:6,to:5,foul:12,zona:-6,pres:0,mm:'post',req:['fin',62],desc:'De espaldas, el defensor se apoya y giras hacia el otro lado. Castiga a los físicos; los listos lo leen.'},
 {id:'tip',good:'small',bad:'fis',pos:'Pívot',sz:-1,name:'Palmeo',attr:'fis',p:56,pts:2,usos:4,to:3,foul:14,zona:-4,pres:0,req:['fis',66],desc:'Atacas el rebote del fallo y la empujas dentro. Los pequeños no llegan arriba; los físicos te sacan del rebote.'},
 {id:'off3',pos:'Escolta',sz:1,name:'Triple tras indirecto',attr:'tiro',p:36,pts:3,usos:6,to:3,foul:2,zona:5,pres:-2,desc:'Sales de un bloqueo indirecto y tiras sin bote.'},
 {id:'cas',pos:'Escolta',sz:1,name:'Catch and shoot',attr:'tiro',p:37,pts:3,usos:6,to:2,foul:1,zona:8,pres:-4,desc:'Recibes y tiras: letal contra la zona, sufre contra la presión.'},
 {id:'mids',pos:'Escolta',sz:.5,name:'Tiro de media',attr:'tiro',p:42,pts:2,usos:6,to:2,foul:3,zona:3,pres:0,desc:'Tiro seguro de dos.'},
 {id:'pens',pos:'Escolta',sz:-1,name:'Penetración',attr:'fin',p:49,pts:2,usos:6,to:7,foul:12,zona:-10,pres:0,desc:'Cuando te tapan el tiro, atacas el aro.'},
 {id:'deep',pos:'Escolta',sz:1,name:'Triple desde muy lejos',attr:'tiro',p:31,pts:3,usos:4,to:2,foul:1,zona:4,pres:-2,mm:'off3',req:['tiro',66],br:'Francotirador',desc:'Casi imposible de defender: la defensa apenas lo frena.'},
 {id:'tr3',pos:'Escolta',sz:1,name:'Triple en transición',attr:'tiro',p:38,pts:3,usos:4,to:4,foul:1,zona:6,pres:2,req:['tiro',64],br:'Francotirador',desc:'Triple en carrera antes de que la defensa se coloque.'},
 {id:'stealfb',pos:'Escolta',sz:-.5,name:'Contraataque tras robo',attr:'def',p:66,pts:2,usos:4,to:5,foul:10,zona:0,pres:4,req:['def',62],br:'Especialista defensivo',desc:'Robas y corres: canasta fácil.'},
 {id:'c3e',pos:'Escolta',sz:1,name:'Triple de esquina',attr:'tiro',p:38,pts:3,usos:4,to:2,foul:1,zona:8,pres:-2,mm:'cas',req:['def',66],br:'Especialista defensivo',desc:'Defiendes y esperas en la esquina el triple liberado.'},
 {id:'pena',pos:'Alero',sz:-1,name:'Penetración',attr:'fin',p:51,pts:2,usos:8,to:6,foul:14,zona:-10,pres:0,desc:'Ataque al aro desde el ala.'},
 {id:'t3a',pos:'Alero',sz:1,name:'Triple',attr:'tiro',p:34,pts:3,usos:6,to:3,foul:2,zona:6,pres:-3,desc:'Triple desde el ala.'},
 {id:'cut',pos:'Alero',sz:-.5,name:'Corte sin balón',attr:'fin',p:57,pts:2,usos:6,to:7,foul:8,zona:-6,pres:4,desc:'Cortas a la espalda de la defensa: castiga la presión.'},
 {id:'iso',pos:'Alero',sz:0,name:'Aclarado 1c1',attr:'tf',p:46,pts:2,usos:6,to:5,foul:10,zona:-2,pres:0,desc:'Te aclaran el lado y decides tú: tiro o penetración.'},
 {id:'drive2',pos:'Alero',sz:-1,name:'Penetración con contacto',attr:'fin',p:52,pts:2,usos:6,to:6,foul:24,zona:-8,pres:0,mm:'pena',req:['fin',64],br:'Slasher',desc:'Buscas el contacto: muchos 2+1.'},
 {id:'euroa',pos:'Alero',sz:-.5,name:'Eurostep',attr:'fin',p:55,pts:2,usos:6,to:6,foul:14,zona:-4,pres:0,mm:'pena',req:['fin',68],br:'Slasher',desc:'Penetración que la zona y los grandes penalizan menos.'},
 {id:'xp3',pos:'Alero',sz:1,name:'Triple tras pase extra',attr:'tiro',p:38,pts:3,usos:4,to:3,foul:1,zona:8,pres:-2,mm:'t3a',req:['tiro',62],br:'3&D',desc:'El balón circula y te llega liberado.'},
 {id:'wfb',pos:'Alero',sz:-.5,name:'Contraataque por banda',attr:'def',p:62,pts:2,usos:4,to:5,foul:10,zona:0,pres:4,req:['def',62],br:'3&D',desc:'Defiendes, recuperas y corres por la banda.'},
 {id:'pop4',pos:'Ala-pívot',sz:1,name:'Pick and pop de 3',attr:'tiro',p:32,pts:3,usos:6,to:3,foul:1,zona:6,pres:-2,desc:'Bloqueas y te abres al triple.'},
 {id:'mid4',pos:'Ala-pívot',sz:.5,name:'Tiro de media',attr:'tiro',p:42,pts:2,usos:6,to:2,foul:2,zona:4,pres:0,desc:'Tiro de media desde el codo.'},
 {id:'hpost',pos:'Ala-pívot',sz:0,name:'Pase desde el poste alto',attr:'pase',p:60,pts:2,usos:6,to:10,foul:2,zona:3,pres:2,pass:true,desc:'Recibes arriba y encuentras al cortador: asistencia y +8 % al siguiente ataque.'},
 {id:'roll4',pos:'Ala-pívot',sz:-.5,name:'Continuación',attr:'ff',p:53,pts:2,usos:6,to:5,foul:10,zona:-6,pres:-2,desc:'Cuando te tapan el tiro, continúas hacia el aro.'},
 {id:'c34',pos:'Ala-pívot',sz:1,name:'Triple liberado',attr:'tiro',p:37,pts:3,usos:4,to:2,foul:1,zona:8,pres:-2,mm:'pop4',req:['tiro',62],br:'Stretch',desc:'Te dejan solo por defender el aro: castígalo.'},
 {id:'pb34',pos:'Ala-pívot',sz:1,name:'Triple sobre bote',attr:'tiro',p:31,pts:3,usos:4,to:4,foul:2,zona:5,pres:-3,req:['tiro',66],br:'Stretch',desc:'Un grande que bota y tira: los pívots no llegan.'},
 {id:'nl4',pos:'Ala-pívot',sz:0,name:'Pase sin mirar',attr:'pase',p:64,pts:2,usos:4,to:15,foul:2,zona:-2,pres:4,pass:true,mm:'hpost',req:['pase',66],br:'Point forward',desc:'Mucho acierto y asistencia segura, pero más riesgo de pérdida.'},
 {id:'pfb',pos:'Ala-pívot',sz:-.5,name:'Dirigir el contraataque',attr:'pase',p:62,pts:2,usos:4,to:8,foul:6,zona:0,pres:4,pass:true,req:['pase',64],br:'Point forward',desc:'Coges el rebote y subes tú el balón: asistencia en carrera.'},
 {id:'bas',sz:.5,name:'Tiro básico',attr:'tiro',p:40,pts:2,usos:Infinity,to:3,foul:3,zona:2,pres:0,mm:'bas'}
];

/** @param {string} id */
export const findAtk=id=>{const a=ATK.find(x=>x.id===id);if(!a)throw new Error(`Ataque desconocido: ${id}`);return a};
