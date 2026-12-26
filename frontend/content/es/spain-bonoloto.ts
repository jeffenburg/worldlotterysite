import type { Review } from '@/lib/reviews'

export const bonoloto: Review = {
  title: 'BonoLoto',
  updated_at: '2026-12-26',
  meta_title: 'BonoLoto: sorteo diario, probabilidades y premios',
  meta_description:
    'BonoLoto explicada: la lotería española de todas las noches, 6 números de 49 a 0.50 € por apuesta. Comparación con La Primitiva, probabilidades e impuestos.',
  excerpt: 'Cómo funciona la lotería española de todas las noches y en qué se diferencia de La Primitiva.',
  description: 'La lotería española de todas las noches: 6 números de 49',
  content: `
<p>{hero}</p>
<p><strong>BonoLoto es la lotería diaria de España: hay sorteo todas las noches de la semana a las 21:30, hora de España, y cada apuesta cuesta allá 0.50 €. Eliges 6 números del 1 al 49. El boleto mínimo en España es de dos apuestas, es decir, 1 €.</strong></p>
<p>{latest}</p>
<h2>La misma probabilidad que La Primitiva, a mitad de precio</h2>
<p>BonoLoto usa el mismo formato de 6 números de 49 que <a href="/es/loterias/spain-la-primitiva">La Primitiva</a>, así que acertar los seis es igual de difícil. Lo que cambia es el dinero.</p>
<table>
<tbody>
<tr><th></th><th>BonoLoto</th><th>La Primitiva</th></tr>
<tr><th>Precio por apuesta en España</th><td>0.50 €</td><td>1 €</td></tr>
<tr><th>Sorteos por semana</th><td>7</td><td>3</td></tr>
<tr><th>Probabilidad de acertar seis</th><td>1 en 13,983,816</td><td>1 en 13,983,816</td></tr>
<tr><th>Premio récord</th><td>Más de 10.6 millones de euros</td><td>Más de 126 millones de euros</td></tr>
</tbody>
</table>
<p>La Primitiva puede crecer mucho más porque para su premio máximo también hace falta el reintegro, y eso es diez veces más difícil. Si buscas una apuesta barata y no te importa que el premio mayor sea más pequeño, BonoLoto te conviene más.</p>
<h2>Cómo leer un resultado de BonoLoto</h2>
<p>Cada resultado trae ocho números, y dos de ellos no son parte de tus seis:</p>
<ul>
<li><strong>Complementario:</strong> una séptima bola que solo importa si acertaste cinco.</li>
<li><strong>Reintegro:</strong> una cifra del 0 al 9 impresa en el boleto. Si coincide, te devuelven lo jugado.</li>
</ul>
<h2>Premios y probabilidades</h2>
<table>
<tbody>
<tr><th>Aciertos</th><th>Probabilidad por apuesta</th></tr>
<tr><td>6 números</td><td>1 en 13,983,816</td></tr>
<tr><td>5 + complementario</td><td>1 en 2,330,636</td></tr>
<tr><td>5 números</td><td>1 en 55,491</td></tr>
<tr><td>4 números</td><td>1 en 1,032</td></tr>
<tr><td>3 números</td><td>1 en 57, con un premio fijo de 4 €</td></tr>
<tr><td>Reintegro</td><td>1 en 10, te devuelven lo jugado</td></tr>
</tbody>
</table>
<h2>Cuánto cuesta jugar todos los días</h2>
<p>El precio es tan bajo que es fácil olvidar que hay sorteo a diario. El mínimo de 1 € cada noche suma 365 € al año. Con esas dos apuestas diarias, lo esperable sería acertar los seis números más o menos una vez cada 19,000 años.</p>
<h2>El récord</h2>
<p>Una sola persona ganó más de 10.6 millones de euros en Lorca (Murcia) el 17 de enero de 2024. El juego existe desde el 28 de febrero de 1988.</p>
<h2>Impuestos y cobro</h2>
<p>En España, los primeros 40,000 € de un premio están exentos y se retiene el 20% de lo que pase de ahí. Un premio de 60,000 € se queda en 56,000 €. Los boletos comprados en España caducan tres meses después del sorteo.</p>
<h2>Jugar desde fuera de España</h2>
<p>theLotter, el sitio con el que trabajamos, compra boletos oficiales por ti. Cuesta más que en España, porque el precio incluye ese servicio.</p>
<p>{results}</p>
<p>{stats}</p>
<p><em>Datos revisados el 26 de diciembre de 2026. El precio, los impuestos y el cobro son de Madrid Actual; las probabilidades y la historia, de maxiloto.es. La lotería es un juego de azar: ponte un presupuesto y juega solo si tienes la edad legal donde vives.</em></p>
<p>{related}</p>
`,
}
