export function FaqList({ title, faqs }: { title: string; faqs: { question: string; answer: string }[] }) {
  return (
    <section className="pt-12">
      <div className="rounded-[1.75rem] bg-surface p-6 ring-1 ring-black/5 sm:p-8">
        <h2 className="font-display text-2xl font-extrabold">{title}</h2>
        <div className="mt-5 space-y-5">
          {faqs.map((f) => (
            <div key={f.question}>
              <h3 className="font-display font-bold">{f.question}</h3>
              <p className="mt-1 max-w-3xl leading-relaxed text-muted">{f.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
