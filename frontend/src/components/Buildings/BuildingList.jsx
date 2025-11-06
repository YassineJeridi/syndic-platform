import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, RefreshCw, Eye, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Modal from '../Common/Modal';
import BuildingForm from './BuildingForm';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { formatCurrency } from '../../utils/helpers';
import { useNotification } from '../../context/NotificationContext';
import styles from './BuildingList.module.css';

const BuildingList = () => {
    const [buildings, setBuildings] = useState([]);
    const [filteredBuildings, setFilteredBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBuilding, setEditingBuilding] = useState(null);
    const [viewingBuilding, setViewingBuilding] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [deleteInput, setDeleteInput] = useState('');
    const [apartmentCounts, setApartmentCounts] = useState({});
    const [apartmentStats, setApartmentStats] = useState({});
    const [guardians, setGuardians] = useState([]);
    const { success, error: errorNotif } = useNotification();

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        filterBuildings();
    }, [searchTerm, buildings]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const [buildingRes, guardianRes, apartmentRes] = await Promise.all([
                api.get('/buildings'),
                api.get('/guardians'),
                api.get('/apartments')
            ]);

            setBuildings(buildingRes.data);
            setGuardians(guardianRes.data);

            // Calculate apartment counts and stats
            const counts = {};
            const stats = {};

            buildingRes.data.forEach((building) => {
                const buildingApartments = apartmentRes.data.filter(
                    (apt) => apt.buildingId._id === building._id
                );

                counts[building._id] = buildingApartments.length;
                stats[building._id] = {
                    total: buildingApartments.length,
                    occupied: buildingApartments.filter((a) => a.status === 'Occupé').length,
                    vacant: buildingApartments.filter((a) => a.status === 'Vacant').length,
                    renovation: buildingApartments.filter((a) => a.status === 'En rénovation').length
                };
            });

            setApartmentCounts(counts);
            setApartmentStats(stats);
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif('Erreur lors du chargement des données');
        } finally {
            setLoading(false);
        }
    };

    const filterBuildings = () => {
        const filtered = buildings.filter((building) =>
            building.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            building.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            building.address.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredBuildings(filtered);
    };

    const getGuardianForBuilding = (buildingId) => {
        return guardians.find((g) => g.buildingId._id === buildingId);
    };

    const handleAdd = () => {
        setEditingBuilding(null);
        setIsModalOpen(true);
    };

    const handleEdit = (building) => {
        setEditingBuilding(building);
        setIsModalOpen(true);
    };

    const handleDelete = async () => {
        const building = buildings.find((b) => b._id === deleteConfirm);

        if (deleteInput !== building.name) {
            errorNotif('Le nom de l\'immeuble ne correspond pas');
            return;
        }

        try {
            await api.delete(`/buildings/${deleteConfirm}`);
            setDeleteConfirm(null);
            setDeleteInput('');
            success('Immeuble supprimé avec succès');
            fetchData();
        } catch (error) {
            console.error('Erreur:', error);
            errorNotif(error.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    const handleSave = () => {
        success('Immeuble enregistré avec succès');
        fetchData();
        setIsModalOpen(false);
    };

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Immeubles</h1>
                    <p>Gérez vos immeubles et leurs frais mensuels</p>
                </div>
                <Button icon={<Plus size={20} />} onClick={handleAdd}>
                    Ajouter un immeuble
                </Button>
            </div>

            <div className={styles.filterSection}>
                <div className={styles.searchBar}>
                    <Input
                        placeholder="Rechercher un immeuble..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        icon={<Search size={20} />}
                    />
                </div>

                <Button
                    variant="outline"
                    icon={<Filter size={20} />}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    Filtres
                </Button>

                <Button
                    variant="outline"
                    icon={<RefreshCw size={20} />}
                    onClick={fetchData}
                >
                    Actualiser
                </Button>
            </div>

            <div className={styles.statsSection}>
                <div className={styles.stat}>
                    <span>Total immeubles:</span>
                    <strong>{filteredBuildings.length}</strong>
                </div>
                <div className={styles.stat}>
                    <span>Total appartements:</span>
                    <strong className={styles.primary}>
                        {filteredBuildings.reduce((sum, b) => sum + b.totalApartments, 0)}
                    </strong>
                </div>
                <div className={styles.stat}>
                    <span>Frais mensuels totaux:</span>
                    <strong className={styles.success}>
                        {formatCurrency(
                            filteredBuildings.reduce((sum, b) => sum + (b.monthlyFee || 0), 0)
                        )}
                    </strong>
                </div>
            </div>

            {loading ? (
                <div className={styles.loading}>Chargement...</div>
            ) : filteredBuildings.length === 0 ? (
                <div className={styles.empty}>Aucun immeuble trouvé</div>
            ) : (
                <div className={styles.gridContainer}>
                    {filteredBuildings.map((building) => {
                        const guardian = getGuardianForBuilding(building._id);
                        const stats = apartmentStats[building._id] || { total: 0, occupied: 0, vacant: 0, renovation: 0 };

                        return (
                            <motion.div
                                key={building._id}
                                className={styles.card}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -5 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className={styles.cardHeader}>
                                    <h3>{building.name}</h3>
                                    <div className={styles.cardActions}>
                                        <button
                                            className={`${styles.actionBtn} ${styles.view}`}
                                            onClick={() => setViewingBuilding(building)}
                                            title="Voir les détails"
                                        >
                                            <Eye size={18} />
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.edit}`}
                                            onClick={() => handleEdit(building)}
                                            title="Modifier"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.delete}`}
                                            onClick={() => setDeleteConfirm(building._id)}
                                            title="Supprimer"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.cardBody}>
                                    <div className={styles.infoRow}>
                                        <span className={styles.label}>Ville:</span>
                                        <strong className={styles.value}>{building.city}</strong>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.label}>Adresse:</span>
                                        <strong className={styles.value}>{building.address}</strong>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.label}>Appartements total:</span>
                                        <strong className={styles.value}>{building.totalApartments}</strong>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <span className={styles.label}>Occupés:</span>
                                        <strong className={`${styles.value} ${styles.success}`}>
                                            {stats.occupied}
                                        </strong>
                                    </div>

                                    {guardian && (
                                        <div className={styles.guardianSection}>
                                            <div className={styles.guardianLabel}>Gardien assigné:</div>
                                            <div className={styles.guardianInfo}>
                                                <div className={styles.guardianName}>{guardian.name}</div>
                                                <div className={styles.guardianPhone}>{guardian.phone}</div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.cardFooter}>
                                    <div className={styles.feeSection}>
                                        <span className={styles.feeLabel}>Frais mensuels par appartement:</span>
                                        <div className={styles.feeValue}>
                                            {formatCurrency(building.monthlyFee || 0)}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingBuilding ? 'Modifier l\'immeuble' : 'Ajouter un immeuble'}
                size="md"
            >
                <BuildingForm
                    building={editingBuilding}
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={viewingBuilding !== null}
                onClose={() => setViewingBuilding(null)}
                title="Détails de l'immeuble"
                size="md"
            >
                {viewingBuilding && (() => {
                    const guardian = getGuardianForBuilding(viewingBuilding._id);
                    const stats = apartmentStats[viewingBuilding._id] || { total: 0, occupied: 0, vacant: 0, renovation: 0 };

                    return (
                        <div className={styles.detailsView}>
                            <div className={styles.detailsItem}>
                                <span>Nom:</span>
                                <strong>{viewingBuilding.name}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Adresse:</span>
                                <strong>{viewingBuilding.address}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Ville:</span>
                                <strong>{viewingBuilding.city}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Code postal:</span>
                                <strong>{viewingBuilding.postalCode || '-'}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Nombre Appartements total:</span>
                                <strong>{viewingBuilding.totalApartments}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Nombre Appartements Occupés:</span>
                                <strong className={styles.success}>{stats.occupied}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Nombre Appartements Vacants:</span>
                                <strong className={styles.warning}>{stats.vacant}</strong>
                            </div>
                            <div className={styles.detailsItem}>
                                <span>Nombre Appartements En rénovation:</span>
                                <strong className={styles.info}>{stats.renovation}</strong>
                            </div>

                            {guardian && (
                                <>
                                    <div className={styles.detailsItem}>
                                        <span>Gardien:</span>
                                        <strong>{guardian.name}</strong>
                                    </div>
                                    <div className={styles.detailsItem}>
                                        <span>Téléphone gardien:</span>
                                        <strong>{guardian.phone}</strong>
                                    </div>
                                </>
                            )}

                            <div className={`${styles.detailsItem} ${styles.highlighted}`}>
                                <span>Frais mensuels par appartement:</span>
                                <strong className={styles.fee}>{formatCurrency(viewingBuilding.monthlyFee || 0)}</strong>
                            </div>
                            <div className={`${styles.detailsItem} ${styles.highlighted}`}>
                                <span>Revenu mensuel estimé:</span>
                                <strong className={styles.revenue}>
                                    {formatCurrency(stats.occupied * (viewingBuilding.monthlyFee || 0))}
                                </strong>
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            <Modal
                isOpen={deleteConfirm !== null}
                onClose={() => {
                    setDeleteConfirm(null);
                    setDeleteInput('');
                }}
                title="Confirmer la suppression"
                size="sm"
            >
                <div className={styles.deleteConfirmContent}>
                    <p className={styles.deleteWarning}>
                        ⚠️ Cette action est irréversible. Pour confirmer la suppression, veuillez taper le nom de l'immeuble :
                    </p>
                    <p className={styles.buildingNameToDelete}>
                        <strong>{buildings.find((b) => b._id === deleteConfirm)?.name}</strong>
                    </p>
                    <Input
                        placeholder="Nom de l'immeuble"
                        value={deleteInput}
                        onChange={(e) => setDeleteInput(e.target.value)}
                    />
                    <div className={styles.modalActions}>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setDeleteConfirm(null);
                                setDeleteInput('');
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="danger"
                            onClick={handleDelete}
                            disabled={deleteInput !== buildings.find((b) => b._id === deleteConfirm)?.name}
                        >
                            Supprimer
                        </Button>
                    </div>
                </div>
            </Modal>
        </motion.div>
    );
};

export default BuildingList;
