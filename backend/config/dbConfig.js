const mongoose = require("mongoose");

const MONGODB_URL = process.env.MONGODB_URI;

const connect = () => {
  return mongoose
    .connect(MONGODB_URL)
    .then(() => {
      console.log(`mongodb connection successful!`);
    })
    .catch((err) => {
      console.error(`error in mongodb connection : ${err}`);
      throw err;
    });
};

module.exports = { connect };
