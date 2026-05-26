// src/pages/Settings/ProfileForm.jsx
import { useState } from 'react'; // <--- Importante useEffect
import PropTypes from 'prop-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import api from '../../services/api';
import { toast } from 'sonner';

export const ProfileForm = ({ userData }) => {
    const [formData, setFormData] = useState({
        nombres: userData?.nombres || '',
        apellidos: userData?.apellidos || '', // Agregado
        alias: userData?.alias || '',
        telefono: userData?.telefono || ''    // Agregado
    });


    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Datos enviados:", formData); // <--- MIRA ESTO EN LA CONSOLA
        try {
            await api.patch(`/api/usuarios/perfil/?uid=${userData.firebase_uid}`, formData);
            toast.success("Perfil actualizado correctamente");
        } catch (err) {
            // Muestra el error detallado que viene del servidor
            console.error("Error del servidor:", err.response?.data);
            toast.error("Error al actualizar");
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>Datos Personales</CardTitle></CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* ... resto del JSX igual ... */}
                    <div className="space-y-2">
                        <Label>Nombres</Label>
                        <Input
                            value={formData.nombres}
                            onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Apellidos</Label>
                        <Input
                            value={formData.apellidos}
                            onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Alias (Apodo)</Label>
                        <Input
                            value={formData.alias}
                            onChange={(e) => setFormData({ ...formData, alias: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Teléfono</Label>
                        <Input
                            value={formData.telefono}
                            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        />
                    </div>
                    <Button type="submit">Guardar Cambios</Button>
                </form>
            </CardContent>
        </Card>
    );
};

ProfileForm.propTypes = {
    userData: PropTypes.shape({
        nombres: PropTypes.string,
        apellidos: PropTypes.string,
        alias: PropTypes.string,
        telefono: PropTypes.string, // Añade esto
        firebase_uid: PropTypes.string
    }).isRequired
};

export default ProfileForm;