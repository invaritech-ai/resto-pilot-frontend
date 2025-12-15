export type TelegramWebApp = {
  initData?: string;
  ready?: () => void;
  expand?: () => void;
};

type TelegramWindow = Window & {
  Telegram?: {
    WebApp?: TelegramWebApp;
  };
};

export function getTelegramWebApp(): TelegramWebApp | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as TelegramWindow).Telegram?.WebApp;
}

export function getInitData(): string | null {
  return getTelegramWebApp()?.initData ?? null;
}

export function readyAndExpand() {
  const webApp = getTelegramWebApp();
  webApp?.ready?.();
  webApp?.expand?.();
}

