const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio-builder', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', function() {
    console.log('Connected to MongoDB successfully!');
});

// Models
const User = require('./models/User');
const Portfolio = require('./models/Portfolio');

// Auth Middleware
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id);
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Invalid token' });
    }
};

// Routes

// Test route
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        console.log('🔵 REGISTRATION ATTEMPT:', req.body);
        
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            console.log('❌ Missing required fields');
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        console.log('🔵 Checking if user exists:', email);
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log('❌ User already exists:', email);
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        console.log('🔵 Hashing password...');
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        console.log('🔵 Creating user...');
        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();
        console.log('✅ User created successfully:', email);

        // Create portfolio for user
        console.log('🔵 Creating portfolio...');
        const portfolio = new Portfolio({
            userId: user._id,
            personal: {},
            skills: [],
            projects: []
        });

        await portfolio.save();
        console.log('✅ Portfolio created successfully');

        res.status(201).json({ message: 'User created successfully' });
        
    } catch (error) {
        console.error('💥 REGISTRATION ERROR:', error);
        console.error('💥 Error stack:', error.stack);
        res.status(500).json({ 
            message: 'Server error', 
            error: error.message
        });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        console.log('🔵 LOGIN ATTEMPT:', req.body);
        
        const { email, password } = req.body;

        // Find user
        console.log('🔵 Finding user:', email);
        const user = await User.findOne({ email });
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        console.log('🔵 Checking password...');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log('❌ Password mismatch for user:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate token
        console.log('🔵 Generating token...');
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('✅ Login successful for user:', email);
        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('💥 LOGIN ERROR:', error);
        console.error('💥 Error stack:', error.stack);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Portfolio Routes
app.get('/api/portfolio', authenticateToken, async (req, res) => {
    try {
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }
        res.json({ portfolio });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.post('/api/portfolio/personal', authenticateToken, async (req, res) => {
    try {
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        portfolio.personal = req.body;
        await portfolio.save();

        res.json({ message: 'Personal information updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.post('/api/portfolio/skills', authenticateToken, async (req, res) => {
    try {
        const { skill } = req.body;
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        portfolio.skills.push(skill);
        await portfolio.save();

        res.json({ message: 'Skill added successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.delete('/api/portfolio/skills/:index', authenticateToken, async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        if (index < 0 || index >= portfolio.skills.length) {
            return res.status(400).json({ message: 'Invalid skill index' });
        }

        portfolio.skills.splice(index, 1);
        await portfolio.save();

        res.json({ message: 'Skill deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.post('/api/portfolio/projects', authenticateToken, async (req, res) => {
    try {
        const project = req.body;
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        portfolio.projects.push(project);
        await portfolio.save();

        res.json({ message: 'Project added successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

app.delete('/api/portfolio/projects/:index', authenticateToken, async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const portfolio = await Portfolio.findOne({ userId: req.user._id });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        if (index < 0 || index >= portfolio.projects.length) {
            return res.status(400).json({ message: 'Invalid project index' });
        }

        portfolio.projects.splice(index, 1);
        await portfolio.save();

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Test the API: http://localhost:${PORT}/api/test`);
});
