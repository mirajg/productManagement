
import mongoose from 'mongoose';

const stockSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },

    price: {
        type: Number,
        required: true,
        min: 0,
    },

    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Stock = mongoose.models.Stock || mongoose.model('Stock', stockSchema);
export default Stock;
