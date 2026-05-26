const axios = require('axios');

const analyzeMood = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide how you are feeling.' });
    }

    if (text.length > 500) {
      return res.status(400).json({ error: 'Text too long. Max 500 characters.' });
    }

    const prompt = `You are a music and emotion expert. Analyze the following text describing how someone feels and extract structured mood data.

User says: "${text}"

Respond ONLY with a valid JSON object (no markdown, no explanation, no backticks) with this exact structure:
{
  "mood": "one of: happy, sad, energetic, calm, angry, melancholic, romantic, anxious, focused, euphoric, nostalgic, rebellious",
  "energy": <number 0-100, where 0=completely exhausted and 100=hyperactive>,
  "valence": <number 0-100, where 0=very negative/sad and 100=very positive/happy>,
  "genres": ["array of 3-5 music genres that best match this mood, e.g. lo-fi, hip-hop, classical, rock, jazz, ambient, pop, metal, r&b, electronic"],
  "colors": ["array of 4-6 hex color codes that visually represent this mood"],
  "keywords": ["array of 4-6 descriptive keywords about this mood"],
  "searchQuery": "a YouTube music search query to find perfect songs for this mood (e.g. 'relaxing lo-fi hip hop study music')",
  "description": "a single evocative sentence describing the musical vibe"
}`;

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const rawResponse = response.data.choices[0].message.content.trim();

    let moodData;
    try {
      moodData = JSON.parse(rawResponse);
    } catch (parseError) {
      // Strip markdown code blocks if present and retry
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        moodData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse mood analysis response');
      }
    }

    // Validate required fields
    const required = ['mood', 'energy', 'valence', 'genres', 'colors', 'searchQuery'];
    for (const field of required) {
      if (moodData[field] === undefined) {
        throw new Error(`Missing field: ${field}`);
      }
    }

    res.json({ success: true, data: moodData });

  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ error: 'Invalid Groq API key. Please check your .env file.' });
    }
    if (error.response?.status === 429) {
      return res.status(429).json({ error: 'Groq rate limit hit. Please wait a moment and try again.' });
    }
    next(error);
  }
};

module.exports = { analyzeMood };
