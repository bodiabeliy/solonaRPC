const { Schema, model } = require('mongoose')

const tradeSchema = new Schema({
    user_id: {
        type: String,
        required: true,
    },
    token: {
        type: String,
        required: true,
    },
    side: {
        type: String,
        enum: ['buy', 'sell'],
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    tx_hash: {
        type: String,
        required: true,
        unique: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    }
})

module.exports = model('Trade', tradeSchema)