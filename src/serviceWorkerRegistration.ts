/** Registriert den Service Worker (nur im Produktions-Build, z. B. auf GitHub Pages). */
export const registerServiceWorker = (): void => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;

    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register(`${process.env.PUBLIC_URL}/sw.js`)
            .catch((error) => console.error('Service Worker konnte nicht registriert werden', error));
    });
};
