'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('leituras_ambientais', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      cidade_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'cidades', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      temperatura: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      umidade_relativa: { type: Sequelize.SMALLINT.UNSIGNED, allowNull: false },
      velocidade_vento: { type: Sequelize.DECIMAL(7, 2), allowNull: false },
      pm25: { type: Sequelize.DECIMAL(9, 3), allowNull: true },
      observado_em: { type: Sequelize.DATE, allowNull: false },
      criadoEm: { type: Sequelize.DATE, allowNull: false },
      atualizadoEm: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('leituras_ambientais', ['cidade_id', 'observado_em'], {
      unique: true,
      name: 'leituras_cidade_hora_unicas',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('leituras_ambientais');
  },
};
