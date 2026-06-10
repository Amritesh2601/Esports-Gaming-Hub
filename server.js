const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); 
const cors = require('cors'); 
const app = express();
const port = 3000;

// ----------------------------------------------------
// 1. DATABASE CONNECTION
// ----------------------------------------------------
const DB_URI = 'mongodb://localhost:27017/eSportsHubDB'; 

mongoose.connect(DB_URI)
    .then(() => console.log('MongoDB successfully connected on localhost!'))
    .catch(err => console.error('MongoDB connection error. Is MongoDB running?', err));


// ----------------------------------------------------
// 2. DEFINE DATABASE SCHEMA (User, Tournament, & ContactMessage) 🆕
// ----------------------------------------------------
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }, 
    email: { type: String, required: true, unique: true },
    role: { type: String, default: 'player' }
}, { timestamps: true }); 
const User = mongoose.model('User', userSchema);

const tournamentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    game: { type: String, required: true },
    dateCreated: { type: Date, default: Date.now }
});
const Tournament = mongoose.model('Tournament', tournamentSchema);

// 🆕 New Schema for Contact Form Submissions
const contactMessageSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    dateReceived: { type: Date, default: Date.now }
});
const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);


// ----------------------------------------------------
// 3. MIDDLEWARE & STATIC ROUTES
// ----------------------------------------------------

app.use(cors()); 
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'frontend')));


// ----------------------------------------------------
// 4. API ENDPOINTS
// ----------------------------------------------------

// 1. Register
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;
        
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds); 
        
        const newUser = new User({ 
            username, 
            password: hashedPassword, 
            email 
        }); 
        await newUser.save();

        res.status(201).json({ 
            success: true, 
            message: `User ${username} registered successfully!`,
        });
    } catch (error) {
        if (error.code === 11000) { 
            return res.status(400).json({ 
                success: false, 
                message: 'Registration failed. Username or email already exists.',
            });
        }
        console.error("Registration Error:", error);
        res.status(500).json({ success: false, message: 'Server error during registration.' });
    }
});

// 2. Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username }); 

        if (user) {
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                res.status(200).json({ 
                    success: true, 
                    message: 'Login successful!',
                    user: { username: user.username, role: user.role }
                });
            } else {
                res.status(401).json({ success: false, message: 'Invalid username or password.' });
            }
        } else {
            res.status(401).json({ success: false, message: 'Invalid username or password.' });
        }
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: 'Server error during login.' });
    }
});


// 3. Create Tournament
app.post('/api/create-tournament', async (req, res) => {
    try {
        console.log("Received Body:", req.body); 

        const { tournamentName, game } = req.body;
        
        if (!game) {
             return res.status(400).json({ success: false, message: 'Game field is required' });
        }

        const newTournament = new Tournament({ 
            name: tournamentName, 
            game: game 
        });
        
        await newTournament.save();
        
        res.status(201).json({
            success: true,
            message: `Tournament "${tournamentName}" created successfully!`,
            tournament: newTournament
        });
    } catch (error) {
        console.error("Tournament Creation Error:", error);
        res.status(400).json({ success: false, message: 'Could not create tournament.', error: error.message });
    }
});

// 4. CONTACT FORM SUBMISSION (Saves to MongoDB) 💾
app.post('/api/contact', async (req, res) => {
    try {
        // The data is extracted from the request body (thanks to body-parser middleware)
        const { name, email, message } = req.body;

        // Basic server-side validation 
        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: 'All contact fields are required.' });
        }
        
        // 1. Create a new ContactMessage document
        const newContactMessage = new ContactMessage({ 
            name, 
            email, 
            message 
        });

        // 2. Save the document to MongoDB
        await newContactMessage.save();

        console.log(`\n✅ NEW CONTACT MESSAGE SAVED to MongoDB. ID: ${newContactMessage._id}\n`);
        
        // 3. Send a success response back to the client
        res.status(201).json({ // Use 201 Created for a new resource
            success: true,
            message: 'Your message has been successfully received and saved!',
        });

    } catch (error) {
        console.error("Contact Form Submission Error:", error);
        res.status(500).json({ success: false, message: 'Server error processing contact request.' });
    }
});


// 5. GET USER PROFILE
app.get('/api/profile/:username', async (req, res) => {
    try {
        const { username } = req.params;
        
        // Find user but DO NOT return the password field
        const user = await User.findOne({ username: username }).select('-password');

        if (!user) {
            // Returns a JSON 404 response
            return res.status(404).json({ success: false, message: 'User not found' }); 
        }

        // Returns JSON data
        res.status(200).json({
            success: true,
            user: {
                username: user.username,
                email: user.email,
                role: user.role,
                joined: user.createdAt 
            }
        });

    } catch (error) {
        console.error("Profile Fetch Error:", error);
        res.status(500).json({ success: false, message: 'Server error fetching profile.' });
    }
});


// ----------------------------------------------------
// 5. ROOT ROUTE (This serves the index.html)
// ----------------------------------------------------
// NOTE: This must come AFTER all API routes, otherwise it might accidentally catch API calls.
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});


// --- Server Listener ---
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
    console.log(`Open http://localhost:${port}/ in your browser`);
});