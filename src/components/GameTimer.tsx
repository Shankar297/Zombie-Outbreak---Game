import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUsageLockStore } from '../store/useUsageLockStore';
import { useSubscriptionStore } from '../store/useSubscriptionStore';

export function GameTimer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { gameplaySeconds, incrementGameplaySeconds } = useUsageLockStore();
  const { isPremium } = useSubscriptionStore();

  useEffect(() => {
    if (isPremium) return;
    
    const isPlayingGame = location.pathname.startsWith('/games/') && location.pathname !== '/games';
    if (!isPlayingGame) return;

    // Ludo is excluded from the 5-minute free play timer
    const isLudo = location.pathname.startsWith('/games/ludo');
    if (isLudo) return;

    if (gameplaySeconds >= 300) {
      navigate('/games', { replace: true });
      return;
    }

    const interval = setInterval(() => {
      incrementGameplaySeconds();
    }, 1000);

    return () => clearInterval(interval);
  }, [location.pathname, gameplaySeconds, incrementGameplaySeconds, navigate, isPremium]);

  return null;
}
