import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: String,
    role: {
        type: String,
        enum: ['Gardien', 'Femme de ménage', 'Électricien', 'Plombier', 'Autres'],
        required: true
    },
    buildingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building'
    }
}, {
    timestamps: true
});

export default mongoose.model('Staff', staffSchema);
