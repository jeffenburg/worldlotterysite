import Link from 'next/link'
import { localePath } from '@/lib/i18n'
import type { AboutText } from './about-page'

export const aboutEs: AboutText = {
  metaTitle: 'Quiénes somos y cómo ganamos dinero',
  metaDescription:
    'World Lottery Site es un pequeño sitio independiente de loterías. Quiénes somos, cómo ganamos dinero (comisión de theLotter) y de dónde salen los datos.',
  kicker: 'Quiénes somos',
  heading: ['Un pequeño sitio de loterías, ', 'sin trampas'],
  intro:
    'Sin gran empresa, sin centro de llamadas y sin exageraciones. Solo premios mayores y resultados, y una respuesta clara sobre cómo pagamos las cuentas.',
  sections: {
    'who-we-are': {
      title: 'Quiénes somos',
      body: (
        <>
        <p>
          World Lottery Site es un sitio pequeño e independiente que llevamos una o dos personas a las que les gustan un poco demasiado las
          loterías. No somos una lotería, no vendemos boletos y no tenemos relación con ningún operador.
        </p>
        <p>
          Lo que hacemos: seguir los premios mayores y los resultados de loterías de todo el mundo, explicar cómo funciona cada juego y dar los
          números tal como son, también los menos divertidos, como las probabilidades.
        </p>
        </>
      ),
    },
    'how-we-make-money': {
      title: 'Cómo ganamos dinero',
      body: (
        <>
        <p>
          <strong>Recibimos una comisión de theLotter.</strong> Muchos botones y enlaces de &ldquo;Jugar&rdquo; de este sitio llevan a theLotter,
          un servicio en línea que compra boletos oficiales de lotería en nombre de los jugadores. Si compras boletos después de seguir uno de
          nuestros enlaces, theLotter nos paga una comisión.
        </p>
        <ul>
          <li>No cambia el precio que pagas.</li>
          <li>No cambia lo que escribimos: las probabilidades, los precios y las reglas son los mismos, esté o no la lotería en theLotter.</li>
          <li>Preferimos que juegues poco y por diversión. Lee &ldquo;Juego responsable&rdquo; más abajo.</li>
        </ul>
        <p>Comprar loterías extranjeras en línea no está permitido en todos los países. Comprueba las reglas de donde vives antes de jugar.</p>
        </>
      ),
    },
    'our-facts': {
      title: 'De dónde salen los datos',
      body: (
        <>
        <p>
          Los premios mayores y los resultados se actualizan automáticamente varias veces por hora. Las estadísticas de números calientes y fríos
          salen de nuestro propio archivo de sorteos. Los{' '}
          <Link href={localePath('es', '/powerball-hot-cold-numbers')}>números calientes y fríos de Powerball</Link> usan además el historial de
          sorteos que publica la Lotería de Nueva York.
        </p>
        <p>
          Hacemos lo posible por no equivocarnos, pero puede haber errores. Compara siempre tu boleto con la lotería oficial antes de celebrar (o
          de desesperarte).
        </p>
        </>
      ),
    },
    'privacy': {
      title: 'Privacidad',
      body: (
        <>
        <p>Aquí no hay cuentas, ni boletín de noticias, ni cookies publicitarias.</p>
        <p>
          Contamos las visitas a nuestras páginas sin usar cookies. Registramos la página, la hora, el sitio del que vienes y tu país. Para contarte
          una vez al día y no una vez por página, convertimos tu dirección IP y tu tipo de navegador en un código que cambia cada día. No guardamos la
          dirección de estas visitas.
        </p>
        <p>
          También registramos los clics en los enlaces a theLotter: qué enlace se usó y en qué página, la hora, el tipo de navegador, tu dirección IP
          y la ubicación aproximada que indica. Nos sirve para saber qué enlaces son útiles y para descartar los clics automáticos. No vendemos nada
          de esto ni lo compartimos con nadie más. Una vez en el sitio de theLotter, se aplica su propia política de privacidad.
        </p>
        </>
      ),
    },
    'play-responsibly': {
      title: 'Juego responsable',
      body: (
        <>
        <p>Las loterías son juegos de azar y están diseñadas para pagar menos de lo que recaudan. Juega por diversión, nunca como un plan.</p>
        <ul>
          <li>Debes tener 18 años o más para jugar (en algunos lugares, más).</li>
          <li>Fija un presupuesto que no te importe perder y respétalo.</li>
          <li>Nunca intentes recuperar lo perdido ni gastes dinero destinado a tus cuentas.</li>
          <li>
            Si deja de ser divertido, habla con alguien: en Estados Unidos, llama al 1-800-697-3738 (1-800-MY-RESET); en México, a la Línea de la Vida, 800 911
            2000; en España, a FEJAR, 900 200 225.
          </li>
        </ul>
        </>
      ),
    },
  },
}
