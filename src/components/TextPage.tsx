/** A plain page of titled sections: the privacy page and the terms share it. */

type TextPageProps = { title: string; sections: { heading: string; body: string }[] };

/** The title, then each section in order. */
export function TextPage({ title, sections }: TextPageProps) {
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{title}</h1>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-2">
          <h2 className="text-xl">{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </main>
  );
}
