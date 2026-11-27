import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'https://todolist-nithiwat.vercel.app',
    'https://todolist-beryl-eight.vercel.app',
    /^https:\/\/todolist-.*-nithiwat\.vercel\.app$/,  
    'http://localhost:5173',
  ],
  credentials: true,
}));

app.use(express.json());


app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
  res.json({
    message: "Todo Management API is running"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
