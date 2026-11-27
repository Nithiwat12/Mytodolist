
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS Configuration
const allowedOrigins = [
  "https://mytodolist-xztb.vercel.app",
  "http://localhost:5173",
];

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without Origin (Postman / server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    // Allow production and localhost
    if (allowedOrigins.includes(origin)) {
      console.log("CORS Allowed:", origin);
      return callback(null, true);
    }

    // Allow Vercel Preview Deployments
    const vercelPreviewPattern =
      /^https:\/\/mytodolist-.*-nithiwat\.vercel\.app$/;

    if (vercelPreviewPattern.test(origin)) {
      console.log("CORS Allowed:", origin);
      return callback(null, true);
    }

    console.log("CORS Blocked:", origin);
    return callback(null, false);
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  optionsSuccessStatus: 204,
};
console.log("================================");
console.log("BACKEND VERSION: CORS-DEBUG-2026");
console.log("ALLOWED ORIGINS:", allowedOrigins);
console.log("================================");
// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// Health Check
app.get("/", (req, res) => {
  res.json({
    message: "Todo Management API is running",
  });
});

// Authentication Routes
app.use("/api/auth", authRouter);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
