import { useTheme } from '@minza/ui/theme';
import { Button } from '@minza/ui/primitives/Button';
import { Card, PageHeader } from '../../components/Page';

export function AdminSettings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Platform settings" description="Workspace-wide configuration" />
      <Card title="Appearance" description="Theme used on this device">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Colour theme">
          {(['light', 'dark', 'system'] as const).map((option) => (
            <Button
              key={option}
              variant={theme === option ? 'default' : 'outline'}
              onClick={() => setTheme(option)}
              aria-pressed={theme === option}
              className="capitalize"
            >
              {option}
            </Button>
          ))}
        </div>
      </Card>
      <div className="mt-4">
        <Card title="Environment" description="Runtime configuration is supplied via environment variables">
          <p className="text-sm text-muted-foreground">
            Secrets such as database tokens, JWT keys and payment credentials are never shipped to the
            client. Configure them in the server environment.
          </p>
        </Card>
      </div>
    </div>
  );
}
