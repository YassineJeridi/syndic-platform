// Status color mappings for UI consistency
export const statusColors = {
    // Payment Status
    'Payé': {
        bg: '#ecfdf5',
        border: '#86efac',
        text: '#166534',
        icon: '#10b981'
    },
    'En attente': {
        bg: '#fffbeb',
        border: '#fde68a',
        text: '#78350f',
        icon: '#f59e0b'
    },
    'En retard': {
        bg: '#fef2f2',
        border: '#fca5a5',
        text: '#7f1d1d',
        icon: '#ef4444'
    },
    'Partiel': {
        bg: '#eff6ff',
        border: '#93c5fd',
        text: '#1e3a8a',
        icon: '#3b82f6'
    },

    // Apartment Status
    'Occupé': {
        bg: '#ecfdf5',
        border: '#86efac',
        text: '#166534',
        icon: '#10b981'
    },
    'Vacant': {
        bg: '#fffbeb',
        border: '#fde68a',
        text: '#78350f',
        icon: '#f59e0b'
    },
    'En rénovation': {
        bg: '#f3e8ff',
        border: '#d8b4fe',
        text: '#581c87',
        icon: '#a855f7'
    },

    // Charge Type
    'Fixe': {
        bg: '#eff6ff',
        border: '#93c5fd',
        text: '#1e3a8a',
        icon: '#3b82f6'
    },
    'Variable': {
        bg: '#fef3c7',
        border: '#fcd34d',
        text: '#92400e',
        icon: '#eab308'
    }
};

export const getStatusColor = (status) => {
    return statusColors[status] || {
        bg: '#f3f4f6',
        border: '#e5e7eb',
        text: '#6b7280',
        icon: '#9ca3af'
    };
};
