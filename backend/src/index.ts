
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    // Production Domain
    "https://mytodolist-xztb.vercel.app",

    // Preview Domain ที่ปรากฏใน Error
    "https://mytodolist-xztb-88imkp255-nithiwat.vercel.app",

    // รองรับ Preview Deployments อื่น ๆ
    /^https:\/\/mytodolist-.*-nithiwat\.vercel\.app$/,

    // Local Development
    "http://localhost:5173",
  ],
  credentials: true,
}));

app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
  res.json({
    message: "Todo Management API is running"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
