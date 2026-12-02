'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cidades', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      nome: { type: Sequelize.STRING(100), allowNull: false },
      estado: { type: Sequelize.STRING(100), allowNull: true },
      latitude: { type: Sequelize.DECIMAL(9, 6), allowNull: false },
      longitude: { type: Sequelize.DECIMAL(9, 6), allowNull: false },
      criadoEm: { type: Sequelize.DATE, allowNull: false },
      atualizadoEm: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('cidades', ['latitude', 'longitude'], {
      unique: true,
      name: 'cidades_coordenadas_unicas',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('cidades');
  },
};
