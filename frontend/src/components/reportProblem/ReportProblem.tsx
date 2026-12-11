
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import "./ReportProblem.css";

function ReportProblem() {
    const [tipo, setTipo] = useState("bug");

    return (
        <section className="report-problem">
            <header className="report-problem-header">
                <h2>Relatar um problema</h2>
                <p>
                    Encontrou algum problema? Conte para nós
                    para que possamos melhorar o AchaAqui.
                </p>
            </header>

            <form className="report-problem-form">
                <div className="form-group">
                    <label htmlFor="tipo">Tipo de relato</label>

                    <select
                        id="tipo"
                        value={tipo}
                        onChange={(event) => setTipo(event.target.value)}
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
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="descricao">Descrição</label>
                    <textarea
                        id="descricao"
                        name="descricao"
                        rows={5}
                        placeholder="Descreva o que aconteceu..."
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="pagina">Página onde ocorreu (opcional)</label>
                    <input
                        id="pagina"
                        name="pagina"
                        type="text"
                        placeholder="Ex.: Página de cadastro"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="anexo">Captura de tela (opcional)</label>

                    <label className="report-upload" htmlFor="anexo">
                        <ImagePlus size={22} />
                        <span>Selecionar imagem</span>
                    </label>

                    <input
                        id="anexo"
                        name="anexo"
                        type="file"
                        accept="image/*"
                        hidden
                    />
                </div>

                <button type="submit">
                    Enviar relato
                </button>
            </form>
        </section>
    );
}

export default ReportProblem;
