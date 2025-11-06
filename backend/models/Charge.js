import mongoose from 'mongoose';

const chargeSchema = new mongoose.Schema({
    buildingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    description: String,
    amount: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['Fixe', 'Variable'],
        required: true
    },
    category: {
        type: String,
        enum: ['Entretien', 'Réparation', 'Services', 'Autres'],
        required: true
    },
    fixedDate: Date
}, {
    timestamps: true
});

export default mongoose.model('Charge', chargeSchema);
