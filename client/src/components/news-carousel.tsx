import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";

interface Noticia {
  id: number;
  titulo: string;
  informacao: string;
  dataPost: string;
}

interface NewsCarouselProps {
  noticias: Noticia[];
}

export default function NewsCarousel({ noticias }: NewsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (noticias.length <= 1) return;

    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % noticias.length);
        setIsAnimating(false);
      }, 300);
    }, 5000);

    return () => clearInterval(interval);
  }, [noticias.length]);

  if (!noticias || noticias.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground text-sm">Nenhuma notícia disponível</p>
      </div>
    );
  }

  const currentNoticia = noticias[currentIndex];

  return (
    <div className="relative h-32 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800/50 dark:to-slate-700/50">
      <div 
        className={`absolute inset-0 transition-all duration-300 ease-in-out ${
          isAnimating ? 'translate-x-[-100%] opacity-0' : 'translate-x-0 opacity-100'
        }`}
      >
        <div className="h-full p-6 flex flex-col justify-center">
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-semibold text-base text-gray-900 dark:text-white mb-2">
              {currentNoticia.titulo}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
              {currentNoticia.informacao}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3 mr-1" />
                {new Date(currentNoticia.dataPost).toLocaleDateString('pt-BR')}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Postado por: Ventura Garcia
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Indicadores */}
      {noticias.length > 1 && (
        <div className="absolute bottom-2 right-4 flex space-x-1">
          {noticias.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-blue-600 dark:bg-blue-400' 
                  : 'bg-gray-300 dark:bg-gray-600'
              }`}
            />
          ))}
        </div>
      )}

      {/* Animação deslizante da próxima notícia */}
      {isAnimating && noticias.length > 1 && (
        <div className="absolute inset-0 translate-x-full opacity-0 transition-all duration-300 ease-in-out animate-slide-in">
          <div className="h-full p-6 flex flex-col justify-center">
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-base text-gray-900 dark:text-white mb-2">
                {noticias[(currentIndex + 1) % noticias.length].titulo}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                {noticias[(currentIndex + 1) % noticias.length].informacao}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                  <Calendar className="h-3 w-3 mr-1" />
                  {new Date(noticias[(currentIndex + 1) % noticias.length].dataPost).toLocaleDateString('pt-BR')}
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  Postado por: Ventura Garcia
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}