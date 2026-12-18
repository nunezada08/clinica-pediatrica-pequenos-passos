DROP TABLE IF EXISTS atendimentos CASCADE;
DROP TABLE IF EXISTS criancas CASCADE;
DROP TABLE IF EXISTS responsaveis CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  cpf VARCHAR(11) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL
);

CREATE TABLE responsaveis (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  cpf VARCHAR(11) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL,
  telefone VARCHAR(20) NOT NULL
);

CREATE TABLE criancas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  data_nascimento DATE NOT NULL,
  responsavel_id INTEGER NOT NULL REFERENCES responsaveis(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE atendimentos (
  id SERIAL PRIMARY KEY,
  crianca_id INTEGER NOT NULL REFERENCES criancas(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  data_atendimento DATE NOT NULL,
  horario TIME NOT NULL,
  motivo VARCHAR(180) NOT NULL,
  situacao VARCHAR(30) NOT NULL CHECK (situacao IN ('Agendado','Concluído','Cancelado'))
);

-- Senha fictícia dos três operadores: Passo@123
INSERT INTO usuarios (nome, cpf, senha_hash) VALUES
('Marina Alves', '11111111111', '$2b$10$0M53U163UQagcWDsaMuHguFAFPYPS7LCOWvZEwIq22vz7PTNjUW2a'),
('Rafael Costa', '22222222222', '$2b$10$0M53U163UQagcWDsaMuHguFAFPYPS7LCOWvZEwIq22vz7PTNjUW2a'),
('Luciana Melo', '33333333333', '$2b$10$0M53U163UQagcWDsaMuHguFAFPYPS7LCOWvZEwIq22vz7PTNjUW2a');

INSERT INTO responsaveis (nome, cpf, email, telefone) VALUES
('Ana Paula Ribeiro', '44444444444', 'ana.ribeiro@example.com', '(11) 98888-1001'),
('Bruno Martins', '55555555555', 'bruno.martins@example.com', '(11) 98888-1002'),
('Carla Souza', '66666666666', 'carla.souza@example.com', '(11) 98888-1003');

INSERT INTO criancas (nome, data_nascimento, responsavel_id) VALUES
('Helena Ribeiro', '2018-04-12', 1),
('Miguel Martins', '2020-09-25', 2),
('Sofia Souza', '2017-11-03', 3);

INSERT INTO atendimentos (crianca_id, data_atendimento, horario, motivo, situacao) VALUES
(1, CURRENT_DATE + 1, '08:30', 'Avaliação de rotina', 'Agendado'),
(2, CURRENT_DATE + 2, '10:00', 'Acompanhamento nutricional', 'Agendado'),
(3, CURRENT_DATE + 4, '14:30', 'Consulta de retorno', 'Agendado');
