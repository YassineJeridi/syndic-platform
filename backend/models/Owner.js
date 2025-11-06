import mongoose from 'mongoose';

const ownerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: String,
    address: String,
    balance: {
        type: Number,
        default: 0,
        min: -999999
    }
}, {
    timestamps: true
});

export default mongoose.model('Owner', ownerSchema);
