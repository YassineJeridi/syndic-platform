import { motion } from 'framer-motion';
import styles from './MetricCard.module.css';

const MetricCard = ({ icon: Icon, label, value, color = '#6366f1' }) => {
    return (
        <motion.div
            className={styles.card}
            whileHover={{ y: -5, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className={styles.icon} style={{ backgroundColor: `${color}20` }}>
                <Icon size={32} color={color} />
            </div>
            <div className={styles.content}>
                <p className={styles.label}>{label}</p>
                <h3 className={styles.value}>{value}</h3>
            </div>
        </motion.div>
    );
};

export default MetricCard;
