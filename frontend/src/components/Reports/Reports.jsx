import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, FileText, Download } from 'lucide-react';
import api from '../../services/api';
import Button from '../Common/Button';
import { formatCurrency } from '../../utils/helpers';
import styles from './Reports.module.css';

const Reports = () => {
    const [reports, setReports] = useState([]);
    const [buildingReports, setBuildingReports] = useState([]);
    const [paymentReports, setPaymentReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const [buildingRes, paymentRes] = await Promise.all([
                api.get('/reports/buildings'),
                api.get('/reports/payments')
            ]);
            setBuildingReports(buildingRes.data);
            setPaymentReports(paymentRes.data);
        } catch (error) {
            console.error('Erreur:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadReport = () => {
        alert('Fonctionnalité de téléchargement à implémenter');
    };

    if (loading) {
        return <div className={styles.loading}>Chargement des rapports...</div>;
    }

    return (
        <motion.div
            className={styles.container}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            <div className={styles.header}>
                <div>
                    <h1>Rapports</h1>
                    <p>Consultez vos rapports de gestion</p>
                </div>
                <Button icon={<Download size={20} />} onClick={handleDownloadReport}>
                    Télécharger
                </Button>
            </div>

            <motion.div
                className={styles.section}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <h2>Rapport par immeuble</h2>
                <div className={styles.reportGrid}>
                    {buildingReports.map((report) => (
                        <motion.div
                            key={report.building._id}
                            className={styles.reportCard}
                            whileHover={{ y: -5 }}
                        >
                            <h3>{report.building.name}</h3>
                            <div className={styles.stat}>
                                <span>Appartements:</span>
                                <strong>{report.apartmentsCount}</strong>
                            </div>
                            <div className={styles.stat}>
                                <span>Occupés:</span>
                                <strong className={styles.positive}>{report.occupiedCount}</strong>
                            </div>
                            <div className={styles.stat}>
                                <span>Vacants:</span>
                                <strong className={styles.warning}>{report.vacantCount}</strong>
                            </div>
                            <div className={styles.stat}>
                                <span>Charges totales:</span>
                                <strong>{formatCurrency(report.totalCharges)}</strong>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            <motion.div
                className={styles.section}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
            >
                <h2>Rapport de paiement</h2>
                <div className={styles.summaryCard}>
                    <div className={styles.summaryItem}>
                        <span>Total payé:</span>
                        <strong className={styles.positive}>
                            {formatCurrency(paymentReports.summary?.totalPaid || 0)}
                        </strong>
                    </div>
                    <div className={styles.summaryItem}>
                        <span>Total dû:</span>
                        <strong>{formatCurrency(paymentReports.summary?.totalDue || 0)}</strong>
                    </div>
                    <div className={styles.summaryItem}>
                        <span>Solde:</span>
                        <strong className={paymentReports.summary?.balance > 0 ? styles.positive : styles.danger}>
                            {formatCurrency(paymentReports.summary?.balance || 0)}
                        </strong>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Reports;
