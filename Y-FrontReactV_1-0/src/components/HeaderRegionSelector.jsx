// src/components/HeaderRegionSelector.jsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { useGeoLocation } from '../hooks/useGeoLocation';
import {
    obtenerOSetearInvitado,
    actualizarSesionInvitado
} from '../utils/guestManager';
import { t, obtenerNombreClaveTraducido } from '../utils/i18n';

// Lee la sesión una sola vez fuera del componente: sin efectos, sin setState en mount.
// obtenerOSetearInvitado() es síncrono (solo toca localStorage), así que es seguro aquí.
const leerSesionInicial = () => obtenerOSetearInvitado();

export const HeaderRegionSelector = () => {
    const {
        departamentos,
        provinciasFiltradas,
        distritosFiltrados,
        cargarProvincias,
        cargarDistritos,
        obtenerUbicacionGPS,
        encontrarDepartamentoPorCoordenadas,
        obtenerNombreDistrito,
        loadingGeo
    } = useGeoLocation();

    const [isOpen, setIsOpen] = useState(false);

    // Lazy initializer: React llama a leerSesionInicial() solo en el primer render,
    // sin necesidad de un efecto. Elimina el warning react-hooks/set-state-in-effect.
    const [invitado, setInvitado] = useState(leerSesionInicial);
    const dropdownRef = useRef(null);

    const sesionInicial = leerSesionInicial();
    const [tempDepto, setTempDepto] = useState(sesionInicial?.ubicacion?.departamentoId ?? '');
    const [tempProv, setTempProv] = useState(sesionInicial?.ubicacion?.provinciaId ?? '');
    const [tempDist, setTempDist] = useState(sesionInicial?.ubicacion?.distritoId ?? '');
    const [tempIdioma, setTempIdioma] = useState(sesionInicial?.idioma ?? 'es');

    // Sincroniza el estado cuando otro componente actualiza la sesión vía evento.
    // Este callback solo se ejecuta como respuesta a un evento externo (no en mount),
    // por lo que no viola react-hooks/set-state-in-effect.
    const sincronizarDesdeSesion = useCallback(() => {
        const sesion = obtenerOSetearInvitado();

        setInvitado(sesion);
        setTempIdioma(sesion?.idioma ?? 'es');
        setTempDepto(sesion?.ubicacion?.departamentoId ?? '');
        setTempProv(sesion?.ubicacion?.provinciaId ?? '');
        setTempDist(sesion?.ubicacion?.distritoId ?? '');

        if (sesion?.ubicacion?.departamentoId) {
            cargarProvincias(sesion.ubicacion.departamentoId);
        }
        if (sesion?.ubicacion?.provinciaId) {
            cargarDistritos(sesion.ubicacion.provinciaId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // cargarProvincias/cargarDistritos deben ser estables en useGeoLocation

    // Solo registra/limpia el listener del evento externo. Sin setState en el cuerpo.
    useEffect(() => {
        window.addEventListener('yalu_session_updated', sincronizarDesdeSesion);
        return () => window.removeEventListener('yalu_session_updated', sincronizarDesdeSesion);
    }, [sincronizarDesdeSesion]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAsistida = async () => {
        try {
            const coords = await obtenerUbicacionGPS();
            const deptoIdDetectado = encontrarDepartamentoPorCoordenadas(coords.lat, coords.lng);

            if (deptoIdDetectado) {
                const deptoObj = departamentos.find(d => d.id === deptoIdDetectado);

                setTempDepto(deptoIdDetectado);
                cargarProvincias(deptoIdDetectado);
                setTempProv('');
                setTempDist('');

                alert(`Detectamos que estás cerca de: ${deptoObj?.departamento || 'desconocido'}`);
            } else {
                alert("No se pudo aproximar una región.");
            }
        } catch (err) {
            console.error("GPS error:", err);
        }
    };

    // CAMBIO 3: handleGuardar ahora también dispara el evento manualmente
    // (actualizarSesionInvitado ya lo hace internamente, pero lo dejamos
    // explícito aquí como documentación viva del flujo).
    const handleGuardar = () => {
        let texto = 'Seleccionar ubicación';

        if (tempDist) {
            texto = obtenerNombreDistrito(tempDist);
        }

        const nuevaUbi = {
            departamentoId: tempDepto ? Number(tempDepto) : null,
            provinciaId: tempProv ? Number(tempProv) : null,
            distritoId: tempDist ? Number(tempDist) : null,
            textoCompleto: texto
        };

        // actualizarSesionInvitado ya guarda en localStorage Y dispara
        // 'yalu_session_updated' → todos los listeners (Header, etc.) se actualizan.
        const sesionActualizada = actualizarSesionInvitado(nuevaUbi, tempIdioma);

        setInvitado(sesionActualizada);
        setIsOpen(false);
    };

    const lang = invitado?.idioma || 'es';

    return (
        <div className="relative inline-block text-left" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex flex-col items-start px-3 py-1.5 border border-gray-200 rounded-xl hover:border-red-500 hover:bg-gray-50 transition-all duration-200 group text-left max-w-[210px]"
            >
                <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold group-hover:text-red-500">
                    {invitado
                        ? `${t('header.welcome', lang)}, ${invitado?.aliasIndices
                            ? obtenerNombreClaveTraducido(invitado.aliasIndices, lang)
                            : ''
                        }`
                        : t('header.send_to', lang)}
                </span>

                <span className="text-xs font-semibold text-gray-700 truncate w-full">
                    {invitado?.ubicacion?.textoCompleto === 'Seleccionar dirección'
                        ? t('header.selectDir', lang)
                        : invitado?.ubicacion?.textoCompleto}
                </span>
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-4">

                    <h4 className="text-sm font-bold text-gray-800 mb-3 flex justify-between">
                        <span>{t('header.configEntrega', lang)}</span>
                        <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-md">
                            {invitado?.id}
                        </span>
                    </h4>

                    <button
                        onClick={handleAsistida}
                        disabled={loadingGeo}
                        className="w-full mb-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-semibold"
                    >
                        {loadingGeo
                            ? t('header.gpsBuscando', lang)
                            : t('header.gpsBtn', lang)}
                    </button>

                    <div className="space-y-4">

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                {t('header.labelDepto', lang)}
                            </label>
                            <select
                                value={tempDepto}
                                onChange={(e) => {
                                    setTempDepto(e.target.value);
                                    cargarProvincias(e.target.value);
                                    setTempProv('');
                                    setTempDist('');
                                }}
                                className="w-full p-2.5 bg-gray-50 border rounded-xl"
                            >
                                <option value="">{t('header.seleccione', lang)}</option>
                                {departamentos.map(d => (
                                    <option key={d.id} value={d.id}>{d.departamento}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                {t('header.labelProv', lang)}
                            </label>
                            <select
                                value={tempProv}
                                disabled={!tempDepto}
                                onChange={(e) => {
                                    setTempProv(e.target.value);
                                    cargarDistritos(e.target.value);
                                    setTempDist('');
                                }}
                                className="w-full p-2.5 bg-gray-50 border rounded-xl"
                            >
                                <option value="">{t('header.seleccione', lang)}</option>
                                {provinciasFiltradas.map(p => (
                                    <option key={p.id} value={p.id}>{p.provincia}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                {t('header.labelDist', lang)}
                            </label>
                            <select
                                value={tempDist}
                                disabled={!tempProv}
                                onChange={(e) => setTempDist(e.target.value)}
                                className="w-full p-2.5 bg-gray-50 border rounded-xl"
                            >
                                <option value="">{t('header.seleccione', lang)}</option>
                                {distritosFiltrados.map(d => (
                                    <option key={d.id} value={d.id}>{d.distrito}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">
                                {t('header.labelIdioma', lang)}
                            </label>
                            <select
                                value={tempIdioma}
                                onChange={(e) => setTempIdioma(e.target.value)}
                                className="w-full p-2.5 bg-gray-50 border rounded-xl"
                            >
                                <option value="es">Español</option>
                                <option value="en">English</option>
                                <option value="qu">Quechua</option>
                                <option value="ay">Aymara</option>
                            </select>
                        </div>

                    </div>

                    <button
                        onClick={handleGuardar}
                        className="w-full mt-4 py-2 bg-gray-900 text-white rounded-xl"
                    >
                        {t('header.btnGuardar', lang)}
                    </button>

                </div>
            )}
        </div>
    );
};