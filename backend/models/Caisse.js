import mongoose from 'mongoose';

const caisseSchema = new mongoose.Schema({
    totalAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

export default mongoose.model('Caisse', caisseSchema);
