const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    personal: {
        name: String,
        title: String,
        bio: String,
        email: String,
        phone: String,
        location: String
    },
    skills: [String],
    projects: [{
        title: String,
        description: String,
        technologies: String,
        url: String
    }],
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Portfolio', portfolioSchema);
