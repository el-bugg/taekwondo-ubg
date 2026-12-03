import { Download, ExternalLink, FileText } from 'lucide-react'
import { letterTemplates } from '@/lib/letter-templates'

export default function LetterTemplateCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {letterTemplates.map(template => (
        <article key={template.slug} className="card-surface flex h-full flex-col p-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
            <FileText className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-base font-semibold text-[var(--tkd-ink)]">{template.title}</h2>
          <p className="mt-1 flex-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{template.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`/templates/${template.file}`} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">
              <ExternalLink className="h-4 w-4" /> Buka &amp; Cetak
            </a>
            <a href={`/templates/${template.file}`} download className="btn-primary btn-sm">
              <Download className="h-4 w-4" /> Unduh
            </a>
          </div>
        </article>
      ))}
    </div>
  )
}
