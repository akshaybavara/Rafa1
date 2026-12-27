import { Injectable, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

@Injectable({
  providedIn: 'root',
})
export class PwaService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private initialized = false;

  readonly isInstalled = signal(false);
  readonly canInstall = signal(false);
  readonly isIos = signal(false);

  init(): void {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }
    this.initialized = true;

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    this.isInstalled.set(Boolean(standalone));

    const ua = window.navigator.userAgent || '';
    const isIosDevice = /iphone|ipad|ipod/i.test(ua);
    this.isIos.set(isIosDevice);

    window.addEventListener('beforeinstallprompt', (event: Event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      this.canInstall.set(true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.canInstall.set(false);
      this.isInstalled.set(true);
    });

    this.registerServiceWorker();
  }

  private registerServiceWorker(): void {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    const isSecure =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (!isSecure) {
      return;
    }

    const register = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // Silently ignore registration errors in unsupported/restricted environments
      });
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
    }
  }

  async promptInstall(): Promise<string> {
    if (this.isInstalled()) {
      return 'RAFA is already installed on your device.';
    }

    if (this.deferredPrompt) {
      const promptEvent = this.deferredPrompt;
      this.deferredPrompt = null;
      this.canInstall.set(false);

      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;

      if (outcome === 'accepted') {
        this.isInstalled.set(true);
        return 'RAFA app is being installed to your home screen!';
      }

      return 'Installation dismissed. You can install RAFA anytime from this button.';
    }

    if (this.isIos()) {
      return 'To install on iPhone/iPad: tap the Share button, then choose "Add to Home Screen".';
    }

    return 'To install RAFA, open your browser menu and select "Install app" or "Add to Home screen".';
  }
}
