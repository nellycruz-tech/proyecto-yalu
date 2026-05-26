import { useState } from 'react';
import dataDepartamentos from '../data/ubigeo/1_ubigeo_departamentos.json';
import dataProvincias from '../data/ubigeo/2_ubigeo_provincias.json';
import dataDistritos from '../data/ubigeo/3_ubigeo_distritos.json';
import geoCentros from '../data/ubigeo/ubigeo_coordenadas.json';
import { calcularDistanciaKm } from '../utils/geoMath';

export const useGeoLocation = () => {
    const [departamentos] = useState(dataDepartamentos.ubigeo_departamentos || []);
    const [provinciasFiltradas, setProvinciasFiltradas] = useState([]);
    const [distritosFiltrados, setDistritosFiltrados] = useState([]);
    const [loadingGeo, setLoadingGeo] = useState(false);
    const [errorGeo, setErrorGeo] = useState(null);

    const cargarProvincias = (departamentoId) => {
        if (!departamentoId) {
            setProvinciasFiltradas([]);
            setDistritosFiltrados([]);
            return;
        }

        const lista = (dataProvincias.ubigeo_provincias || []).filter(
            (p) => p.departamento_id === Number(departamentoId)
        );

        setProvinciasFiltradas(lista);
        setDistritosFiltrados([]);
    };

    const cargarDistritos = (provinciaId) => {
        if (!provinciaId) {
            setDistritosFiltrados([]);
            return;
        }

        const lista = (dataDistritos.ubigeo_distritos || []).filter(
            (d) => d.provincia_id === Number(provinciaId)
        );

        setDistritosFiltrados(lista);
    };

    const obtenerNombreDistrito = (distritoId) => {
        const dist = dataDistritos.ubigeo_distritos.find(
            d => d.id === Number(distritoId)
        );
        return dist ? dist.distrito : '';
    };

    const encontrarDepartamentoPorCoordenadas = (lat, lng) => {
        let deptoMasCercano = null;
        let distanciaMinima = Infinity;

        geoCentros.coordenadas_departamentos.forEach((depto) => {
            const dist = calcularDistanciaKm(lat, lng, depto.lat, depto.lng);
            if (dist < distanciaMinima) {
                distanciaMinima = dist;
                deptoMasCercano = depto;
            }
        });

        return deptoMasCercano ? deptoMasCercano.id : null;
    };

    // --- REFACTORIZACIÓN PARA SONARQUBE (CÓDIGO PLANO Y SIN ANIDACIÓN) ---

    const manejarExitoGPS = (position, resolve) => {
        setLoadingGeo(false);
        resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
        });
    };

    const manejarErrorGPS = (error, resolve, reject) => {
        setLoadingGeo(false);
        let mensajeError = "Error al obtener la localización.";

        switch (error.code) {
            case error.PERMISSION_DENIED:
                mensajeError = "Permiso de ubicación denegado.";
                break;
            case error.POSITION_UNAVAILABLE:
                mensajeError = "Ubicación no disponible.";
                break;
            case error.TIMEOUT:
                mensajeError = "Tiempo de espera agotado.";
                break;
        }

        setErrorGeo(mensajeError);
        // Fix S6671: Siempre rechazar con una instancia de Error
        reject(new Error(mensajeError));
    };

    const comprobarPermisosYPedirGPS = async (resolve, reject) => {
        try {
            if (!navigator.geolocation) {
                const err = "La geolocalización no está soportada por tu navegador.";
                setErrorGeo(err);
                reject(new Error(err)); // Fix S6671
                return;
            }

            setLoadingGeo(true);
            setErrorGeo(null);

            try {
                if (navigator.permissions?.query) {
                    const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });

                    if (permissionStatus.state === 'denied') {
                        setLoadingGeo(false);
                        const msg = "Permiso denegado. Activa la ubicación en el navegador.";
                        setErrorGeo(msg);
                        reject(new Error(msg)); // Fix S6671
                        return;
                    }
                }
            } catch (_e) {
                console.error("Permisos de ubicación no soportados:", _e);
            }

            navigator.geolocation.getCurrentPosition(
                (pos) => manejarExitoGPS(pos, resolve),
                (err) => manejarErrorGPS(err, resolve, reject),
                {
                    enableHighAccuracy: false,
                    timeout: 5000,
                    maximumAge: 0
                }
            );

        } catch (err) {
            setLoadingGeo(false);
            setErrorGeo("Error inesperado GPS");
            // Fix S6671: Asegurar que si atrapa un objeto de error stringificado, pase como Error
            reject(err instanceof Error ? err : new Error(err));
        }
    };

    const obtenerUbicacionGPS = () => {
        // Devuelve la promesa limpia enviando la ejecución a las funciones superiores planos
        return new Promise((resolve, reject) => {
            comprobarPermisosYPedirGPS(resolve, reject);
        });
    };

    return {
        departamentos,
        provinciasFiltradas,
        distritosFiltrados,
        cargarProvincias,
        cargarDistritos,
        obtenerNombreDistrito,
        obtenerUbicacionGPS,
        encontrarDepartamentoPorCoordenadas,
        loadingGeo,
        errorGeo,
    };
};