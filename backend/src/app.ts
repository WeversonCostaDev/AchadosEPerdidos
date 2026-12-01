import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";

const app = express();

app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());

// Todas as rotas da API ficam sob o prefixo /api
app.use("/api", routes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;