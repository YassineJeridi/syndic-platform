import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    apartmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Apartment',
        required: true
    },
    totalDue: {
        type: Number,
        required: true
    },
    amountPaid: {
        type: Number,
        required: true
    },
    balance: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['Payé', 'En attente', 'En retard', 'Partiel'],
        default: 'En attente'
    },
    paymentMethod: {
        type: String,
        enum: ['Espèces', 'Virement', 'Chèque', 'Carte bancaire'],
        default: 'Espèces'
    },
    paymentDate: Date,
    paymentType: {
        type: String,
        enum: ['Frais mensuels', 'Charges fixes', 'Charges variables'],
        default: 'Frais mensuels'
    },
    month: String,
    year: Number
}, {
    timestamps: true
});

// Auto calculate balance and status
paymentSchema.pre('save', function (next) {
    this.balance = this.amountPaid - this.totalDue;

    if (this.amountPaid >= this.totalDue) {
        this.status = 'Payé';
    } else if (this.amountPaid > 0) {
        this.status = 'Partiel';
    } else {
        this.status = 'En attente';
    }

    next();
});

export default mongoose.model('Payment', paymentSchema);
