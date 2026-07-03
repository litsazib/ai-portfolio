const Embedding = require("../models/Embedding");

async function searchVector(vector) {
  return Embedding.aggregate([
    {
      $vectorSearch: {
        index: "portfolio_index",
        path: "embedding",
        queryVector: vector,
        numCandidates: 250,
        limit: 10
      }
    }
  ]);
}

module.exports = searchVector;