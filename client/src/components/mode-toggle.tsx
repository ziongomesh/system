import { Sun } from "lucide-react";

export function ModeToggle() {
  return (
    <div className="flex items-center text-gray-600">
      <Sun className="h-4 w-4 mr-1" />
      <span className="text-sm">Tema Claro</span>
    </div>
  );
}