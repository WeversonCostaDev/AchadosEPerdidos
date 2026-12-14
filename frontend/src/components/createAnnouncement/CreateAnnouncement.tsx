
import { useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import "./CreateAnnouncement.css";

import { ObjectAISuggestion } from "../object-ai/ObjectAISuggestion";
import { createAnnouncement } from "../../services/announcementService";

type TipoAnuncio = "perdido" | "encontrado";

interface IImagemSelecionada {
    arquivo: File;
    preview: string;
}

interface ICreateAnnouncementProps {
    onClose: () => void;
}

function CreateAnnouncement({ onClose }: ICreateAnnouncementProps) {
    const [tipo, setTipo] = useState<TipoAnuncio>("perdido");
    const [titulo, setTitulo] = useState("");
    const [categoria, setCategoria] = useState("");
    const [descricao, setDescricao] = useState("");
    const [local, setLocal] = useState("");
    const [data, setData] = useState("");
    const [imagens, setImagens] = useState<IImagemSelecionada[]>([]);
    const [enviando, setEnviando] = useState(false);

    function selecionarImagens(event: ChangeEvent<HTMLInputElement>) {
        const arquivosSelecionados = Array.from(event.target.files ?? []);
        const imagensDisponiveis = 3 - imagens.length;

        if (arquivosSelecionados.length > imagensDisponiveis) {
            toast.error("Você pode selecionar no máximo 3 imagens.");
        }

        const arquivosValidos = arquivosSelecionados
            .slice(0, imagensDisponiveis)
            .filter((arquivo) => {
                if (!arquivo.type.startsWith("image/")) {
                    toast.error(`${arquivo.name} não é uma imagem válida.`);
                    return false;
                }

                if (arquivo.size > 5 * 1024 * 1024) {
                    toast.error(`${arquivo.name} ultrapassa o limite de 5 MB.`);
                    return false;
                }

                return true;
            });

        const novasImagens = arquivosValidos.map((arquivo) => ({
            arquivo,
            preview: URL.createObjectURL(arquivo),
        }));

        setImagens((imagensAtuais) => [...imagensAtuais, ...novasImagens]);

        event.target.value = "";
    }

    function removerImagem(indice: number) {
        setImagens((imagensAtuais) => {
            const imagemRemovida = imagensAtuais[indice];

            URL.revokeObjectURL(imagemRemovida.preview);

            return imagensAtuais.filter((_, index) => index !== indice);
        });
    }

    async function publicarAnuncio(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (enviando) return;

        setEnviando(true);

        try {
            await createAnnouncement({
                tipo,
                titulo,
                categoria,
                descricao,
                local,
                data,
                imagens: imagens.map((imagem) => imagem.arquivo),
            });

            toast.success("Anúncio publicado com sucesso!");
            fecharModal();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro ao publicar anúncio."
            );
        } finally {
            setEnviando(false);
        }
    }

    function fecharModal() {
        if (enviando) return;

        imagens.forEach((imagem) => URL.revokeObjectURL(imagem.preview));
        onClose();
    }

    return (
        <div
            className="create-announcement-overlay"
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    fecharModal();
                }
            }}
        >
            <section
                className="create-announcement-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-announcement-title"
            >
                <header className="create-announcement-modal-header">
                    <h2 id="create-announcement-title">Criar publicação</h2>

                    <button
                        type="button"
                        className="close-announcement-modal"
                        onClick={fecharModal}
                        aria-label="Fechar"
                    >
                        <X size={21} />
                    </button>
                </header>

                <form
                    className="create-announcement-form"
                    onSubmit={publicarAnuncio}
                >
                    <div className="form-group">
                        <label>Tipo de publicação</label>

                        <div className="announcement-type-options">
                            <button
                                type="button"
                                className={tipo === "perdido" ? "selected" : ""}
                                onClick={() => setTipo("perdido")}
                            >
                                Objeto perdido
                            </button>

                            <button
                                type="button"
                                className={tipo === "encontrado" ? "selected" : ""}
                                onClick={() => setTipo("encontrado")}
                            >
                                Objeto encontrado
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="titulo">Nome do objeto</label>
                        <input
                            id="titulo"
                            type="text"
                            placeholder="Ex.: Carteira preta"
                            value={titulo}
                            onChange={(event) => setTitulo(event.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="categoria">Categoria</label>
                        <select
                            id="categoria"
                            value={categoria}
                            onChange={(event) => setCategoria(event.target.value)}
                            required
                        >
                            <option value="">Selecione uma categoria</option>
                            <option value="documentos">Documentos</option>
                            <option value="eletronicos">Eletrônicos</option>
                            <option value="acessorios">Acessórios</option>
                            <option value="roupas">Roupas e calçados</option>
                            <option value="chaves">Chaves</option>
                            <option value="outros">Outros</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="descricao">Descrição</label>
                        <textarea
                            id="descricao"
                            placeholder="Descreva as características do objeto e outras informações importantes..."
                            value={descricao}
                            onChange={(event) => setDescricao(event.target.value)}
                            rows={4}
                            maxLength={1000}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="local">Local da ocorrência</label>
                            <input
                                id="local"
                                type="text"
                                placeholder="Ex.: Praça central"
                                value={local}
                                onChange={(event) => setLocal(event.target.value)}
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="data">Data da ocorrência</label>
                            <input
                                id="data"
                                type="date"
                                value={data}
                                onChange={(event) => setData(event.target.value)}
                                max={new Date().toISOString().split("T")[0]}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Fotos do objeto</label>
                        <p className="image-upload-description">
                            Adicione até 3 imagens. Cada imagem pode ter no máximo 5 MB.
                        </p>

                        <label
                            htmlFor="imagens"
                            className={`image-upload-area ${imagens.length >= 3 ? "disabled" : ""}`}
                        >
                            <ImagePlus size={28} />
                            <span>Selecionar imagens</span>
                            <small>{imagens.length}/3 imagens selecionadas</small>
                        </label>

                        <input
                            id="imagens"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={selecionarImagens}
                            disabled={imagens.length >= 3}
                            hidden
                        />

                        {imagens.length > 0 && (
                            <div className="selected-images">
                                {imagens.map((imagem, index) => (
                                    <div className="selected-image" key={imagem.preview}>
                                        <img
                                            src={imagem.preview}
                                            alt={`Prévia da imagem ${index + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removerImagem(index)}
                                            aria-label="Remover imagem"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <ObjectAISuggestion
                            imagem={imagens[0]?.arquivo ?? null}
                            aoAceitarSugestao={(sugestao, categoriaSugerida) => {
                                setTitulo(sugestao.categoria);
                                setDescricao(sugestao.descricao);

                                if (categoriaSugerida) {
                                    setCategoria(categoriaSugerida);
                                }

                                toast.success("Sugestões aplicadas ao formulário!");
                            }}
                        />
                    </div>

                    <footer className="create-announcement-modal-footer">
                        <button
                            type="button"
                            className="cancel-announcement-button"
                            onClick={fecharModal}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="publish-announcement-button"
                            disabled={enviando}
                        >
                            {enviando ? "Publicando..." : "Publicar anúncio"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default CreateAnnouncement;
