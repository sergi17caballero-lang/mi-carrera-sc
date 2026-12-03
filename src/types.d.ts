// Tipos del juego. Solo sirven para que el editor y `npm run check` detecten errores;
// no se cargan en el navegador.

export type AttrKey = 'tiro' | 'pase' | 'fin' | 'fis' | 'def';
export type Attrs = Record<AttrKey, number>;
export type Plan = 'ind' | 'zona' | 'pres';
export type PosName = 'Base' | 'Escolta' | 'Alero' | 'Ala-pívot' | 'Pívot';

export interface Star {
  name: string; pos: PosName; def: number;
  /** físico de la estrella (si falta, el del equipo) */
  fis?: number;
  firma: string; pts: number; p: number; near: boolean; usos: number; ppg: number;
  reb?: number; creator?: boolean; hard?: boolean;
}
export interface Team extends Attrs {
  id: string; name: string; col: [string, string];
  /** dorsal de la estrella ('' si no se conoce) */
  sn: number | string;
  /** nombre corto (mapa de la temporada) */
  short: string;
  style: string; tip: string; ritmo: number;
  plan: Record<Plan, number>; star: Star;
}
export interface League {
  name: string; cap: number; teams: Team[]; next?: string; prev?: string;
}
/** Rasgo de la estrella rival: más grande, más pequeña, mucho físico, mucha defensa. */
export type Trait = 'big' | 'small' | 'fis' | 'def';

export interface Attack {
  id: string; name: string; pos?: PosName; sz?: number;
  /** atributo que usa; pf/ff/tf son mezclas (pase+fin, fin+fis, tiro+fin) */
  attr: AttrKey | 'pf' | 'ff' | 'tf';
  p: number; pts: number; usos: number; to: number; foul: number; zona: number; pres: number;
  mm?: string; mmHalf?: boolean; big?: number;
  /** ventaja y debilidad contra un rasgo de la estrella rival (v2) */
  good?: Trait; bad?: Trait;
  split?: boolean; read?: boolean; pass?: boolean;
  req?: [AttrKey, number]; br?: string; desc?: string;
}
/** Papel de una posición en el partido (v7): ver ROLE0 en src/data/positions.js. */
export interface Role {
  astB: number; pressRes: number; steal: number; sigCut: number; hot: number; vers: number; perim: number;
  oreb: number; orebMine: number; dreb: number; drebB: number; orcCut: number; rimCut: number;
}
/** Perfil inicial de una posición (v7): cambia los atributos de salida, sumando 0. */
export interface Archetype { id: string; name: string; desc: string; mod: Partial<Attrs> }
export interface Position {
  attr: Attrs; eq: string[]; mech: string;
  /** ramas antiguas (sustituidas por el árbol en la v7) */
  br?: [string, string][];
  role: Partial<Role>;
  /** peso de cada atributo en la valoración de la posición (suman 1) */
  w: Attrs;
  tag: string; job: string; key: AttrKey[]; strong: string[]; weak: string[]; style: string;
  arch: Archetype[];
}

export interface Stats {
  pts: number; m2: number; a2: number; m3: number; a3: number; ftm: number; fta: number;
  ast: number; reb: number; to: number; bg?: number;
}
export interface CareerStats extends Stats { gp: number; w: number; /** de ellos, simulados (v5): no suman asistencias, rebotes ni pérdidas */ sgp?: number }
/** Estadísticas de una temporada (v5). */
export interface SeasonStats { gp: number; w: number; /** de ellos, simulados */ sgp?: number; pts: number; ast: number; reb: number; to: number; m2: number; a2: number; m3: number; a3: number; ftm: number; fta: number }
/** Una temporada cerrada del historial. mvp, top y st solo existen desde la v5. */
export interface HistEntry {
  n: number; lg: string; pos: number; champ: string; ppg: number; stars?: number;
  mvp?: boolean; top?: boolean; st?: SeasonStats;
}

export interface Result { h: string; a: string; hp: number; ap: number; tag?: 'reg' | 'po' }
export interface Playoff {
  semis: [string, string][]; sres: Result[]; final: string[] | null; fres: Result | null; champ: string | null;
}
export interface Candidate { id: string; name: string; ppg: number }
export interface Offseason {
  pos: number; champ: string; top: Candidate; mvp: Candidate; move: string; news: string[]; nlg: string;
  /** atributos que cuidas este verano (v8): ya pagados con puntos libres */
  care?: AttrKey[];
}
/** Uno de tus partidos de la temporada (para el mapa). key: J1…J10, SF, F */
export interface MyGame {
  key: string; opp: string; home: boolean; y: number; r: number;
  stars: number; sim: boolean; starPts?: number;
}
export interface Season {
  n: number; lg: string; sched: [string, string][][]; res: Result[]; j: number;
  phase: 'reg' | 'semi' | 'final' | 'end'; po: Playoff | null;
  stars: Record<string, { pts: number; gp: number }>;
  /** tus números de la temporada (desde la v5, también asistencias, rebotes, tiros y pérdidas) */
  my: { gp: number; pts: number; w: number } & Partial<Omit<SeasonStats, 'gp' | 'pts' | 'w'>>; off: Offseason | null;
  /** temporada empezada en la v5 o después: sus estadísticas están completas */
  full?: boolean;
  mine?: MyGame[];
}
export interface ShopState {
  /** estrellas gastadas */ spent: number;
  /** mejoras para un partido guardadas */ inv: Record<string, number>;
  /** puntos libres comprados */ pts: number;
  /** usos extra fijos por ataque */ uses: Record<string, number>;
  /** banquillo largo (3 tiempos muertos) */ tm: boolean;
  /** temporada con entrenador personal (0 = ninguna) */ coach: number;
}
export interface Career {
  name: string; dorsal: number; pos: PosName; lg: string; branch: string | null;
  /** perfil inicial elegido al crear la carrera (v7) */
  arch?: string;
  mods: Record<string, number>; sea: Season | null;
  hist: HistEntry[];
  /** edad en la temporada 1 (v8) */
  age0?: number;
  /** mejor media de la carta en toda la carrera (v8) */
  peak?: number;
  /** techo de veterano de cada atributo, desde los 32 (v8) */
  tops?: Attrs;
  /** récord de puntos en un partido jugado (v5) */
  best?: { pts: number; opp: string; lg: string; n: number };
  attr: Attrs; xp: Attrs; free: number; eq: string[]; st: CareerStats;
  vs: Record<string, [number, number]>;
  shop?: ShopState;
  /** partido a medias (se guarda en cada jugada) */
  live?: LiveMatch | null;
  /** movimientos comprados con estrellas y usos acumulados para la maestría (v2) */
  moves?: { owned: string[]; uses?: Record<string, number> };
  /** aspecto del jugador (v6); si falta, el muñeco de siempre */
  look?: Partial<Look>;
  /** detalles de la equipación comprados con estrellas (v6): 'band' | 'wrist' | 'sleeve' | 'shoes' */
  lookOwned?: string[];
}

/** Cuadro de una carrera en el Salón de la fama (v8). */
export interface HallEntry {
  v: number; name: string; dorsal: number; pos: PosName; look: Partial<Look>; spec: string;
  age: number; seasons: number; gp: number; w: number; pts: number;
  ppg: number | null; apg: number | null; rpg: number | null;
  titles: { lg: string; n: number }[]; promotions: number; mvp: number; top: number; highest: string;
  best: { pts: number; opp: string } | null; peak: number; stars: number;
}

/** Aspecto del jugador (v6): las claves que entiende drawPlayer. Colores en hexadecimal. */
export interface Look {
  skin: string; hair: string; hairColor: string; beard: boolean;
  /** cinta en la cabeza, muñequeras y manga de compresión (de pago) */
  band: boolean; wrist: boolean; sleeve: boolean;
  /** color de las zapatillas (blancas de serie; otro color, de pago) */
  shoes: string;
}

/** Partido en curso guardado: el estado sin los ataques (van por id) ni el efecto visual. */
export interface LiveMatch { v: number; key: string; atkIds: string[]; S: Omit<Match, 'atks' | 'fx'> & { fx?: Fx | null } }

/** Efecto visual pendiente de la última jugada (lo consume la interfaz). */
export interface Fx { s: 'y' | 'r'; v0: number; to: boolean }

export interface Match {
  T: Team; atks: Attack[]; P: Attrs & { name: string; dorsal: number }; home: boolean;
  y: number; r: number; q: number; yLeft: number; rLeft: number;
  usos: Record<string, number>; firma: number; tm: number;
  plan: Plan; rp: Plan; heat: Record<string, number>; bonus: boolean; presUsed: number;
  boost: number; fast: number; rivalFast: number; cut: number; yourFast: number; dreb: number;
  lastCat: 'in' | 'out' | null; lastBg: [number, number];
  st: Stats; starPts: number; log: string[]; xp: Attrs;
  busy: boolean; over: boolean; fx: Fx | null;
  /** ya se ha elegido la defensa del partido */
  planSet?: boolean;
  /** veces que has usado cada movimiento en este partido (para la maestría) */
  used?: Record<string, number>;
  /** mejoras de la tienda activas en este partido */
  maxUsos: Record<string, number>;
  boosts: string[]; noFatigue: boolean; firmaPen: number; clutch: number;
  early: number; teamEarly: number; teamLate: number; oppPen: number;
  /** canastas tuyas seguidas (racha del escolta, v7) */
  hot?: number;
  /** v9: minutos simulados del cuarto, pendientes de sumar hasta que eliges defensa */
  bgPend?: { by: number; k: number; pr: number; luck: number; share: number } | null;
  /** v9: foco oculto del rival (la defensa que le frena) */
  foco?: Plan;
  /** v9: lo que se vio en los minutos del cuarto: 'ok' si lo frenasteis, o la defensa que le habría frenado */
  seen?: Plan | 'ok';
  /** v9: cuartos seguidos frenando su foco */
  held?: number;
  /** v9: minutos simulados del cuarto anterior [SESE, rival], para el resumen entre cuartos */
  lastPrev?: [number, number];
}
