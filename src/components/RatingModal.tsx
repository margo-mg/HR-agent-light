import { useMemo, useState } from 'react';
import { ratingQuestions } from '../data/ratingQuestions';
import type { ChatRating } from '../types/chat';

interface RatingModalProps {
  open: boolean;
  isSubmitting?: boolean;
  submitError?: string | null;
  onSubmit: (rating: ChatRating) => void | Promise<void>;
}

export const RatingModal = ({
  open,
  isSubmitting = false,
  submitError = null,
  onSubmit,
}: RatingModalProps) => {
  const [values, setValues] = useState<ChatRating>({
    comfort: 5,
    continuation: 5,
    humanLike: 5,
  });

  const ready = useMemo(
    () =>
      values.comfort >= 1 &&
      values.comfort <= 5 &&
      values.continuation >= 1 &&
      values.continuation <= 5 &&
      values.humanLike >= 1 &&
      values.humanLike <= 5,
    [values],
  );

  if (!open) return null;

  return (
    <div className="modal-overlay" role="presentation">
      <div className="modal" role="dialog" aria-modal="true">
        <h3>Оценка интервью</h3>
        {ratingQuestions.map((question) => (
          <label key={question.key}>
            <span>{question.label}</span>
            <select
              value={values[question.key]}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [question.key]: Number(event.target.value),
                }))
              }
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}

        {submitError ? (
          <p className="modal-error" role="alert">
            {submitError}
          </p>
        ) : null}

        <button
          type="button"
          disabled={!ready || isSubmitting}
          onClick={() => {
            void onSubmit(values);
          }}
        >
          {isSubmitting ? 'Сохранение…' : 'Сохранить оценку'}
        </button>
      </div>
    </div>
  );
};
