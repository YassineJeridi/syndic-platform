import mongoose from 'mongoose';

const guardianSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: String,
    buildingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building'
    }
}, {
    timestamps: true
});

export default mongoose.model('Guardian', guardianSchema);
