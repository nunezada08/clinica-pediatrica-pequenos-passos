# Sistema da Clínica Pediátrica Pequenos Passos

Aplicação local em Node.js, Express, EJS e PostgreSQL. O projeto usa módulos ES, sessões no servidor e bcrypt.

## Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL instalado e iniciado
- Porta PostgreSQL `7777`, se essa for a porta configurada no laboratório

## Configuração

1. Crie o banco `clinica_pediatrica`.
2. Execute o arquivo `../clinica_pediatrica.sql`.
3. Copie `.env.example` para `.env`.
4. Ajuste `DATABASE_URL` para o usuário, senha, porta e banco da sua máquina.
5. Dentro desta pasta, execute `npm install`.
6. Inicie com `npm run dev` e acesse `http://localhost:3000`.

## Usuários de teste

CPF: `11111111111`, `22222222222` ou `33333333333`  
Senha: `Passo@123`

Os dados são fictícios e servem apenas para demonstração. Nunca coloque senhas reais ou arquivos `.env` no repositório.

## Entregas relacionadas

- `../clinica_pediatrica.sql`: criação e povoamento do banco.
- `../der.png`: diagrama de entidade-relacionamento.
- `../documentacao.txt`: requisitos, arquitetura e infraestrutura.
