import React, { useEffect, useState } from 'react';
import { fetchLatestUpdate, type UpdateInfo } from '../utils/updater';
import { UpdateModal } from './UpdateModal';

/** Quietly checks GitHub once per app start and shows the popup if a newer build exists. */
export function UpdatePrompt() {
  const [info, setInfo] = useState<UpdateInfo | null>(null);

  useEffect(() => {
    let alive = true;
    fetchLatestUpdate()
      .then((u) => alive && setInfo(u))
      .catch(() => {}); // offline-first app: a failed check is silent
    return () => {
      alive = false;
    };
  }, []);

  return <UpdateModal info={info} onClose={() => setInfo(null)} />;
}
