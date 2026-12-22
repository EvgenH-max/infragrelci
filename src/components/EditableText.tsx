import React, { useRef, useEffect } from 'react';

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  isAdmin: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div' | 'li';
  className?: string;
  multiline?: boolean;
}

export const EditableText: React.FC<EditableTextProps> = ({
  value,
  onChange,
  isAdmin,
  as = 'span',
  className = '',
  multiline = false,
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (ref.current && document.activeElement !== ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, isAdmin]);

  const handleBlur = () => {
    if (!ref.current) return;
    const raw = ref.current.textContent ?? '';
    const cleaned = multiline ? raw.trim() : raw.replace(/\s+/g, ' ').trim();
    if (cleaned !== value) {
      onChange(cleaned);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLElement>) => {
    if (!isAdmin) return;
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    selection.deleteFromDocument();
    selection.getRangeAt(0).insertNode(document.createTextNode(text));
    selection.collapseToEnd();
  };

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      contentEditable={isAdmin}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      spellCheck={isAdmin ? true : undefined}
      className={`${className} ${isAdmin ? 'admin-editable cursor-text' : ''}`}
      data-editable={isAdmin ? 'true' : undefined}
    >
      {value}
    </Tag>
  );
};
