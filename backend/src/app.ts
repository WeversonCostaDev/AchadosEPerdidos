import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";
import { PASTA_AVATARES, URL_AVATARES } from "./utils/avatar.js";

const app = express();

app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());

// Imagens de avatar (públicas): GET /api/uploads/avatars/<arquivo>
app.use(
    URL_AVATARES,
    express.static(PASTA_AVATARES, {
        index: false,
        maxAge: "7d",
        setHeaders: (response) => {
            response.setHeader("X-Content-Type-Options", "nosniff");
        },
    }),
);

// Todas as rotas da API ficam sob o prefixo /api
app.use("/api", routes);

// Estes dois SEMPRE por último: 404 e tratamento de erros
app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;