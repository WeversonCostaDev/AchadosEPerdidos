import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";
import { PASTA_ANEXOS, URL_ANEXOS } from "./utils/anexos.js";
import { PASTA_AVATARES, URL_AVATARES } from "./utils/avatar.js";
import { PASTA_FOTOS, URL_FOTOS } from "./utils/fotos.js";

const app = express();

app.use(cors({ origin: env.frontendUrl }));
app.use(express.json());

// Entrega as imagens enviadas pelos usuários (nomes aleatórios, impossíveis de adivinhar)
function servirImagens(url: string, pasta: string) {
    app.use(
        url,
        express.static(pasta, {
            index: false,
            maxAge: "7d",
            setHeaders: (response) => {
                response.setHeader("X-Content-Type-Options", "nosniff");
            },
        }),
    );
}

servirImagens(URL_AVATARES, PASTA_AVATARES); // GET /api/uploads/avatars/<arquivo>
servirImagens(URL_ANEXOS, PASTA_ANEXOS); //     GET /api/uploads/relatos/<arquivo>
servirImagens(URL_FOTOS, PASTA_FOTOS); //       GET /api/uploads/anuncios/<arquivo>

// Todas as rotas da API ficam sob o prefixo /api
app.use("/api", routes);

// Estes dois SEMPRE por último: 404 e tratamento de erros
app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;