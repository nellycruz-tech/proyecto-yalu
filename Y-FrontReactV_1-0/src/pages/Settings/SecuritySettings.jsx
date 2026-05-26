// src/pages/Settings/SecuritySettings.jsx
import PropTypes from 'prop-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { toast } from 'sonner';

export const SecuritySettings = ({ email }) => {

    const handleResetPassword = async () => {
        const auth = getAuth();
        try {
            await sendPasswordResetEmail(auth, email);
            toast.success("Correo enviado", {
                description: "Revisa tu bandeja de entrada para cambiar la contraseña."
            });
        } catch {
            toast.error("Error", {
                description: "No se pudo enviar el correo."
            });
        }
    };

    return (
        <Card className="border-red-200">
            <CardHeader><CardTitle className="text-red-600">Seguridad</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm">Si necesitas cambiar tu contraseña, enviaremos un enlace a tu correo registrado.</p>
                <Button variant="destructive" onClick={handleResetPassword}>
                    Restablecer Contraseña
                </Button>
            </CardContent>
        </Card>
    );
};

// ✅ Fixed: removed unused props, added the actual `email` prop used above
SecuritySettings.propTypes = {
    email: PropTypes.string.isRequired,
};

export default SecuritySettings;