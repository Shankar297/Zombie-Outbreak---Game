import { useEffect } from 'react';
import { ScreenOrientation } from '@capacitor/screen-orientation';

/**
 * Automatically locks orientation to landscape on mount / active,
 * and restores / unlocks orientation to normal on unmount / inactive.
 */
export function useAutoLandscape(active: boolean = true) {
  useEffect(() => {
    if (!active) return;

    const lockLandscape = async () => {
      try {
        await ScreenOrientation.lock({ orientation: 'landscape' });
      } catch (e) {
        // Web Browser fallback
        if (window.screen && window.screen.orientation && 'lock' in window.screen.orientation) {
          await (window.screen.orientation as any).lock('landscape').catch(() => {});
        }
      }
    };

    lockLandscape();

    return () => {
      const restoreOrientation = async () => {
        try {
          await ScreenOrientation.unlock();
        } catch (e) {
          // Web Browser fallback
          if (window.screen && window.screen.orientation && 'unlock' in window.screen.orientation) {
            try {
              window.screen.orientation.unlock();
            } catch {}
          }
        }
      };
      restoreOrientation();
    };
  }, [active]);
}
