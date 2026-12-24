// Document Picture-in-Picture helpers.
// Lets a React subtree render inside a real browser PiP window (Chrome/Edge 116+).
// For browsers without Document PiP support, `supported` is false and callers
// keep their normal in-page UI.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface DocumentPictureInPictureApi {
  window: Window | null;
  requestWindow(options?: {
    width?: number;
    height?: number;
    disallowReturnToOpener?: boolean;
    preferInitialWindowPlacement?: boolean;
  }): Promise<Window>;
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPictureApi;
  }
}

export function isDocumentPipSupported(): boolean {
  return typeof window !== 'undefined' && !!window.documentPictureInPicture;
}

/** Copy the page's stylesheets so Tailwind classes work inside the PiP window. */
function copyStyles(target: Window) {
  const head = target.document.head;
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
    head.appendChild(node.cloneNode(true));
  });
}

export interface UseDocumentPipOptions {
  width?: number;
  height?: number;
  onClose?: () => void;
}

export interface UseDocumentPipResult {
  supported: boolean;
  pipWindow: Window | null;
  error: string | null;
  open: () => Promise<Window | null>;
  close: () => void;
  toggle: () => Promise<void>;
}

/**
 * Opens a Picture-in-Picture window and keeps its reference in React state.
 * Render content into it with `<PipPortal pipWindow={pipWindow}>`.
 */
export function useDocumentPip(options: UseDocumentPipOptions = {}): UseDocumentPipResult {
  const { width = 420, height = 640, onClose } = options;
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pipRef = useRef<Window | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const close = useCallback(() => {
    const win = pipRef.current;
    pipRef.current = null;
    setPipWindow(null);
    if (win) {
      try {
        win.close();
      } catch {
        /* already closed */
      }
    }
  }, []);

  const open = useCallback(async (): Promise<Window | null> => {
    const api = typeof window !== 'undefined' ? window.documentPictureInPicture : undefined;
    if (!api) {
      setError('Picture-in-Picture is not supported in this browser.');
      return null;
    }
    try {
      const win = await api.requestWindow({ width, height });
      copyStyles(win);
      win.document.title = document.title;
      win.document.documentElement.classList.add('dark', 'pip-document');
      win.document.body.style.margin = '0';
      win.document.body.style.overflow = 'hidden';
      win.document.body.style.background = '#0b1a12';

      win.addEventListener('pagehide', () => {
        if (pipRef.current === win) pipRef.current = null;
        setPipWindow((cur) => (cur === win ? null : cur));
        onCloseRef.current?.();
      });

      pipRef.current = win;
      setPipWindow(win);
      setError(null);
      return win;
    } catch (err) {
      const name = (err as { name?: string })?.name;
      if (name !== 'AbortError' && name !== 'NotAllowedError') {
        setError('Could not open the Picture-in-Picture window.');
      }
      return null;
    }
  }, [width, height]);

  const toggle = useCallback(async () => {
    if (pipRef.current) close();
    else await open();
  }, [open, close]);

  // Close the PiP window when the component unmounts.
  useEffect(() => {
    return () => {
      const win = pipRef.current;
      pipRef.current = null;
      if (win) {
        try {
          win.close();
        } catch {
          /* already closed */
        }
      }
    };
  }, []);

  return { supported: isDocumentPipSupported(), pipWindow, error, open, close, toggle };
}

/**
 * Renders children into the PiP window's document. The portal host fills the
 * PiP viewport.
 */
export function PipPortal({
  pipWindow,
  children,
  className,
}: {
  pipWindow: Window | null;
  children: ReactNode;
  className?: string;
}) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!pipWindow || pipWindow.closed) {
      setHost(null);
      return;
    }
    const el = pipWindow.document.createElement('div');
    el.style.width = '100vw';
    el.style.height = '100vh';
    el.style.overflow = 'auto';
    if (className) el.className = className;
    pipWindow.document.body.appendChild(el);
    setHost(el);
    return () => {
      el.remove();
      setHost(null);
    };
  }, [pipWindow, className]);

  if (!host) return null;
  return createPortal(children, host);
}
