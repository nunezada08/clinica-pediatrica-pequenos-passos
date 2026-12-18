# Requisitos do sistema

O sistema atende à atividade prática de desenvolvimento Full Stack com EJS para a Clínica Pediátrica Pequenos Passos.

- **RF01 — Autenticação:** login de operador por CPF e senha com bcrypt, mensagem genérica para credenciais inválidas e sessão no servidor.
- **RF02 — Página inicial:** exibe o operador autenticado, navegação para os módulos e saída.
- **RF03 — Responsáveis:** permite cadastrar, listar, editar e excluir nome, CPF, e-mail e telefone.
- **RF04 — Busca:** filtra responsáveis por trecho do nome com consulta parametrizada.
- **RF05 — Crianças:** permite CRUD e exige responsável existente no banco.
- **RF06 — Atendimentos:** permite CRUD com criança, data, horário, motivo e situação.
- **RF07 — Listagem completa:** exibe atendimento, criança e responsável por JOIN.
- **RF08 — Ordenação:** ordena atendimentos pela data e pelo horário.
- **RF09 — Sessão:** protege módulos, identifica o operador e oferece logout com expiração.

Restrições: PostgreSQL, Node.js, Express, EJS, módulos ES, formulários HTML tradicionais, consultas parametrizadas, dados fictícios e execução local.
