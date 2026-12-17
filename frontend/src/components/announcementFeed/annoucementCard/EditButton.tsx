
import { Pencil } from "lucide-react";
import "./EditButton.css";

interface IEditButtonProps {
    aoEditar: () => void;
}

function EditButton({ aoEditar }: IEditButtonProps) {
    return (
        <button
            type="button"
            className="edit-announcement-button"
            onClick={aoEditar}
        >
            <Pencil size={16} />
            Editar
        </button>
    );
}

export default EditButton;
