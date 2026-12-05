import { useEffect, useRef } from 'react';
import { useBackButtonClose } from '../utils/historyLayers';

// Several modals can be open at once (product → photo zoom, product → cart),
// so the page scroll is restored only when the last one closes.
let openModalCount = 0;
let savedBodyOverflow = '';
let savedBodyPaddingRight = '';

function lockPageScroll() {
  if (openModalCount === 0) {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    savedBodyOverflow = document.body.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    // Desktop browsers drop the scrollbar when overflow is hidden; keep the layout from jumping.
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
  }
  openModalCount += 1;
}

function unlockPageScroll() {
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.paddingRight = savedBodyPaddingRight;
  }
}

/**
 * Shared modal behaviour: locks page scroll behind the modal, closes it on Escape
 * returns keyboard focus to whatever was focused before it opened, and closes it on the phone's Back button.
 */
export function useModalA11y(
  active: boolean,
  onClose: () => void,
  options: { closeOnEscape?: boolean; closeOnBack?: boolean } = {},
) {
  const { closeOnEscape = true, closeOnBack = true } = options;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useBackButtonClose(active && closeOnBack, onClose);

  useEffect(() => {
    if (!active) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lockPageScroll();
    return () => {
      unlockPageScroll();
      if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true });
    };
  }, [active]);

  useEffect(() => {
    if (!active || !closeOnEscape) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      onCloseRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, closeOnEscape]);
}
