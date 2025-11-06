import mongoose from 'mongoose';

const buildingSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    totalApartments: {
        type: Number,
        required: true,
        default: 0
    },
    monthlyFee: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    },
    address: String,
    city: String,
    postalCode: String
}, {
    timestamps: true
});

export default mongoose.model('Building', buildingSchema);
