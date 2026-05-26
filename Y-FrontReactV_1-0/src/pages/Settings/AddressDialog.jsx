// src/pages/Settings/AddressDialog.jsx
import { useState } from 'react';
import PropTypes from 'prop-types'; // Importante para quitar el error S6774
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import api from '../../services/api';

export const AddressDialog = ({ open, onOpenChange, uid, isGuest }) => {
    const[formData, setFormData] = useState({
        departamento: '', provincia: '', distrito: '',
        direccion_detallada: '', referencia: '', es_principal: false
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isGuest) {
            toast.error("Debes estar registrado para guardar direcciones");
            return;
        }

        try {
            await api.post(`/api/usuarios/direcciones/?uid=${uid}`, formData);
            toast.success("Dirección agregada correctamente");
            onOpenChange(false);
            globalThis.location.reload(); // Corregido el S7764 (globalThis en lugar de window)
        } catch {
            toast.error("Error al guardar la dirección");
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Nueva Dirección</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="Departamento" onChange={(e) => setFormData({ ...formData, departamento: e.target.value })} required />
                        <Input placeholder="Provincia" onChange={(e) => setFormData({ ...formData, provincia: e.target.value })} required />
                    </div>
                    <Input placeholder="Distrito" onChange={(e) => setFormData({ ...formData, distrito: e.target.value })} required />
                    <Input placeholder="Dirección detallada" onChange={(e) => setFormData({ ...formData, direccion_detallada: e.target.value })} required />
                    <Input placeholder="Referencia (opcional)" onChange={(e) => setFormData({ ...formData, referencia: e.target.value })} />

                    <div className="flex items-center space-x-2">
                        <Checkbox id="principal" onCheckedChange={(checked) => setFormData({ ...formData, es_principal: checked })} />
                        <Label htmlFor="principal">Marcar como dirección principal</Label>
                    </div>

                    <Button type="submit" className="w-full">Guardar Dirección</Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

// --- FIX PARA S6774 (Props Validation) ---
AddressDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onOpenChange: PropTypes.func.isRequired,
    uid: PropTypes.string,
    isGuest: PropTypes.bool
};