const mongoose = require('mongoose');

const appSettingsSchema = new mongoose.Schema(
  {
    weakThreshold: {
      type: Number,
      default: 40,
      min: 0,
      max: 100
    },
    averageThreshold: {
      type: Number,
      default: 70,
      min: 0,
      max: 100
    },
    strongThreshold: {
      type: Number,
      default: 100,
      min: 0,
      max: 100
    }
  },
  { timestamps: true }
);

appSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('AppSettings', appSettingsSchema);