import type { CountryGuide } from '@/lib/country-guides'

export const peru: CountryGuide = {
  locale: 'es',
  path: '/es/jugar-desde-peru',
  timeZone: 'America/Lima',
  updated: '2026-12-26',
  metaTitle: 'Cómo jugar Powerball y Mega Millions desde Perú',
  metaDescription: 'Cómo jugar Powerball y Mega Millions desde Perú: cómo compra tu boleto theLotter, a qué hora son los sorteos en Lima, cuánto cuesta y qué impuestos hay.',
  crumb: 'Jugar desde Perú',
  footer: 'Jugar Powerball desde Perú',
  heading: ['Cómo jugar Powerball y Mega Millions ', 'desde Perú'],
  intro: 'En Perú no se venden boletos de las loterías de Estados Unidos. theLotter acepta pedidos desde Perú y compra el boleto allá por ti. Te contamos cómo funciona, cuánto recibirías de verdad si ganas y qué revisar antes.',
  disclosure: 'Solo para mayores de 18 años. Recibimos una comisión si compras a través de nuestros enlaces a theLotter.',
  lotteries: {
    title: 'Qué puedes jugar',
    description: 'Premios mayores actuales y horarios habituales en hora de Perú.',
    list: [
      { slug: 'usa-powerball', note: 'El pedido mínimo en theLotter es de 3 combinaciones.' },
      { slug: 'usa-mega-millions', note: 'El pedido mínimo en theLotter es de 2 combinaciones.' },
      { slug: 'euromillions', note: 'La lotería que comparten varios países de Europa.' },
      { slug: 'italy-superenalotto', note: 'La grande de Italia. De las cuatro, es la más difícil de ganar.' },
    ],
  },
  jackpot: 'Premio mayor',
  drawn: (times) => `Sorteos: ${times}, hora de Perú`,
  daysAt: (days, time) => `${days}, ${time}`,
  odds: (odds) => `Probabilidad del premio mayor: 1 en ${odds}`,
  about: (lottery) => `Más sobre ${lottery}`,
  content: `
<h2>Cómo se compra desde Perú</h2>
<ol>
<li><strong>Abre una cuenta en theLotter.</strong> Perú está en la lista de países de su formulario de registro. Tienes que ser mayor de 18 años.</li>
<li><strong>Elige la lotería y tus números.</strong> También puedes dejar que la página los elija al azar.</li>
<li><strong>Paga en línea.</strong> Ves el precio total antes de pagar.</li>
<li><strong>Un agente de theLotter compra el boleto de papel en Estados Unidos.</strong> Antes del sorteo, suben a tu cuenta una copia escaneada. En Mega Millions puede ser una copia de los datos del boleto.</li>
<li><strong>Después del sorteo revisan tus números.</strong> Los premios menores se depositan en tu cuenta. El premio mayor normalmente se cobra ante la propia lotería, casi siempre en persona.</li>
</ol>
<p>Juegas en el sorteo oficial de Estados Unidos; no es una apuesta sobre el resultado. Ya hay un ganador peruano: theLotter publica en su lista a un jugador de Perú, con las iniciales K.G.D.R., que ganó US$30,000 en Mega Millions el 14 de noviembre de 2025.</p>

<h2>Cuánto cuesta</h2>
<p>Más que en Estados Unidos. Allá, una combinación de Powerball cuesta US$2 y una de Mega Millions, US$5. theLotter suma su cargo por comprar el boleto, guardarlo y gestionar los premios, y no se queda con nada de lo que ganes.</p>
<p>Fíjate en el total y no solo en el precio por combinación, porque hay un pedido mínimo: tres en Powerball y dos en Mega Millions. Revisa también si elegiste un solo sorteo o una suscripción, que se sigue cobrando hasta que la canceles. Si tu tarjeta es en soles, tu banco puede aplicar su propio tipo de cambio.</p>
<p>Para jugar <a href="/es/loterias/peru-tinka">La Tinka</a> o <a href="/es/loterias/peru-kabala">Kábala</a>, compra directamente en Perú. theLotter también las vende, pero no hace falta pagar a un intermediario por un boleto que tienes a la vuelta de la esquina.</p>

<h2>A qué hora son los sorteos en Perú</h2>
<p>Perú no cambia la hora y Estados Unidos sí. Por eso los sorteos se mueven una hora durante el año:</p>
<table>
<thead>
<tr><th>Lotería</th><th>Días</th><th>Noviembre a marzo</th><th>Marzo a noviembre</th></tr>
</thead>
<tbody>
<tr><td>Powerball</td><td>Lunes, miércoles y sábado</td><td>10:59 p.m.</td><td>9:59 p.m.</td></tr>
<tr><td>Mega Millions</td><td>Martes y viernes</td><td>11:00 p.m.</td><td>10:00 p.m.</td></tr>
</tbody>
</table>
<p>La venta cierra antes del sorteo, así que no lo dejes para el último momento. En nuestra página de <a href="/es/horarios-de-sorteos">horarios de sorteos</a> ves todas las loterías en tu hora, y en <a href="/es/resultados">resultados</a> publicamos los números después de cada sorteo.</p>

<h2>Qué impuestos se pagan</h2>
<p><strong>En Estados Unidos, normalmente retienen el 30%</strong> de un premio grande si el ganador vive en el extranjero. Algunos estados cobran además su propio impuesto. Perú no tiene un convenio con Estados Unidos para evitar la doble tributación, así que no cuentes con recuperar ese dinero.</p>
<p><strong>En Perú, no pudimos confirmar qué pasa con un premio ganado en el extranjero.</strong> A los premios de las loterías peruanas, como La Tinka, se les descuenta un 10% por el Impuesto a los Juegos, que retiene el organizador. No encontramos una regla clara de la Sunat para un boleto comprado en otro país. Si ganas una suma importante, consulta con un contador antes de cobrarla.</p>
<p>Además, el premio mayor que se anuncia se paga en 30 años. Si lo pides en efectivo, suele ser menos de la mitad. En la <a href="/es/calculadora-de-impuestos-loteria">calculadora de impuestos</a> puedes ver cuánto queda después de la retención de Estados Unidos.</p>

<h2>¿Es legal jugar desde Perú?</h2>
<p>No podemos darte un sí rotundo, así que te contamos lo que sabemos. theLotter acepta clientes de Perú. Su licencia es de la Autoridad de Juegos de Malta, no de Perú.</p>
<p>La Ley 31557 regula los juegos y las apuestas deportivas a distancia, y exige que esas plataformas tengan autorización del Mincetur. No encontramos que mencione la compra de boletos de loterías extranjeras a través de un intermediario. Si tienes dudas, consulta con el <a href="https://www.gob.pe/mincetur" target="_blank" rel="noopener">Mincetur</a> antes de jugar.</p>

<h2>Que siga siendo un juego</h2>
<p>La probabilidad de ganar el premio mayor de Powerball es de 1 en 292 millones, así que cuenta lo que pagas como un gasto. Ponte un límite antes de comprar y no intentes recuperar lo perdido. Si el juego te está causando problemas a ti o a alguien cercano, la <a href="tel:113">Línea 113</a> del Ministerio de Salud da orientación gratuita en salud mental.</p>
`,
  faqTitle: 'Preguntas frecuentes sobre jugar desde Perú',
  faqs: [
    { question: '¿Se puede jugar Powerball desde Perú?', answer: 'theLotter acepta pedidos de mayores de 18 años que viven en Perú y compra el boleto en Estados Unidos. Su licencia es de Malta, no de Perú.' },
    { question: '¿A qué hora es el sorteo de Powerball en Perú?', answer: 'Los lunes, miércoles y sábados a las 10:59 p.m. entre noviembre y marzo, y a las 9:59 p.m. el resto del año.' },
    { question: '¿A qué hora juega Mega Millions en Perú?', answer: 'Los martes y viernes a las 11:00 p.m. entre noviembre y marzo, y a las 10:00 p.m. el resto del año.' },
    { question: '¿Cuánto me descuentan si gano desde Perú?', answer: 'Estados Unidos normalmente retiene el 30% de un premio grande, y algunos estados cobran algo más. No pudimos confirmar si en Perú se paga otro impuesto por un premio ganado en el extranjero.' },
    { question: '¿Tengo que viajar a Estados Unidos para cobrar?', answer: 'No para los premios menores, que se depositan en tu cuenta de theLotter. El premio mayor casi siempre se cobra en persona ante la lotería.' },
  ],
  checked: 'Datos revisados el 26 de diciembre de 2026 con las páginas de theLotter, la lista de convenios tributarios de Perú que publica PwC, Enfoque Derecho y Líbero (impuesto a los premios en Perú) y la Ley 31557. Esta página es información general, no asesoría legal ni tributaria.',
}
