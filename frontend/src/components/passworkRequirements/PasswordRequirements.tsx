import { Circle, CircleCheck } from "lucide-react";
import "./PasswordRequirements.css";

interface IPasswordRequirementsProps {
    temMinimoDeCaracteres: boolean;
    temLetra: boolean;
    temNumero: boolean;
}

function PasswordRequirements({
    temMinimoDeCaracteres,
    temLetra,
    temNumero,
}: IPasswordRequirementsProps) {

    const requisitos = [
        {
            mensagem: "Pelo menos 8 caracteres",
            valido: temMinimoDeCaracteres,
        },
        {
            mensagem: "Pelo menos uma letra",
            valido: temLetra,
        },
        {
            mensagem: "Pelo menos um número",
            valido: temNumero,
        },
    ];

    return (
        <div className="password-requirements">
            <p>A senha deve conter:</p>

            {requisitos.map((requisito) => (
                <div key={requisito.mensagem} className="password-requirement">
                    {requisito.valido ? (
                        <CircleCheck className="valid" size={16} />
                    ) : (
                        <Circle className="invalid" size={16} />
                    )}

                    <span>{requisito.mensagem}</span>
                </div>
            ))}
        </div>
    );
}

export default PasswordRequirements;