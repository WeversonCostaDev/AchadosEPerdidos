
import { useState, useEffect } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { sendReport, type TipoRelato } from "../../services/reportService";

import "./ReportProblem.css";

function ReportProblem() {
    const [tipo, setTipo] = useState<TipoRelato>("bug");
    const [titulo, setTitulo] = useState("");
    const [descricao, setDescricao] = useState("");
    const [pagina, setPagina] = useState("");
    const [anexos, setAnexos] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [previews, setPreviews] = useState<string[]>([]);

    // Gera a prévia das imagens selecionadas.
    useEffect(() => {
        const urls = anexos.map((arquivo) =>
            URL.createObjectURL(arquivo)
        );

        setPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [anexos]);

    // Valida e seleciona os arquivos.
    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const arquivos = Array.from(event.target.files ?? []);

        // Permite selecionar novamente os mesmos arquivos.
        event.target.value = "";

        const limiteImagens = 3;
        const tamanhoMaximo = 5 * 1024 * 1024;

        const vagasDisponiveis = limiteImagens - anexos.length;

        if (vagasDisponiveis <= 0) {
            toast.error("Você pode anexar no máximo 3 imagens.");
            return;
        }

        const novosAnexos: File[] = [];

        for (const arquivo of arquivos) {
            if (!arquivo.type.startsWith("image/")) {
                toast.error(`${arquivo.name} não é uma imagem válida.`);
                continue;
            }

            if (arquivo.size > tamanhoMaximo) {
                toast.error(`${arquivo.name} ultrapassa o limite de 5 MB.`);
                continue;
            }

            const duplicado = [...anexos, ...novosAnexos].some(
                (item) =>
                    item.name === arquivo.name &&
                    item.size === arquivo.size &&
                    item.lastModified === arquivo.lastModified
            );

            if (duplicado) {
                continue;
            }

            if (novosAnexos.length >= vagasDisponiveis) {
                toast.error("Você pode anexar no máximo 3 imagens.");
                break;
            }

            novosAnexos.push(arquivo);
        }

        setAnexos((anteriores) => {
            const atualizados = [...anteriores, ...novosAnexos];
            return atualizados;
        });
    }

    // Remove uma imagem selecionada.
    function handleRemoveFile(index: number) {
        setAnexos((anteriores) =>
            anteriores.filter((_, i) => i !== index)
        );
    }

    // Envia o relato para o backend.
    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        try {
            setLoading(true);

            const response = await sendReport({
                tipo,
                titulo,
                descricao,
                pagina,
                anexos
            });

            toast.success(response.message);

            setTipo("bug");
            setTitulo("");
            setDescricao("");
            setPagina("");
            setAnexos([]);

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro ao enviar relato."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="report-problem">
            <header className="report-problem-header">
                <h2>Relatar um problema</h2>
                <p>
                    Encontrou algum problema? Conte para nós
                    para que possamos melhorar o AchaAqui.
                </p>
            </header>

            <form
                className="report-problem-form"
                onSubmit={handleSubmit}
            >
                <div className="form-group">
                    <label htmlFor="tipo">Tipo de relato</label>

                    <select
                        id="tipo"
                        value={tipo}
                        onChange={(event) => setTipo(event.target.value as TipoRelato)}
                        disabled={loading}
                    >
                        <option value="bug">Bug ou erro no sistema</option>
                        <option value="dificuldade">Dificuldade de uso</option>
                        <option value="sugestao">Sugestão de melhoria</option>
                        <option value="outro">Outro</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="titulo">Título</label>

                    <input
                        id="titulo"
                        name="titulo"
                        type="text"
                        placeholder="Ex.: Não consigo publicar um anúncio"
                        value={titulo}
                        onChange={(event) => setTitulo(event.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="descricao">Descrição</label>

                    <textarea
                        id="descricao"
                        name="descricao"
                        rows={5}
                        placeholder="Descreva o que aconteceu..."
                        value={descricao}
                        onChange={(event) => setDescricao(event.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="pagina">
                        Página onde ocorreu (opcional)
                    </label>

                    <input
                        id="pagina"
                        name="pagina"
                        type="text"
                        placeholder="Ex.: Página de cadastro"
                        value={pagina}
                        onChange={(event) => setPagina(event.target.value)}
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="anexos">
                        Capturas de tela (opcional)
                    </label>

                    {anexos.length < 3 && (
                        <label className="report-upload" htmlFor="anexos">
                            <ImagePlus size={22} />
                            <span>
                                Selecionar imagens ({anexos.length}/3)
                            </span>
                        </label>
                    )}

                    <input
                        id="anexos"
                        name="anexos"
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handleFileChange}
                        disabled={loading}
                    />

                    <div className="report-preview-list">
                        {anexos.map((arquivo, index) => (
                            <div
                                className="report-preview"
                                key={`${arquivo.name}-${arquivo.lastModified}-${index}`}
                            >
                                <img
                                    src={previews[index]}
                                    alt={`Prévia da imagem ${index + 1}`}
                                />

                                <div className="report-preview-info">
                                    <span>{arquivo.name}</span>

                                    <small>
                                        {(arquivo.size / (1024 * 1024)).toFixed(2)} MB
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="report-remove-file"
                                    onClick={() => handleRemoveFile(index)}
                                    aria-label={`Remover ${arquivo.name}`}
                                    disabled={loading}
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <small className="report-file-hint">
                        Até 3 imagens, com tamanho máximo de 5 MB cada.
                    </small>
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Enviando..." : "Enviar relato"}
                </button>
            </form>
        </section>
    );
}

export default ReportProblem;
