'use strict';

const obterTabelas = async (interfaceConsulta) => {
  const tabelas = await interfaceConsulta.showAllTables();
  return tabelas.map((tabela) => typeof tabela === 'string' ? tabela : tabela.tableName);
};

const renomearTabelaSeNecessario = async (interfaceConsulta, tabelaAntiga, tabelaNova) => {
  const tabelas = await obterTabelas(interfaceConsulta);
  if (tabelas.includes(tabelaAntiga) && !tabelas.includes(tabelaNova)) {
    await interfaceConsulta.renameTable(tabelaAntiga, tabelaNova);
  }
};

const renomearColunaSeNecessario = async (interfaceConsulta, tabela, colunaAntiga, colunaNova) => {
  const colunas = await interfaceConsulta.describeTable(tabela);
  if (colunas[colunaAntiga] && !colunas[colunaNova]) {
    await interfaceConsulta.renameColumn(tabela, colunaAntiga, colunaNova);
  }
};

const renomearIndiceSeNecessario = async (interfaceConsulta, tabela, indiceAntigo, indiceNovo, campos, unico = false) => {
  const indices = await interfaceConsulta.showIndex(tabela);
  const nomes = indices.map((indice) => indice.name);
  if (nomes.includes(indiceAntigo) && !nomes.includes(indiceNovo)) {
    await interfaceConsulta.removeIndex(tabela, indiceAntigo);
    await interfaceConsulta.addIndex(tabela, campos, { unique: unico, name: indiceNovo });
  }
};

const removerChavesEstrangeiras = async (interfaceConsulta, tabela) => {
  const [chaves] = await interfaceConsulta.sequelize.query(
    'SELECT CONSTRAINT_NAME AS nome FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tabela AND REFERENCED_TABLE_NAME IS NOT NULL',
    { replacements: { tabela } }
  );
  for (const chave of chaves) await interfaceConsulta.removeConstraint(tabela, chave.nome);
};

const adicionarChavesEstrangeiras = async (interfaceConsulta, tabela, usuarioColuna, cidadeColuna, nomes, tabelasReferenciadas) => {
  await interfaceConsulta.addConstraint(tabela, {
    fields: [usuarioColuna],
    type: 'foreign key',
    name: nomes.usuario,
    references: { table: tabelasReferenciadas.usuario, field: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  });
  await interfaceConsulta.addConstraint(tabela, {
    fields: [cidadeColuna],
    type: 'foreign key',
    name: nomes.cidade,
    references: { table: tabelasReferenciadas.cidade, field: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  });
};

module.exports = {
  async up(interfaceConsulta) {
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'google_id', 'id_google');
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'createdAt', 'criadoEm');
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'updatedAt', 'atualizadoEm');
    await renomearIndiceSeNecessario(interfaceConsulta, 'usuarios', 'google_id', 'usuarios_id_google_unico', ['id_google'], true);

    await renomearColunaSeNecessario(interfaceConsulta, 'clima_atual', 'createdAt', 'criadoEm');
    await renomearColunaSeNecessario(interfaceConsulta, 'clima_atual', 'updatedAt', 'atualizadoEm');
    await renomearIndiceSeNecessario(interfaceConsulta, 'clima_atual', 'clima_atual_cidade_estado_unique', 'clima_atual_cidade_estado_unico', ['cidade', 'estado'], true);

    await renomearTabelaSeNecessario(interfaceConsulta, 'cities', 'cidades');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'name', 'nome');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'state', 'estado');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'createdAt', 'criadoEm');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'updatedAt', 'atualizadoEm');
    await renomearIndiceSeNecessario(interfaceConsulta, 'cidades', 'cities_coordinates_unique', 'cidades_coordenadas_unicas', ['latitude', 'longitude'], true);

    const tabelas = await obterTabelas(interfaceConsulta);
    if (tabelas.includes('favorites')) {
      await removerChavesEstrangeiras(interfaceConsulta, 'favorites');
      await renomearTabelaSeNecessario(interfaceConsulta, 'favorites', 'favoritos');
    }
    await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'userId', 'usuario_id');
    await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'cityId', 'cidade_id');
    await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'createdAt', 'criadoEm');
    await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'updatedAt', 'atualizadoEm');
    await renomearIndiceSeNecessario(interfaceConsulta, 'favoritos', 'favorites_user_city_unique', 'favoritos_usuario_cidade_unicos', ['usuario_id', 'cidade_id'], true);
    await renomearIndiceSeNecessario(interfaceConsulta, 'favoritos', 'cityId', 'favoritos_cidade_id', ['cidade_id']);

    const colunasFavoritos = await interfaceConsulta.describeTable('favoritos');
    if (colunasFavoritos.usuario_id && colunasFavoritos.cidade_id) {
      const [chaves] = await interfaceConsulta.sequelize.query(
        'SELECT CONSTRAINT_NAME AS nome FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :tabela AND REFERENCED_TABLE_NAME IS NOT NULL',
        { replacements: { tabela: 'favoritos' } }
      );
      if (chaves.length === 0) {
        await adicionarChavesEstrangeiras(interfaceConsulta, 'favoritos', 'usuario_id', 'cidade_id', {
          usuario: 'favoritos_usuario_fk',
          cidade: 'favoritos_cidade_fk',
        }, { usuario: 'usuarios', cidade: 'cidades' });
      }
    }
  },

  async down(interfaceConsulta) {
    const tabelas = await obterTabelas(interfaceConsulta);
    if (tabelas.includes('favoritos')) {
      await removerChavesEstrangeiras(interfaceConsulta, 'favoritos');
      await renomearIndiceSeNecessario(interfaceConsulta, 'favoritos', 'favoritos_usuario_cidade_unicos', 'favorites_user_city_unique', ['usuario_id', 'cidade_id'], true);
      await renomearIndiceSeNecessario(interfaceConsulta, 'favoritos', 'favoritos_cidade_id', 'cityId', ['cidade_id']);
      await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'usuario_id', 'userId');
      await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'cidade_id', 'cityId');
      await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'criadoEm', 'createdAt');
      await renomearColunaSeNecessario(interfaceConsulta, 'favoritos', 'atualizadoEm', 'updatedAt');
      await renomearTabelaSeNecessario(interfaceConsulta, 'favoritos', 'favorites');
      await adicionarChavesEstrangeiras(interfaceConsulta, 'favorites', 'userId', 'cityId', {
        usuario: 'favorites_ibfk_1',
        cidade: 'favorites_ibfk_2',
      }, { usuario: 'usuarios', cidade: 'cities' });
    }

    await renomearIndiceSeNecessario(interfaceConsulta, 'cidades', 'cidades_coordenadas_unicas', 'cities_coordinates_unique', ['latitude', 'longitude'], true);
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'nome', 'name');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'estado', 'state');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'criadoEm', 'createdAt');
    await renomearColunaSeNecessario(interfaceConsulta, 'cidades', 'atualizadoEm', 'updatedAt');
    await renomearTabelaSeNecessario(interfaceConsulta, 'cidades', 'cities');
    await renomearIndiceSeNecessario(interfaceConsulta, 'clima_atual', 'clima_atual_cidade_estado_unico', 'clima_atual_cidade_estado_unique', ['cidade', 'estado'], true);
    await renomearIndiceSeNecessario(interfaceConsulta, 'usuarios', 'usuarios_id_google_unico', 'google_id', ['id_google'], true);
    await renomearColunaSeNecessario(interfaceConsulta, 'clima_atual', 'criadoEm', 'createdAt');
    await renomearColunaSeNecessario(interfaceConsulta, 'clima_atual', 'atualizadoEm', 'updatedAt');
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'id_google', 'google_id');
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'criadoEm', 'createdAt');
    await renomearColunaSeNecessario(interfaceConsulta, 'usuarios', 'atualizadoEm', 'updatedAt');
  },
};
