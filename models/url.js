const mongoose=require('mongoose');

const urlSchema = new mongoose.Schema({
    originalUrl: {
        type: String, 
        required: true
    },
    shortCode: {
        type: String, 
        required: true
    },
    clickCount: {
        type: Number, 
        default: 0
    }
});

const Url = mongoose.model('Url', urlSchema);

module.exports = Url;