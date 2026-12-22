import { useEffect, useRef, useState } from 'react';
import { copyToClipboard } from '../lib/clipboard';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export default function CopyButton({
  value,
  label = 'copy',
  className = 'btn btn-ghost btn-xs',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
      }
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(value);
    if (!ok) {
      return;
    }
    setCopied(true);
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
    }
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" className={className} onClick={handleCopy} aria-label="Copy value to clipboard">
      {copied ? 'copied ✓' : label}
    </button>
  );
}
