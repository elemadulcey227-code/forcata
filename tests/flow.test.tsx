// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { OUTBOX_STORAGE_KEY } from '../src/application/notifier';
import { formatDateLabel } from '../src/domain/appointment';

const FINAL_TITLE = 'Me alegra que hayas dicho que sí';

function futureIsoDate(daysFromToday = 7): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function mockFetchSuccess() {
  const fetchMock = vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ ok: true, delivered: true, submissionId: 'sub-test-1234' }),
  }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function getLastRequest(fetchMock: ReturnType<typeof mockFetchSuccess>): {
  version: number;
  submissionId: string;
  answers: Record<string, unknown>;
} {
  const call = fetchMock.mock.calls[0];
  expect(call).toBeDefined();
  const [url, init] = call as unknown as [string, RequestInit];
  expect(url).toBe('/api/notify');
  expect(init.method).toBe('POST');
  return JSON.parse(String(init.body)) as {
    version: number;
    submissionId: string;
    answers: Record<string, unknown>;
  };
}

async function answerInvitationAndConfirm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Sí' }));
  await screen.findByRole('heading', { name: '¿De verdad dijiste que sí?' });
  await user.click(screen.getByRole('button', { name: 'Obvio sí' }));
  await screen.findByRole('heading', { name: '¿Cuándo tienes tiempo libre?' });
}

async function fillScheduleAndContinue(
  user: ReturnType<typeof userEvent.setup>,
  dateIso: string,
  time = '19:30',
) {
  fireEvent.change(screen.getByLabelText('Día'), { target: { value: dateIso } });

  const [hourPart, minutePart] = time.split(':');
  const hours = Number(hourPart);
  const minutes = Number(minutePart);
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  await user.selectOptions(screen.getByLabelText('Hora'), String(hour12));
  await user.selectOptions(screen.getByLabelText('Minutos'), String(minutes));
  await user.selectOptions(screen.getByLabelText('Periodo'), hours >= 12 ? 'pm' : 'am');
  await user.click(screen.getByRole('button', { name: 'Elegir comida' }));
  await screen.findByRole('heading', { name: '¿Qué vamos a comer?' });
}

async function selectFoodAndContinue(
  user: ReturnType<typeof userEvent.setup>,
  foodName: RegExp,
  expectedLabel: string,
) {
  await user.click(screen.getByRole('button', { name: foodName }));
  await user.click(screen.getByRole('button', { name: `Seguir con ${expectedLabel}` }));
  await screen.findByRole('dialog');
}

beforeEach(() => {
  window.localStorage.clear();
  const rect = {
    x: 420,
    y: 320,
    width: 128,
    height: 52,
    top: 320,
    left: 420,
    right: 548,
    bottom: 372,
    toJSON: () => ({}),
  } as DOMRect;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => rect);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function enterInvitation(user: ReturnType<typeof userEvent.setup>) {
  const openEnvelope = await screen.findByRole('button', { name: 'Abrir carta para Catalina' });
  await user.click(openEnvelope);
  await screen.findByRole('heading', { name: 'Hola Catalina,' });
  await user.click(screen.getByRole('button', { name: /Abrir la invitación/ }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
}

describe('ForCata flow', () => {
  it('opens with a letter envelope modal, shows the original message, and continues to the invitation', async () => {
    const user = userEvent.setup();
    render(<App />);

    const dialog = await screen.findByRole('dialog', { name: 'Carta para Catalina' });
    const envelope = screen.getByRole('button', { name: 'Abrir carta para Catalina' });
    expect(envelope).toHaveFocus();
    expect(dialog).toHaveTextContent('Toca para abrir');
    expect(screen.queryByRole('button', { name: 'No' })).not.toBeInTheDocument();

    await user.click(envelope);
    expect(await screen.findByRole('heading', { name: 'Hola Catalina,' })).toBeInTheDocument();

    const snippets = [
      'Gracias por tomar la iniciativa y poner en tu historia de Instagram la opción de que prácticamente cualquier persona te deje un mensaje. Ojalá que este no lo percibas como uno más.',
      'La primera vez que te vi fue en el gym del ITM, hace 5 meses más o menos. De verdad que me causaste un “Wow”.',
      'No quiero caer en lo típico y llenarte de elogios diciéndote lo atractiva que eres, más bien, me gustaría mucho descubrir a la verdadera Catalina. La que va más allá de las redes sociales.',
      'No me conoces, una vez cruzamos palabras en los lockers pero quizá no te acuerdas, y ojalá no te tomes esto como una estafa o algo parecido porque no lo es hahaha. Solo quise que supieras que me interesas como persona y ojalá me des la oportunidad de conocerte.',
      'Tienes todo tu derecho de mirar quién soy, mi ig es dulceyemmanuel. En caso de que te guste esta carta me puedes escribir a la hora que quieras: 3217089486.',
      'Quiero dejarte esta sorpresa hecha solo para ti por si algún día te animas a salir: https://forcata.vercel.app/',
      'Pdt: Si decides no hacer nada lo entenderé y no hay ningún problema.',
    ];
    for (const snippet of snippets) {
      expect(dialog).toHaveTextContent(snippet);
    }
    expect(screen.getByText('Emmanuel')).toHaveTextContent(/^Emmanuel$/);
    expect(screen.getByRole('button', { name: 'https://forcata.vercel.app/' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Abrir la invitación/ }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: '¿Te gustaría salir conmigo?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No' })).toBeInTheDocument();
  });

  it('shows only the question on the invitation and never advances from the No button', async () => {
    const fetchMock = mockFetchSuccess();
    const user = userEvent.setup();
    render(<App />);
    await enterInvitation(user);

    expect(screen.getByRole('heading', { name: '¿Te gustaría salir conmigo?' })).toBeInTheDocument();
    expect(screen.queryByText('Una pregunta importante')).not.toBeInTheDocument();
    expect(screen.queryByText(/Prometo buena comida/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('progressbar', { name: 'Progreso de la invitación' }),
    ).not.toBeInTheDocument();

    const noButton = screen.getByRole('button', { name: 'No' });
    const initialTransform = noButton.style.transform;

    const touchMove = new Event('pointermove');
    Object.defineProperties(touchMove, {
      clientX: { value: 430 },
      clientY: { value: 340 },
      pointerType: { value: 'touch' },
    });
    fireEvent(window, touchMove);
    expect(noButton.style.transform).toBe(initialTransform);
    expect(screen.queryByText('El “No” se escapa solito.')).not.toBeInTheDocument();

    fireEvent(window, new MouseEvent('pointermove', { clientX: 430, clientY: 340 }));
    expect(await screen.findByText('El “No” se escapa solito.')).toBeInTheDocument();
    await waitFor(() => expect(noButton.style.transform).not.toBe(initialTransform));

    await user.click(noButton);
    await user.click(noButton);
    fireEvent.pointerDown(noButton, { clientX: 430, clientY: 340 });
    fireEvent.click(noButton);

    noButton.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');

    expect(screen.getByRole('heading', { name: '¿Te gustaría salir conmigo?' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: '¿De verdad dijiste que sí?' }),
    ).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('validates the schedule, follows the direct-to-date branch, and sends the expected payload', async () => {
    const fetchMock = mockFetchSuccess();
    const user = userEvent.setup();
    const dateIso = futureIsoDate(7);
    render(<App />);
    await enterInvitation(user);

    await answerInvitationAndConfirm(user);

    expect(screen.queryByText('Espera… ¿en serio?')).not.toBeInTheDocument();
    expect(screen.queryByText('Tranquila, yo tampoco lo puedo creer.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Elegir comida' }));
    expect(await screen.findByText('Elige el día de la cita.')).toBeInTheDocument();
    expect(screen.queryByText('Elige la hora.')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '¿Cuándo tienes tiempo libre?' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Hora')).toHaveValue('7');
    expect(screen.getByLabelText('Minutos')).toHaveValue('0');
    expect(screen.getByLabelText('Periodo')).toHaveValue('pm');

    fireEvent.change(screen.getByLabelText('Día'), { target: { value: '2020-01-01' } });
    await user.selectOptions(screen.getByLabelText('Minutos'), '30');
    await user.click(screen.getByRole('button', { name: 'Elegir comida' }));
    expect(
      await screen.findByText('Esa fecha ya pasó. Elige un día a partir de hoy.'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Día'), { target: { value: dateIso } });
    expect(await screen.findByText(formatDateLabel(dateIso))).toBeInTheDocument();
    expect(screen.getByText('7:30 p. m.')).toBeInTheDocument();
    expect(screen.queryByText('Tu cita va tomando forma')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Elegir comida' }));
    await screen.findByRole('heading', { name: '¿Qué vamos a comer?' });

    expect(screen.queryByText('Clásica y para compartir')).not.toBeInTheDocument();
    expect(screen.queryByText('Fresco y delicado')).not.toBeInTheDocument();
    expect(screen.queryByText('Sabor de casa')).not.toBeInTheDocument();

    const emptyCta = screen.getByRole('button', { name: 'Elige una comida' });
    expect(emptyCta).toBeDisabled();
    expect(screen.queryByText('Elige algo rico para comer.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sushi' }));
    expect(screen.getByRole('button', { name: 'Seguir con Sushi' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: 'Seguir con Sushi' }));

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAccessibleName('¿Entrenamos primero?');
    expect(
      screen.queryByText('Podemos sudar un poco antes de la cita. ¿Te animas?'),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sí, entrenamos primero' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'No, directo a la cita' }));

    expect(await screen.findByRole('heading', { name: FINAL_TITLE })).toBeInTheDocument();
    expect(screen.getByText('CC La Central')).toBeInTheDocument();
    expect(screen.queryByText('CC La Centra')).not.toBeInTheDocument();
    expect(screen.queryByText('El “No” lo intentó. Tú dijiste que sí.')).not.toBeInTheDocument();
    expect(screen.getByText(formatDateLabel(dateIso))).toBeInTheDocument();
    expect(screen.getByText('7:30 p. m.')).toBeInTheDocument();
    expect(screen.getByText('Sushi')).toBeInTheDocument();
    expect(screen.getByText('Directo a la cita')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const request = getLastRequest(fetchMock);
    expect(request.version).toBe(1);
    expect(request.submissionId).toMatch(/^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/);
    expect(request.answers).toEqual({
      confirmed: true,
      date: dateIso,
      time: '19:30',
      food: 'sushi',
      training: false,
      routine: null,
    });

    expect(await screen.findByText('Ahora puedes hablar con Emmanuel 💌')).toBeInTheDocument();
    const whatsappLink = screen.getByRole('link', { name: /Hablar por WhatsApp/ });
    expect(whatsappLink).toHaveAttribute('href', 'https://wa.me/dulceyemmanuel?s=p');
    expect(whatsappLink).toHaveAttribute('target', '_blank');
    expect(whatsappLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(window.localStorage.getItem(OUTBOX_STORAGE_KEY)).toBe('[]');
  });

  it('supports Esc in the training dialog and the full "entrenamos primero" branch with both routine variants', async () => {
    const fetchMock = mockFetchSuccess();
    const user = userEvent.setup();
    const dateIso = futureIsoDate(10);
    render(<App />);
    await enterInvitation(user);

    await answerInvitationAndConfirm(user);
    await fillScheduleAndContinue(user, dateIso, '08:15');
    await selectFoodAndContinue(user, /^Pizza$/, 'Pizza');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: '¿Qué vamos a comer?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Seguir con Pizza' }));
    await screen.findByRole('dialog');
    await user.click(screen.getByRole('button', { name: 'Sí, entrenamos primero' }));

    expect(
      await screen.findByRole('heading', { name: '¿Qué vamos a entrenar?' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Elige una rutina; yo me adapto.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Upper Body A/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Upper Body B/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lower Body A/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lower Body B/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Lower Body B/ }));
    expect(await screen.findByRole('heading', { name: 'Lower Body B' })).toBeInTheDocument();
    expect(screen.getByText('Bicicleta: 5–10 min suave')).toBeInTheDocument();
    expect(screen.getByText('Series progresivas del primer ejercicio')).toBeInTheDocument();
    expect(screen.getByText('0 de 6 completados')).toBeInTheDocument();

    expect(
      screen.getByText(
        'Cadera atrás, espalda neutra, peso cerca del cuerpo, controla todo el recorrido.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(
        'Pies firmes, rodillas siguen los pies, baja controlado y empuja con todo el pie.',
      ),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Sentadilla \/ Hack Squat/ }));
    expect(
      await screen.findByText(
        'Pies firmes, rodillas siguen los pies, baja controlado y empuja con todo el pie.',
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Marcar Peso muerto rumano como completado' }));
    expect(screen.getByText('1 de 6 completados')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Marcar Peso muerto rumano como pendiente' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Volver a las rutinas' }));
    await screen.findByRole('heading', { name: '¿Qué vamos a entrenar?' });

    await user.click(screen.getByRole('button', { name: /Upper Body B/ }));
    expect(await screen.findByRole('heading', { name: 'Upper Body B' })).toBeInTheDocument();
    expect(screen.getByText('Torso completo')).toBeInTheDocument();
    expect(screen.getByText('0 de 10 completados')).toBeInTheDocument();
    expect(screen.getByText('Press plano')).toBeInTheDocument();
    expect(
      screen.getByText('Escápulas atrás, pecho arriba, baja controlado y empuja fuerte.'),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Jalón al pecho pronado/ }));
    expect(
      await screen.findByText('Pecho arriba, codos abajo, controla el regreso.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Crunch abdominal en máquina')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Confirmar plan' }));

    expect(await screen.findByRole('heading', { name: FINAL_TITLE })).toBeInTheDocument();
    expect(screen.getByText('Pizza')).toBeInTheDocument();
    expect(screen.getByText('Upper Body B')).toBeInTheDocument();
    expect(screen.getByText(formatDateLabel(dateIso))).toBeInTheDocument();
    expect(screen.getByText('8:15 a. m.')).toBeInTheDocument();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(getLastRequest(fetchMock).answers).toEqual({
      confirmed: true,
      date: dateIso,
      time: '08:15',
      food: 'pizza',
      training: true,
      routine: 'upper-body-b',
    });
  });

  it('still reaches the final plan and queues the notification when delivery fails', async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error('network down');
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    const dateIso = futureIsoDate(4);
    render(<App />);
    await enterInvitation(user);

    await answerInvitationAndConfirm(user);
    await fillScheduleAndContinue(user, dateIso, '18:00');
    await selectFoodAndContinue(user, /^Tacos$/, 'Tacos');
    await user.click(screen.getByRole('button', { name: 'No, directo a la cita' }));

    expect(await screen.findByRole('heading', { name: FINAL_TITLE })).toBeInTheDocument();
    expect(
      await screen.findByText('Tu respuesta quedó guardada para enviarla en un momentico.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Hablar por WhatsApp/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Ahora puedes hablar con Emmanuel 💌')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const pending = JSON.parse(window.localStorage.getItem(OUTBOX_STORAGE_KEY) ?? '[]') as unknown[];
    expect(pending).toHaveLength(1);
  });
});
