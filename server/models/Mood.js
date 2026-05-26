const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  userInput: {
    type: String,
    required: true,
    maxlength: 500
  },
  detectedMood: {
    mood: { type: String, required: true },
    energy: { type: Number, min: 0, max: 100 },
    valence: { type: Number, min: 0, max: 100 },
    genres: [String],
    colors: [String],
    keywords: [String],
    searchQuery: String,
    description: String
  },
  playlist: [{
    videoId: String,
    title: String,
    channelTitle: String,
    thumbnail: String,
    duration: String
  }],
  sessionId: {
    type: String,
    index: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Mood', moodSchema);
