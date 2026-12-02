# API EcoTrack

## Configuração

Copie `.env.example` para `.env` e configure `JWT_SECRET`, `GOOGLE_CLIENT_ID` e `OPENAQ_API_KEY`. A configuração padrão usa a instância local MySQL/MariaDB em `127.0.0.1:3306`, com o banco `ecotrack` e o usuário `root`; ajuste usuário e senha se necessário. Configure o mesmo identificador OAuth do Google em `frontend/.env` como `VITE_GOOGLE_CLIENT_ID`.

Instale as dependências com `npm install`. A partir desta pasta, aplique as migrations com `npm run db:migrate` e inicie a API com `npm start`. A aplicação não altera tabelas automaticamente ao iniciar.

## Rotas

- `POST /api/autenticacao/google` e `GET /api/autenticacao/sessao`
- `GET /api/cidades/busca?consulta=...`
- `GET /api/ambiente/atual?latitude=...&longitude=...&nome=...&estado=...` (indicadores atuais e previsão para cinco dias)
- `GET /api/favoritos`, `POST /api/favoritos` e `DELETE /api/favoritos/:idFavorito`
- `GET /api/usuarios`, `POST /api/usuarios/criar` e operações por identificador
- Documentação Swagger em `/api-docs`

As rotas de busca, indicadores e favoritos exigem `Authorization: Bearer <token>`. A chave da OpenAQ fica no backend. Quando não há chave ou estação com leitura nas últimas 24 horas, a resposta mantém PM2.5 como `null` e inclui o motivo.
