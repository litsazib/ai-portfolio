const mongoose = require("mongoose");

const dbUser = process.env.DB_USER || process.env.DBUSER || "admin";
const dbPass = process.env.DB_PASS || process.env.DBPASS || "";
const dbName = process.env.DB_NAME || process.env.DBNAME || "ai_portfolio";
const dbHost = process.env.DB_HOST || "cluster0.wi5juy6.mongodb.net";
const dbParams = process.env.DB_PARAMS || "retryWrites=true&w=majority";

const uri = process.env.MONGO_URI ||
  `mongodb+srv://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPass)}@${dbHost}/${dbName}?${dbParams}`;

mongoose.connect(uri)
  .then(() => {
    console.log("MongoDB Connection Success");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  });

module.exports = mongoose;