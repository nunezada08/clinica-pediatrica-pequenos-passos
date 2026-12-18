import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import pg from 'pg';
import pgSession from 'connect-pg-simple';
import bcrypt from 'bcrypt';
import methodOverride from 'method-override';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const PgStore = pgSession(session);
const port = Number(process.env.PORT || 3000);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '../public')));
app.use(session({
  store: new PgStore({ pool, tableName: 'session', createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET || 'segredo-local-apenas-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000, httpOnly: true, sameSite: 'lax', secure: false }
}));

app.use((req, res, next) => { res.locals.currentPath = req.path; res.locals.user = req.session.user; next(); });
const requireAuth = (req, res, next) => req.session.user ? next() : res.redirect('/login');
const render = (res, view, data = {}) => res.render(view, { ...data });
const q = (text, params = []) => pool.query(text, params);
const valid = (body, fields) => fields.every((field) => String(body[field] ?? '').trim());

app.get('/login', (req, res) => req.session.user ? res.redirect('/') : render(res, 'login', { error: null }));
app.post('/login', async (req, res) => {
  const cpf = String(req.body.cpf || '').replace(/\D/g, '');
  const senha = String(req.body.senha || '');
  const result = await q('SELECT id, nome, cpf, senha_hash FROM usuarios WHERE cpf = $1', [cpf]);
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(senha, user.senha_hash))) return render(res, 'login', { error: 'CPF ou senha inválidos.' });
  req.session.user = { id: user.id, nome: user.nome, cpf: user.cpf };
  res.redirect('/');
});
app.post('/logout', requireAuth, (req, res) => req.session.destroy(() => res.redirect('/login')));

app.get('/', requireAuth, async (req, res) => {
  const [r, c, a] = await Promise.all([q('SELECT COUNT(*)::int AS total FROM responsaveis'), q('SELECT COUNT(*)::int AS total FROM criancas'), q('SELECT COUNT(*)::int AS total FROM atendimentos')]);
  render(res, 'dashboard', { counts: { responsaveis: r.rows[0].total, criancas: c.rows[0].total, atendimentos: a.rows[0].total } });
});

app.get('/responsaveis', requireAuth, async (req, res) => {
  const search = String(req.query.busca || '').trim();
  const result = await q('SELECT * FROM responsaveis WHERE nome ILIKE $1 ORDER BY nome', [`%${search}%`]);
  render(res, 'responsaveis', { responsaveis: result.rows, busca: search, error: null });
});
app.post('/responsaveis', requireAuth, async (req, res) => {
  if (!valid(req.body, ['nome','cpf','email','telefone'])) return render(res, 'responsaveis', { responsaveis: [], busca: '', error: 'Preencha todos os campos obrigatórios.' });
  try { await q('INSERT INTO responsaveis (nome, cpf, email, telefone) VALUES ($1,$2,$3,$4)', [req.body.nome, req.body.cpf.replace(/\D/g,''), req.body.email, req.body.telefone]); res.redirect('/responsaveis'); } catch { res.redirect('/responsaveis?erro=Não foi possível cadastrar o responsável'); }
});
app.get('/responsaveis/:id/editar', requireAuth, async (req, res) => { const result = await q('SELECT * FROM responsaveis WHERE id=$1', [req.params.id]); render(res, 'responsavel-form', { item: result.rows[0], action: `/responsaveis/${req.params.id}?_method=PUT`, title: 'Editar responsável' }); });
app.get('/responsaveis/novo', requireAuth, (req, res) => render(res, 'responsavel-form', { item: {}, action: '/responsaveis', title: 'Novo responsável' }));
app.put('/responsaveis/:id', requireAuth, async (req, res) => { await q('UPDATE responsaveis SET nome=$1,cpf=$2,email=$3,telefone=$4 WHERE id=$5', [req.body.nome, req.body.cpf.replace(/\D/g,''), req.body.email, req.body.telefone, req.params.id]); res.redirect('/responsaveis'); });
app.delete('/responsaveis/:id', requireAuth, async (req, res) => { try { await q('DELETE FROM responsaveis WHERE id=$1', [req.params.id]); } catch {} res.redirect('/responsaveis'); });

app.get('/criancas', requireAuth, async (req, res) => { const [c, r] = await Promise.all([q('SELECT c.*, to_char(c.data_nascimento, \'DD/MM/YYYY\') AS nascimento, r.nome AS responsavel FROM criancas c JOIN responsaveis r ON r.id=c.responsavel_id ORDER BY c.nome'), q('SELECT id,nome FROM responsaveis ORDER BY nome')]); render(res, 'criancas', { criancas: c.rows, responsaveis: r.rows }); });
app.get('/criancas/novo', requireAuth, async (req, res) => { const r = await q('SELECT id,nome FROM responsaveis ORDER BY nome'); render(res, 'crianca-form', { item: {}, responsaveis: r.rows, action: '/criancas', title: 'Nova criança' }); });
app.post('/criancas', requireAuth, async (req, res) => { if (valid(req.body,['nome','data_nascimento','responsavel_id'])) await q('INSERT INTO criancas(nome,data_nascimento,responsavel_id) VALUES($1,$2,$3)', [req.body.nome,req.body.data_nascimento,req.body.responsavel_id]); res.redirect('/criancas'); });
app.get('/criancas/:id/editar', requireAuth, async (req,res)=>{ const [c,r]=await Promise.all([q('SELECT * FROM criancas WHERE id=$1',[req.params.id]),q('SELECT id,nome FROM responsaveis ORDER BY nome')]); render(res,'crianca-form',{item:c.rows[0],responsaveis:r.rows,action:`/criancas/${req.params.id}?_method=PUT`,title:'Editar criança'}); });
app.put('/criancas/:id', requireAuth, async (req,res)=>{ await q('UPDATE criancas SET nome=$1,data_nascimento=$2,responsavel_id=$3 WHERE id=$4',[req.body.nome,req.body.data_nascimento,req.body.responsavel_id,req.params.id]); res.redirect('/criancas'); });
app.delete('/criancas/:id', requireAuth, async (req,res)=>{ try{await q('DELETE FROM criancas WHERE id=$1',[req.params.id]);}catch{} res.redirect('/criancas'); });

const attendanceQuery = `SELECT a.*, to_char(a.data_atendimento,'DD/MM/YYYY') AS data_formatada, to_char(a.horario,'HH24:MI') AS horario_formatado, c.nome AS crianca, r.nome AS responsavel FROM atendimentos a JOIN criancas c ON c.id=a.crianca_id JOIN responsaveis r ON r.id=c.responsavel_id ORDER BY a.data_atendimento ASC, a.horario ASC`;
app.get('/atendimentos', requireAuth, async (req,res)=>{const [a,c]=await Promise.all([q(attendanceQuery),q('SELECT c.id,c.nome,r.nome AS responsavel FROM criancas c JOIN responsaveis r ON r.id=c.responsavel_id ORDER BY c.nome')]); render(res,'atendimentos',{atendimentos:a.rows,criancas:c.rows});});
app.get('/atendimentos/novo', requireAuth, async (req,res)=>{const c=await q('SELECT c.id,c.nome,r.nome AS responsavel FROM criancas c JOIN responsaveis r ON r.id=c.responsavel_id ORDER BY c.nome');render(res,'atendimento-form',{item:{},criancas:c.rows,action:'/atendimentos',title:'Novo atendimento'});});
app.post('/atendimentos', requireAuth, async (req,res)=>{if(valid(req.body,['crianca_id','data_atendimento','horario','motivo','situacao'])) await q('INSERT INTO atendimentos(crianca_id,data_atendimento,horario,motivo,situacao) VALUES($1,$2,$3,$4,$5)',[req.body.crianca_id,req.body.data_atendimento,req.body.horario,req.body.motivo,req.body.situacao]);res.redirect('/atendimentos');});
app.get('/atendimentos/:id/editar', requireAuth, async (req,res)=>{const [a,c]=await Promise.all([q('SELECT * FROM atendimentos WHERE id=$1',[req.params.id]),q('SELECT c.id,c.nome,r.nome AS responsavel FROM criancas c JOIN responsaveis r ON r.id=c.responsavel_id ORDER BY c.nome')]);render(res,'atendimento-form',{item:a.rows[0],criancas:c.rows,action:`/atendimentos/${req.params.id}?_method=PUT`,title:'Editar atendimento'});});
app.put('/atendimentos/:id', requireAuth, async (req,res)=>{await q('UPDATE atendimentos SET crianca_id=$1,data_atendimento=$2,horario=$3,motivo=$4,situacao=$5 WHERE id=$6',[req.body.crianca_id,req.body.data_atendimento,req.body.horario,req.body.motivo,req.body.situacao,req.params.id]);res.redirect('/atendimentos');});
app.delete('/atendimentos/:id', requireAuth, async (req,res)=>{try{await q('DELETE FROM atendimentos WHERE id=$1',[req.params.id]);}catch{}res.redirect('/atendimentos');});

app.listen(port, '0.0.0.0', () => console.log(`Clínica Pequenos Passos em http://localhost:${port}`));
