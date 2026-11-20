import express from "express";
import cors from "cors";
import { routes } from "./routes";
import { errorHandler } from "./middlewares/error-handler";
import { UPLOADS_FOLDER } from "./config/upload";

export const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_FOLDER));
app.get("/health", (_req, res) => { res.json({ status: "ok" }); });
app.use(routes);
app.use(errorHandler);
