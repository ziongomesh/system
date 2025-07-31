# POSIÇÕES DAS TRÊS MATRIZES CNH

## LIMPA1 - Coordenadas baseadas no código CnhData fornecido

### Campos de Texto (fonte: Asul, Arial, sans-serif)
- **Nome**: x=190, y=230 (20px, bold, #000000)
- **Data Nascimento**: x=470, y=290 (20px, bold, #000000)
- **Primeira Habilitação**: x=830, y=230 (20px, bold, #000000)
- **Data Emissão**: x=470, y=350 (20px, bold, #000000)
- **Data Validade**: x=650, y=350 (20px, bold, red)
- **RG**: x=470, y=410 (20px, bold, #000000)
- **CPF (formatado)**: x=470, y=470 (20px, bold, #000000)
- **Número Registro**: x=680, y=470 (20px, bold, red)
- **Categoria**: x=870, y=470 (20px, bold, red)
- **Nacionalidade**: x=470, y=530 (20px, bold, #000000) - "BRASILEIRO(A)"
- **Nome do Pai**: x=470, y=590 (20px, bold, #000000)
- **Nome da Mãe**: x=470, y=650 (20px, bold, #000000)
- **Espelho (rotacionado)**: x=130, y=690 (60px, bold, rotação -90°)

### Imagens
- **Foto**: x=175, y=320 (260x320px)
- **Assinatura**: x=195, y=665 (220x50px)

---

## LIMPA2 - Coordenadas baseadas no código CnhMeioData fornecido

### Datas das Categorias - Lado Esquerdo (fonte: Asul, Arial, sans-serif, 14px)
- **ACC**: x=310, y=75
- **A**: x=310, y=105
- **A1**: x=310, y=140
- **B**: x=310, y=172
- **B1**: x=310, y=213
- **C**: x=310, y=248
- **C1**: x=310, y=281

### Datas das Categorias - Lado Direito (fonte: Asul, Arial, sans-serif, 14px)
- **D**: x=725, y=70
- **D1**: x=725, y=110
- **BE**: x=725, y=145
- **CE**: x=725, y=180
- **C1E**: x=725, y=213
- **DE**: x=725, y=248
- **D1E**: x=725, y=281

### Outros Campos
- **Observações**: x=179, y=340 (15px, bold)
- **Local Emissão**: x=185, y=580 (22px, bold)
- **Código Segurança**: x=780, y=580 (20px, bold)
- **RENACH**: x=780, y=600 (19px, bold)
- **Estado por Extenso**: x=390, y=670 (40px, bold)
- **Espelho (rotacionado)**: x=130, y=690 (60px, bold, rotação -90°)

---

## LIMPA3 - Coordenadas baseadas no código CnhVersoData fornecido

### Campo MRZ
- **Matriz MRZ**: x=127, y=545 (32px, bold, #373435, fonte: Asul, monospace)
- **Texto padrão**: "FELIPE<<DA<<SILVA<<<<<<<<"

---

## FORMATAÇÕES APLICADAS

### Datas
- **Formato**: DD/MM/AAAA
- **Conversão**: AAAA-MM-DD → DD/MM/AAAA
- **Conversão**: DD-MM-AAAA → DD/MM/AAAA

### CPF
- **Formato**: 000.000.000-00
- **Remove**: Caracteres não numéricos
- **Aplica**: Máscara com pontos e hífen

### Cores
- **Preto**: #000000 (maioria dos campos)
- **Vermelho**: red (data validade, registro, categoria)
- **Cinza escuro**: #373435 (MRZ na LIMPA3)