import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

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
      minlength: 6,
    },

    watchlist: {
      type: [String], // stock symbols like ["AAPL", "TSLA"]
      default: [],
    },

    cashBalance: {
      type: Number,
      default: 100000,
    },

    holdings: [
      {
        symbol: {
          type: String,
          required: true,
          uppercase: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 0,
        },
        avgPrice: {
          type: Number,
          required: true,
          default: 0,
        },
      },
    ],
  },
  {
    timestamps: true, // adds createdAt & updatedAt
  }
);

const User = mongoose.model("User", userSchema);

export default User;
