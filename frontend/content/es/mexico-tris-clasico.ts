import type { Review } from '@/lib/reviews'

export const trisClasico: Review = {
  title: 'Tris Clásico',
  updated_at: '2026-12-26',
  meta_title: 'Tris Clásico: apuestas, cuánto paga y horarios',
  meta_description:
    'Cómo se juega Tris Clásico: cinco cifras del 0 al 9, cuánto paga cada tipo de apuesta por peso, la probabilidad de cada una y los horarios de los sorteos.',
  excerpt: 'Aquí no hay bolsa acumulada: son cinco cifras en orden, con pagos fijos por cada peso.',
  description: 'El juego mexicano de cinco cifras en el que importa el orden',
  content: `
<p>{hero}</p>
<p><strong>Tris no es una lotería como las demás. Salen cinco cifras del 0 al 9, en orden y con posibles repeticiones, y tú apuestas a cuáles serán. Tris Clásico es el sorteo de las 21:00, el último de los cinco que hay cada día en México.</strong></p>
<h2>Cuánto paga cada apuesta</h2>
<p>Eliges el tipo de apuesta y cuánto dinero le pones. El pago es fijo por cada peso apostado:</p>
<table>
<thead>
<tr><th>Apuesta</th><th>Qué necesitas</th><th>Probabilidad</th><th>Paga por peso</th></tr>
</thead>
<tbody>
<tr><td>Directa 5</td><td>Las cinco cifras, en orden</td><td>1 en 100,000</td><td>50,000 pesos</td></tr>
<tr><td>Par inicial o par final</td><td>Las dos primeras o las dos últimas cifras</td><td>1 en 100</td><td>50 pesos</td></tr>
<tr><td>Número inicial o final</td><td>La primera o la última cifra</td><td>1 en 10</td><td>5 pesos</td></tr>
</tbody>
</table>
<p>Supón que sale 6-2-2-9-5. La Directa 5 necesita exactamente 62295. El par final solo necesita el 95 del final, y el número inicial, solo el 6 del principio.</p>
<h2>Ninguna apuesta conviene más que otra</h2>
<p>Si multiplicas la probabilidad por el pago, todas las apuestas de la tabla dan lo mismo: en promedio, 50 centavos de vuelta por cada peso. Lo único que eliges de verdad es entre ganar poco a menudo o mucho casi nunca.</p>
<h2>Cinco sorteos al día</h2>
<table>
<thead>
<tr><th>Sorteo</th><th>Hora de la Ciudad de México</th></tr>
</thead>
<tbody>
<tr><td>Tris Medio Día</td><td>13:00</td></tr>
<tr><td>Tris de las Tres</td><td>15:00</td></tr>
<tr><td>Tris Extra</td><td>17:00</td></tr>
<tr><td>Tris de las Siete</td><td>19:00</td></tr>
<tr><td>Tris Clásico</td><td>21:00</td></tr>
</tbody>
</table>
<p>Cada sorteo tiene su propio resultado, así que un boleto para uno no sirve en el siguiente.</p>
<h2>Jugar en línea</h2>
<p>theLotter solo ofrece el sorteo de las 21:00, con el nombre de <strong>Triple Chance Clásico</strong> y un mínimo de tres combinaciones por pedido. Aquí no publicamos los resultados de Tris. Si prefieres elegir números para un premio mayor, prueba <a href="/es/loterias/mexico-chispazo">Chispazo</a> o <a href="/es/loterias/mexico-melate">Melate</a>.</p>
<p class="button"><a href="/go/mexico-tris-clasico/article?lang=es" target="_blank" rel="noopener">Jugar a Tris Clásico en línea</a></p>
<p><em>Datos revisados el 26 de diciembre de 2026. Los pagos y las reglas para jugar en línea son de theLotter; los horarios y el resultado de ejemplo, de La Razón. El valor de cada apuesta es un cálculo nuestro. La lotería es un juego de azar: ponte un presupuesto y juega solo si tienes la edad legal donde vives.</em></p>
<p>{related}</p>
`,
}
