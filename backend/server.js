require('dotenv').config();

const app = require('./src/server');

if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Servidor EcoTrack rodando na porta ${port}`));
}

module.exports = app;
