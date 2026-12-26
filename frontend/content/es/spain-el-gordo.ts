import type { Review } from '@/lib/reviews'

// The English review's section on the current jackpot run is left out: it is dated, and the hero shows the live jackpot.
export const elGordo: Review = {
  title: 'El Gordo de la Primitiva',
  updated_at: '2026-12-26',
  meta_title: 'El Gordo de la Primitiva: cómo se juega y probabilidades',
  meta_description:
    'El Gordo de la Primitiva: 5 números del 1 al 54 y un número clave por 1.50 €, sorteo cada domingo. Premios, probabilidades, impuestos y cómo jugar en línea.',
  excerpt: 'La lotería española de los domingos: 1.50 € por apuesta y la mejor probabilidad de ganar el premio mayor entre las grandes loterías que reseñamos.',
  description: 'La lotería española de los domingos: 5 números de 54 y un número clave',
  content: `
<p>{hero}</p>
<p><strong>El Gordo de la Primitiva es la lotería española de los domingos, y ofrece la mejor probabilidad de ganar el premio mayor entre las grandes loterías que reseñamos: 1 en 31.6 millones. Eliges 5 números del 1 al 54 y un número clave del 0 al 9, y cada apuesta cuesta 1.50 €. Con solo acertar el número clave te devuelven lo jugado. No es la famosa Lotería de Navidad: ese es otro juego, y más abajo te lo explicamos. Desde fuera de España se puede jugar en línea con theLotter.</strong></p>
<p>En esta reseña verás cómo funciona, por qué es más fácil de ganar, cómo es la devolución, qué impuestos cobra España y cómo distinguir a los dos «Gordos».</p>
<h2>El Gordo de la Primitiva en resumen</h2>
<table>
<tbody>
<tr><th>País</th><td>España. Lo organiza Loterías y Apuestas del Estado, la lotería estatal</td></tr>
<tr><th>Cómo se juega</th><td>5 números del 1 al 54 y 1 número clave del 0 al 9</td></tr>
<tr><th>Día de sorteo</th><td>Domingo por la noche</td></tr>
<tr><th>Precio en España</th><td>1.50 € por apuesta</td></tr>
<tr><th>Probabilidad del premio mayor</th><td>1 en 31,625,100</td></tr>
<tr><th>Probabilidad de ganar un premio</th><td>Cerca de 1 en 16, y 1 en 10 de que al menos te devuelvan lo jugado</td></tr>
<tr><th>Parte de las ventas que va a premios</th><td>55%</td></tr>
<tr><th>Premio mayor</th><td>Se acumula hasta que alguien lo gana, desde un mínimo garantizado de varios millones de euros</td></tr>
<tr><th>Impuesto en España</th><td>20% sobre la parte del premio que pase de 40,000 €</td></tr>
</tbody>
</table>
<p>{latest}</p>
<h2>¿De cuál de los dos Gordos hablamos?</h2>
<p>En España se llama «El Gordo» a dos cosas muy distintas:</p>
<ul>
<li><strong>El Gordo de la Primitiva</strong> (el de esta página) es una lotería en la que eliges tus números. Se sortea todos los domingos desde 1993 y el premio mayor se acumula.</li>
<li><strong>El Gordo de Navidad</strong> es el primer premio del Sorteo Extraordinario de Navidad, que se celebra una vez al año, el 22 de diciembre, en el Teatro Real de Madrid. Los niños del colegio de San Ildefonso cantan los números ganadores en vivo por televisión. No eliges tus números: compras un décimo con el número ya impreso, que cuesta 20 €, y el primer premio es de 400,000 € por décimo.</li>
</ul>
<p>Los dos los organiza la misma lotería estatal y los dos son toda una institución en España, pero esta reseña trata del juego semanal.</p>
<h2>Cómo funciona El Gordo de la Primitiva</h2>
<p><strong>Eliges cinco números del 1 al 54 y un número clave del 0 al 9.</strong> Si aciertas los cinco y también el número clave, ganas el premio mayor.</p>
<p>El número clave hace dos cosas:</p>
<ul>
<li>Separa el premio mayor (5 + número clave) del segundo premio (5 números sin él).</li>
<li>Por sí solo gana el <strong>reintegro</strong>: te devuelven tu 1.50 €. La probabilidad es de 1 en 10 en cada apuesta, así que recuperas lo jugado más o menos una de cada diez veces.</li>
</ul>
<h2>¿Cuándo se sortea El Gordo?</h2>
<p>Una vez por semana, <strong>todos los domingos por la noche</strong> en España. La venta de boletos cierra antes, ese mismo domingo, así que no lo dejes para el último minuto. Si juegas desde América, recuerda que allá es varias horas más tarde.</p>
<h2>Las probabilidades: el premio mayor menos difícil</h2>
<p>Hay <strong>31,625,100 combinaciones posibles</strong>. Parecen muchas, hasta que las comparas:</p>
<table>
<thead>
<tr><th>Lotería</th><th>Probabilidad del premio mayor</th><th>Cuántas veces más difícil que El Gordo</th></tr>
</thead>
<tbody>
<tr><td>El Gordo de la Primitiva</td><td>1 en 31,625,100</td><td>-</td></tr>
<tr><td>EuroMillones y EuroJackpot</td><td>1 en 139,838,160</td><td>Unas 4.4</td></tr>
<tr><td>Mega Millions</td><td>1 en 290,472,336</td><td>Unas 9.2</td></tr>
<tr><td>Powerball</td><td>1 en 292,201,338</td><td>Unas 9.2</td></tr>
<tr><td>SuperEnalotto</td><td>1 en 622,614,630</td><td>Unas 19.7</td></tr>
</tbody>
</table>
<p>A cambio, el premio es más pequeño: en El Gordo se habla de millones o decenas de millones, no de cientos de millones. Pero <strong>por cada euro que juegas, la probabilidad de ganar un premio que te cambie la vida es mucho mejor aquí</strong> que en los gigantes de Estados Unidos.</p>
<h2>Categorías de premios y probabilidades</h2>
<table>
<thead>
<tr><th>Aciertos</th><th>Probabilidad</th></tr>
</thead>
<tbody>
<tr><td>5 + número clave (premio mayor)</td><td>1 en 31,625,100</td></tr>
<tr><td>5</td><td>1 en 3,513,900</td></tr>
<tr><td>4 + número clave</td><td>1 en 129,082</td></tr>
<tr><td>4</td><td>1 en 14,342</td></tr>
<tr><td>3 + número clave</td><td>1 en 2,689</td></tr>
<tr><td>3</td><td>1 en 299</td></tr>
<tr><td>2 + número clave</td><td>1 en 172</td></tr>
<tr><td>2</td><td>1 en 19</td></tr>
<tr><td>Solo el número clave (devolución)</td><td>1 en 10</td></tr>
</tbody>
</table>
<p>El 55% de las ventas vuelve a los jugadores en premios, que se reparten entre los ganadores de cada categoría. Por eso los montos cambian de una semana a otra.</p>
<h2>¿Cuántos impuestos pagan los premios de El Gordo?</h2>
<p>España cobra el <strong>20% sobre la parte del premio que pase de 40,000 €</strong>, y lo descuenta antes de pagarte. Un premio de 40,000 € no paga nada, uno de 100,000 € se queda en 88,000 €, y de uno de 10 millones recibirías 8,008,000 €. Si vives fuera de España, tu país también puede cobrar impuestos.</p>
<p>La misma regla vale para la Lotería de Navidad: un décimo premiado con los 400,000 € del Gordo paga 328,000 €.</p>
<p>{results}</p>
<h2>Números calientes y fríos</h2>
<p>{hotcold}</p>
<p>Con un sorteo por semana, la muestra todavía es pequeña, y cada domingo se empieza de cero. El único consejo que sí sirve: <strong>evita los números que juega todo el mundo</strong>, como los cumpleaños y los dibujos sobre el boleto. Así, si ganas, es menos probable que tengas que compartir el premio.</p>
<p>{stats}</p>
<h2>¿Se puede jugar a El Gordo desde fuera de España?</h2>
<p>Sí. <strong>Puedes jugar a El Gordo de la Primitiva en línea con theLotter</strong> desde la mayoría de los países, siempre que las leyes de tu país lo permitan y seas mayor de 18 años. Los representantes locales de theLotter compran por ti un boleto oficial español, y verás una copia escaneada en tu cuenta antes del sorteo. theLotter no se queda con parte de tu premio, aunque el impuesto español se aplica a lo que pase de 40,000 €. En su sitio, la cuenta regresiva muestra hasta cuándo puedes participar.</p>
<p class="button"><a href="/go/spain-el-gordo/article?lang=es" target="_blank" rel="noopener">Jugar a El Gordo en línea</a></p>
<h2>Nuestra opinión: ¿vale la pena El Gordo de la Primitiva?</h2>
<ul>
<li><strong>Lo bueno:</strong> la mejor probabilidad de ganar el premio mayor entre las grandes loterías que reseñamos, unas 9 veces mejor que en Powerball. Te devuelven lo jugado en 1 de cada 10 apuestas. Y el boleto es barato: 1.50 €.</li>
<li><strong>Lo malo:</strong> solo hay un sorteo por semana. El premio mayor es de millones, no de cientos de millones. Y España cobra un 20% sobre los premios grandes.</li>
</ul>
<p>Si prefieres una oportunidad más realista de ganar unos millones antes que una casi imposible de ganar mil millones, El Gordo es una de las loterías más sensatas que puedes jugar.</p>
<h2>Preguntas frecuentes sobre El Gordo de la Primitiva</h2>
<h3>¿Cuándo se sortea El Gordo de la Primitiva?</h3>
<p>Todos los domingos por la noche, en España.</p>
<h3>¿Cuántos números se eligen en El Gordo?</h3>
<p>Cinco números del 1 al 54 y un número clave del 0 al 9.</p>
<h3>¿Qué probabilidad hay de ganar el premio mayor de El Gordo?</h3>
<p>1 en 31,625,100, la mejor entre las grandes loterías que reseñamos. Si aciertas solo el número clave te devuelven lo jugado, con una probabilidad de 1 en 10.</p>
<h3>¿Cuánto cuesta un boleto de El Gordo?</h3>
<p>1.50 € por apuesta en España. El precio en línea con theLotter incluye un cargo por el servicio.</p>
<h3>¿El Gordo de la Primitiva es lo mismo que la Lotería de Navidad?</h3>
<p>No. La Lotería de Navidad se sortea una vez al año, el 22 de diciembre, con números ya impresos, y su primer premio también se llama «El Gordo». El Gordo de la Primitiva es un juego semanal en el que eliges tus números.</p>
<h3>¿Los premios de El Gordo pagan impuestos?</h3>
<p>Sí. España cobra el 20% de la parte del premio que pase de 40,000 €, y lo descuenta antes de pagar.</p>
<h3>¿Puedo jugar a El Gordo desde fuera de España?</h3>
<p>Sí. Puedes jugar en línea con theLotter, que compra un boleto oficial por ti, siempre que sea legal jugar donde vives.</p>
<p>{explainer}</p>
<p><em>Datos revisados el 14 de diciembre de 2026. Las reglas y las probabilidades son de Loterías y Apuestas del Estado. Las estadísticas de números salen de nuestro propio archivo de resultados. La lotería es un juego de azar: juega por diversión, ponte un presupuesto y hazlo solo si eres mayor de 18 años.</em></p>
<p>{related}</p>
`,
}
