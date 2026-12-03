import multer from "multer";

export const TAMANHO_MAXIMO_AVATAR = 2 * 1024 * 1024; // 2 MB

// Mantém o arquivo em memória: só gravamos em disco depois de validar os bytes da imagem.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: TAMANHO_MAXIMO_AVATAR, files: 1 },
});

// Espera um campo de formulário (multipart) chamado "avatar".
export const receberAvatar = upload.single("avatar");