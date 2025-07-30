import { encryptData, decryptData, type EncryptedPayload } from "../../../shared/security-browser";

// Função para fazer requisições seguras criptografadas
export async function secureRequest(url: string, options: RequestInit = {}): Promise<any> {
  try {
    // Criptografar dados do body se existir
    let encryptedBody: EncryptedPayload | undefined;
    if (options.body) {
      const bodyData = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
      encryptedBody = encryptData(bodyData);
    }
    
    // Preparar headers seguros
    const secureHeaders = {
      'Content-Type': 'application/json',
      'X-Request-Source': 'data-system-app',
      'X-Timestamp': Date.now().toString(),
      ...options.headers,
    };
    
    // Fazer requisição com dados criptografados
    const response = await fetch(url, {
      ...options,
      body: encryptedBody ? JSON.stringify(encryptedBody) : options.body,
      headers: secureHeaders,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const responseData = await response.json();
    
    // Descriptografar resposta se for criptografada
    if (responseData.encrypted && responseData.data) {
      return decryptData(responseData);
    }
    
    return responseData;
  } catch (error) {
    console.error('Secure request failed:', error);
    throw error;
  }
}

// Função para ofuscar URLs sensíveis
export function obfuscateUrl(url: string): string {
  // Substituir IDs numéricos por hashes
  return url.replace(/\/(\d+)(?=\/|$)/g, (match, id) => {
    const hash = btoa(id + 'secure').substring(0, 12);
    return `/${hash}`;
  });
}

// Middleware para interceptar todas as requisições fetch
const originalFetch = window.fetch;
window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === 'string' ? input : input.toString();
  
  // Aplicar segurança apenas para APIs internas, mas pular login/registro
  if (url.startsWith('/api/') && !url.includes('/api/admins/login') && !url.includes('/api/admins/register')) {
    return secureRequest(url, init || {}).then(data => 
      new Response(JSON.stringify(data), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    );
  }
  
  // Para outras requisições, usar fetch normal
  return originalFetch(input, init);
};