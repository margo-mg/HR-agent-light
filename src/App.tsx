import { useMemo, useState } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { RatingModal } from './components/RatingModal';
import { TopPanel } from './components/TopPanel';
import { type Profession } from './data/professions';
import { recruiterMap } from './data/recruiters';
import { getRecruiterScenario } from './data/scenarios';
import {
  createInitialHAccountantMachine,
  getHAccountantGreeting,
  isHAccountantProfession,
  processHAccountantTurn,
} from './lib/hAccountantFlow';
import {
  createInitialHProductOwnerMachine,
  getHProductOwnerGreeting,
  isHProductOwnerProfession,
  processHProductOwnerTurn,
} from './lib/hProductOwnerFlow';
import {
  createInitialHJavaDeveloperMachine,
  getHJavaDeveloperGreeting,
  isHJavaDeveloperProfession,
  processHJavaDeveloperTurn,
} from './lib/hJavaDeveloperFlow';
import {
  createInitialHPythonDeveloperMachine,
  getHPythonDeveloperGreeting,
  isHPythonDeveloperProfession,
  processHPythonDeveloperTurn,
} from './lib/hPythonDeveloperFlow';
import {
  createInitialHClientManagerMachine,
  getHClientManagerGreeting,
  isHClientManagerProfession,
  processHClientManagerTurn,
} from './lib/hClientManagerFlow';
import {
  createInitialHFrontendDeveloperMachine,
  getHFrontendDeveloperGreeting,
  isHFrontendDeveloperProfession,
  processHFrontendDeveloperTurn,
} from './lib/hFrontendDeveloperFlow';
import {
  createInitialHProjectManagerMachine,
  getHProjectManagerGreeting,
  isHProjectManagerProfession,
  processHProjectManagerTurn,
} from './lib/hProjectManagerFlow';
import {
  createInitialHRetailCashierMachine,
  getHRetailCashierGreeting,
  isHRetailCashierProfession,
  processHRetailCashierTurn,
} from './lib/hRetailCashierFlow';
import type {
  ChatMessage,
  ChatRating,
  ChatSession,
  RecruiterId,
} from './types/chat';
import { getSupabase, isSupabaseConfigured } from './lib/supabase';
import { getRuntimeSupabaseLoadStatus } from './lib/runtimeSupabaseStatus';
import './App.css';

type SessionsState = Record<RecruiterId, ChatSession>;

const createEmptySession = (recruiterId: RecruiterId): ChatSession => ({
  recruiterId,
  startedAt: null,
  messages: [],
  currentQuestionIndex: 0,
  isFinished: false,
  rating: null,
  hAccountantMachine: null,
  hProductOwnerMachine: null,
  hProjectManagerMachine: null,
  hJavaDeveloperMachine: null,
  hPythonDeveloperMachine: null,
  hFrontendDeveloperMachine: null,
  hClientManagerMachine: null,
  hRetailCashierMachine: null,
});

const createMessage = (
  recruiterId: RecruiterId,
  sender: 'recruiter' | 'user',
  author: string,
  text: string,
  startedAt: number,
): ChatMessage => {
  const sentAt = Date.now();
  return {
    id: `${sentAt}-${Math.random().toString(36).slice(2, 8)}`,
    recruiterId,
    sender,
    author,
    text,
    sentAt,
    elapsedFromStartMs: sentAt - startedAt,
  };
};

function App() {
  const [userName, setUserName] = useState('');
  const [selectedProfession, setSelectedProfession] = useState<Profession | null>(
    null,
  );
  const [activeRecruiterId, setActiveRecruiterId] = useState<RecruiterId | null>(
    null,
  );
  const [chatSessions, setChatSessions] = useState<SessionsState>({
    C: createEmptySession('C'),
    D: createEmptySession('D'),
    H: createEmptySession('H'),
  });
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingSubmitError, setRatingSubmitError] = useState<string | null>(
    null,
  );

  const supabaseSetupBanner = useMemo(() => {
    if (isSupabaseConfigured()) return null;
    const st = getRuntimeSupabaseLoadStatus();
    switch (st) {
      case 'empty_response':
        return 'Облако Supabase: сервер отдал пустой URL или ключ. В Amvera задайте переменные VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY (или SUPABASE_URL и SUPABASE_ANON_KEY) и перезапустите приложение.';
      case 'http_error':
        return 'Не удалось загрузить настройки Supabase с сервера (ошибка HTTP).';
      case 'bad_json':
        return 'Ответ сервера не JSON — часто неверный путь к приложению. Откройте сайт по ссылке из Amvera без лишнего префикса в адресе.';
      case 'fetch_failed':
        return 'Сеть: не удалось запросить настройки Supabase с этого сайта.';
      default:
        return 'Supabase не подключён: проверьте переменные окружения на сервере.';
    }
  }, []);

  const canStartInterview =
    userName.trim().length > 0 &&
    Boolean(selectedProfession) &&
    Boolean(activeRecruiterId);

  const activeSession = useMemo(
    () => (activeRecruiterId ? chatSessions[activeRecruiterId] : null),
    [activeRecruiterId, chatSessions],
  );

  const initializeSessionIfNeeded = (
    recruiterId: RecruiterId,
    personName: string,
    profession: Profession,
  ) => {
    setChatSessions((prev) => {
      const session = prev[recruiterId];
      if (session.startedAt) return prev;

      const startedAt = Date.now();
      const recruiterName = recruiterMap[recruiterId].displayName;

      if (recruiterId === 'H' && isHAccountantProfession(profession)) {
        const greeting = getHAccountantGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: createInitialHAccountantMachine(),
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHProductOwnerProfession(profession)) {
        const greeting = getHProductOwnerGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: createInitialHProductOwnerMachine(),
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHProjectManagerProfession(profession)) {
        const greeting = getHProjectManagerGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: createInitialHProjectManagerMachine(),
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHJavaDeveloperProfession(profession)) {
        const greeting = getHJavaDeveloperGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: createInitialHJavaDeveloperMachine(),
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHPythonDeveloperProfession(profession)) {
        const greeting = getHPythonDeveloperGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: createInitialHPythonDeveloperMachine(),
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHFrontendDeveloperProfession(profession)) {
        const greeting = getHFrontendDeveloperGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: createInitialHFrontendDeveloperMachine(),
            hClientManagerMachine: null,
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHClientManagerProfession(profession)) {
        const greeting = getHClientManagerGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: createInitialHClientManagerMachine(),
            hRetailCashierMachine: null,
          },
        };
      }

      if (recruiterId === 'H' && isHRetailCashierProfession(profession)) {
        const greeting = getHRetailCashierGreeting(personName);
        const greetingMessage = createMessage(
          recruiterId,
          'recruiter',
          recruiterName,
          greeting,
          startedAt,
        );
        return {
          ...prev,
          [recruiterId]: {
            ...session,
            startedAt,
            messages: [greetingMessage],
            currentQuestionIndex: 0,
            hAccountantMachine: null,
            hProductOwnerMachine: null,
            hProjectManagerMachine: null,
            hJavaDeveloperMachine: null,
            hPythonDeveloperMachine: null,
            hFrontendDeveloperMachine: null,
            hClientManagerMachine: null,
            hRetailCashierMachine: createInitialHRetailCashierMachine(),
          },
        };
      }

      const scenario = getRecruiterScenario(recruiterId, profession);
      const greeting = scenario.greetingTemplate(personName, profession);
      const firstPrompt = scenario.prompts[0] ?? scenario.finalPhrase;

      const greetingMessage = createMessage(
        recruiterId,
        'recruiter',
        recruiterName,
        greeting,
        startedAt,
      );
      const firstPromptMessage = createMessage(
        recruiterId,
        'recruiter',
        recruiterName,
        firstPrompt,
        startedAt,
      );

      return {
        ...prev,
        [recruiterId]: {
          ...session,
          startedAt,
          messages: [greetingMessage, firstPromptMessage],
          currentQuestionIndex: 1,
          hAccountantMachine: null,
          hProductOwnerMachine: null,
          hProjectManagerMachine: null,
          hJavaDeveloperMachine: null,
          hPythonDeveloperMachine: null,
          hFrontendDeveloperMachine: null,
          hClientManagerMachine: null,
          hRetailCashierMachine: null,
        },
      };
    });
  };

  const handleSelectProfession = (profession: Profession) => {
    setRatingModalOpen(false);
    setSelectedProfession(profession);
    if (activeRecruiterId && userName.trim()) {
      initializeSessionIfNeeded(activeRecruiterId, userName.trim(), profession);
    }
  };

  const handleSelectRecruiter = (recruiterId: RecruiterId) => {
    setRatingModalOpen(false);
    setActiveRecruiterId(recruiterId);
    if (selectedProfession && userName.trim()) {
      initializeSessionIfNeeded(recruiterId, userName.trim(), selectedProfession);
    }
  };

  const handleSendMessage = (text: string) => {
    if (!activeRecruiterId || !selectedProfession || !userName.trim()) return;

    setChatSessions((prev) => {
      const session = prev[activeRecruiterId];
      if (!session.startedAt || session.isFinished) return prev;

      const recruiterName = recruiterMap[activeRecruiterId].displayName;

      const userMessage = createMessage(
        activeRecruiterId,
        'user',
        userName.trim(),
        text,
        session.startedAt,
      );

      if (
        activeRecruiterId === 'H' &&
        isHProductOwnerProfession(selectedProfession) &&
        session.hProductOwnerMachine
      ) {
        const machine = session.hProductOwnerMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHProductOwnerTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hProductOwnerMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHProjectManagerProfession(selectedProfession) &&
        session.hProjectManagerMachine
      ) {
        const machine = session.hProjectManagerMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHProjectManagerTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hProjectManagerMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHJavaDeveloperProfession(selectedProfession) &&
        session.hJavaDeveloperMachine
      ) {
        const machine = session.hJavaDeveloperMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHJavaDeveloperTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hJavaDeveloperMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHPythonDeveloperProfession(selectedProfession) &&
        session.hPythonDeveloperMachine
      ) {
        const machine = session.hPythonDeveloperMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHPythonDeveloperTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hPythonDeveloperMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHFrontendDeveloperProfession(selectedProfession) &&
        session.hFrontendDeveloperMachine
      ) {
        const machine = session.hFrontendDeveloperMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHFrontendDeveloperTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hFrontendDeveloperMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHClientManagerProfession(selectedProfession) &&
        session.hClientManagerMachine
      ) {
        const machine = session.hClientManagerMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHClientManagerTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hClientManagerMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHRetailCashierProfession(selectedProfession) &&
        session.hRetailCashierMachine
      ) {
        const machine = session.hRetailCashierMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHRetailCashierTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hRetailCashierMachine: nextMachine,
            isFinished,
          },
        };
      }

      if (
        activeRecruiterId === 'H' &&
        isHAccountantProfession(selectedProfession) &&
        session.hAccountantMachine
      ) {
        const machine = session.hAccountantMachine;
        if (machine.step === 'done') return prev;

        const { machine: nextMachine, recruiterTexts, isFinished } =
          processHAccountantTurn(machine, text);

        const extraRecruiterMessages = recruiterTexts.map((recruiterText) =>
          createMessage(
            activeRecruiterId,
            'recruiter',
            recruiterName,
            recruiterText,
            session.startedAt!,
          ),
        );

        return {
          ...prev,
          [activeRecruiterId]: {
            ...session,
            messages: [...session.messages, userMessage, ...extraRecruiterMessages],
            hAccountantMachine: nextMachine,
            isFinished,
          },
        };
      }

      const scenario = getRecruiterScenario(
        activeRecruiterId,
        selectedProfession,
      );

      const hasMorePrompts =
        session.currentQuestionIndex < scenario.prompts.length;
      const recruiterText = hasMorePrompts
        ? scenario.prompts[session.currentQuestionIndex]
        : scenario.finalPhrase;
      const nextQuestionIndex = hasMorePrompts
        ? session.currentQuestionIndex + 1
        : session.currentQuestionIndex;
      const isFinished = !hasMorePrompts;

      const recruiterMessage = createMessage(
        activeRecruiterId,
        'recruiter',
        recruiterName,
        recruiterText,
        session.startedAt,
      );

      return {
        ...prev,
        [activeRecruiterId]: {
          ...session,
          messages: [...session.messages, userMessage, recruiterMessage],
          currentQuestionIndex: nextQuestionIndex,
          isFinished,
        },
      };
    });
  };

  const handleSaveRating = async (rating: ChatRating) => {
    if (!activeRecruiterId || !activeSession || !selectedProfession) return;

    const supabase = getSupabase();
    if (!supabase) {
      setRatingSubmitError(
        'Сохранение в Supabase недоступно: не заданы URL и ключ. Локально создайте файл .env. На Amvera задайте переменные VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY и задеплойте текущую версию проекта (см. README).',
      );
      return;
    }

    setRatingSubmitting(true);
    setRatingSubmitError(null);
    const { error } = await supabase.from('interview_sessions').insert({
      participant_name: userName.trim(),
      profession: selectedProfession,
      recruiter_id: activeRecruiterId,
      messages: activeSession.messages,
      rating_comfort: rating.comfort,
      rating_continuation: rating.continuation,
      rating_human_like: rating.humanLike,
    });
    setRatingSubmitting(false);
    if (error) {
      setRatingSubmitError(error.message);
      return;
    }

    setRatingModalOpen(false);
    setRatingSubmitError(null);
    setChatSessions((prev) => ({
      ...prev,
      [activeRecruiterId]: {
        ...prev[activeRecruiterId],
        rating,
      },
    }));
  };

  const showFinishButton =
    canStartInterview &&
    Boolean(activeSession?.isFinished) &&
    !activeSession?.rating;

  const showRatingModal =
    ratingModalOpen &&
    Boolean(activeSession?.isFinished) &&
    !activeSession?.rating;

  return (
    <main className="app">
      <header>
        <h1>HR Interview Simulator</h1>
      </header>

      {supabaseSetupBanner ? (
        <div className="app-banner" role="status">
          {supabaseSetupBanner}
        </div>
      ) : null}

      <TopPanel
        userName={userName}
        selectedProfession={selectedProfession}
        activeRecruiterId={activeRecruiterId}
        onNameChange={setUserName}
        onSelectProfession={handleSelectProfession}
        onSelectRecruiter={handleSelectRecruiter}
      />

      <div className="app-chat-column">
        <ChatWindow
          session={activeSession}
          onSend={handleSendMessage}
          canChat={canStartInterview}
        />

        {showFinishButton ? (
          <div className="chat-after-actions">
            <button
              type="button"
              className="finish-button"
              onClick={() => {
                setRatingSubmitError(null);
                setRatingModalOpen(true);
              }}
            >
              Завершить
            </button>
          </div>
        ) : null}
      </div>

      <RatingModal
        open={showRatingModal}
        isSubmitting={ratingSubmitting}
        submitError={ratingSubmitError}
        onSubmit={handleSaveRating}
      />
    </main>
  );
}

export default App;
