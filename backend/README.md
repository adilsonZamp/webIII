# EcoTrack API

## Configuração

Copie `.env.example` para `.env` e configure `JWT_SECRET`, `GOOGLE_CLIENT_ID` e a chave privada `OPENAQ_API_KEY`. A configuração de banco padrão usa `127.0.0.1:3306`, schema `ecotrack` e usuário `root`, adequada à instalação local XAMPP/MariaDB; ajuste usuário e senha se sua instância local usar outras credenciais. MariaDB é compatível com o protocolo MySQL usado pelo Sequelize e pelo `mysql2`. Configure o mesmo client ID Google em `frontend/.env` como `VITE_GOOGLE_CLIENT_ID`. O endereço padrão do frontend é `http://localhost:3000/api`; altere `VITE_API_URL` se necessário.

Instale as dependências com `npm install`. A partir desta pasta, aplique as migrations existentes e as novas migrations aditivas com `npm run db:migrate`; depois inicie a API com `npm start`. A aplicação não executa `sync()` nem altera tabelas automaticamente na inicialização.

## Rotas

- `POST /api/auth/google` e `GET /api/auth/me`
- `GET /api/cities/search?q=...`
- `GET /api/environment/current?latitude=...&longitude=...&name=...&state=...` (indicadores atuais e previsão diária para cinco dias)
- `GET /api/favorites`, `POST /api/favorites` e `DELETE /api/favorites/:id`
- Documentação Swagger em `/api-docs`

As rotas de busca, indicadores e favoritos exigem `Authorization: Bearer <token>`. A chave da OpenAQ fica no backend. Quando não há chave ou estação com leitura nas últimas 24 horas, a resposta mantém PM2.5 como `null` e inclui o motivo; nenhum valor é inventado.
