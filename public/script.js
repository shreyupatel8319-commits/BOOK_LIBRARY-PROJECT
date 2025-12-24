// User Credentials (Demo)
const users = {
    'admin@library.com': {
        password: 'admin123',
        name: 'Admin User',
        role: 'admin'
    },
    'user@library.com': {
        password: 'user123',
        name: 'Regular User',
        role: 'user'
    }
};

// Initial Books Data
let books = [
    { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', isbn: '9780743273565', year: 1925, description: 'A classic American novel', status: 'available' },
    { id: 2, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', isbn: '9780061120084', year: 1960, description: 'A gripping tale of racial injustice', status: 'available' },
    { id: 3, title: '1984', author: 'George Orwell', category: 'Fiction', isbn: '9780451524935', year: 1949, description: 'Dystopian social science fiction', status: 'available' },
    { id: 4, title: 'Clean Code', author: 'Robert C. Martin', category: 'Programming', isbn: '9780132350884', year: 2008, description: 'A handbook of agile software craftsmanship', status: 'available' },
    { id: 5, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', isbn: '9780062316097', year: 2011, description: 'A brief history of humankind', status: 'borrowed' },
    { id: 6, title: 'The Lean Startup', author: 'Eric Ries', category: 'Technology', isbn: '9780307887894', year: 2011, description: 'How constant innovation creates radically successful businesses', status: 'available' }
];

// Borrowing History
let borrowingHistory = [
    { bookId: 5, bookTitle: 'Sapiens', borrowDate: '2025-12-01', returnDate: null, user: 'user@library.com' }
];

// Current User
let currentUser = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    // Login Form Handler
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Add Book Form Handler
    document.getElementById('addBookForm').addEventListener('submit', handleAddBook);
    
    // Search and Filter
    document.getElementById('searchInput').addEventListener('input', filterBooks);
    document.getElementById('categoryFilter').addEventListener('change', filterBooks);
    
    // Load saved data from memory
    loadData();
});

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (users[email] && users[email].password === password) {
        currentUser = {
            email: email,
            name: users[email].name,
            role: users[email].role
        };
        
        showMainApp();
    } else {
        alert('Invalid email or password!');
    }
}

// Show Main Application
function showMainApp() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('mainApp').classList.add('active');
    
    document.getElementById('welcomeMsg').textContent = `Welcome, ${currentUser.name}!`;
    document.getElementById('userRole').textContent = currentUser.role.toUpperCase();
    
    // Show admin features if admin
    if (currentUser.role === 'admin') {
        document.querySelectorAll('.admin-only').forEach(el => {
            el.style.display = 'block';
        });
    }
    
    updateDashboard();
    renderBooks();
    renderCategories();
    renderBorrowingHistory();
    populateCategoryFilters();
}

// Logout
function logout() {
    currentUser = null;
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('mainApp').classList.remove('active');
    document.getElementById('loginForm').reset();
    
    // Hide admin features
    document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = 'none';
    });
}

// Show Section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active from sidebar items
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Add active to clicked sidebar item
    event.target.classList.add('active');
}

// Update Dashboard
function updateDashboard() {
    const totalBooks = books.length;
    const categories = [...new Set(books.map(book => book.category))].length;
    const borrowed = books.filter(book => book.status === 'borrowed').length;
    const available = books.filter(book => book.status === 'available').length;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('totalCategories').textContent = categories;
    document.getElementById('borrowedBooks').textContent = borrowed;
    document.getElementById('availableBooks').textContent = available;
}

// Render Books
function renderBooks(booksToRender = books) {
    const booksList = document.getElementById('booksList');
    
    if (booksToRender.length === 0) {
        booksList.innerHTML = '<p style="text-align:center; color:#666;">No books found.</p>';
        return;
    }
    
    booksList.innerHTML = booksToRender.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <p><strong>ISBN:</strong> ${book.isbn}</p>
            <p><strong>Year:</strong> ${book.year}</p>
            <p>${book.description}</p>
            <span class="category-badge">${book.category}</span>
            <div class="status ${book.status}">${book.status.toUpperCase()}</div>
            <div class="book-actions">
                ${book.status === 'available' ? 
                    `<button class="borrow-btn" onclick="borrowBook(${book.id})">Borrow</button>` : 
                    `<button class="return-btn" onclick="returnBook(${book.id})">Return</button>`
                }
                ${currentUser.role === 'admin' ? 
                    `<button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>` : 
                    ''
                }
            </div>
        </div>
    `).join('');
}

// Render Categories
function renderCategories() {
    const categoriesList = document.getElementById('categoriesList');
    const categoryCount = {};
    
    books.forEach(book => {
        categoryCount[book.category] = (categoryCount[book.category] || 0) + 1;
    });
    
    categoriesList.innerHTML = Object.entries(categoryCount).map(([category, count]) => `
        <div class="category-card">
            <h3>${category}</h3>
            <p>${count}</p>
            <small>Books</small>
        </div>
    `).join('');
}

// Render Borrowing History
function renderBorrowingHistory() {
    const borrowingList = document.getElementById('borrowingList');
    
    let historyToShow = borrowingHistory;
    if (currentUser.role !== 'admin') {
        historyToShow = borrowingHistory.filter(item => item.user === currentUser.email);
    }
    
    if (historyToShow.length === 0) {
        borrowingList.innerHTML = '<p style="text-align:center; color:#666;">No borrowing history.</p>';
        return;
    }
    
    borrowingList.innerHTML = historyToShow.map(item => `
        <div class="borrowing-item">
            <div>
                <strong>${item.bookTitle}</strong>
                ${currentUser.role === 'admin' ? `<br><small>User: ${item.user}</small>` : ''}
            </div>
            <div>
                <div class="date"><strong>Borrowed:</strong><br>${item.borrowDate}</div>
            </div>
            <div>
                <div class="date"><strong>Returned:</strong><br>${item.returnDate || 'Not returned'}</div>
            </div>
            <div>
                <span class="status ${item.returnDate ? 'available' : 'borrowed'}">
                    ${item.returnDate ? 'Returned' : 'Active'}
                </span>
            </div>
        </div>
    `).join('');
}

// Populate Category Filters
function populateCategoryFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const categories = [...new Set(books.map(book => book.category))];
    
    categoryFilter.innerHTML = '<option value="">All Categories</option>' +
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Filter Books
function filterBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    
    let filtered = books;
    
    if (searchTerm) {
        filtered = filtered.filter(book => 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.category.toLowerCase().includes(searchTerm)
        );
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(book => book.category === categoryFilter);
    }
    
    renderBooks(filtered);
}

// Borrow Book
function borrowBook(bookId) {
    const book = books.find(b => b.id === bookId);
    
    if (book && book.status === 'available') {
        book.status = 'borrowed';
        
        borrowingHistory.push({
            bookId: book.id,
            bookTitle: book.title,
            borrowDate: new Date().toISOString().split('T')[0],
            returnDate: null,
            user: currentUser.email
        });
        
        alert(`You have successfully borrowed "${book.title}"`);
        
        updateDashboard();
        renderBooks();
        renderBorrowingHistory();
        saveData();
    }
}

// Return Book
function returnBook(bookId) {
    const book = books.find(b => b.id === bookId);
    
    if (book && book.status === 'borrowed') {
        book.status = 'available';
        
        const historyItem = borrowingHistory.find(item => 
            item.bookId === bookId && 
            item.returnDate === null &&
            (currentUser.role === 'admin' || item.user === currentUser.email)
        );
        
        if (historyItem) {
            historyItem.returnDate = new Date().toISOString().split('T')[0];
        }
        
        alert(`You have successfully returned "${book.title}"`);
        
        updateDashboard();
        renderBooks();
        renderBorrowingHistory();
        saveData();
    }
}

// Delete Book (Admin Only)
function deleteBook(bookId) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can delete books!');
        return;
    }
    
    const book = books.find(b => b.id === bookId);
    
    if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
        books = books.filter(b => b.id !== bookId);
        
        alert('Book deleted successfully!');
        
        updateDashboard();
        renderBooks();
        renderCategories();
        populateCategoryFilters();
        saveData();
    }
}

// Add New Book
function handleAddBook(e) {
    e.preventDefault();
    
    if (currentUser.role !== 'admin') {
        alert('Only admins can add books!');
        return;
    }
    
    const newBook = {
        id: books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1,
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        category: document.getElementById('bookCategory').value,
        isbn: document.getElementById('bookISBN').value,
        year: parseInt(document.getElementById('bookYear').value),
        description: document.getElementById('bookDescription').value,
        status: 'available'
    };
    
    books.push(newBook);
    
    alert('Book added successfully!');
    
    document.getElementById('addBookForm').reset();
    updateDashboard();
    renderBooks();
    renderCategories();
    populateCategoryFilters();
    saveData();
}

// Save Data to Memory
function saveData() {
    // Data is already saved in memory (books and borrowingHistory arrays)
    // No need for localStorage as per requirements
}

// Load Data from Memory
function loadData() {
    // Data is already loaded from the initial arrays
    // No need for localStorage as per requirements
}