import { useState, useEffect } from 'react';

export function useServiceWorkerUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [updateAccepted, setUpdateAccepted] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        setRegistration(reg);

        // If already controlled and user already accepted update, hide banner
        if (navigator.serviceWorker.controller && updateAccepted) {
          return;
        }

        // Check if there's a waiting SW
        if (reg.waiting) {
          // Only show if page is NOT already controlled (new update available)
          if (!navigator.serviceWorker.controller) {
            setUpdateAvailable(true);
          }
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // Only show if we haven't already accepted this update
                if (!updateAccepted) {
                  setUpdateAvailable(true);
                }
              }
            });
          }
        });
      });
    }
  }, [updateAccepted]);

  const applyUpdate = () => {
    if (registration?.waiting) {
      setUpdateAccepted(true);
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  };

  return { updateAvailable, applyUpdate };
}