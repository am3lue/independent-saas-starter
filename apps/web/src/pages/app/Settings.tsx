import { useTheme } from '@minza/ui/theme';
import { Button } from '@minza/ui/primitives/Button';
import { Card, PageHeader } from '../../components/Page';

export function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Preferences for your workspace" />
      <Card title="Appearance" description="Choose how MINZA looks on this device">
        <div className="flex flex-wrap gap-2">
          {(['light', 'dark', 'system'] as const).map((option) => (
            <Button
              key={option}
              variant={theme === option ? 'default' : 'outline'}
              onClick={() => setTheme(option)}
              className="capitalize"
            >
              {option}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
