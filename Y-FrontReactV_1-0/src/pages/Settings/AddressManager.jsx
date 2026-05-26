// src/pages/Settings/AddressManager.jsx

import PropTypes from 'prop-types';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddressDialog } from './AddressDialog';

export const AddressManager = ({ addresses, isGuest, uid }) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Mis Direcciones</CardTitle>
                <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(true)}>
                    + Agregar
                </Button>
            </CardHeader>
            <CardContent>
                {isGuest ? (
                    <p className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded">
                        Estás como invitado. Crea una cuenta para guardar direcciones permanentemente.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {addresses.map((addr) => (
                            <div key={addr.id} className="p-3 border rounded-lg text-sm space-y-1">
                                <p className="font-semibold">{addr.es_principal ? "🏠 Principal" : "📍 Alternativa"}</p>
                                <p>{addr.direccion_detallada}, {addr.distrito}</p>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>

            <AddressDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                uid={uid}
                isGuest={isGuest}
            />
        </Card>
    );
};

// ✅ Fixed: PropTypes now matches THIS component's actual props
AddressManager.propTypes = {
    addresses: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            direccion_detallada: PropTypes.string,
            distrito: PropTypes.string,
            es_principal: PropTypes.bool,
        })
    ).isRequired,
    isGuest: PropTypes.bool.isRequired,
    uid: PropTypes.string,
};

export default AddressManager;