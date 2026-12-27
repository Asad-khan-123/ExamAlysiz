const mongoose = require('mongoose');
const cors = require("cors");
require("dotenv").config();

const uri =
  process.env.MONGO_URI

  const mongoConnect = async () => {
  try {
    await mongoose.connect(uri); // options no longer required in Mongoose 6+ 
    console.log(' Connected to MongoDB with Mongoose');
  } catch (err) {
    console.error(' Failed to connect to MongoDB', err);
    throw err;
  }
};

module.exports = mongoConnect;