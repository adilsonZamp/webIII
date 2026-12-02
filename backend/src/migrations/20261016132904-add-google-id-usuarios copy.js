'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'id_google', {
      type: Sequelize.STRING,
      allowNull: true,
      unique: true
    })

    await queryInterface.addColumn('usuarios', 'perfil', {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.changeColumn('usuarios', 'senha', {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('usuarios', 'perfil');
    await queryInterface.removeColumn('usuarios', 'id_google');
  }
};
