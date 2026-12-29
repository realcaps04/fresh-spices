import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback } from 'react';
import { SpiceLoader } from '@/components/common/SpiceLoader';
import { WelcomeScreen } from '@/features/welcome/WelcomeScreen';
import { pendingLastPage } from '@/services/lastPage';

function RestorePage({ href }: { href: string }) {
  useFocusEffect(useCallback(() => {
    const timer = setTimeout(() => router.replace(href as Href), 0);
    return () => clearTimeout(timer);
  }, [href]));
  return <SpiceLoader />;
}

export default function Index() {
  const href = pendingLastPage();
  return href ? <RestorePage href={href} /> : <WelcomeScreen />;
}
