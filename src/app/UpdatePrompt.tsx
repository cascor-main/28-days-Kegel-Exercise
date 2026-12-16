import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { Button } from '../components/ui';

/** Registers the service worker and asks before swapping to a new version (never mid-session). */
export function UpdatePrompt() {
  const t = useT();
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });
  // The offline notice is informational: hide it on its own so it never blocks content.
  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const id = window.setTimeout(() => setOfflineReady(false), 5000);
    return () => window.clearTimeout(id);
  }, [offlineReady, needRefresh, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-[var(--radius-control)] border border-line bg-surface px-4 py-3 shadow-lg lg:bottom-6">
      <p className="flex-1 text-sm">{t(needRefresh ? UI.common.updateReady : UI.common.offlineReady)}</p>
      {needRefresh && (
        <Button size="sm" onClick={() => updateServiceWorker(true)}>
          {t(UI.common.reload)}
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          setNeedRefresh(false);
          setOfflineReady(false);
        }}
      >
        {t(UI.common.close)}
      </Button>
    </div>
  );
}
