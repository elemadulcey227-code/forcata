export const LOCATION_NAME = 'CC La Central';

export const FOOD_IDS = ['pizza', 'sushi', 'burgers', 'tacos', 'tipico'] as const;
export type FoodId = (typeof FOOD_IDS)[number];
export type FoodAccent = 'peach' | 'mint' | 'butter' | 'sky' | 'blush';

export interface FoodOption {
  readonly id: FoodId;
  readonly label: string;
  readonly accent: FoodAccent;
}

export const FOOD_OPTIONS: readonly FoodOption[] = Object.freeze([
  Object.freeze({ id: 'pizza', label: 'Pizza', accent: 'peach' }),
  Object.freeze({ id: 'sushi', label: 'Sushi', accent: 'mint' }),
  Object.freeze({ id: 'burgers', label: 'Burgers', accent: 'butter' }),
  Object.freeze({ id: 'tacos', label: 'Tacos', accent: 'sky' }),
  Object.freeze({ id: 'tipico', label: 'Típico', accent: 'blush' }),
]);

export const ROUTINE_IDS = [
  'upper-body-a',
  'upper-body-b',
  'lower-body-a',
  'lower-body-b',
] as const;
export type RoutineId = (typeof ROUTINE_IDS)[number];
export type RoutineAccent = 'lilac' | 'sky' | 'peach' | 'mint';
export type RoutineIcon = 'dumbbell' | 'biceps' | 'footprints' | 'flame';

export interface Exercise {
  readonly id: string;
  readonly name: string;
  readonly setsReps: string;
  readonly rest: string;
  readonly technique: string;
}

export interface Routine {
  readonly id: RoutineId;
  readonly name: string;
  readonly subtitle: string;
  readonly accent: RoutineAccent;
  readonly icon: RoutineIcon;
  readonly warmup: readonly string[];
  readonly exercises: readonly Exercise[];
}

function exercise(
  id: string,
  name: string,
  setsReps: string,
  rest: string,
  technique: string,
): Exercise {
  return Object.freeze({ id, name, setsReps, rest, technique });
}

function routine(input: Routine): Routine {
  return Object.freeze({
    ...input,
    warmup: Object.freeze([...input.warmup]),
    exercises: Object.freeze(input.exercises.map((item) => Object.freeze({ ...item }))),
  });
}

const UPPER_BODY_A = routine({
  id: 'upper-body-a',
  name: 'Upper Body A',
  subtitle: 'Torso completo',
  accent: 'lilac',
  icon: 'dumbbell',
  warmup: [],
  exercises: [
    exercise(
      'press-inclinado-mancuernas',
      'Press inclinado con mancuernas',
      '3×6–10',
      '2 min',
      'Escápulas atrás, pecho arriba, baja controlado y empuja fuerte.',
    ),
    exercise(
      'jalon-al-pecho-supino',
      'Jalón al pecho supino',
      '3×8–12',
      '90–120 s',
      'Pecho arriba, codos hacia abajo, sin balanceo, controla la subida.',
    ),
    exercise(
      'press-plano',
      'Press plano',
      '3×8–10',
      '2 min',
      'Escápulas atrás, baja al pecho, codos controlados, sin rebote.',
    ),
    exercise(
      'remo',
      'Remo',
      '3×8–12',
      '90–120 s',
      'Espalda neutra, lleva codos atrás, aprieta espalda, sin balanceo.',
    ),
    exercise(
      'elevaciones-laterales',
      'Elevaciones laterales',
      '3×12–20',
      '60–90 s',
      'Brazos ligeramente flexionados, sube hasta hombros, baja lento, sin impulso.',
    ),
    exercise(
      'face-pull',
      'Face pull',
      '2×12–20',
      '60–90 s',
      'Lleva cuerda hacia la cara, abre las manos y aprieta deltoide posterior.',
    ),
    exercise(
      'curl-biceps',
      'Curl de bíceps',
      '2×10–15',
      '60–90 s',
      'Codos quietos, sin impulso, aprieta arriba y baja lento.',
    ),
    exercise(
      'triceps-polea',
      'Tríceps en polea',
      '2×10–15',
      '60–90 s',
      'Codos pegados, extensión completa, aprieta abajo y controla la subida.',
    ),
    exercise(
      'crunch-maquina',
      'Crunch abdominal en máquina',
      '3×8',
      '90 s',
      'Bajar rápido y subir despacio.',
    ),
  ],
});

const UPPER_BODY_B = routine({
  id: 'upper-body-b',
  name: 'Upper Body B',
  subtitle: 'Torso completo',
  accent: 'sky',
  icon: 'biceps',
  warmup: [],
  exercises: [
    exercise(
      'press-plano',
      'Press plano',
      '3×6–10',
      '2 min',
      'Escápulas atrás, pecho arriba, baja controlado y empuja fuerte.',
    ),
    exercise(
      'remo-maquina',
      'Remo en máquina',
      '3×8–12',
      '90–120 s',
      'Espalda neutra, codos atrás, aprieta la espalda, sin balanceo.',
    ),
    exercise(
      'press-inclinado',
      'Press inclinado',
      '2×8–12',
      '2 min',
      'Banco ~30°, escápulas atrás, baja al pecho alto y controla.',
    ),
    exercise(
      'jalon-al-pecho-pronado',
      'Jalón al pecho pronado',
      '3×8–12',
      '90–120 s',
      'Pecho arriba, codos abajo, controla el regreso.',
    ),
    exercise(
      'press-militar',
      'Press militar',
      '2×6–10',
      '2 min',
      'Abdomen y glúteos firmes, no arquees la espalda, recorrido controlado.',
    ),
    exercise(
      'elevaciones-laterales',
      'Elevaciones laterales',
      '3×12–20',
      '60–90 s',
      'Sin impulso, hombros relajados, controla especialmente la bajada.',
    ),
    exercise(
      'face-pull',
      'Face pull',
      '2×12–20',
      '60–90 s',
      'Cuerda hacia la cara, abre al final y aprieta atrás.',
    ),
    exercise(
      'curl-biceps',
      'Curl de bíceps',
      '3×10–15',
      '60–90 s',
      'Codos quietos, sin balanceo, baja lentamente.',
    ),
    exercise(
      'triceps-polea',
      'Tríceps en polea',
      '3×10–15',
      '60–90 s',
      'Codos pegados, extensión completa y regreso controlado.',
    ),
    exercise(
      'crunch-maquina',
      'Crunch abdominal en máquina',
      '3×8',
      '90 s',
      'Bajar rápido y subir despacio.',
    ),
  ],
});

const LOWER_BODY_A = routine({
  id: 'lower-body-a',
  name: 'Lower Body A',
  subtitle: 'Cuádriceps + glúteo',
  accent: 'peach',
  icon: 'footprints',
  warmup: ['Bicicleta: 5–10 min suave', '2–3 series progresivas de sentadilla'],
  exercises: [
    exercise(
      'sentadilla',
      'Sentadilla',
      '3×6–10',
      '2–3 min',
      'Espalda neutra, abdomen firme, rodillas siguen los pies, baja controlado.',
    ),
    exercise(
      'prensa',
      'Prensa',
      '3×8–12',
      '2 min',
      'Espalda y pelvis apoyadas, baja controlado, empuja con todo el pie.',
    ),
    exercise(
      'peso-muerto-rumano',
      'Peso muerto rumano',
      '3×8–10',
      '2 min',
      'Cadera atrás, espalda neutra, peso cerca de piernas, siente femorales.',
    ),
    exercise(
      'curl-femoral',
      'Curl femoral',
      '2×10–15',
      '60–90 s',
      'Cadera estable, flexiona controlado, aprieta femorales y baja lento.',
    ),
    exercise(
      'pantorrillas',
      'Pantorrillas',
      '3×10–15',
      '60–90 s',
      'Baja completo, sube completo, pausa arriba, sin rebotes.',
    ),
  ],
});

const LOWER_BODY_B = routine({
  id: 'lower-body-b',
  name: 'Lower Body B',
  subtitle: 'Femoral + glúteo',
  accent: 'mint',
  icon: 'flame',
  warmup: ['Bicicleta: 5–10 min suave', 'Series progresivas del primer ejercicio'],
  exercises: [
    exercise(
      'peso-muerto-rumano',
      'Peso muerto rumano',
      '3×6–10',
      '2–3 min',
      'Cadera atrás, espalda neutra, peso cerca del cuerpo, controla todo el recorrido.',
    ),
    exercise(
      'sentadilla-hack-squat',
      'Sentadilla / Hack Squat',
      '3×8–10',
      '2 min',
      'Pies firmes, rodillas siguen los pies, baja controlado y empuja con todo el pie.',
    ),
    exercise(
      'prensa',
      'Prensa',
      '3×10–12',
      '2 min',
      'Pelvis apoyada, baja controlado, empuja con todo el pie.',
    ),
    exercise(
      'curl-femoral',
      'Curl femoral',
      '3×10–15',
      '60–90 s',
      'Cadera estable, aprieta femorales, movimiento controlado.',
    ),
    exercise(
      'extension-cuadriceps',
      'Extensión de cuádriceps',
      '2×12–15',
      '60–90 s',
      'Extiende controlado, aprieta arriba, baja lentamente.',
    ),
    exercise(
      'pantorrillas',
      'Pantorrillas',
      '3×10–15',
      '60–90 s',
      'Recorrido completo, pausa arriba y sin rebotes.',
    ),
  ],
});

export class RoutineCatalog {
  private readonly routines: readonly Routine[];
  private readonly byId: ReadonlyMap<RoutineId, Routine>;

  constructor(routines: readonly Routine[]) {
    this.routines = Object.freeze([...routines]);
    this.byId = new Map(routines.map((item) => [item.id, item]));
  }

  all(): readonly Routine[] {
    return this.routines;
  }

  get(id: RoutineId): Routine {
    const found = this.byId.get(id);
    if (!found) {
      throw new RangeError(`Unknown routine: ${id}`);
    }
    return found;
  }

  has(id: unknown): id is RoutineId {
    return typeof id === 'string' && this.byId.has(id as RoutineId);
  }
}

export const routineCatalog = new RoutineCatalog([
  UPPER_BODY_A,
  UPPER_BODY_B,
  LOWER_BODY_A,
  LOWER_BODY_B,
]);

export function isFoodId(value: unknown): value is FoodId {
  return typeof value === 'string' && (FOOD_IDS as readonly string[]).includes(value);
}

export function getFoodOption(id: FoodId): FoodOption {
  const found = FOOD_OPTIONS.find((option) => option.id === id);
  if (!found) {
    throw new RangeError(`Unknown food: ${id}`);
  }
  return found;
}
