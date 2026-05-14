import { recruiters } from '../data/recruiters';
import type { RecruiterId } from '../types/chat';

interface RecruiterTabsProps {
  activeRecruiterId: RecruiterId | null;
  onChange: (recruiterId: RecruiterId) => void;
}

export const RecruiterTabs = ({
  activeRecruiterId,
  onChange,
}: RecruiterTabsProps) => {
  return (
    <div className="tabs">
      {recruiters.map((recruiter) => (
        <button
          key={recruiter.id}
          type="button"
          className={recruiter.id === activeRecruiterId ? 'active' : ''}
          onClick={() => onChange(recruiter.id)}
        >
          {recruiter.tabLabel}
        </button>
      ))}
    </div>
  );
};
