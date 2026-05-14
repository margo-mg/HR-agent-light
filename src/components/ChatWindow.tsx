import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ratingQuestions } from '../data/ratingQuestions';
import type { ChatMessage, ChatRating, ChatSession } from '../types/chat';

interface ChatWindowProps {
  session: ChatSession | null;
  onSend: (message: string) => void;
  canChat: boolean;
}

const RatingShutter = ({ rating }: { rating: ChatRating }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={`rating-shutter ${open ? 'rating-shutter--open' : ''}`}>
      <div className="rating-shutter-body">
        <div className="rating-shutter-panel" id={panelId}>
          <ul className="rating-shutter-list">
            {ratingQuestions.map((q) => (
              <li key={q.key} className="rating-shutter-item">
                <span className="rating-shutter-label">{q.label}</span>
                <span className="rating-shutter-value" aria-label={`Оценка ${rating[q.key]} из 5`}>
                  {rating[q.key]} / 5
                </span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          className="rating-shutter-tab"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
        >
          Оценка
        </button>
      </div>
    </div>
  );
};

const formatElapsed = (elapsedMs: number) => {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `+${minutes}:${seconds}`;
};

const MessageBubble = ({ message }: { message: ChatMessage }) => {
  const sideClass = message.sender === 'recruiter' ? 'left' : 'right';
  return (
    <article className={`message ${sideClass}`}>
      <p className="author">{message.author}</p>
      <p className="text">{message.text}</p>
      <p className="time">{formatElapsed(message.elapsedFromStartMs)}</p>
    </article>
  );
};

export const ChatWindow = ({ session, onSend, canChat }: ChatWindowProps) => {
  const [messageDraft, setMessageDraft] = useState('');
  const messagesRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = messagesRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [session?.messages.length]);

  const isSendDisabled = useMemo(
    () => !canChat || !messageDraft.trim() || session?.isFinished,
    [canChat, messageDraft, session?.isFinished],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSendDisabled) return;
    onSend(messageDraft.trim());
    setMessageDraft('');
  };

  if (!canChat) {
    return (
      <section className="chat-window empty">
        <p>Заполните имя и выберите профессию и рекрутера, чтобы начать интервью.</p>
      </section>
    );
  }

  return (
    <section
      className={`chat-window${session?.rating ? ' chat-window--has-rating' : ''}`}
    >
      {session?.rating ? <RatingShutter rating={session.rating} /> : null}

      <div className="messages" ref={messagesRef}>
        {session?.messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          value={messageDraft}
          onChange={(event) => setMessageDraft(event.target.value)}
          placeholder={
            session?.isFinished
              ? 'Интервью завершено'
              : 'Введите ответ рекрутеру...'
          }
          disabled={Boolean(session?.isFinished)}
        />
        <button type="submit" disabled={isSendDisabled}>
          Отправить
        </button>
      </form>
    </section>
  );
};
