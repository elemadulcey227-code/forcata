import { describe, expect, it } from 'vitest';
import {
  AppointmentResponse,
  AppointmentValidationError,
  createSubmissionId,
  formatDateLabel,
  formatTimeLabel,
  isValidSubmissionId,
} from '../src/domain/appointment';
import {
  FOOD_OPTIONS,
  getFoodOption,
  LOCATION_NAME,
  routineCatalog,
  type RoutineId,
} from '../src/domain/catalog';

const validRaw = {
  confirmed: true,
  date: '2026-12-18',
  time: '19:30',
  food: 'pizza',
  training: true,
  routine: 'upper-body-a',
};

describe('formatting helpers', () => {
  it('formats calendar dates as long Spanish dates without timezone drift', () => {
    expect(formatDateLabel('2026-12-18')).toBe('Viernes, 18 de diciembre de 2026');
    expect(formatDateLabel('2026-01-01')).toBe('Jueves, 1 de enero de 2026');
    expect(formatDateLabel('2028-02-29')).toBe('Martes, 29 de febrero de 2028');
    expect(formatDateLabel('2026-09-06')).toBe('Domingo, 6 de septiembre de 2026');
  });

  it('formats times in 12-hour Spanish notation', () => {
    expect(formatTimeLabel('00:00')).toBe('12:00 a. m.');
    expect(formatTimeLabel('09:05')).toBe('9:05 a. m.');
    expect(formatTimeLabel('12:00')).toBe('12:00 p. m.');
    expect(formatTimeLabel('19:30')).toBe('7:30 p. m.');
    expect(formatTimeLabel('23:59')).toBe('11:59 p. m.');
  });

  it('rejects invalid dates and times', () => {
    expect(() => formatDateLabel('2026-02-30')).toThrow(RangeError);
    expect(() => formatTimeLabel('24:00')).toThrow(RangeError);
  });
});

describe('catalog', () => {
  it('exposes the five food options with labels but no descriptions', () => {
    expect(FOOD_OPTIONS.map((option) => option.label)).toEqual([
      'Pizza',
      'Sushi',
      'Burgers',
      'Tacos',
      'Típico',
    ]);
    expect(FOOD_OPTIONS.every((option) => !('note' in option))).toBe(true);
    expect(getFoodOption('tipico').accent).toBe('blush');
    expect(() => getFoodOption('pasta' as never)).toThrow(RangeError);
  });

  it('contains the four A/B routines with the exact exercise counts and warmups', () => {
    const routines = routineCatalog.all();
    expect(routines.map((routine) => routine.id)).toEqual([
      'upper-body-a',
      'upper-body-b',
      'lower-body-a',
      'lower-body-b',
    ]);
    expect(routines.map((routine) => routine.name)).toEqual([
      'Upper Body A',
      'Upper Body B',
      'Lower Body A',
      'Lower Body B',
    ]);
    expect(routines.map((routine) => routine.subtitle)).toEqual([
      'Torso completo',
      'Torso completo',
      'Cuádriceps + glúteo',
      'Femoral + glúteo',
    ]);
    expect(routines.map((routine) => routine.exercises.length)).toEqual([9, 10, 5, 6]);
    expect(routines.map((routine) => routine.warmup.length)).toEqual([0, 0, 2, 2]);

    const upperA = routineCatalog.get('upper-body-a');
    expect(upperA.exercises[0]).toEqual({
      id: 'press-inclinado-mancuernas',
      name: 'Press inclinado con mancuernas',
      setsReps: '3×6–10',
      rest: '2 min',
      technique: 'Escápulas atrás, pecho arriba, baja controlado y empuja fuerte.',
    });
    expect(upperA.exercises[8]?.name).toBe('Crunch abdominal en máquina');

    const upperB = routineCatalog.get('upper-body-b');
    expect(upperB.exercises.map((item) => item.name)).toEqual([
      'Press plano',
      'Remo en máquina',
      'Press inclinado',
      'Jalón al pecho pronado',
      'Press militar',
      'Elevaciones laterales',
      'Face pull',
      'Curl de bíceps',
      'Tríceps en polea',
      'Crunch abdominal en máquina',
    ]);
    expect(upperB.exercises[0]).toMatchObject({
      setsReps: '3×6–10',
      rest: '2 min',
      technique: 'Escápulas atrás, pecho arriba, baja controlado y empuja fuerte.',
    });
    expect(upperB.exercises[3]).toMatchObject({
      setsReps: '3×8–12',
      rest: '90–120 s',
      technique: 'Pecho arriba, codos abajo, controla el regreso.',
    });
    expect(upperB.exercises[7]).toMatchObject({
      setsReps: '3×10–15',
      rest: '60–90 s',
      technique: 'Codos quietos, sin balanceo, baja lentamente.',
    });
    expect(upperB.exercises[9]).toMatchObject({
      setsReps: '3×8',
      rest: '90 s',
      technique: 'Bajar rápido y subir despacio.',
    });

    const lowerA = routineCatalog.get('lower-body-a');
    expect(lowerA.warmup).toEqual([
      'Bicicleta: 5–10 min suave',
      '2–3 series progresivas de sentadilla',
    ]);
    expect(lowerA.exercises[0]?.name).toBe('Sentadilla');

    const lowerB = routineCatalog.get('lower-body-b');
    expect(lowerB.warmup).toEqual([
      'Bicicleta: 5–10 min suave',
      'Series progresivas del primer ejercicio',
    ]);
    expect(lowerB.exercises[4]?.name).toBe('Extensión de cuádriceps');
  });

  it('checks routine ids safely and rejects the old ids', () => {
    expect(routineCatalog.has('upper-body-a')).toBe(true);
    expect(routineCatalog.has('upper-body-b')).toBe(true);
    expect(routineCatalog.has('lower-body-a')).toBe(true);
    expect(routineCatalog.has('lower-body-b')).toBe(true);
    expect(routineCatalog.has('upper-body')).toBe(false);
    expect(routineCatalog.has('lower-body')).toBe(false);
    expect(routineCatalog.has('cardio')).toBe(false);
    expect(routineCatalog.has(null)).toBe(false);
    expect(() => routineCatalog.get('cardio' as RoutineId)).toThrow(RangeError);
  });
});

describe('AppointmentResponse', () => {
  it('normalizes a valid trained appointment', () => {
    const response = AppointmentResponse.from(validRaw);

    expect(response.answers).toEqual(validRaw);
    expect(LOCATION_NAME).toBe('CC La Central');
    expect(response.summary).toEqual({
      date: '2026-12-18',
      dateLabel: 'Viernes, 18 de diciembre de 2026',
      time: '19:30',
      timeLabel: '7:30 p. m.',
      food: 'pizza',
      foodLabel: 'Pizza',
      training: true,
      routineId: 'upper-body-a',
      routineName: 'Upper Body A',
      planLabel: 'Entrenamos primero · Upper Body A',
      location: 'CC La Central',
    });
    expect(response.toWebhookPayload()).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Pizza',
      entrena: 'Si',
      rutina: 'Upper Body A',
    });
  });

  it('normalizes a direct-to-date appointment without a routine', () => {
    const response = AppointmentResponse.from({
      ...validRaw,
      food: 'tipico',
      training: false,
      routine: null,
    });

    expect(response.answers.routine).toBeNull();
    expect(response.summary.planLabel).toBe('Directo a la cita');
    expect(response.summary.routineName).toBeNull();
    expect(response.summary.foodLabel).toBe('Típico');
    expect(response.toWebhookPayload()).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Típico',
      entrena: 'No',
      rutina: 'Ninguna',
    });
  });

  it('accepts omitted routine when training is false and ignores unknown fields', () => {
    const { routine: _routine, ...withoutRoutine } = validRaw;
    const response = AppointmentResponse.from({
      ...withoutRoutine,
      training: false,
      extra: 'ignored',
    });

    expect(response.answers.routine).toBeNull();
    expect(response.answers).not.toHaveProperty('extra');
  });

  it('labels every routine id properly', () => {
    const expected: Record<RoutineId, string> = {
      'upper-body-a': 'Upper Body A',
      'upper-body-b': 'Upper Body B',
      'lower-body-a': 'Lower Body A',
      'lower-body-b': 'Lower Body B',
    };

    for (const [routine, name] of Object.entries(expected)) {
      const response = AppointmentResponse.from({ ...validRaw, routine });
      expect(response.summary.routineName).toBe(name);
      expect(response.summary.planLabel).toBe(`Entrenamos primero · ${name}`);
    }
  });

  it.each([
    ['null input', null, 'answers must be an object'],
    ['array input', [], 'answers must be an object'],
    ['missing confirmation', { ...validRaw, confirmed: undefined }, 'confirmed must be true'],
    ['false confirmation', { ...validRaw, confirmed: false }, 'confirmed must be true'],
    ['impossible date', { ...validRaw, date: '2026-02-30' }, 'date must be a real calendar date'],
    ['wrong date format', { ...validRaw, date: '18/12/2026' }, 'date must be a real calendar date'],
    ['out-of-range year', { ...validRaw, date: '1999-12-18' }, 'date must be a real calendar date'],
    ['invalid time', { ...validRaw, time: '24:00' }, 'time must be in HH:mm format'],
    ['loose time', { ...validRaw, time: '9:30' }, 'time must be in HH:mm format'],
    ['unknown food', { ...validRaw, food: 'pasta' }, 'food must be one of pizza, sushi'],
    ['non-boolean training', { ...validRaw, training: 'yes' }, 'training must be a boolean'],
    ['training without routine', { ...validRaw, routine: null }, 'routine must be a valid routine'],
    ['training with old routine id', { ...validRaw, routine: 'upper-body' }, 'routine must be a valid routine'],
    ['training with unknown routine', { ...validRaw, routine: 'cardio' }, 'routine must be a valid routine'],
    ['routine without training', { ...validRaw, training: false, routine: 'upper-body-a' }, 'routine must be null when training is false'],
  ])('rejects %s', (_label, raw, expectedIssue) => {
    expect(() => AppointmentResponse.from(raw)).toThrow(AppointmentValidationError);

    try {
      AppointmentResponse.from(raw);
    } catch (error) {
      expect(error).toBeInstanceOf(AppointmentValidationError);
      expect((error as AppointmentValidationError).issues.join(' | ')).toContain(expectedIssue);
    }
    expect(AppointmentResponse.tryFrom(raw)).toBeNull();
  });

  it('collects several issues at once', () => {
    try {
      AppointmentResponse.from({ confirmed: false, date: 'x', time: 'y', food: 'z', training: true, routine: null });
      throw new Error('should have thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(AppointmentValidationError);
      expect((error as AppointmentValidationError).issues).toHaveLength(5);
    }
  });

  it('builds the exact n8n webhook payload with the tuned fields', () => {
    const response = AppointmentResponse.from(validRaw);
    const payload = response.toWebhookPayload();

    expect(payload).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Pizza',
      entrena: 'Si',
      rutina: 'Upper Body A',
    });
    expect(Object.keys(payload)).toEqual(['fecha_hora', 'comida', 'entrena', 'rutina']);
    expect(Object.isFrozen(payload)).toBe(true);
  });

  it('maps every routine and food label into the n8n payload', () => {
    const routineCases: Array<[RoutineId, string]> = [
      ['upper-body-a', 'Upper Body A'],
      ['upper-body-b', 'Upper Body B'],
      ['lower-body-a', 'Lower Body A'],
      ['lower-body-b', 'Lower Body B'],
    ];

    for (const [routine, name] of routineCases) {
      const payload = AppointmentResponse.from({ ...validRaw, routine }).toWebhookPayload();
      expect(payload.rutina).toBe(name);
      expect(payload.entrena).toBe('Si');
    }

    expect(
      AppointmentResponse.from({ ...validRaw, time: '09:05' }).toWebhookPayload().fecha_hora,
    ).toBe('2026-12-18 9:05 a. m.');
    expect(
      AppointmentResponse.from({ ...validRaw, time: '00:15' }).toWebhookPayload().fecha_hora,
    ).toBe('2026-12-18 12:15 a. m.');
    expect(
      AppointmentResponse.from({ ...validRaw, time: '12:00' }).toWebhookPayload().fecha_hora,
    ).toBe('2026-12-18 12:00 p. m.');

    expect(
      AppointmentResponse.from({ ...validRaw, food: 'tipico', training: false, routine: null })
        .toWebhookPayload(),
    ).toEqual({
      fecha_hora: '2026-12-18 7:30 p. m.',
      comida: 'Típico',
      entrena: 'No',
      rutina: 'Ninguna',
    });
  });
});

describe('submission ids', () => {
  it('creates and validates ids', () => {
    const id = createSubmissionId();
    expect(isValidSubmissionId(id)).toBe(true);
    expect(isValidSubmissionId('short')).toBe(false);
    expect(isValidSubmissionId('has spaces in it')).toBe(false);
    expect(isValidSubmissionId(null)).toBe(false);
  });
});
