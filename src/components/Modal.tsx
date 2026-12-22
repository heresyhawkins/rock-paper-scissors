import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}

const SIZE_CLASS: Record<NonNullable<ModalProps['size']>, string> = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export default function Modal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  size = 'lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal-box panel-glass ${SIZE_CLASS[size]}`}>
        <button
          type="button"
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
          onClick={onClose}
          aria-label="Close dialog"
        >
          ✕
        </button>
        <h3 className="font-display text-lg uppercase tracking-[0.25em] text-primary">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm text-base-content/70">{subtitle}</p> : null}
        <div className="mt-4">{children}</div>
        {footer ? <div className="modal-action">{footer}</div> : null}
      </div>
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Close dialog" />
    </div>
  );
}
