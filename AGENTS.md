# Instruções de Desenvolvimento - MMotos App (Suporte Play Store / Android)

Este arquivo define os parâmetros essenciais para garantir a conformidade e prontidão do aplicativo para futura publicação nas lojas de aplicativos (Google Play Store) por meio de empacotamento híbrido (Capacitor/Cordova/WebView). 

**Mantenha sempre estes parâmetros operacionais em todas as modificações futuras:**

## 1. Resolução Dinâmica de Endpoints (Prontidão para WebView)
- **Regra:** O aplicativo possui uma API full-stack Express que roda no servidor de nuvem. Em dispositivos móveis empacotados, caminhos relativos de fetch (ex: `/api/db`) falham pois o WebView nativo roda sobre esquemas como `capacitor://` ou `file://`.
- **Implementação:** Toda chamada HTTP direta no frontend **DEVE obrigatoriamente** passar pelo utilitário `getApiUrl` definido no arquivo `/src/utils/api.ts`.
- **Funcionalidade:** Quando o app detecta que está rodando em um WebView local de dispositivo móvel, ele roteia as requisições automaticamente para a URL de produção na nuvem (`https://ais-dev-etecn4wwb7fb3wvmmt7ouw-764047922036.us-east1.run.app`), mantendo a persistência de banco de dados e os recursos de IA Gemini ativos.

## 2. Adaptação de Interface Móvel e Usabilidade Touch
- **Meta Viewport:** O arquivo `/index.html` deve manter as diretivas do Viewport perfeitamente dimensionadas para toque (`width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no`).
- **Alvos de Toque:** Garanta que botões, abas e itens interativos em telas móveis possuam pelo menos `44px` de área de toque utilizável.
- **Evitar Recursos Exclusivos de Desktop:** Evite depender de interações que exigem cliques com o botão direito ou mouse-hover para ações críticas. Ofereça alternativas visuais diretas (toque simples).
- **Sem Modais de Bloqueio Nativo:** Não use `window.alert()` ou `window.open()`, pois estes causam congelamentos no WebView do Android em algumas versões e violam as melhores práticas da Google Play Store. Utilize modais internos estilizados elegantes já existentes ou interações em React.

## 3. Gestão Inteligente de Persistência Local
- O estado principal do aplicativo é sincronizado e preservado de forma duradoura no disco do servidor remoto por meio do endpoint `/api/db` (que manipula o arquivo `/db.json` com toda robustez e segurança de transações). Mantenha este fluxo ativo.

## 4. Auditoria de Desempenho e Segurança
- O backend usa limites de payloads corretos de modo a não sobrecarregar as requisições em redes móveis de internet celular (3G/4G/5G).
- Chaves de API sensíveis como `GEMINI_API_KEY` são expressamente restritas e consumidas **exclusivamente no lado do servidor**, nunca enviadas ou vazadas para o frontend do app, atendendo aos rigorosos padrões de segurança exigidos pela Google Play Console (OWASP Mobile Top 10).
