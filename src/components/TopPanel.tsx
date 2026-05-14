import { professions, type Profession } from '../data/professions';
import { recruiters } from '../data/recruiters';
import type { RecruiterId } from '../types/chat';

interface TopPanelProps {
  userName: string;
  selectedProfession: Profession | null;
  activeRecruiterId: RecruiterId | null;
  onNameChange: (value: string) => void;
  onSelectProfession: (profession: Profession) => void;
  onSelectRecruiter: (recruiterId: RecruiterId) => void;
}

export const TopPanel = ({
  userName,
  selectedProfession,
  activeRecruiterId,
  onNameChange,
  onSelectProfession,
  onSelectRecruiter,
}: TopPanelProps) => {
  return (
    <section className="top-panel">
      <label className="name-input-block">
        <span>Как вас зовут?</span>
        <input
          value={userName}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Введите имя"
          maxLength={60}
        />
      </label>

      <div className="selection-group">
        <h2>Выбор профессии</h2>
        <div className="buttons-grid">
          {professions.map((profession) => (
            <button
              key={profession}
              type="button"
              className={profession === selectedProfession ? 'active' : ''}
              onClick={() => onSelectProfession(profession)}
            >
              {profession}
            </button>
          ))}
        </div>
      </div>

      <div className="selection-group">
        <h2>Выбор рекрутера</h2>
        <div className="buttons-row">
          {recruiters.map((recruiter) => (
            <button
              key={recruiter.id}
              type="button"
              className={recruiter.id === activeRecruiterId ? 'active' : ''}
              onClick={() => onSelectRecruiter(recruiter.id)}
            >
              {recruiter.tabLabel}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
