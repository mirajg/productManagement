
import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true,
        trim: true,
    },
    customerNum: {
        type: Number,
        required: true,
    },
    products: [
        {
            name: { type: String, required: true, lowercase: true },
            price: { type: Number, required: true, min: 0 },
            quantity: { type: Number, required: true, min: 0 },
        }
    ],
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Bill = mongoose.models.Bill || mongoose.model('Bill', billSchema);
export default Bill;
