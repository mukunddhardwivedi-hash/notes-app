 
class NotesApp {
    constructor() {
        this.apiBaseUrl = '/api/notes';
        this.init();
    }

    init() {
        // Load notes on page load
        this.loadNotes();
        
        // Event listener for form submission
        document.getElementById('noteForm').addEventListener('submit', (e) => this.addNote(e));
        
        // Load notes every 5 seconds to show updates (optional)
        // setInterval(() => this.loadNotes(), 5000);
    }

    async loadNotes() {
        try {
            const response = await fetch(this.apiBaseUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const notes = await response.json();
            this.displayNotes(notes);
            this.updateNotesCount(notes.length);
        } catch (error) {
            console.error('Error loading notes:', error);
            this.showError('Cannot connect to server. Make sure server.js is running.');
        }
    }

    displayNotes(notes) {
        const container = document.getElementById('notesContainer');
        
        if (notes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list fa-3x"></i>
                    <p>No notes yet. Add your first note above!</p>
                </div>
            `;
            return;
        }

        // Sort notes by date (newest first)
        notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        container.innerHTML = notes.map(note => this.createNoteHTML(note)).join('');
        
        // Add event listeners to delete buttons
        this.attachDeleteListeners();
    }

    createNoteHTML(note) {
        const formattedDate = new Date(note.createdAt).toLocaleString();
        
        return `
            <div class="note-item" data-id="${note.id}">
                <div class="note-header">
                    <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                    <span class="note-date">${formattedDate}</span>
                </div>
                ${note.content ? `<div class="note-content">${this.escapeHtml(note.content)}</div>` : ''}
                <div class="note-actions">
                    <button class="btn btn-danger delete-btn" data-id="${note.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }

    attachDeleteListeners() {
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = e.currentTarget.dataset.id;
                if (confirm('Are you sure you want to delete this note?')) {
                    await this.deleteNote(id);
                }
            });
        });
    }

    async addNote(e) {
        e.preventDefault();
        
        const titleInput = document.getElementById('title');
        const contentInput = document.getElementById('content');
        
        const note = {
            title: titleInput.value.trim(),
            content: contentInput.value.trim()
        };
        
        if (!note.title) {
            this.showError('Title is required');
            titleInput.focus();
            return;
        }
        
        try {
            const response = await fetch(this.apiBaseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(note)
            });
            
            if (response.ok) {
                // Clear form
                titleInput.value = '';
                contentInput.value = '';
                
                // Reload notes
                this.loadNotes();
                this.showSuccess('Note added successfully!');
                
                // Focus back to title input
                titleInput.focus();
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to add note');
            }
        } catch (error) {
            console.error('Error adding note:', error);
            this.showError(error.message || 'Failed to add note');
        }
    }

    async deleteNote(id) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                this.loadNotes();
                this.showSuccess('Note deleted successfully!');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete note');
            }
        } catch (error) {
            console.error('Error deleting note:', error);
            this.showError(error.message || 'Failed to delete note');
        }
    }

    updateNotesCount(count) {
        document.getElementById('totalNotes').textContent = count;
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type) {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NotesApp();
    console.log('Notes App initialized!');
});