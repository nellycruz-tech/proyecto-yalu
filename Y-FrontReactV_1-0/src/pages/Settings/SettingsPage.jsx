// src/pages/Settings/SettingsPage.jsx
import { useUserSession } from '../../hooks/useUserSession';
import { ProfileForm } from './ProfileForm';
import { AddressManager } from './AddressManager';
import { SecuritySettings } from './SecuritySettings';

const SettingsPage = () => {
    const { user, loading, isLoggedIn } = useUserSession();

    if (loading) return <div className="p-10 text-center">Cargando perfil...</div>;

    return (
        <div className="container mx-auto p-6 space-y-6 max-w-4xl">
            <h1 className="text-3xl font-bold">Configuración de Cuenta</h1>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Perfil */}
                {/* Al cambiar la key, ProfileForm se reinicia con los datos reales */}
                <ProfileForm
                    key={user?.firebase_uid || 'loading'}
                    userData={user}
                />

                {/* Direcciones */}
                <AddressManager
                    // Solo pasamos las direcciones y el uid si existe
                    uid={user?.firebase_uid}
                    addresses={user?.direcciones || []}
                    isGuest={!isLoggedIn}
                />
            </div>

            {/* Seguridad (Solo para usuarios registrados) */}
            {isLoggedIn && (
                <div className="mt-6">
                    <SecuritySettings email={user?.email} />
                </div>
            )}
        </div>
    );
};

export default SettingsPage;