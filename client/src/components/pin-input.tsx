import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface PinInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onBack?: () => void;
  error?: boolean;
  loading?: boolean;
}

export default function PinInput({ value, onChange, onSubmit, onClear, onBack, error, loading }: PinInputProps) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const newDigits = Array(6).fill('');
    for (let i = 0; i < Math.min(value.length, 6); i++) {
      newDigits[i] = value[i] || '';
    }
    setDigits(newDigits);
  }, [value]);

  const handleDigitInput = (index: number, digit: string) => {
    if (!/^\d$/.test(digit) && digit !== '') return;
    
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    
    const newValue = newDigits.join('');
    onChange(newValue);
    
    // Auto focus next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'Enter' && value.length === 6) {
      onSubmit();
    }
  };

  const handleNumberClick = (num: string) => {
    if (value.length < 6) {
      onChange(value + num);
      // Focus next empty input
      const nextIndex = value.length;
      if (nextIndex < 6) {
        setTimeout(() => {
          inputRefs.current[nextIndex]?.focus();
        }, 50);
      }
    }
  };

  const handleClear = () => {
    setDigits(Array(6).fill(''));
    onChange('');
    onClear();
    inputRefs.current[0]?.focus();
  };

  return (
    <div className="w-full max-w-sm mx-auto p-6 bg-slate-800 rounded-2xl">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-white text-xl font-medium mb-2">Insira seu PIN</h2>
        <p className="text-slate-400 text-sm">Insira seu código para acessar o sistema.</p>
      </div>

      {/* PIN Input Boxes */}
      <div className="flex justify-center gap-2 mb-6 px-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => inputRefs.current[index] = el}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleDigitInput(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={`w-12 h-12 bg-slate-700 border-2 rounded-lg text-white text-center text-lg font-medium focus:outline-none focus:border-blue-400 transition-colors ${
              error ? 'border-red-500' : digit ? 'border-green-400' : 'border-slate-600'
            }`}
          />
        ))}
      </div>

      {/* Number Pad */}
      <div className="grid grid-cols-3 gap-3 mb-6 justify-items-center">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleNumberClick(num.toString())}
            className="w-14 h-14 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            disabled={loading}
          >
            {num}
          </button>
        ))}
        {/* Empty space, 0, empty space */}
        <div></div>
        <button
          onClick={() => handleNumberClick('0')}
          className="w-14 h-14 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
          disabled={loading}
        >
          0
        </button>
        <div></div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleClear}
          variant="outline"
          className="flex-1 bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
          disabled={loading}
        >
          🔄 Limpar
        </Button>
        <Button
          onClick={onSubmit}
          disabled={value.length !== 6 || loading}
          className="flex-1 bg-slate-600 hover:bg-slate-500 text-white disabled:opacity-50"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>
      </div>

      {/* Back Button */}
      {onBack && (
        <div className="mt-4">
          <Button
            onClick={onBack}
            variant="ghost"
            className="w-full text-slate-400 hover:text-white hover:bg-slate-700"
            disabled={loading}
          >
            ← Voltar
          </Button>
        </div>
      )}

      {/* Footer Message */}
      <div className="text-center mt-6">
        <p className="text-slate-400 text-sm mb-2">Esqueceu o PIN? Entre em contato com seu vendedor:</p>
        <p className="text-slate-300 text-sm font-medium">👤 shinobu</p>
        <p className="text-slate-300 text-sm font-medium">📱 +55 11 968941091</p>
      </div>
    </div>
  );
}