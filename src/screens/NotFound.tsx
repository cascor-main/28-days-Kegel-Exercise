import { Shell } from '../app/Shell';
import { useT } from '../i18n';
import { UI } from '../i18n/ui';
import { Button } from '../components/ui';
import { navigate } from '../app/router';

export function NotFound() {
  const t = useT();
  return (
    <Shell tab={null} back="/">
      <h1 className="mb-4 text-2xl font-extrabold">{t(UI.common.notFound)}</h1>
      <Button onClick={() => navigate('/')}>{t(UI.complete.home)}</Button>
    </Shell>
  );
}
