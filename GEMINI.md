# Modelo de IA - Prontidão para Publicação na Google Play Store

Você deve garantir que todas as gerações de código e atualizações de design apoiem o objetivo do usuário de publicar o aplicativo **MMotos** na **Google Play Store**.

## Diretrizes de Geração de Código

1. **Responsividade Fina**: Mantenha o design com foco inicial em telas de dispositivos móveis. Use as classes responsivas do Tailwind CSS (`sm:`, `md:`, `lg:`) para expandir o layout adequadamente para desktops, mas certifique-se de que a experiência em smartphones seja impecável.
2. **Integração de APIs de Forma Segura**: Nunca adicione chamadas HTTP relativas puras. Sempre utilize o helper `getApiUrl` para resolver URLs.
3. **Evitar APIs de iFrame / Popups complexos**: Para flows de autenticação ou login, priorize fluxos embutidos na própria visualização ou que respeitem as condições restritivas de WebViews móveis da Google Play.
4. **Ergonomia e Textos Amigáveis**: Escreva as labels, textos explicativos e botões em português fluído e amigável (PT-BR), focado no nicho de locação e oficinas de moto no Brasil.
