# Arquitetura e design

## Arquitetura

A aplicação usa Express como servidor HTTP, EJS para renderização server-side, PostgreSQL para persistência e express-session com connect-pg-simple para sessões persistentes no banco. As rotas ficam em `src/server.js` nesta entrega didática, com funções auxiliares para validação e acesso parametrizado ao PostgreSQL.

O sistema possui quatro tabelas de negócio e uma tabela técnica de sessões. As relações são `responsaveis 1:N criancas` e `criancas 1:N atendimentos`. O login consulta `usuarios` e compara o hash com bcrypt.

## Design

- **Movimento:** editorial clínico acolhedor, com referências a prontuários de papel e sinalização hospitalar suave.
- **Princípios:** leitura rápida, contraste acessível, campos claros e feedback próximo da ação.
- **Paleta:** azul-petróleo para confiança, coral para ações e creme para reduzir a sensação de sistema frio.
- **Layout:** barra lateral fixa no desktop e conteúdo em faixas horizontais, evitando uma tela centralizada genérica.
- **Elementos de assinatura:** marca circular com dois passos, cartões com bordas suaves e etiquetas de situação.
- **Interação:** ações destrutivas pedem confirmação; mensagens de sucesso e erro aparecem no topo do conteúdo.
- **Animação:** transições curtas apenas em foco, hover e entrada de alertas.
- **Tipografia:** Inter para interface e Fraunces para títulos curtos.
- **Essência:** um painel simples para a equipe acompanhar o cuidado pediátrico sem perder o contexto dos vínculos.
- **Voz:** direta, humana e operacional. Exemplos: “Próximo cuidado começa com um cadastro completo.” e “Atendimentos em ordem para a equipe se organizar.”
