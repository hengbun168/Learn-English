'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { Award, CalendarDays, Eye, Hash, UserRound } from 'lucide-react';
import type { Certificate } from '@/types';
import { formatDate } from '@/lib/utils';
import { Badge, Card, EmptyState } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CertificateView } from '@/components/ui/CertificateView';

const KIND_LABEL: Record<Certificate['kind'], string> = {
  assessment: 'Level assessment',
  special: 'Special challenge',
};

/**
 * Grid of locally stored certificates with a modal preview + print action.
 * Certificates are local study records only — nothing here is verified by a server.
 */
export function CertificateGallery({
  certificates,
  emptyTitle = 'No certificates yet',
  emptyDescription = 'Pass any assessment or special challenge to earn a local certificate. A better retake upgrades your certificate score.',
  emptyAction,
}: {
  certificates: Certificate[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeModal = useCallback(() => setSelectedId(null), []);

  if (certificates.length === 0) {
    return <EmptyState icon={Award} title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  const selected = certificates.find((certificate) => certificate.id === selectedId) ?? null;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {certificates.map((certificate) => {
          const levelLabel =
            certificate.levelLabel || (certificate.kind === 'assessment' ? 'CEFR Level Assessment' : 'Special Challenge');
          return (
            <Card key={certificate.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge tone="green">{certificate.score}%</Badge>
              </div>

              <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
                {KIND_LABEL[certificate.kind]}
              </p>
              <h3 className="mt-0.5 text-base font-bold leading-6 text-ink">{certificate.quizTitle}</h3>

              <div className="mt-2">
                <Badge tone="brand">{levelLabel}</Badge>
              </div>

              <div className="mt-4 flex-1 space-y-2 text-sm">
                <p className="flex items-start gap-2 text-muted">
                  <UserRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words">
                    Awarded to <span className="font-semibold text-ink">{certificate.recipientName}</span>
                  </span>
                </p>
                <p className="flex items-start gap-2 text-muted">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Issued{' '}
                    {formatDate(certificate.issuedAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </p>
                <p className="flex items-start gap-2 text-muted">
                  <Hash className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-all font-mono text-xs font-semibold leading-5 text-ink">
                    {certificate.reference}
                  </span>
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                onClick={() => setSelectedId(certificate.id)}
                aria-label={`View and print certificate for ${certificate.quizTitle}`}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                View &amp; print
              </Button>
            </Card>
          );
        })}
      </div>

      <Modal
        open={selected !== null}
        onClose={closeModal}
        title={selected ? `Certificate · ${selected.quizTitle}` : 'Certificate'}
        description="Preview your local certificate. Use “Print certificate” to print it or save it as a PDF from your browser’s print dialog."
        size="xl"
        footer={
          <Button variant="outline" onClick={closeModal}>
            Close
          </Button>
        }
      >
        {selected && <CertificateView certificate={selected} />}
      </Modal>
    </>
  );
}
