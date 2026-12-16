import { useEffect, useState } from 'react';
import { useAppState } from '../context/AppContext';
import { useTranslation } from '../hooks/useTranslation';

function generateMathChallenge() {
  const left = Math.floor(Math.random() * 8) + 5; // 5..12
  const right = Math.floor(Math.random() * 7) + 3; // 3..9
  return {
    left,
    right,
    operator: '×',
    answer: left * right,
  };
}

export default function ParentGateModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { stars, resetStars } = useAppState();
  const [challenge, setChallenge] = useState(generateMathChallenge);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setChallenge(generateMathChallenge());
      setInputValue('');
      setErrorMsg('');
      setUnlocked(false);
      setResetNotice(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const numeric = Number.parseInt(inputValue.trim(), 10);
    if (numeric === challenge.answer) {
      setUnlocked(true);
      setErrorMsg('');
    } else {
      setErrorMsg(t('parentGate.errorIncorrect'));
      setChallenge(generateMathChallenge());
      setInputValue('');
    }
  };

  const handleResetStars = () => {
    resetStars();
    setResetNotice(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs px-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-gate-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container border border-outline-variant border-b-4 border-b-deep-emerald-teal/25 rounded-xl p-gutter-xl shadow-[0_16px_40px_-10px_rgba(13,148,136,0.25)] flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-container text-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {unlocked ? 'lock_open' : 'lock'}
              </span>
            </span>
            <h2 id="parent-gate-title" className="font-headline text-headline-md text-on-surface">
              {unlocked ? t('parentGate.unlockedTitle') : t('parentGate.title')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('parentGate.cancelButton')}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface-variant hover:bg-primary-container/50 transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              {t('parentGate.subtitle')}
            </p>

            <div className="rounded-lg bg-surface-container-low border border-outline-variant px-gutter-lg py-gutter-md text-center">
              <p className="font-headline text-headline-lg text-primary tabular-nums">
                {t('parentGate.questionPrefix')} {challenge.left} {challenge.operator} {challenge.right}?
              </p>
            </div>

            <input
              type="number"
              inputMode="numeric"
              autoFocus
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={t('parentGate.inputPlaceholder')}
              aria-label={t('parentGate.inputAria')}
              className="w-full rounded-DEFAULT border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-lg text-on-surface focus:border-deep-emerald-teal focus:outline-none focus:ring-4 focus:ring-deep-emerald-teal/20"
            />

            {errorMsg && (
              <p role="alert" className="font-label text-label-sm text-error">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm border border-outline-variant hover:bg-surface-container transition-colors duration-state-change cursor-pointer"
              >
                {t('parentGate.cancelButton')}
              </button>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-sm shadow-[0_3px_0_#005049] hover:brightness-105 active:translate-y-0.5 transition-transform duration-state-change cursor-pointer"
              >
                {t('parentGate.unlockButton')}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              {t('parentGate.unlockedDescription')}
            </p>

            <div className="flex items-center justify-between rounded-lg bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant">
                {t('parentGate.totalStarsLabel')}
              </span>
              <span className="inline-flex items-center gap-gutter-xs bg-secondary text-on-secondary font-label text-label-sm px-gutter-md py-1 rounded-full shadow-[0_3px_0_#CA8100] tabular-nums">
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                {stars}
              </span>
            </div>

            {resetNotice && (
              <p role="status" className="font-label text-label-sm text-primary">
                {t('parentGate.starsResetNotice')}
              </p>
            )}

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={handleResetStars}
                className="px-gutter-md py-gutter-sm rounded-full bg-surface-container-high text-error font-label text-label-sm border border-outline-variant hover:bg-surface-container transition-colors duration-state-change cursor-pointer"
              >
                {t('parentGate.resetStarsButton')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-sm shadow-[0_3px_0_#005049] hover:brightness-105 cursor-pointer"
              >
                {t('parentGate.closeButton')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
