'use client';

import { Award, Printer } from 'lucide-react';
import type { Certificate } from '@/types';
import { formatDate } from '@/lib/utils';
import { Button } from './Button';

export function CertificateView({
  certificate,
  showActions = true,
}: {
  certificate: Certificate;
  showActions?: boolean;
}) {
  const name = certificate.recipientName.trim() || 'Fonzy English Academy Learner';
  const label = certificate.levelLabel || (certificate.kind === 'assessment' ? 'CEFR Level Assessment' : 'Special Challenge');

  return (
    <div>
      {showActions && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            This is a local study record, not an accredited qualification. You can print it or save it as a PDF from the print dialog.
          </p>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print certificate
          </Button>
        </div>
      )}
      <article
        className="certificate-print relative overflow-hidden rounded-3xl border-[6px] border-double border-brand-600 bg-white px-6 py-9 text-center text-navy-900 shadow-card sm:px-12 sm:py-12"
        aria-label={`Certificate for ${name}`}
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-brand-50" aria-hidden="true" />
        <div className="relative">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Award className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-xs font-extrabold uppercase tracking-[0.28em] text-brand-700">Fonzy English Academy</p>
          <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">Certificate of Achievement</h2>
          <p className="mt-6 text-sm text-navy-700">This certifies that</p>
          <p className="mt-2 break-words text-3xl font-extrabold text-navy-900 sm:text-4xl">{name}</p>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-navy-700">
            has successfully completed <span className="font-bold text-navy-900">{certificate.quizTitle}</span> with a score of{' '}
            <span className="font-bold text-navy-900">{certificate.score}%</span>.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">{label}</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Passed · 70% or above</span>
          </div>
          <div className="mt-9 grid gap-5 border-t border-navy-900/10 pt-6 text-left text-xs text-navy-700 sm:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-navy-900">Issued</p>
              <p className="mt-1 text-sm">{formatDate(certificate.issuedAt, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-navy-900">Reference</p>
              <p className="mt-1 break-all text-sm font-semibold">{certificate.reference}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-navy-900">Issued by</p>
              <p className="mt-1 text-sm">Fonzy English Academy · Local record</p>
            </div>
          </div>
          <p className="mt-7 border-t border-navy-900/10 pt-4 text-[11px] leading-5 text-navy-700">
            Locally issued by this app on the learner’s device. This certificate is not accredited, not verified by any institution and is not an official CEFR or exam result.
          </p>
        </div>
      </article>
    </div>
  );
}
