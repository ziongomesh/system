import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface PinInputProps {
  title: string;
  description: string;
  onSubmit: (pin: string) => void;
  onClear?: () => void;
  loading?: boolean;
  showForgotPin?: boolean;
  resetPin?: boolean;
}

export default function PinInput({ 
  title, 
  description, 
  onSubmit, 
  onClear, 
  loading = false,
  showForgotPin = false,
  resetPin = false
}: PinInputProps) {
  const [pin, setPin] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const maxLength = 6;

  // Adicionar suporte ao teclado
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (loading || isSubmitting) return;

      const key = event.key;
      
      // Números de 0-9
      if (/^[0-9]$/.test(key) && pin.length < maxLength) {
        setPin(prev => prev + key);
        event.preventDefault();
      }
      
      // Backspace para apagar
      if (key === 'Backspace') {
        setPin(prev => prev.slice(0, -1));
        event.preventDefault();
      }
      
      // Enter para submeter
      if (key === 'Enter' && pin.length === maxLength && !isSubmitting) {
        handleSubmit();
        event.preventDefault();
      }
      
      // Escape para limpar
      if (key === 'Escape') {
        handleClear();
        event.preventDefault();
      }
    };

    // Adicionar listener
    window.addEventListener('keydown', handleKeyPress);
    
    // Cleanup
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [pin, loading, maxLength, isSubmitting]);

  const handleNumberClick = (number: string) => {
    if (pin.length < maxLength && !loading && !isSubmitting) {
      setPin(prev => prev + number);
    }
  };

  const handleClear = () => {
    setPin("");
    setIsSubmitting(false);
    onClear?.();
  };

  // Reset PIN quando há erro
  useEffect(() => {
    if (resetPin) {
      setPin("");
      setIsSubmitting(false);
    }
  }, [resetPin]);

  const handleSubmit = () => {
    if (pin.length === maxLength && !isSubmitting && !loading) {
      setIsSubmitting(true);
      onSubmit(pin);
    }
  };

  // Auto submit quando atingir 6 dígitos (apenas uma vez)
  useEffect(() => {
    if (pin.length === maxLength && !loading && !isSubmitting) {
      console.log('Auto-submit ativado - PIN completo:', pin.length === 6 ? '[6 DIGITOS]' : '[INCOMPLETO]');
      // Bloquear imediatamente para evitar múltiplas submissões
      setIsSubmitting(true);
      
      const timer = setTimeout(() => {
        console.log('Enviando PIN para onSubmit...');
        onSubmit(pin);
      }, 200);
      
      return () => clearTimeout(timer);
    }
  }, [pin, loading, isSubmitting, onSubmit]);

  // Reset isSubmitting quando loading muda
  useEffect(() => {
    if (!loading && isSubmitting) {
      // Aguardar um pouco antes de resetar para evitar cliques duplos
      const timer = setTimeout(() => {
        setIsSubmitting(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading, isSubmitting]);

  const numbers = [
    ['1', '2', '3'],
    ['4', '5', '6'], 
    ['7', '8', '9'],
    ['', '0', '']
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-800 border-slate-700">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-xl text-white">{title}</CardTitle>
          <CardDescription className="text-slate-300">
            {description}
          </CardDescription>
          <div className="text-xs text-slate-400 mt-2">
            Digite usando o teclado ou clique nos números
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* PIN Display */}
          <div className="flex justify-center gap-3">
            {Array.from({ length: maxLength }).map((_, index) => (
              <div
                key={index}
                className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center border-2 border-slate-600"
              >
                {pin[index] ? (
                  <span className="text-white text-xl font-bold">*</span>
                ) : null}
              </div>
            ))}
          </div>

          {/* Number Pad */}
          <div className="grid grid-cols-5 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((number) => (
              <Button
                key={number}
                variant="ghost"
                className="aspect-square bg-slate-700 hover:bg-slate-600 text-white text-xl font-semibold rounded-xl border border-slate-600"
                onClick={() => handleNumberClick(number)}
                disabled={loading || isSubmitting}
              >
                {number}
              </Button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="ghost"
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white rounded-xl border border-slate-600"
              onClick={() => setPin(prev => prev.slice(0, -1))}
              disabled={loading || isSubmitting || pin.length === 0}
            >
              ⌫ Apagar
            </Button>
            <Button
              className="flex-1 bg-slate-300 hover:bg-slate-200 text-slate-900 rounded-xl"
              onClick={handleSubmit}
              disabled={pin.length !== maxLength || loading || isSubmitting}
            >
              {loading || isSubmitting ? "Verificando..." : "Entrar"}
            </Button>
          </div>

          {/* Forgot PIN */}
          {showForgotPin && (
            <div className="text-center">
              <p className="text-slate-400 text-sm">
                Esqueceu o PIN? Entre em contato com seu revendedor
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}