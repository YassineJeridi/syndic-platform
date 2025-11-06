import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Select from '../Common/Select';
import Button from '../Common/Button';
import { useNotification } from '../../context/NotificationContext';
import styles from './GuardianForm.module.css';

const GuardianForm = ({ guardian, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        buildingId: ''
    });
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchBuildings();
        if (guardian) {
            setFormData({
                name: guardian.name || '',
                phone: guardian.phone || '',
                email: guardian.email || '',
                buildingId: guardian.buildingId?._id || ''
            });
        }
    }, [guardian]);

    const fetchBuildings = async () => {
        try {
            const response = await api.get('/buildings');
            setBuildings(response.data);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des immeubles');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nom requis';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Téléphone requis';
        }

        if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = 'Email invalide';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            errorNotif('Veuillez corriger les erreurs du formulaire');
            return;
        }

        setLoading(true);

        try {
            const submitData = {
                name: formData.name,
                phone: formData.phone,
                email: formData.email,
                buildingId: formData.buildingId || null
            };

            if (guardian?._id) {
                await api.put(`/guardians/${guardian._id}`, submitData);
                success('Gardien modifié avec succès');
            } else {
                await api.post('/guardians', submitData);
                success('Gardien créé avec succès');
            }
            onSave();
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la sauvegarde';
            errorNotif(errorMsg);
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
            transition={{ duration: 0.3 }}
        >
            <div className={styles.formGroup}>
                <label className={styles.label}>Nom du gardien *</label>
                <Input
                    name="name"
                    placeholder="Ex: Mohamed Saïdi"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Téléphone *</label>
                <Input
                    name="phone"
                    placeholder="+216 98 765 432"
                    value={formData.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Email</label>
                <Input
                    name="email"
                    type="email"
                    placeholder="gardien@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Immeuble assigné</label>
                <select
                    name="buildingId"
                    value={formData.buildingId}
                    onChange={handleChange}
                    className={styles.select}
                >
                    <option value="">-- Sélectionner un immeuble --</option>
                    {buildings.map((building) => (
                        <option key={building._id} value={building._id}>
                            {building.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    {guardian ? 'Mettre à jour' : 'Ajouter'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default GuardianForm;
