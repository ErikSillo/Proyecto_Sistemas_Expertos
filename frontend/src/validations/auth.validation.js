export function validarLogin(email, password) {
    if (!email.trim() || !password) {
        return 'Completa el correo y la contraseña'
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
        return 'El correo no es válido'
    }

    return ''
}
