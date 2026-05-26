//comentariosSection
import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { useUserSession } from '../hooks/useUserSession';

const fmtFecha = (iso) => {
    try {
        return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return ''; }
};

const Estrellas = ({ value = 0 }) => (
    <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(i => (
            <svg key={i} className={`w-4 h-4 ${i <= value ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 24 24">
                <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
            </svg>
        ))}
    </div>
);

const MAX_IMG = 4;

// Recibe emitirToast como prop desde el contenedor padre EncargoDetalle
const ComentariosSection = ({ objectId, contentType, emitirToast }) => {
    const { user } = useUserSession();
    const [comentarios, setComentarios] = useState([]);
    const [nuevo, setNuevo] = useState('');
    const [rating, setRating] = useState(0);
    const [files, setFiles] = useState([]);
    const [enviando, setEnviando] = useState(false);
    const [expandidos, setExpandidos] = useState({});
    const [lightbox, setLightbox] = useState(null);
    const [editandoId, setEditandoId] = useState(null);
    const inputFileRef = useRef(null);

    const cargar = useCallback(async (signal) => {
        if (!objectId) return;
        try {
            const res = await api.get('/api/comentarios/', { params: { ct: contentType, obj: objectId }, signal });
            const data = Array.isArray(res.data) ? res.data : res.data.results || [];
            setComentarios(data);
        } catch (err) {
            if (err.name !== 'CanceledError') console.error(err);
        }
    }, [objectId, contentType]);

    useEffect(() => {
        const ctrl = new AbortController();
        const fetchData = async () => {
            await cargar(ctrl.signal);
        };
        fetchData();
        return () => ctrl.abort();
    }, [cargar]);

    const onPickFiles = (e) => {
        const MAX_SIZE_MB = 10;
        const nuevos = Array.from(e.target.files || []);
        const pesados = nuevos.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);

        if (pesados.length > 0 && emitirToast) {
            emitirToast('warning', `Algunas imágenes superan ${MAX_SIZE_MB}MB y no se agregarán.`);
        }

        const validos = nuevos.filter(f => f.size <= MAX_SIZE_MB * 1024 * 1024)
            .slice(0, MAX_IMG - files.length);

        setFiles(prev => [...prev, ...validos].slice(0, MAX_IMG));
        e.target.value = '';
    };

    const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

    const handleEliminar = async (id) => {
        if (!confirm('¿Eliminar comentario?')) return;
        try {
            await api.delete(`/api/comentarios/${id}/`);
            await cargar();
            if (emitirToast) emitirToast('success', 'Comentario eliminado correctamente.');
        } catch (err) {
            console.error(err);
            if (emitirToast) emitirToast('danger', 'No se pudo eliminar el comentario.');
        }
    };

    const handleEditar = (c) => {
        setNuevo(c.texto);
        setRating(c.puntuacion || 0);
        setEditandoId(c.id);
    };

    const cancelarEdicion = () => {
        setNuevo('');
        setRating(0);
        setFiles([]);
        setEditandoId(null);
    };

    const enviar = async () => {
        if (!nuevo.trim() || enviando) return;
        setEnviando(true);
        try {
            if (editandoId) {
                const fd = new FormData();
                fd.append('texto', nuevo.trim());
                await api.patch(`/api/comentarios/${editandoId}/`, fd);
                setEditandoId(null);
            } else {
                const fd = new FormData();
                fd.append('texto', nuevo.trim());
                fd.append('object_id', objectId);
                fd.append('content_type', contentType);

                if (rating > 0) {
                    fd.append('puntuacion', String(rating));
                }

                files.forEach(f => fd.append('imagenes', f));
                await api.post('/api/comentarios/', fd);
            }

            setNuevo('');
            setRating(0);
            setFiles([]);
            await cargar();
            if (emitirToast) {
                emitirToast('success', editandoId ? 'Comentario actualizado.' : '¡Comentario publicado!');
            }
        } catch (err) {
            console.error(err);
            const s = err.response?.status;
            
            if (emitirToast) {
                if (s === 400 && err.response?.data?.non_field_errors) {
                    emitirToast('warning', 'Ya dejaste un comentario en esta publicación. Puedes editarlo.');
                } else if (s === 413) {
                    emitirToast('warning', 'El archivo es demasiado grande. Intenta con una imagen más pequeña.');
                } else if (s === 401 || s === 403) {
                    emitirToast('danger', 'Inicia sesión para realizar esta acción.');
                } else {
                    emitirToast('danger', 'No se pudo procesar tu solicitud.');
                }
            }
        } finally { setEnviando(false); }
    };

    const toggle = (id) => setExpandidos(p => ({ ...p, [id]: !p[id] }));

    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mt-8">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
                {editandoId ? 'Editar comentario' : 'Comentarios'}
            </h3>

            {/* Input de Estrellas Integrado */}
            <div className="mb-3">
                <span className="block text-xs text-gray-500 mb-1.5">Tu calificación</span>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setRating(s)}
                            disabled={!!editandoId}
                            className={`focus:outline-none transition-transform ${!editandoId && 'hover:scale-110'}`}
                        >
                            <svg
                                className={`w-7 h-7 ${s <= rating ? 'text-amber-400' : 'text-gray-200'} transition-colors duration-150`}
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
                            </svg>
                        </button>
                    ))}
                </div>
            </div>

            <textarea
                value={nuevo}
                onChange={(e) => setNuevo(e.target.value)}
                rows="3"
                placeholder="Deja tu opinión..."
                className="w-full p-3 border border-gray-200 rounded-xl mb-2 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />

            {files.length > 0 && (
                <div className="flex gap-2 mb-3 flex-wrap">
                    {files.map((f, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                            <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={() => removeFile(i)}
                                className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white text-xs leading-none flex items-center justify-center hover:bg-black"
                            >×</button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex items-center gap-2 flex-wrap">
                <button
                    onClick={enviar}
                    disabled={enviando}
                    className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                    {enviando ? 'Guardando...' : editandoId ? 'Guardar cambios' : 'Publicar comentario'}
                </button>

                {editandoId && (
                    <button
                        type="button"
                        onClick={cancelarEdicion}
                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:bg-gray-50 font-medium"
                    >
                        Cancelar
                    </button>
                )}

                {!editandoId && (
                    <button
                        type="button"
                        onClick={() => inputFileRef.current?.click()}
                        disabled={files.length >= MAX_IMG}
                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M4 8h16M4 4h16v16H4z" />
                        </svg>
                        Adjuntar foto ({files.length}/{MAX_IMG})
                    </button>
                )}
                <input
                    ref={inputFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={onPickFiles}
                />
            </div>

            <div className="mt-8 space-y-8">
                {comentarios.map(c => {
                    const texto = c.texto || '';
                    const largo = texto.length > 280;
                    const mostrar = expandidos[c.id] || !largo;
                    const inicial = (c.usuario_nombre || '?').charAt(0).toUpperCase();

                    return (
                        <article key={c.id}>
                            <div className="flex items-center mb-3">
                                <div className="w-10 h-10 me-3 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                                    {inicial}
                                </div>
                                <div className="font-medium text-gray-800">
                                    <p>{c.usuario_nombre || 'Anónimo'}</p>
                                </div>
                            </div>

                            {c.puntuacion > 0 && (
                                <div className="flex items-center mb-1">
                                    <Estrellas value={c.puntuacion} />
                                </div>
                            )}

                            <footer className="mb-3 text-sm text-gray-500">
                                <p>
                                    {c.usuario_ubicacion ? `Publicado desde ${c.usuario_ubicacion} el ` : 'Publicado el '}
                                    <time dateTime={c.created_at}>{fmtFecha(c.created_at)}</time>
                                </p>

                                {user && c.usuario_id === user.id && (
                                    <div className="flex gap-3 mt-2">
                                        <button
                                            onClick={() => handleEditar(c)}
                                            className="text-xs text-emerald-600 hover:underline"
                                        >Editar</button>
                                        <button
                                            onClick={() => handleEliminar(c.id)}
                                            className="text-xs text-red-500 hover:underline"
                                        >Eliminar</button>
                                    </div>
                                )}
                            </footer>

                            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                                {mostrar ? texto : `${texto.slice(0, 280)}…`}
                            </p>

                            {largo && (
                                <button
                                    onClick={() => toggle(c.id)}
                                    className="block mt-2 text-sm font-medium text-emerald-600 hover:underline"
                                >
                                    {expandidos[c.id] ? 'Mostrar menos' : 'Leer más'}
                                </button>
                            )}

                            {c.imagenes?.length > 0 && (
                                <div className="grid grid-cols-4 gap-2 mt-3 max-w-md">
                                    {c.imagenes.map(img => (
                                        <button
                                            key={img.id}
                                            type="button"
                                            onClick={() => setLightbox(img.imagen_url)}
                                            className="aspect-square rounded-lg overflow-hidden border border-gray-100 hover:opacity-90 transition"
                                        >
                                            <img src={img.imagen_url} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </article>
                    );
                })}

                {comentarios.length === 0 && (
                    <p className="text-sm text-gray-400">Sé el primero en comentar.</p>
                )}
            </div>

            {lightbox && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
                    onClick={() => setLightbox(null)}
                >
                    <img src={lightbox} alt="" className="max-w-full max-h-full object-contain rounded-xl" />
                    <button
                        onClick={() => setLightbox(null)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20"
                    >×</button>
                </div>
            )}
        </div>
    );
};

export default ComentariosSection;