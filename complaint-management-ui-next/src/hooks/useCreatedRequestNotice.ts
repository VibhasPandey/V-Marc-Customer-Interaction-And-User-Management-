import { useState } from 'react';

export function useCreatedRequestNotice() {
  const [createdCount, setCreatedCount] = useState(0);
  const [createdId, setCreatedId] = useState('');
  const [countFlash, setCountFlash] = useState(false);

  const showCreatedRequest = (id: string) => {
    setCreatedCount((count) => count + 1);
    setCreatedId(id);
    setCountFlash(true);
    window.setTimeout(() => setCountFlash(false), 900);
    window.setTimeout(() => setCreatedId(''), 3000);
  };

  return { createdCount, createdId, countFlash, showCreatedRequest };
}
