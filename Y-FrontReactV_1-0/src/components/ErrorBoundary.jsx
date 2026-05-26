import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(_error) {
        console.error("Error capturado por ErrorBoundary:", _error); // <--- Así lo usas
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error("Error capturado por ErrorBoundary:", error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: 10, color: 'red', fontSize: 12 }}>
                    Error cargando esta sección
                </div>
            );
        }

        return this.props.children;
    }
}