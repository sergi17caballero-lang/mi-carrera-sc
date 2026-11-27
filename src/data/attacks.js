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
 {id:'pnrl',good:'def',bad:'big',pos:'Base',sz:-0.25,name:'Pick and roll con lectura',attr:'pf',p:60,pts:2,usos:6,to:5,foul:8,zona:-3,pres:-1,read:true,mm:'pnr',req:['pase',65],desc:'Tú decides: pasar al que continúa o finalizar. Un grande delante te cierra el carril.'},
 {id:'nolook',good:'def',bad:'fis',pos:'Base',sz:0,name:'Pase sin mirar',attr:'pase',p:64,pts:2,usos:4,to:15,foul:4,zona:-4,pres:4,pass:true,req:['pase',72],desc:'Mucho acierto y asistencia segura, pero más riesgo de pérdida. Los físicos rápidos cortan la línea de pase.'},
 {id:'sb3',good:'big',bad:'def',pos:'Base',sz:1,name:'Step-back de 3',attr:'tiro',p:34,pts:3,usos:4,to:4,foul:3,zona:6,pres:-2,mm:'t3',big:4,req:['tiro',62],desc:'Triple que castiga todavía más a los grandes.'},
 {id:'euro',good:'fis',bad:'big',pos:'Base',sz:-0.5,name:'Eurostep',attr:'fin',p:54,pts:2,usos:6,to:6,foul:16,zona:-4,pres:0,mm:'pen',mmHalf:true,req:['fin',60],desc:'Penetración que la zona y los grandes penalizan menos.'},
 {id:'cross',good:'def',bad:'fis',pos:'Base',sz:-0.5,name:'Parar y cruzar pierna',attr:'fin',p:52,pts:2,usos:6,to:5,foul:12,zona:-4,pres:0,req:['fin',52],desc:'Finta de tiro, el defensor salta, cruzas y bandeja. Engaña a los que saltan a todo; los físicos aguantan el choque.'},
 {id:'scr3',good:'big',bad:'fis',pos:'Base',sz:1,name:'Tiro tras bloqueo',attr:'tiro',p:36,pts:3,usos:4,to:3,foul:2,zona:6,pres:-2,req:['tiro',60],desc:'Tu pívot te bloquea y tiras de 3 sin bote. El grande rival se queda atrás; los físicos pasan el bloqueo y te llegan.'},
 // v4 · entrega 2: niveles 3–4 del árbol del base (1ª FEB y ACB)
 {id:'float',good:'big',bad:'def',pos:'Base',sz:-0.25,name:'Bombita (floater)',attr:'fin',p:58,pts:2,usos:6,to:4,foul:6,zona:2,pres:0,req:['fin',76],desc:'Tiro flotado por encima del grande que espera en la zona. Los buenos defensores te la esperan.'},
 {id:'dpen',good:'def',bad:'big',pos:'Base',sz:-1,name:'Penetración y doble paso',attr:'fin',p:58,pts:2,usos:6,to:6,foul:20,zona:-6,pres:0,mm:'pen',req:['fin',80],desc:'Atacas el aro y cambias de mano en el aire: engaña al que defiende bien la primera finta; un grande te la tapa. Muchas faltas.'},
 {id:'xover3',good:'fis',bad:'def',pos:'Base',sz:1,name:'Crossover y triple',attr:'tiro',p:37,pts:3,usos:4,to:4,foul:2,zona:4,pres:-2,req:['tiro',80],desc:'Cruce para abrir espacio y triple. El físico muerde el cruce y se queda atrás; el listo no se lo traga.'},
 {id:'fake',good:'def',bad:'big',pos:'Base',sz:0.5,name:'Tiro tras finta',attr:'tiro',p:52,pts:2,usos:6,to:3,foul:10,zona:4,pres:0,req:['tiro',86],desc:'Finta de tiro, el defensor salta, un bote y tiras de media. Los buenos defensores saltan a la finta; un grande se recupera y te tapa.'},
 {id:'bounce',good:'big',bad:'fis',pos:'Base',sz:0,name:'Pase picado en el bote',attr:'pase',p:64,pts:2,usos:4,to:10,foul:3,zona:0,pres:4,pass:true,req:['pase',80],desc:'Pase por debajo de las manos tras el bote: asistencia y +8 % al siguiente ataque. Los grandes no bajan a tiempo; los físicos rápidos lo cortan.'},
 {id:'pnre',good:'fis',bad:'big',pos:'Base',sz:-0.25,name:'Pick and roll de élite',attr:'pf',p:64,pts:2,usos:6,to:5,foul:10,zona:-2,pres:0,read:true,mm:'pnr',req:['pase',86],desc:'Lees el cambio y castigas el desajuste: pasas o finalizas tú. El físico que cambia queda fuera de sitio; un grande hace de muro.'},
 // v4 · entrega 3: élite del base (Euroliga y NBA), solo en la faceta de tu especialización.
 // Acierto: unos +8 (Euroliga) y +12 (NBA) respecto al nivel ACB de su faceta; con +3/+6 no se notaba (medido).
 {id:'spinb',good:'fis',bad:'def',pos:'Base',sz:-0.75,name:'Spin y bandeja',attr:'fin',p:70,pts:2,usos:6,to:5,foul:18,zona:-4,pres:0,req:['fin',88],desc:'Giro de 360° en plena entrada y bandeja. El físico se queda clavado en el giro; el listo lo lee y te espera.'},
 {id:'rdunk',good:'big',bad:'fis',pos:'Base',sz:-1,name:'Mate en carrera',attr:'ff',p:74,pts:2,usos:4,to:6,foul:24,zona:-6,pres:0,req:['fin',94],desc:'Arrancas desde el medio campo y machacas por encima del grande que espera. Un físico te choca en el aire.'},
 {id:'tr3e',good:'def',bad:'fis',pos:'Base',sz:1,name:'Triple en transición de élite',attr:'tiro',p:47,pts:3,usos:4,to:3,foul:1,zona:6,pres:4,req:['tiro',90],desc:'Triple en carrera antes de que la defensa se coloque: da igual lo buena que sea. Los físicos corren y llegan a puntearte.'},
 {id:'logo',good:'fis',bad:'big',pos:'Base',sz:1,name:'Triple desde el logo',attr:'tiro',p:49,pts:3,usos:4,to:3,foul:1,zona:6,pres:-2,req:['tiro',95],desc:'Tiras desde el centro de la pista. El físico que te aprieta se queda atrás; un grande de brazos largos aún llega.'},
 {id:'btb',good:'fis',bad:'def',pos:'Base',sz:0,name:'Pase por la espalda',attr:'pase',p:76,pts:2,usos:4,to:6,foul:3,zona:0,pres:4,pass:true,req:['pase',90],desc:'El físico va a por el balón y lo pasas por detrás: asistencia y +8 % al siguiente ataque. Los listos lo leen.'},
 {id:'magic',good:'big',bad:'def',pos:'Base',sz:0,name:'Asistencia imposible',attr:'pase',p:80,pts:2,usos:4,to:4,foul:3,zona:2,pres:4,pass:true,req:['pase',95],desc:'El pase que nadie ve: asistencia y +8 % al siguiente ataque. Ningún grande lo cubre; solo los mejores defensores lo intuyen.'},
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
 // v4 · entrega 2: niveles 3–4 del árbol del pívot (1ª FEB y ACB)
 {id:'turn',good:'small',bad:'def',pos:'Pívot',sz:-0.5,name:'Gancho a la media vuelta',attr:'fin',p:54,pts:2,usos:6,to:3,foul:8,zona:-2,pres:0,mm:'hook',req:['fin',80],desc:'Giras en el poste y lanzas el gancho. Contra un pequeño ves el aro por encima; un buen defensor te corta el giro.'},
 {id:'dream',good:'def',bad:'small',pos:'Pívot',sz:-1,name:'Finta en el poste (dream shake)',attr:'fin',p:58,pts:2,usos:4,to:4,foul:16,zona:-6,pres:0,mm:'post',req:['fin',86],desc:'Finta, contrafinta y aro. El buen defensor salta a la primera finta; un pequeño rápido te roba el balón.'},
 {id:'and1',good:'def',bad:'fis',pos:'Pívot',sz:-0.75,name:'Mate con contacto',attr:'ff',p:60,pts:2,usos:4,to:6,foul:30,zona:-8,pres:0,mm:'roll',req:['fis',80],desc:'Buscas el choque y machacas: muchísimos 2+1. El que defiende quieto recibe la falta; los físicos te paran.'},
 {id:'oop',good:'fis',bad:'small',pos:'Pívot',sz:-1,name:'Alley-oop',attr:'ff',p:68,pts:2,usos:4,to:10,foul:8,zona:-4,pres:2,req:['fis',86],desc:'El base la lanza al aire y la cazas arriba. Por encima de los pesados; los pequeños rápidos cortan el pase.'},
 {id:'pop5',good:'small',bad:'def',pos:'Pívot',sz:1,name:'Pick and pop de 3',attr:'tiro',p:34,pts:3,usos:4,to:2,foul:1,zona:6,pres:-2,req:['tiro',66],desc:'Bloqueas y te abres al triple. Un pequeño no llega a puntearte; un buen defensor sale a tiempo.'},
 {id:'hpc',good:'fis',bad:'small',pos:'Pívot',sz:0,name:'Poste alto creador',attr:'pase',p:64,pts:2,usos:4,to:10,foul:3,zona:2,pres:3,pass:true,req:['pase',82],desc:'Recibes arriba y repartes juego: asistencia y +8 % al siguiente ataque. Los físicos se quedan clavados; los pequeños rápidos roban la línea.'},
 // v4 · entrega 3: élite del pívot (Euroliga y NBA), solo en la faceta de tu especialización
 {id:'sky',good:'def',bad:'fis',pos:'Pívot',sz:-0.25,name:'Gancho del cielo',attr:'fin',p:66,pts:2,usos:6,to:2,foul:6,zona:0,pres:0,mm:'hook',req:['fin',90],desc:'Gancho altísimo que nadie tapa, por bueno que sea defendiendo. Un físico te saca de sitio antes de tirar.'},
 {id:'spind',good:'fis',bad:'small',pos:'Pívot',sz:-1,name:'Mate tras giro',attr:'ff',p:70,pts:2,usos:4,to:5,foul:22,zona:-6,pres:0,mm:'post',req:['fin',95],desc:'Giras en el poste y machacas. El físico se queda en el sitio; un pequeño rápido te roba en el giro.'},
 {id:'smash',good:'fis',bad:'def',pos:'Pívot',sz:-0.75,name:'Mate destructor',attr:'ff',p:76,pts:2,usos:4,to:6,foul:26,zona:-6,pres:0,mm:'roll',req:['fis',90],desc:'Machacas encima de quien salte. El físico que te desafía pierde; el listo no salta y te espera.'},
 {id:'paint',good:'def',bad:'small',pos:'Pívot',sz:-0.75,name:'Dominio de la pintura',attr:'ff',p:76,pts:2,usos:6,to:5,foul:24,zona:-2,pres:0,req:['fis',95],desc:'Te adueñas de la zona: ni la mejor defensa te saca de ahí. Los pequeños rápidos te molestan por detrás.'},
 {id:'mod3',good:'small',bad:'fis',pos:'Pívot',sz:1,name:'Triple de pívot moderno',attr:'tiro',p:42,pts:3,usos:4,to:2,foul:1,zona:6,pres:-2,req:['tiro',80],desc:'Triple sin bloqueo, como un tirador más. Un pequeño no llega a puntearte; los físicos salen y te cierran.'},
 {id:'cdir',good:'def',bad:'fis',pos:'Pívot',sz:0,name:'Pívot director',attr:'pase',p:76,pts:2,usos:4,to:9,foul:3,zona:2,pres:3,pass:true,req:['pase',95],desc:'El ataque pasa por ti: asistencia y +8 % al siguiente ataque. Contra defensas listas encuentras el pase que nadie ve; los físicos te presionan arriba.'},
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
