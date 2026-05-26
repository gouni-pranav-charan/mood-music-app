let Mood;
try {
  Mood = require('../models/Mood');
} catch (e) {
  Mood = null;
}

const saveSession = async (req, res, next) => {
  try {
    if (!Mood) return res.status(503).json({ error: 'Database not available.' });

    const { userInput, detectedMood, playlist, sessionId } = req.body;

    const session = new Mood({
      userInput,
      detectedMood,
      playlist: playlist?.slice(0, 15) || [],
      sessionId
    });

    await session.save();
    res.json({ success: true, id: session._id });
  } catch (error) {
    next(error);
  }
};

const getHistory = async (req, res, next) => {
  try {
    if (!Mood) return res.json({ success: true, data: [] });

    const { sessionId } = req.query;
    const query = sessionId ? { sessionId } : {};

    const history = await Mood.find(query)
      .sort({ createdAt: -1 })
      .limit(20)
      .select('userInput detectedMood createdAt sessionId');

    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

const deleteSession = async (req, res, next) => {
  try {
    if (!Mood) return res.status(503).json({ error: 'Database not available.' });
    await Mood.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { saveSession, getHistory, deleteSession };
