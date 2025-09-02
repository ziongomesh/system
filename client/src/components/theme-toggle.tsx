import { Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Verificar tema atual do documento
    const currentTheme = document.documentElement.classList.contains('dark');
    setIsDark(currentTheme);
  }, []);

  const handleToggle = () => {
    console.log('Theme toggle clicked, isDark:', isDark);
    
    const root = document.documentElement;
    
    if (isDark) {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('data-system-theme', 'light');
      setIsDark(false);
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      localStorage.setItem('data-system-theme', 'dark');
      setIsDark(true);
    }
  };

  return (
    <button
      onClick={handleToggle}
      className="flex items-center justify-center h-9 w-9 rounded-md bg-white/10 hover:bg-white/30 transition-colors duration-200 cursor-pointer border border-white/30"
      title={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-yellow-300" />
      ) : (
        <Moon className="h-4 w-4 text-blue-200" />
      )}
    </button>
  );
}