export function passwordValidation(password: string) {
    const temMinimoDeCaracteres = password.length >= 8;
    const temLetra = /[a-zA-Z]/.test(password);
    const temNumero = /[0-9]/.test(password);

    const senhaValida =
        temMinimoDeCaracteres &&
        temLetra &&
        temNumero;

    return {
        temMinimoDeCaracteres,
        temLetra,
        temNumero,
        senhaValida,
    };
}