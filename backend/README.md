# EcoTrack API

## Configuração

Copie `.env.example` para `.env` e configure as credenciais do MySQL, `JWT_SECRET`, `GOOGLE_CLIENT_ID` e a chave privada `OPENAQ_API_KEY`. Configure o mesmo client ID Google em `frontend/.env` como `VITE_GOOGLE_CLIENT_ID`. O endereço padrão do frontend é `http://localhost:3000/api`; altere `VITE_API_URL` se necessário.

Instale as dependências com `npm install`. A partir desta pasta, aplique as migrations existentes e as novas migrations aditivas com `npm run db:migrate`; depois inicie a API com `npm start`. A aplicação não executa `sync()` nem altera tabelas automaticamente na inicialização.

## Rotas

- `POST /api/auth/google` e `GET /api/auth/me`
- `GET /api/cities/search?q=...`
- `GET /api/environment/current?latitude=...&longitude=...&name=...&state=...`
- `GET /api/favorites`, `POST /api/favorites` e `DELETE /api/favorites/:id`
- Documentação Swagger em `/api-docs`

As rotas de busca, indicadores e favoritos exigem `Authorization: Bearer <token>`. A chave da OpenAQ fica no backend. Quando não há chave ou estação com leitura nas últimas 24 horas, a resposta mantém PM2.5 como `null` e inclui o motivo; nenhum valor é inventado.
