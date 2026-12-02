'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuarios', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      nome: {
        type: Sequelize.STRING,
        allowNull: false
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      senha: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      foto: {
        type: Sequelize.TEXT('long'),
        allowNull: true,
      },
      criadoEm: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      atualizadoEm: {
        type: Sequelize.DATE,
        allowNull: false,
      }
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('usuarios');
  }
};
