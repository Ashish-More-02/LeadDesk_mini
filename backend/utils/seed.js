require("dotenv").config();
const mongoose = require("mongoose");
const { connect } = require("../config/dbConfig");
const { User } = require("../models/User");
const bcrypt = require("bcryptjs");

const admin_email = process.env.ADMIN_EMAIL;
const admin_password = process.env.ADMIN_PASSWORD;

const SeedAdminUser = async () => {
  // if any of the credentails is not present , don't seed the db
  if (!admin_email || !admin_password) {
    console.log("seed failed , admin email or password missing!");
    return;
  }

  // wait for db connection before db write
  await connect();

  const saltRounds = 10;

  const hashedPassword = await bcrypt.hash(admin_password, saltRounds);

  if (!hashedPassword) {
    console.log("bcrypt password Hash failed, try to seed again!");
    return;
  }

  // check if user exists or not if user not present then create user or else skip.
  const checkEmail = await User.findOne({ email: admin_email });

  // if user does not exists means !false = true , means need to create new user.
  if (!checkEmail) {
    const user = await User.create({
      email: admin_email,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("admin user seeded successfully!");
  } else {
    console.log("user already exists");
    return;
  }
};

SeedAdminUser()
  .catch((err) => console.error("seed error:", err))
  .finally(() => mongoose.connection.close());
