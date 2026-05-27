const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const FirmwareUpdateSchedule = sequelize.define('FirmwareUpdateSchedule', {
  id: { type: DataTypes.STRING, primaryKey: true },
  device_group_id: { type: DataTypes.STRING, allowNull: false },
  firmware_version: { type: DataTypes.STRING, allowNull: false },
  scheduled_at: { type: DataTypes.DATE, allowNull: true },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
  dispatch_token: { type: DataTypes.STRING, allowNull: true },
  created_by: { type: DataTypes.STRING, allowNull: true },
  last_error: { type: DataTypes.TEXT, allowNull: true }
}, {
  tableName: 'firmware_update_schedules',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = FirmwareUpdateSchedule;
