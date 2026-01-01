 
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const NOTES_FILE = 'notes.json';

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize notes file if it doesn't exist
if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(NOTES_FILE, '[]');
    console.log('Created notes.json file');
}

// Helper functions
const readNotes = () => {
    try {
        const data = fs.readFileSync(NOTES_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading notes:', error);
        return [];
    }
};

const writeNotes = (notes) => {
    try {
        fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing notes:', error);
        return false;
    }
};

// API Routes

// GET all notes
app.get('/api/notes', (req, res) => {
    const notes = readNotes();
    res.json(notes);
});

// POST a new note
app.post('/api/notes', (req, res) => {
    const { title, content } = req.body;
    
    if (!title || !title.trim()) {
        return res.status(400).json({ error: 'Title is required' });
    }
    
    const notes = readNotes();
    const newNote = {
        id: Date.now().toString(),
        title: title.trim(),
        content: (content || '').trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.push(newNote);
    
    if (writeNotes(notes)) {
        res.status(201).json(newNote);
    } else {
        res.status(500).json({ error: 'Failed to save note' });
    }
});

// DELETE a note
app.delete('/api/notes/:id', (req, res) => {
    const { id } = req.params;
    let notes = readNotes();
    
    const initialLength = notes.length;
    notes = notes.filter(note => note.id !== id);
    
    if (notes.length === initialLength) {
        return res.status(404).json({ error: 'Note not found' });
    }
    
    if (writeNotes(notes)) {
        res.json({ success: true, message: 'Note deleted' });
    } else {
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
    console.log(`📝 Notes will be saved in: ${path.join(__dirname, NOTES_FILE)}`);
    console.log('📂 Public folder served from:', path.join(__dirname, 'public'));
});