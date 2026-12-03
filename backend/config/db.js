const mongoose = require("mongoose");
const logger = require("../utils/logger");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info("✅ Database Connected Successfully");
  } catch (error) {
    logger.error(`❌ Database Connection Error: ${error.message}`);
    if (
      error.message &&
      (error.message.includes("ECONNREFUSED") ||
        error.message.includes("connect"))
    ) {
      logger.error("\n💡 Hint: MongoDB is not currently running!");
      logger.error(
        "👉 Start MongoDB with: net start MongoDB (in Administrator terminal)",
      );
      logger.error(
        "👉 Or via Windows Services: press Win+R -> services.msc -> find 'MongoDB Server' -> click Start.\n",
      );
    }
    process.exit(1);
  }
};

module.exports = connectDB;
