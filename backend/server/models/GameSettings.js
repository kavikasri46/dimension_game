const mongoose = require('mongoose');

const GameSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    musicVolume: {
      type: Number,
      default: 0.6,
      min: 0,
      max: 1
    },
    soundVolume: {
      type: Number,
      default: 0.8,
      min: 0,
      max: 1
    },
    controlSettings: {
      type: Object,
      default: {
        left: 'ArrowLeft',
        right: 'ArrowRight',
        jump: 'Space',
        switchDimension: 'KeyE',
        dash: 'ShiftLeft',
        interact: 'KeyF'
      }
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
);

module.exports =
  mongoose.models.GameSettings ||
  mongoose.model('GameSettings', GameSettingsSchema);

