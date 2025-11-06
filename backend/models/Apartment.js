import mongoose from 'mongoose';

const apartmentSchema = new mongoose.Schema({
    buildingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building',
        required: true
    },
    apartmentNumber: {
        type: String,
        required: true
    },
    floor: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['Studio', 'S+1', 'S+2', 'S+3', 'S+4', 'S+5'],
        required: true
    },
    area: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['Occupé', 'Vacant', 'En rénovation'],
        default: 'Occupé'
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Owner'
    }
}, {
    timestamps: true
});

// Compound unique index for building and apartment number
apartmentSchema.index({ buildingId: 1, apartmentNumber: 1 }, { unique: true });

export default mongoose.model('Apartment', apartmentSchema);
