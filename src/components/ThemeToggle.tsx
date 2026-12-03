import { Moon, Sun } from 'lucide-react';

interface Props {
  theme: 'light' | 'dark';
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-card)',
        color: 'var(--text-secondary)',
      }}
      title={theme === 'light' ? 'Chuyển sang giao diện Huyền Mặc (Tối)' : 'Chuyển sang giao diện Tuyên Chỉ (Sáng)'}
    >
      {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      <span className="hidden sm:inline">{theme === 'light' ? 'Huyền Mặc' : 'Tuyên Chỉ'}</span>
    </button>
  );
}
