import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Button from '../Common/Button';
import styles from './StaffForm.module.css';

const StaffForm = ({ staff, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        role: '',
        buildingId: ''
    });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const roles = [
        { value: 'Gardien', label: 'Gardien' },
        { value: 'Femme de ménage', label: 'Femme de ménage' },
        { value: 'Électricien', label: 'Électricien' },
        { value: 'Plombier', label: 'Plombier' },
        { value: 'Autres', label: 'Autres' }
    ];

    useEffect(() => {
        fetchBuildings();
        if (staff) {
            setFormData(staff);
        }
    }, [staff]);

    const fetchBuildings = async () => {
        try {
            const response = await api.get('/buildings');
            setBuildings(response.data);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (staff?._id) {
                await api.put(`/staff/${staff._id}`, formData);
            } else {
                await api.post('/staff', formData);
            }
            onSave();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.form
            onSubmit={handleSubmit}
            className={styles.form}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {error && <div className={styles.error}>{error}</div>}

            <Input
                label="Nom"
                name="name"
                placeholder="Nom"
                value={formData.name}
                onChange={handleChange}
                required
            />

            <Input
                label="Téléphone"
                name="phone"
                placeholder="Téléphone"
                value={formData.phone}
                onChange={handleChange}
                required
            />

            <Input
                label="Email"
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
            />

            <Select
                label="Rôle"
                name="role"
                value={formData.role}
                onChange={handleChange}
                options={roles}
                required
            />

            <Select
                label="Immeuble"
                name="buildingId"
                value={formData.buildingId}
                onChange={handleChange}
                options={buildings.map((b) => ({ value: b._id, label: b.name }))}
            />

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    Sauvegarder
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default StaffForm;
