// src/utils/guestManager.js

const GUEST_KEY = 'yalu_guest_session';

// CAMBIO: generarNombreAleatorio eliminada — era dead code que ESLint marcaba
// como no-unused-vars. Si en el futuro se necesita, se puede recuperar del historial.

const ADJETIVOS = [
    'Feliz', 'Alegre', 'Sorprendido', 'Curioso', 'Divertido', 'Audaz',
    'Brillante', 'Rápido', 'Tranquilo', 'Valiente', 'Feroz', 'Misterioso',
    'Juguetón', 'Ingenioso', 'Soñador', 'Relajado', 'Intrépido', 'Elegante'
];

const ANIMALES = [
    'Shiba', 'Akita', 'Colibrí', 'Gaviota', 'Tanuki', 'Kitsune',
    'Lobo', 'Zorro', 'Oso', 'Ciervo', 'Búho', 'Delfín',
    'Pingüino', 'Pantera', 'Jaguar', 'Lince', 'Águila', 'Nutria'
];

// Estas listas se mantienen porque generarIndicesAliasAleatorios las usa
// para elegir un par de índices. Si el día de mañana quieres mostrar el
// nombre completo directamente, solo restablece generarNombreAleatorio aquí.
export const generarIndicesAliasAleatorios = () => {
    return [
        Math.floor(Math.random() * ANIMALES.length),
        Math.floor(Math.random() * ADJETIVOS.length)
    ];
};

export const obtenerOSetearInvitado = () => {
    let session = localStorage.getItem(GUEST_KEY);

    if (!session) {
        const nuevoId = 'GUEST-' + Math.random().toString(36).substring(2, 9).toUpperCase();

        const nuevaSession = {
            id: nuevoId,
            aliasIndices: generarIndicesAliasAleatorios(),
            idioma: 'es',
            ubicacion: {
                departamentoId: null,
                provinciaId: null,
                distritoId: null,
                textoCompleto: 'Seleccionar dirección'
            }
        };

        localStorage.setItem(GUEST_KEY, JSON.stringify(nuevaSession));
        return nuevaSession;
    }

    return JSON.parse(session);
};

export const actualizarSesionInvitado = (nuevaUbicacion, nuevoIdioma) => {
    const session = obtenerOSetearInvitado();

    session.ubicacion = { ...session.ubicacion, ...nuevaUbicacion };

    if (nuevoIdioma) {
        session.idioma = nuevoIdioma;
    }

    localStorage.setItem(GUEST_KEY, JSON.stringify(session));

    // CAMBIO: este es el único lugar donde se dispara el evento.
    // Todos los listeners (Header, HeaderRegionSelector, etc.) reaccionarán
    // automáticamente sin necesidad de prop drilling.
    window.dispatchEvent(new Event('yalu_session_updated'));

    return session;
};

export const limpiarSesionInvitado = () => {
    localStorage.removeItem(GUEST_KEY);
    window.dispatchEvent(new Event('yalu_session_updated'));
};

export const guardarPedidoInvitado = (pedidoId) => {
    const session = obtenerOSetearInvitado();
    session.pedidoId = pedidoId;
    localStorage.setItem(GUEST_KEY, JSON.stringify(session));
};