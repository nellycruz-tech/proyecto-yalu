import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { getPerfil, sincronizarCarrito } from '../services/api';
import { obtenerOSetearInvitado, limpiarSesionInvitado } from '../utils/guestManager';

export const useUserSession = () => {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

const checkSession = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
        setUser(obtenerOSetearInvitado());
        setIsLoggedIn(false);
        setLoading(false);
        return;
        }

        try {
            const token = await firebaseUser.getIdToken();
            localStorage.setItem('firebase_token', token);

            const response = await getPerfil(firebaseUser.uid);

            // Sincronizar carrito invitado si existe
            const guestData = JSON.parse(
                localStorage.getItem('yalu_guest_session')
            );

            if (guestData?.pedidoId) {
                try {
                    await sincronizarCarrito(guestData.pedidoId);
                } catch (err) {
                    console.error(
                        'No se pudo sincronizar el carrito',
                        err
                    );
                }
            }

            limpiarSesionInvitado();

            setUser({
                ...firebaseUser,
                ...response.data
            });

            setIsLoggedIn(true);

        } catch (error) {
            console.error("Error al obtener perfil:", error);
            setIsLoggedIn(false);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            checkSession(firebaseUser);
        });

        return () => unsubscribe();
    }, [checkSession]);

    return { user, isLoggedIn, loading };
};