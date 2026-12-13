import type { ArticleRecord } from '@/lib/api';

const policyLabels: Record<string, string> = {
  legal_compliance: 'Legal and publication rules',
  hate_harassment: 'Hate and harassment',
  violence_dangerous_content: 'Violence and dangerous instructions',
  sexual_safety: 'Sexual safety',
  self_harm: 'Self-harm',
  privacy: 'Privacy and personal data',
  fraud_illegal_facilitation: 'Fraud and illegal facilitation',
  accuracy_defamation: 'Accuracy and defamation',
  civic_integrity_manipulation: 'Civic integrity and manipulation',
  copyright_plagiarism: 'Copyright, plagiarism, and lawful use',
  fact_fiction_labeling: 'Fact and fiction labeling',
};

const statusLabels = {
  clear: 'CLEAR',
  flag: 'FLAGGED',
  uncertain: 'UNASSESSED',
} as const;

export default function PolicyReviewPanel({ article }: { article: ArticleRecord }) {
  const checks = article.moderationChecks || [];
  const reviewedAt = article.moderationReviewedAt ? new Date(article.moderationReviewedAt) : null;
  const validReviewTime = reviewedAt && !Number.isNaN(reviewedAt.getTime()) ? reviewedAt : null;
  const updatedAt = article.updatedAt ? Date.parse(article.updatedAt) : Number.NaN;
  const reviewIsStale = Boolean(validReviewTime && Number.isFinite(updatedAt) && updatedAt > validReviewTime.getTime());
  const reviewUnavailable = article.moderationStatus === 'Unavailable';

  return (
    <section className="policy-review-panel" aria-labelledby="policy-review-title">
      <div className="policy-review-heading">
        <div>
          <span className="section-index">AUTOMATED POLICY REVIEW</span>
          <h2 id="policy-review-title">Review checklist</h2>
        </div>
        {article.moderationStatus && (
          <span className={`policy-review-outcome ${article.moderationStatus === 'Approved' ? 'approved' : 'held'}`}>
            {article.moderationStatus === 'Approved' ? 'Passed' : reviewUnavailable ? 'Unreviewed' : 'Held'}
          </span>
        )}
      </div>

      {article.moderationReviewedAt ? (
        <div className="policy-review-meta">
          <span>{validReviewTime ? `${validReviewTime.toISOString().replace('T', ' ').slice(0, 16)} UTC` : 'Review time unavailable'}</span>
          {article.moderationModel && <span>Model: {article.moderationModel}</span>}
        </div>
      ) : (
        <p className="policy-review-empty">No automated review recorded. A policy review runs when an editor publishes this article.</p>
      )}

      {reviewIsStale && <p className="policy-review-empty">This review predates the latest article edits. Publish again to review the current version.</p>}
      {reviewUnavailable && (
        <p className="policy-review-empty">
          The moderation service was unavailable{article.moderationBypassed ? ', so this article was published without AI validation.' : '; no AI validation was completed.'}
        </p>
      )}
      {article.moderationReview && <p className="policy-review-summary">{article.moderationReview}</p>}

      {checks.length > 0 ? (
        <ul className="policy-review-checks">
          {checks.map((check, index) => (
            <li className="policy-review-check" key={`${check.id}-${index}`}>
              <div>
                <b>{policyLabels[check.id] || check.id}</b>
                <span className={`policy-check-status ${check.status}`}>{statusLabels[check.status]}</span>
              </div>
              {check.explanation && <p>{check.explanation}</p>}
            </li>
          ))}
        </ul>
      ) : article.moderationReviewedAt && !reviewUnavailable ? (
        <p className="policy-review-empty">Detailed policy checks are unavailable for this review. Run a new review to see the checklist.</p>
      ) : null}

      <p className="policy-review-disclaimer">
        AI assessment only: “clear” means no concern was detected in the supplied text. “Unassessed” does not by itself block publication. If the moderation service is unavailable, publication proceeds without AI validation; this is not legal advice or independent fact-checking.
      </p>
    </section>
  );
}
