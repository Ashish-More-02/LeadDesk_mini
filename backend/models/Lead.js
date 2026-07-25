const mongoose = require("mongoose");
const { model, Schema } = require("mongoose");

// Enums or arrays of choices
const LEAD_STATUS = ["NEW", "CONTACTED", "CLOSED"];
const BUDGET_RANGES = ["UNDER_1K", "ONE_TO_5K", "FIVE_TO_20K", "OVER_20K"];

const leadSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    budgetRange: {
      type: String,
      required: true,
      enum: BUDGET_RANGES,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    status: {
      type: String,
      enum: LEAD_STATUS,
      default: "NEW",
      index: true,
    },
  },
  { timestamps: true },
);

const Leads = model("Leads",leadSchema);


module.exports = {
    Leads,
    LEAD_STATUS,
    BUDGET_RANGES
}