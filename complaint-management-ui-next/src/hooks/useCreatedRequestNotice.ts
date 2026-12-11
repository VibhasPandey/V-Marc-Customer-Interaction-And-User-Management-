import { useState } from 'react';

export function useCreatedRequestNotice() {
  const [createdId, setCreatedId] = useState('');
  const [countFlash, setCountFlash] = useState(false);

  const showCreatedRequest = (id: string) => {
    setCreatedId(id);
    setCountFlash(true);
    window.setTimeout(() => setCountFlash(false), 900);
    window.setTimeout(() => setCreatedId(''), 3000);
  };

  return { createdId, countFlash, showCreatedRequest };
}
