import type { Review } from '@/lib/reviews'

export const chispazo: Review = {
  title: 'Chispazo',
  updated_at: '2026-12-26',
  meta_title: 'Chispazo: cómo se juega, horarios y probabilidades',
  meta_description:
    'Cómo se juega Chispazo: 5 números del 1 al 28, dos sorteos al día a las 15:00 y 21:15, premios desde dos aciertos y 1 en 98,280 de acertar los cinco.',
  excerpt: 'Dos sorteos al día, una probabilidad de 1 en 98,280 y una bolsa que siempre se reparte.',
  description: 'El 5 de 28 de México, con dos sorteos al día',
  content: `
<p>{hero}</p>
<p><strong>Chispazo se sortea dos veces al día, todos los días, a las 15:00 y a las 21:15, hora de la Ciudad de México. Eliges 5 números del 1 al 28. La probabilidad de acertar los cinco es de 1 en 98,280, una de las mejores de este sitio para un primer premio.</strong></p>
<p>{latest}</p>
<h2>Dos sorteos, dos nombres</h2>
<p>El de la noche es <em>Chispazo Clásico</em>, el original, de finales de los años noventa. El de la tarde, <em>Chispazo de las Tres</em>, llegó en 2017. Las reglas son las mismas, pero cada sorteo tiene su propio resultado, así que fíjate para cuál es tu boleto.</p>
<h2>Con dos aciertos ya ganas</h2>
<table>
<thead>
<tr><th>Aciertos</th><th>Probabilidad</th></tr>
</thead>
<tbody>
<tr><td>5</td><td>1 en 98,280</td></tr>
<tr><td>4</td><td>1 en 855</td></tr>
<tr><td>3</td><td>1 en 39</td></tr>
<tr><td>2</td><td>1 en 5.5</td></tr>
</tbody>
</table>
<p>No hay número adicional ni un primer premio fijo. La bolsa depende de las ventas, y theLotter la calcula en unos 150,000 pesos. Si nadie acierta los cinco, el dinero no se guarda para el siguiente sorteo: pasa a quienes acertaron cuatro.</p>
<h2>Jugar con seis o siete números</h2>
<p>La jugada básica cuesta unos 10 pesos en México. También puedes marcar seis números, que forman 6 combinaciones, o siete, que forman 21. El precio sube en la misma proporción, así que cada combinación vale lo mismo.</p>
<h2>En theLotter se llama Chispa Boom</h2>
<p>theLotter lo vende con el nombre de <strong>Chispa Boom</strong>, con boletos oficiales de Chispazo y un mínimo de cuatro combinaciones por pedido. Si buscas un premio más grande en México, está <a href="/es/loterias/mexico-melate">Melate</a>.</p>
<p class="button"><a href="/go/mexico-chispazo/article?lang=es" target="_blank" rel="noopener">Jugar a Chispazo en línea</a></p>
<p>{results}</p>
<p>{stats}</p>
<p><em>Datos revisados el 26 de diciembre de 2026. Los precios, las probabilidades y la historia son de Focus Gaming News; los horarios y las reglas para jugar en línea, de theLotter. La lotería es un juego de azar: ponte un presupuesto y juega solo si tienes la edad legal donde vives.</em></p>
<p>{related}</p>
`,
}
