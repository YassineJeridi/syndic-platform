import { motion } from 'framer-motion';
import styles from './Select.module.css';

const Select = ({
    options,
    value,
    onChange,
    placeholder = 'Sélectionner',
    error = null,
    required = false,
    label = null,
    ...props
}) => {
    return (
        <motion.div
            className={styles.selectGroup}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {label && <label className={styles.label}>{label}</label>}
            <select
                value={value}
                onChange={onChange}
                className={`${styles.select} ${error ? styles.error : ''}`}
                required={required}
                {...props}
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <span className={styles.errorMessage}>{error}</span>}
        </motion.div>
    );
};

export default Select;
