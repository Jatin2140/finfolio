import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import protect from "./middleware/auth.middleware.js";
import watchlistRoutes from "./routes/watchlist.routes.js";
import stockRoutes from "./routes/stock.routes.js";
import portfolioRoutes from "./routes/portfolio.routes.js";


dotenv.config();
connectDB();

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

/* ---------- TEST ROUTES ---------- */
app.get("/", (req, res) => {
  res.status(200).send("StockVerse API running 🚀");
});

app.get("/test", (req, res) => {
  res.status(200).json({ message: "Test route working ✅" });
});


app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "Protected route accessed ✅",
    user: req.user,
  });
});
/* ---------- API ROUTES ---------- */
app.use("/api/auth", authRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/portfolio", portfolioRoutes);


/* ---------- SERVER ---------- */
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
