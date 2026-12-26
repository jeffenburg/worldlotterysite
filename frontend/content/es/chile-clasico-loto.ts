import type { Review } from '@/lib/reviews'

export const lotoChile: Review = {
  title: 'Loto Chile',
  updated_at: '2026-12-26',
  meta_title: 'Loto de Chile: reglas, probabilidades, precios y extras',
  meta_description:
    'Cómo se juega el Loto de Chile: 6 números del 1 al 41, desde 1,000 pesos, sorteos martes, jueves y domingo, y qué suman Recargado, Revancha y Jubilazo.',
  excerpt: 'El Loto de Chile cuesta desde 1,000 pesos y tiene seis extras opcionales. Te contamos qué compras con cada uno.',
  description: 'El 6 de 41 de Polla Chilena, con una escalera de sorteos adicionales',
  content: `
<p>{hero}</p>
<p><strong>El Loto, conocido durante años como Loto Clásico, es el juego principal de Polla Chilena, la lotería estatal de Chile. Eliges 6 números del 1 al 41. Los sorteos son a las 9 p. m. los martes, jueves y domingos, y el juego básico cuesta 1,000 pesos chilenos.</strong></p>
<p>Como solo hay 41 números, la probabilidad de acertar los seis es de 1 en 4,496,388. En el formato clásico de otros países, 6 de 49, es unas tres veces más difícil.</p>
<h2>La escalera de extras</h2>
<p>El boleto básico es solo el primer peldaño. Cada extra vuelve a usar tus números en otro sorteo o suma un beneficio, y se agregan en orden:</p>
<table>
<thead>
<tr><th>Tu boleto</th><th>Precio (pesos chilenos)</th></tr>
</thead>
<tbody>
<tr><td>Loto</td><td>1,000</td></tr>
<tr><td>+ Recargado</td><td>1,500</td></tr>
<tr><td>+ Revancha</td><td>1,800</td></tr>
<tr><td>+ Desquite</td><td>2,000</td></tr>
<tr><td>+ Jubilazo o Multiplicar</td><td>2,500</td></tr>
<tr><td>+ los dos</td><td>3,000</td></tr>
<tr><td>+ Jubilazo 50 años</td><td>3,500</td></tr>
</tbody>
</table>
<ul>
<li><strong>Recargado, Revancha y Desquite</strong> son sorteos adicionales con tus mismos seis números.</li>
<li><strong>Jubilazo</strong> paga un ingreso mensual de 500,000 pesos o de 1 millón, en lugar de un solo pago.</li>
<li><strong>Multiplicar</strong> multiplica algunos de los premios menores, pero no el premio mayor.</li>
</ul>
<h2>El comodín</h2>
<p>La séptima bolita, el comodín, crea versiones «súper» de los premios menores. La forma más fácil de ganar algo es la súper dupla: dos números más el comodín.</p>
<h2>Jugar desde fuera de Chile</h2>
<p>theLotter, el sitio con el que trabajamos para la compra de boletos, ya no ofrece el Loto de Chile. La lotería más cercana que sí vende es <a href="/es/loterias/peru-tinka">La Tinka de Perú</a>.</p>
<p><em>Datos revisados el 26 de diciembre de 2026. Los precios y los días de sorteo son de T13; la explicación de los extras, de Focus Gaming News. Las probabilidades están calculadas a partir de las reglas. La lotería es un juego de azar: ponte un presupuesto y juega solo si tienes la edad legal donde vives.</em></p>
<p>{related}</p>
`,
}
