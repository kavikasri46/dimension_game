const mongoose = require('mongoose');

const PlayerProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    unlockedLevel: {
      type: Number,
      default: 1,
      min: 1,
      max: 5
    },
    completedPhases: {
      type: [Number],
      default: []
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0
    },
    collectibles: {
      type: Map,
      of: Number,
      default: {}
    },
    bestTimes: {
      type: Map,
      of: Number,
      default: {}
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { versionKey: false }
);

PlayerProgressSchema.index({ userId: 1 });
PlayerProgressSchema.index({ totalScore: -1 });

module.exports =
  mongoose.models.PlayerProgress ||
  mongoose.model('PlayerProgress', PlayerProgressSchema);

