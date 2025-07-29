import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Bot, Sparkles, FileText, Image, MessageSquare, Code, Lightbulb, Zap } from 'lucide-react';

export default function AIGenerator() {
  const [selectedType, setSelectedType] = useState('');
  const [prompt, setPrompt] = useState('');
  const [parameters, setParameters] = useState({
    length: 'medium',
    tone: 'professional',
    language: 'pt-BR'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');

  const aiTypes = [
    {
      id: 'text',
      name: 'Gerador de Texto',
      description: 'Crie artigos, descrições, resumos e conteúdo textual',
      icon: FileText,
      color: 'bg-blue-500'
    },
    {
      id: 'code',
      name: 'Gerador de Código',
      description: 'Gere código em diferentes linguagens de programação',
      icon: Code,
      color: 'bg-green-500'
    },
    {
      id: 'ideas',
      name: 'Gerador de Ideias',
      description: 'Brainstorming e geração de conceitos criativos',
      icon: Lightbulb,
      color: 'bg-yellow-500'
    },
    {
      id: 'chat',
      name: 'Assistente Conversacional',
      description: 'Chat inteligente para perguntas e respostas',
      icon: MessageSquare,
      color: 'bg-purple-500'
    },
    {
      id: 'optimization',
      name: 'Otimizador de Conteúdo',
      description: 'Melhore e otimize textos existentes',
      icon: Zap,
      color: 'bg-orange-500'
    }
  ];

  const handleGenerate = async () => {
    if (!selectedType || !prompt.trim()) return;

    setIsGenerating(true);
    
    // Simular geração de IA
    setTimeout(() => {
      let generatedContent = '';
      
      switch (selectedType) {
        case 'text':
          generatedContent = `# Conteúdo Gerado com IA

## Baseado no prompt: "${prompt}"

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.

### Principais Pontos:
- Análise detalhada do tema solicitado
- Estrutura organizada e profissional
- Conteúdo otimizado para o objetivo

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

**Conclusão:** Este conteúdo foi gerado automaticamente usando tecnologia de IA avançada, proporcionando resultados rápidos e de alta qualidade.`;
          break;
          
        case 'code':
          generatedContent = `// Código gerado com IA para: ${prompt}

function processData(input) {
  try {
    // Validação de entrada
    if (!input || typeof input !== 'object') {
      throw new Error('Entrada inválida');
    }
    
    // Processamento principal
    const result = {
      processed: true,
      data: input,
      timestamp: new Date().toISOString(),
      id: generateUniqueId()
    };
    
    // Logging
    console.log('Dados processados com sucesso:', result);
    
    return result;
  } catch (error) {
    console.error('Erro no processamento:', error);
    return { error: error.message };
  }
}

function generateUniqueId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Exemplo de uso
const data = { name: 'Exemplo', value: 123 };
const processed = processData(data);`;
          break;
          
        case 'ideas':
          generatedContent = `💡 **Ideias Geradas para: "${prompt}"**

🎯 **Conceitos Principais:**
1. Inovação disruptiva no setor
2. Automação de processos manuais
3. Experiência do usuário otimizada
4. Sustentabilidade e responsabilidade social

🚀 **Estratégias de Implementação:**
- Desenvolvimento em fases incrementais
- Testes A/B para validação
- Feedback contínuo dos usuários
- Métricas de performance em tempo real

📊 **Oportunidades de Mercado:**
• Nicho específico pouco explorado
• Demanda crescente identificada
• Vantagem competitiva sustentável
• Escalabilidade internacional

🔮 **Tendências Futuras:**
- Integração com tecnologias emergentes
- Personalização baseada em IA
- Interoperabilidade entre sistemas
- Foco em privacidade e segurança`;
          break;
          
        case 'chat':
          generatedContent = `🤖 **Assistente IA:** Olá! Entendi que você quer saber sobre "${prompt}".

Com base na sua pergunta, posso fornecer as seguintes informações:

**Resposta Principal:**
Este é um tópico interessante que envolve diversos aspectos técnicos e práticos. A abordagem recomendada seria considerar os seguintes fatores:

**Pontos Importantes:**
• Análise de requisitos específicos
• Avaliação de recursos disponíveis  
• Planejamento de implementação
• Monitoramento de resultados

**Próximos Passos Sugeridos:**
1. Definir objetivos claros
2. Criar um plano de ação
3. Executar testes preliminares
4. Ajustar baseado nos resultados

Posso ajudar com mais detalhes sobre qualquer um desses pontos. Que aspecto específico você gostaria de explorar mais?`;
          break;
          
        case 'optimization':
          generatedContent = `✨ **Versão Otimizada do Seu Conteúdo**

**Texto Original:** "${prompt}"

**Versão Melhorada:**

Este conteúdo foi reestruturado para maior clareza, impacto e engajamento. As principais melhorias incluem:

🎯 **Otimizações Aplicadas:**
- Linguagem mais direta e objetiva
- Estrutura lógica aprimorada  
- Palavras-chave estratégicas inseridas
- Call-to-action mais efetivo

📈 **Benefícios da Otimização:**
• Maior taxa de conversão esperada
• Melhor experiência do leitor
• SEO otimizado para buscadores
• Mensagem mais persuasiva

**Versão Final Recomendada:**
[Seu conteúdo aqui seria reescrito de forma otimizada, mantendo o sentido original mas com melhor estrutura, fluidez e impacto]`;
          break;
          
        default:
          generatedContent = 'Tipo de geração não reconhecido.';
      }
      
      setResult(generatedContent);
      setIsGenerating(false);
    }, 2000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Gerador IA
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tecnologia de inteligência artificial avançada para criar conteúdo automaticamente.
            Escolha o tipo de geração e forneça suas instruções.
          </p>
        </div>

        {/* AI Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {aiTypes.map((type) => (
            <Card 
              key={type.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedType === type.id ? 'ring-2 ring-blue-500 shadow-lg' : ''
              }`}
              onClick={() => setSelectedType(type.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 ${type.color} rounded-lg`}>
                    <type.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{type.name}</CardTitle>
                    {selectedType === type.id && (
                      <Badge variant="secondary" className="mt-1">
                        <Sparkles className="h-3 w-3 mr-1" />
                        Selecionado
                      </Badge>
                    )}
                  </div>
                </div>
                <CardDescription className="text-sm">
                  {type.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Generation Form */}
        {selectedType && (
          <Card className="border-2 border-dashed border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-500" />
                Configurar Geração
              </CardTitle>
              <CardDescription>
                Configure os parâmetros para gerar conteúdo com IA
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="prompt">Prompt / Instruções</Label>
                <Textarea
                  id="prompt"
                  placeholder="Descreva o que você deseja gerar..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="length">Tamanho</Label>
                  <Select 
                    value={parameters.length} 
                    onValueChange={(value) => setParameters({...parameters, length: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tamanho" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short">Curto</SelectItem>
                      <SelectItem value="medium">Médio</SelectItem>
                      <SelectItem value="long">Longo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tone">Tom</Label>
                  <Select 
                    value={parameters.tone} 
                    onValueChange={(value) => setParameters({...parameters, tone: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tom" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Profissional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="technical">Técnico</SelectItem>
                      <SelectItem value="creative">Criativo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Idioma</Label>
                  <Select 
                    value={parameters.language} 
                    onValueChange={(value) => setParameters({...parameters, language: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o idioma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (BR)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Gerando com IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Gerar Conteúdo
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {result && (
          <Card className="border-green-200 dark:border-green-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <Sparkles className="h-5 w-5" />
                  Conteúdo Gerado
                </CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={copyToClipboard}
                >
                  Copiar
                </Button>
              </div>
              <CardDescription>
                Resultado da geração com IA - você pode copiar e usar este conteúdo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border">
                <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-mono">
                  {result}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}