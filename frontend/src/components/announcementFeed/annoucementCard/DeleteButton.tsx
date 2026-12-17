
import { useState } from "react";
import { Trash2 } from "lucide-react";

import "./DeleteButton.css";

interface IDeleteButtonProps {
    aoExcluir: () => Promise<void>;
}

function DeleteButton({
    aoExcluir
}: IDeleteButtonProps) {
    const [carregando, setCarregando] = useState(false);

    async function handleExcluir() {
        const confirmar = window.confirm(
            "Tem certeza de que deseja excluir este anúncio? Essa ação não poderá ser desfeita."
        );

        if (!confirmar) return;

        try {
            setCarregando(true);
            await aoExcluir();
        } finally {
            setCarregando(false);
        }
    }

    return (
        <button
            type="button"
            className="delete-announcement-button"
            onClick={handleExcluir}
            disabled={carregando}
            title="Excluir anúncio"
        >
            <Trash2 size={17} />
            {carregando ? "Excluindo..." : "Excluir"}
        </button>
    );
}

export default DeleteButton;
