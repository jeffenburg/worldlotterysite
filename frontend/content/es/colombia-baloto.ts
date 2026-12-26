import type { Review } from '@/lib/reviews'

export const baloto: Review = {
  title: 'Baloto',
  updated_at: '2026-12-26',
  meta_title: 'Baloto: reglas, probabilidades e impuestos en Colombia',
  meta_description:
    'Cómo se juega Baloto: 5 números del 1 al 43 y una Superbalota del 1 al 16, 6,000 pesos por jugada, sorteos lunes, miércoles y sábado, y 20% de impuesto.',
  excerpt: 'Cómo funciona Baloto: la Superbalota, el sorteo Revancha y cuánto se queda de verdad quien gana un acumulado de 61,600 millones de pesos.',
  description: 'La lotería de acumulado nacional de Colombia, con tres sorteos por semana',
  content: `
<p>{hero}</p>
<p><strong>Baloto es la lotería de acumulado nacional de Colombia. Eliges 5 números del 1 al 43 y una Superbalota del 1 al 16. Los sorteos son a las 11 p. m. los lunes, miércoles y sábados, y cada jugada cuesta 6,000 pesos colombianos.</strong></p>
<table>
<tbody>
<tr><th>Probabilidad de ganar el acumulado</th><td>1 en 15,401,568</td></tr>
<tr><th>Acumulado inicial</th><td>4,000 millones de pesos</td></tr>
<tr><th>Revancha (opcional)</th><td>2,100 pesos más, con su propio acumulado desde 1,000 millones</td></tr>
<tr><th>Plazo para cobrar</th><td>365 días</td></tr>
<tr><th>Impuesto en Colombia</th><td>20%</td></tr>
</tbody>
</table>
<h2>Los acumulados más grandes</h2>
<p>El 3 de octubre de 2026, un boleto vendido en Nobsa (Boyacá) ganó 61,600 millones de pesos. El récord es casi el doble: 117,000 millones, que cayeron en Bucaramanga en 2012.</p>
<h2>Cuánto se queda el ganador</h2>
<p>En Colombia, los premios de lotería pagan el impuesto de ganancias ocasionales: un 20% fijo que se descuenta antes de entregar el dinero. En el acumulado de octubre de 2026 son unos 12,300 millones de pesos, así que quedan cerca de 49,300 millones.</p>
<h2>Revancha: otra oportunidad por menos dinero</h2>
<p>Por 2,100 pesos más, tus mismos números entran en Revancha, un sorteo aparte. La probabilidad de ganar es la misma que en Baloto y cuesta más o menos la tercera parte, pero su acumulado suele ser mucho menor: a finales de noviembre de 2026 iba en 2,400 millones de pesos, frente a los 21,600 millones de Baloto.</p>
<h2>El premio más pequeño</h2>
<p>Acertar solo la Superbalota ya tiene premio. Acertar solo uno de los otros cinco números, no.</p>
<h2>¿Se puede jugar Baloto desde otro país?</h2>
<p>Por ahora, theLotter, el sitio con el que trabajamos para la compra de boletos, no vende Baloto. De las loterías latinoamericanas que sí ofrece, las más parecidas son <a href="/es/loterias/peru-tinka">La Tinka de Perú</a> y <a href="/es/loterias/mexico-melate">Melate de México</a>.</p>
<p><em>Datos revisados el 26 de diciembre de 2026. Las reglas son de Noticias Caracol, el impuesto de Portafolio y el récord de Vanguardia. Las probabilidades están calculadas a partir de las reglas. La lotería es un juego de azar: ponte un presupuesto y juega solo si tienes la edad legal donde vives.</em></p>
<p>{related}</p>
`,
}
