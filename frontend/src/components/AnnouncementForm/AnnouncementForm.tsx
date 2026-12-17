
import { useEffect, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import "./AnnouncementForm.css";

import { ObjectAISuggestion } from "../object-ai/ObjectAISuggestion";

import type { IAnuncio } from "../announcementFeed/annoucementCard/AnnouncementCard";

import {
    createAnnouncement,
    updateAnnouncement,
    type IAnuncioAtualizacao,
    type TipoAnuncio,
} from "../../services/announcementService";

interface IImagemSelecionada {
    arquivo: File;
    preview: string;
}

interface IAnnouncementFormProps {
    onClose: () => void;
    onSuccess: () => void;
    anuncio?: IAnuncio;
}

function AnnouncementForm({
    onClose,
    onSuccess,
    anuncio,
}: IAnnouncementFormProps) {
    const [tipo, setTipo] = useState<TipoAnuncio>("perdido");
    const [titulo, setTitulo] = useState("");
    const [categoria, setCategoria] = useState("");
    const [descricao, setDescricao] = useState("");
    const [local, setLocal] = useState("");
    const [data, setData] = useState("");

    const [imagensExistentes, setImagensExistentes] = useState<string[]>([]);
    const [imagensRemover, setImagensRemover] = useState<string[]>([]);
    const [imagens, setImagens] = useState<IImagemSelecionada[]>([]);

    const [enviando, setEnviando] = useState(false);

    const editando = Boolean(anuncio);
    const totalImagens = imagensExistentes.length + imagens.length;

    useEffect(() => {

        if (!anuncio) {
            setTipo("perdido");
            setTitulo("");
            setCategoria("");
            setDescricao("");
            setLocal("");
            setData("");
            setImagensExistentes([]);
            setImagensRemover([]);
            setImagens([]);
            return;
        }

        setTipo(anuncio.tipo);
        setTitulo(anuncio.titulo);
        setCategoria(anuncio.categoria);
        setDescricao(anuncio.descricao);
        setLocal(anuncio.local);
        setData(anuncio.data.slice(0, 10));
        setImagensExistentes(anuncio.imagens);
        setImagensRemover([]);
        setImagens([]);
    }, [anuncio]);

    function selecionarImagens(event: ChangeEvent<HTMLInputElement>) {
        const arquivosSelecionados = Array.from(event.target.files ?? []);
        const imagensDisponiveis = 3 - totalImagens;

        const arquivosValidos = arquivosSelecionados.filter((arquivo) => {
            if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type)) {
                toast.error(`${arquivo.name} não é uma imagem JPG, PNG ou WEBP.`);
                return false;
            }

            if (arquivo.size > 5 * 1024 * 1024) {
                toast.error(`${arquivo.name} ultrapassa o limite de 5 MB.`);
                return false;
            }

            return true;
        });

        if (arquivosValidos.length > imagensDisponiveis) {
            toast.error("Cada anúncio pode ter no máximo 3 imagens.");
        }

        const novasImagens = arquivosValidos
            .slice(0, imagensDisponiveis)
            .map((arquivo) => ({
                arquivo,
                preview: URL.createObjectURL(arquivo),
            }));

        setImagens((imagensAtuais) => [
            ...imagensAtuais,
            ...novasImagens,
        ]);

        event.target.value = "";
    }

    function removerImagemExistente(url: string) {
        setImagensExistentes((imagensAtuais) =>
            imagensAtuais.filter((imagem) => imagem !== url)
        );

        setImagensRemover((imagensAtuais) => [
            ...imagensAtuais,
            url,
        ]);
    }

    function removerImagemNova(indice: number) {
        setImagens((imagensAtuais) => {
            const imagemRemovida = imagensAtuais[indice];

            if (imagemRemovida) {
                URL.revokeObjectURL(imagemRemovida.preview);
            }

            return imagensAtuais.filter((_, index) => index !== indice);
        });
    }

    function liberarPreviews() {
        imagens.forEach((imagem) => {
            URL.revokeObjectURL(imagem.preview);
        });
    }

    function fecharModal() {
        if (enviando) return;

        liberarPreviews();
        onClose();
    }

    async function enviarAnuncio(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (enviando) return;

        setEnviando(true);

        try {
            const dados: IAnuncioAtualizacao = {
                tipo,
                titulo,
                categoria,
                descricao,
                local,
                data,
                imagens: imagens.map((imagem) => imagem.arquivo),
                imagensRemover,
            };

            if (anuncio) {
                await updateAnnouncement(anuncio.id, dados);

                toast.success("Anúncio atualizado com sucesso!");
            } else {
                await createAnnouncement({
                    tipo,
                    titulo,
                    categoria,
                    descricao,
                    local,
                    data,
                    imagens: dados.imagens,
                });

                toast.success("Anúncio publicado com sucesso!");
            }

            liberarPreviews();
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : editando
                        ? "Erro ao atualizar anúncio."
                        : "Erro ao publicar anúncio."
            );
        } finally {
            setEnviando(false);
        }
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
                aria-labelledby="announcement-form-title"
            >
                <header className="create-announcement-modal-header">
                    <h2 id="announcement-form-title">
                        {editando ? "Editar publicação" : "Criar publicação"}
                    </h2>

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
                    onSubmit={enviarAnuncio}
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
                            className={`image-upload-area ${totalImagens >= 3 ? "disabled" : ""}`}
                        >
                            <ImagePlus size={28} />
                            <span>Selecionar imagens</span>
                            <small>{totalImagens}/3 imagens selecionadas</small>
                        </label>

                        <input
                            id="imagens"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            onChange={selecionarImagens}
                            disabled={totalImagens >= 3}
                            hidden
                        />

                        {(imagensExistentes.length > 0 || imagens.length > 0) && (
                            <div className="selected-images">
                                {imagensExistentes.map((imagem, index) => (
                                    <div className="selected-image" key={imagem}>
                                        <img
                                            src={imagem}
                                            alt={`Imagem existente ${index + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removerImagemExistente(imagem)}
                                            aria-label="Remover imagem"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}

                                {imagens.map((imagem, index) => (
                                    <div className="selected-image" key={imagem.preview}>
                                        <img
                                            src={imagem.preview}
                                            alt={`Prévia da nova imagem ${index + 1}`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => removerImagemNova(index)}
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
                            {enviando
                                ? editando ? "Salvando..." : "Publicando..."
                                : editando ? "Salvar alterações" : "Publicar anúncio"}
                        </button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default AnnouncementForm;
