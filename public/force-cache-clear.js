/**
 * Script para forçar limpeza completa de cache e carregamento da fonte Asul
 * Use este código no console do navegador ou adicione à sua página
 */

// Função principal para limpeza completa
function forceCompleteCache() {
    console.log('🔄 Iniciando limpeza completa de cache...');
    
    try {
        // 1. Limpar todos os storages
        localStorage.clear();
        sessionStorage.clear();
        console.log('✅ Storage limpo');
        
        // 2. Limpar cookies
        document.cookie.split(";").forEach(function(c) { 
            document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
        });
        console.log('✅ Cookies limpos');
        
        // 3. Limpar cache do Service Worker (se existir)
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(function(registrations) {
                for(let registration of registrations) {
                    registration.unregister();
                }
            });
        }
        console.log('✅ Service Workers limpos');
        
        // 4. Força carregamento das fontes Asul com cache bust
        const timestamp = Date.now();
        const fontStyle = document.createElement('style');
        fontStyle.id = 'asul-font-force';
        fontStyle.textContent = `
            @font-face {
                font-family: 'AsulOficial';
                src: url('/fonts/Asul-Regular-Official.ttf?v=${timestamp}') format('truetype');
                font-weight: 400;
                font-style: normal;
                font-display: swap;
            }
            @font-face {
                font-family: 'AsulOficial';
                src: url('/fonts/Asul-Bold-Official.ttf?v=${timestamp}') format('truetype');
                font-weight: 700;
                font-style: normal;
                font-display: swap;
            }
            /* Força Asul em todos os textos de CNH */
            .cnh-text, .preview-text, text, .asul-font {
                font-family: 'AsulOficial', sans-serif !important;
                font-weight: 700 !important;
            }
        `;
        
        // Remove estilo anterior se existir
        const existingStyle = document.getElementById('asul-font-force');
        if (existingStyle) {
            existingStyle.remove();
        }
        
        document.head.appendChild(fontStyle);
        console.log('✅ Fontes Asul recarregadas com timestamp:', timestamp);
        
        // 5. Pre-load das fontes
        if (document.fonts) {
            document.fonts.load('400 16px AsulOficial').then(() => {
                console.log('✅ Asul Regular carregada');
            });
            document.fonts.load('700 16px AsulOficial').then(() => {
                console.log('✅ Asul Bold carregada');
            });
        }
        
        // 6. Força reload da página após 2 segundos
        setTimeout(() => {
            console.log('🔄 Recarregando página...');
            window.location.href = window.location.href.split('?')[0] + '?cacheBust=' + timestamp;
        }, 2000);
        
        return true;
        
    } catch (error) {
        console.error('❌ Erro na limpeza de cache:', error);
        return false;
    }
}

// Função para testar se a fonte Asul está carregada
function testAsulFont() {
    console.log('🧪 Testando fonte Asul...');
    
    if (document.fonts) {
        const asulTest = document.fonts.check('700 16px AsulOficial');
        console.log('Fonte Asul disponível:', asulTest);
        
        if (!asulTest) {
            console.log('⚠️ Fonte Asul não encontrada, forçando carregamento...');
            forceCompleteCache();
        } else {
            console.log('✅ Fonte Asul está carregada corretamente!');
        }
    } else {
        console.log('⚠️ API de fontes não suportada pelo navegador');
    }
}

// Função para aplicar Asul em todos os elementos de texto
function forceAsulOnAllText() {
    console.log('🎨 Aplicando fonte Asul em todos os textos...');
    
    const elements = document.querySelectorAll('text, .preview-text, .cnh-text, span, div, p');
    elements.forEach(el => {
        el.style.fontFamily = '"AsulOficial", sans-serif';
        el.style.fontWeight = '700';
    });
    
    console.log('✅ Fonte Asul aplicada em', elements.length, 'elementos');
}

// Auto-execução quando o script é carregado
console.log('🎯 Script de limpeza de cache carregado');
console.log('📝 Comandos disponíveis:');
console.log('  - forceCompleteCache() - Limpa cache completo');
console.log('  - testAsulFont() - Testa se Asul está carregada');
console.log('  - forceAsulOnAllText() - Aplica Asul em todos os textos');

// Executar automaticamente após 1 segundo
setTimeout(() => {
    console.log('🚀 Executando limpeza automática...');
    forceCompleteCache();
}, 1000);