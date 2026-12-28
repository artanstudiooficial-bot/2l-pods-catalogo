# G-Local — site institucional

Site da agência **G-Local**, feito em HTML, CSS e JavaScript puros (sem build e sem dependências).

- Paleta: fundo `#030712`, vermelho `#E50914`, branco `#FFFFFF`
- Tipografia: Geist (mesma do projeto original)
- Logo 3D giratória com as iniciais **GL** na seção Hero
- Menu minimalista: Home, Serviços, Sobre e Contato
- 4 pilares de serviço: Sites Institucionais, Páginas de Vendas, Páginas de Captura e Lojas Virtuais
- Formulário de proposta com `POST` JSON para o Custom Webhook do Make.com

## Como visualizar

Opção 1 — abrir direto:

```
index.html
```

Opção 2 — servidor local (recomendado):

```powershell
npx serve .
# ou
node caminho\para\static-server.js .
```

Depois acesse o endereço indicado (por exemplo `http://localhost:3000`).

## Estrutura

```
.
├── index.html                  # Home: hero, 4 pilares, diferenciais, processo, sobre, FAQ, CTA
├── servicos.html               # Detalhamento dos 4 pilares e prazos
├── contato.html                # Formulário de proposta
├── termos-de-uso.html          # Termos (modelo)
├── politica-de-privacidade.html# Privacidade (modelo)
├── css/
│   └── styles.css              # Design system, componentes, responsividade e animações
├── js/
│   ├── main.js                 # Menu, reveal, processo, filtros, webhook e cookies
│   └── sprite.js               # Sprite de ícones injetado inline
├── assets/
│   ├── geist-latin.woff2       # Fonte Geist
│   ├── proc1..4.svg            # Ícones do processo
│   └── services/               # Ilustrações dos 4 pilares (SVG)
├── og/
│   └── glocal.png              # Imagem de compartilhamento (1200×630)
└── site.webmanifest
```

## Formulário → Make.com

1. No Make.com, crie um cenário com o módulo **Webhooks → Custom webhook**.
2. Copie a URL gerada (algo como `https://hook.us1.make.com/xxxxxxxx`).
3. Abra `js/main.js` e preencha a constante no topo:

```js
const WEBHOOK_URL = "https://hook.us1.make.com/xxxxxxxx";
```

4. Clique em **Run once** no cenário e envie um teste pelo formulário para o Make capturar a estrutura dos dados.

### Payload enviado

Requisição `POST` com `Content-Type: application/json` e exatamente estes campos:

```json
{
  "nome": "Nome do cliente",
  "email": "cliente@empresa.com",
  "whatsapp": "(11) 9 9999-9999",
  "projeto": "Sites Institucionais",
  "prazo": "Em até 15 dias",
  "mensagem": "Detalhes do projeto"
}
```

O campo `projeto` aceita somente os 4 pilares:

- Sites Institucionais
- Páginas de Vendas
- Páginas de Captura
- Lojas Virtuais

### Comportamento do envio

- **URL preenchida:** o formulário faz o `POST` real, bloqueia o botão enquanto envia e mostra a confirmação apenas em caso de sucesso.
- **Falha de rede/CORS:** exibe a mensagem de erro com o e-mail de contato como alternativa.
- **URL vazia:** o formulário entra em modo demonstração — valida, simula o envio e mostra a confirmação (aviso no console). Útil para testar o layout antes de conectar o Make.

Se o navegador bloquear o preflight de CORS do webhook, o script tenta um reenvio em `mode: "no-cors"` (a resposta fica opaca). Nesse caso, confirme no Make se o cenário recebeu o payload.

## Pontos de atenção

- Troque o e-mail `contato@glocal.com.br` e os links de Instagram/LinkedIn pelos dados reais da agência. Eles estão no rodapé, na página de contato e nos dados estruturados do `index.html`.
- `termos-de-uso.html` e `politica-de-privacidade.html` são modelos iniciais e devem ser revisados por um profissional jurídico.
- O site funciona abrindo o `index.html` direto, mas o envio do formulário precisa de um contexto HTTP (servidor local ou hospedagem) por causa das requisições `fetch`.
