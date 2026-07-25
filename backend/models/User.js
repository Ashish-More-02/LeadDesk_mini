const mongoose = require("mongoose");
const { Schema, model } = require("mongoose");

const USER_ROLES = ["ADMIN","USER","AGENT"];

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role:{
        type:String,
        enum:USER_ROLES,
        default:"AGENT"
    }
  },
  {
    timestamps: true,
  },
);

const User = model("User",UserSchema);

module.exports = {
    User
}