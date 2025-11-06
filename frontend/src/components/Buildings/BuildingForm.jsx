import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import Input from '../Common/Input';
import Button from '../Common/Button';
import { useNotification } from '../../context/NotificationContext';
import styles from './BuildingForm.module.css';

const BuildingForm = ({ building, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        totalApartments: '',
        monthlyFee: '',
        address: '',
        city: '',
        postalCode: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        if (building) {
            setFormData(building);
        }
    }, [building]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name) {
            newErrors.name = 'Nom requis';
        }
        if (!formData.totalApartments || formData.totalApartments <= 0) {
            newErrors.totalApartments = 'Nombre d\'appartements invalide';
        }
        if (formData.monthlyFee === '' || formData.monthlyFee < 0) {
            newErrors.monthlyFee = 'Frais mensuels invalides';
        }
        if (!formData.city) {
            newErrors.city = 'Ville requise';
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
            if (building?._id) {
                await api.put(`/buildings/${building._id}`, formData);
                success('Immeuble modifié avec succès');
            } else {
                await api.post('/buildings', formData);
                success('Immeuble créé avec succès');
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
                <label className={styles.label}>Nom de l'immeuble *</label>
                <Input
                    name="name"
                    placeholder="Ex: Les Palmiers"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Nombre d'appartements total *</label>
                <Input
                    name="totalApartments"
                    type="number"
                    placeholder="0"
                    value={formData.totalApartments}
                    onChange={handleChange}
                    error={errors.totalApartments}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Frais mensuels par appartement (TND) *</label>
                <Input
                    name="monthlyFee"
                    type="number"
                    placeholder="0.00"
                    value={formData.monthlyFee}
                    onChange={handleChange}
                    error={errors.monthlyFee}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Adresse</label>
                <Input
                    name="address"
                    placeholder="Adresse complète"
                    value={formData.address}
                    onChange={handleChange}
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Ville *</label>
                <Input
                    name="city"
                    placeholder="Ville"
                    value={formData.city}
                    onChange={handleChange}
                    error={errors.city}
                    required
                />
            </div>

            <div className={styles.formGroup}>
                <label className={styles.label}>Code postal</label>
                <Input
                    name="postalCode"
                    placeholder="Code postal"
                    value={formData.postalCode}
                    onChange={handleChange}
                />
            </div>

            <div className={styles.actions}>
                <Button type="submit" loading={loading}>
                    {building ? 'Mettre à jour' : 'Ajouter'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Annuler
                </Button>
            </div>
        </motion.form>
    );
};

export default BuildingForm;
