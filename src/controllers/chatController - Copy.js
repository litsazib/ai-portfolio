const OpenAI = require("openai");
const createEmbedding = require("../utils/embeddingService");
const searchVector = require("../utils/vectorSearch");

// This forOllama API calls, you can switch to OpenAI API by uncommenting the OpenAI initialization below and commenting out the Ollama initialization above.
// const openai = new OpenAI({
//   baseURL: "http://localhost:11434/v1",
//   apiKey: "ollama"
// });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

exports.chat = async (req, res) => {
  try {
    const { question } = req.body;
    console.log('📝 Question received:', question);
    
    if (!question || typeof question !== "string") {
      return res.status(400).json({
        status: "fail",
        message: "Question is required"
      });
    }

    const vector = await createEmbedding(question);
    // console.log('✅ Embedding created, vector length:', vector?.length);
    // console.log('✅ Embedding created, vector:', vector);
    
    console.log('✅ Searching vectors...');
    const results = await searchVector(vector);
    console.log('✅ Search results found:', results?.length);
    // console.log('✅ Search results found:', results);

    const context = results
      .map((item) => item.content)
      .join("\n");
    console.log('📄 Context built, length:', context?.length);

    if (!context || context.trim().length === 0) {
      console.log('⚠️ No relevant context was found for this question');
      return res.json({
        status: "success",
        answer: "No relevant information was found in the uploaded documents for that question."
      });
    }

    console.log('🤖 Calling Ollama API...');
    const completion = await openai.chat.completions.create({
      model: "mistral", // Use ollama model: mistral, llama2, neural-chat, etc. Run 'ollama pull mistral' first
      messages: [
        {
          role: "system",
          content:
            "Answer only from the provided context. If information is unavailable, say you don't know."
        },
        {
          role: "user",
          content: `Context:\n${context}\n\nQuestion:\n${question}`
        }
      ]
    });

    // console.log('✅ Ollama response received');

    const answer = completion?.choices?.[0]?.message?.content ||
      "I could not generate an answer from the provided context.";

    res.json({
      status: "success",
      answer
    });
  } catch (err) {
    console.log('❌ ERROR in chat controller:', err.message);
    res.status(500).json({
      status: "error",
      error: err.message
    });
  }
};

exports.testOpenAI = async (req, res) => {
  try {
    const models = await openai.models.list();
    console.log('✅ API key valid, models found:', models.data.length);
    res.json({
      status: "success",
      message: "OpenAI API key is valid",
      modelsCount: models.data.length,
      firstModel: models.data[0]?.id || "N/A"
    });
  } catch (error) {
    console.log('❌ ERROR in testOpenAI:', error.message);
    res.status(400).json({
      status: "error",
      message: "OpenAI API key test failed",
      error: error.message,
      hint: error.message.includes("429")
        ? "Your API quota is exceeded or billing is not set up"
        : error.message.includes("401")
        ? "Invalid API key"
        : "Check your OpenAI account settings"
    });
  }
};
