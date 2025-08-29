let allBooks = [];
let displayedBooks = [];

async function fetchBooks() {
    try {
        const loadingElement = document.getElementById('loadingMessage');
        const errorElement = document.getElementById('errorMessage');
        const booksContainer = document.getElementById('booksContainer');
        
        loadingElement.style.display = 'block';
        errorElement.classList.add('hidden');
        
        const response = await fetch('https://www.dbooks.org/api/recent');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        allBooks = data.books.slice(0, 8);
        displayedBooks = [...allBooks];
        
        loadingElement.style.display = 'none';
        
        displayBooks(displayedBooks);
        
    } catch (error) {
        console.error('Error fetching books:', error);
        document.getElementById('loadingMessage').style.display = 'none';
        document.getElementById('errorMessage').classList.remove('hidden');
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksContainer');
    
    if (books.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center text-gray-600 py-6 sm:py-8">
                <i class="fas fa-search text-2xl sm:text-4xl mb-3 sm:mb-4"></i>
                <p class="text-sm sm:text-base">No books found matching your search.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = books.map(book => `
        <div class="book-container bg-gray-50 p-3 sm:p-4 rounded-lg transition-all duration-300 hover:shadow-lg">
            <div class="mb-3 sm:mb-4">
                <img 
                    src="${book.image}" 
                    alt="${book.title}"
                    class="w-full h-36 sm:h-40 md:h-48 object-cover rounded"
                    onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 200 250\\'%3E%3Crect width=\\'200\\' height=\\'250\\' fill=\\'%23e5e7eb\\'/%3E%3Ctext x=\\'100\\' y=\\'125\\' fill=\\'%236b7280\\' text-anchor=\\'middle\\' font-size=\\'16\\'%3ENo Image%3C/text%3E%3C/svg%3E'"
                >
            </div>
            <div>
                <h3 class="font-bold text-gray-800 mb-2 line-clamp-2 text-sm sm:text-base lg:text-lg">${book.title}</h3>
                <p class="text-gray-600 mb-1 text-xs sm:text-sm lg:text-base">
                    <i class="fas fa-user mr-1"></i>
                    ${book.authors || 'Unknown Author'}
                </p>
                <p class="text-blue-600 font-semibold text-xs sm:text-sm lg:text-base">
                    <i class="fas fa-tag mr-1"></i>
                    Free
                </p>
            </div>
        </div>
    `).join('');
}

function searchBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    if (searchTerm === '') {
        displayedBooks = [...allBooks];
    } else {
        displayedBooks = allBooks.filter(book => 
            book.title.toLowerCase().includes(searchTerm)
        );
    }
    
    const sortValue = document.getElementById('sortDropdown').value;
    if (sortValue) {
        sortBooks(sortValue);
    } else {
        displayBooks(displayedBooks);
    }
}

function sortBooks(order) {
    if (order === 'asc') {
        displayedBooks.sort((a, b) => a.title.localeCompare(b.title));
    } else if (order === 'desc') {
        displayedBooks.sort((a, b) => b.title.localeCompare(a.title));
    }
    
    displayBooks(displayedBooks);
}

document.addEventListener('DOMContentLoaded', function() {
    checkWelcomeMessage();
    requestLocation();
    fetchBooks();
    
    document.getElementById('interestForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('searchButton').addEventListener('click', searchBooks);
    
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchBooks();
        }
    });
    
    document.getElementById('sortDropdown').addEventListener('change', function(e) {
        const sortValue = e.target.value;
        if (sortValue) {
            sortBooks(sortValue);
        } else {
            displayBooks(displayedBooks);
        }
    });
});

function checkWelcomeMessage() {
    const storedName = localStorage.getItem('userName');
    const storedBook = localStorage.getItem('userBook');
    
    if (storedName && storedBook) {
        const welcomeElement = document.getElementById('welcomeMessage');
        const welcomeText = document.getElementById('welcomeText');
        
        welcomeText.textContent = `Welcome back, ${storedName}! You were interested in "${storedBook}".`;
        welcomeElement.classList.remove('hidden');
        
        setTimeout(() => {
            welcomeElement.classList.add('hidden');
        }, 10000);
    }
}

function requestLocation() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const latitude = position.coords.latitude.toFixed(6);
                const longitude = position.coords.longitude.toFixed(6);
                
                const locationElement = document.getElementById('locationDisplay');
                const locationText = document.getElementById('locationText');
                
                locationText.textContent = `Your location: Latitude ${latitude}, Longitude ${longitude}`;
                locationElement.classList.remove('hidden');
                
                console.log('User location:', { latitude, longitude });
            },
            function(error) {
                console.log('Location access denied or failed:', error.message);
                
                const locationElement = document.getElementById('locationDisplay');
                const locationText = document.getElementById('locationText');
                
                locationText.textContent = 'Location access denied or unavailable';
                locationElement.classList.remove('hidden');
                locationElement.className = 'bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded-lg mb-4 mx-4';
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    } else {
        console.log('Geolocation is not supported by this browser');
        
        const locationElement = document.getElementById('locationDisplay');
        const locationText = document.getElementById('locationText');
        
        locationText.textContent = 'Geolocation is not supported by your browser';
        locationElement.classList.remove('hidden');
        locationElement.className = 'bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded-lg mb-4 mx-4';
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const username = document.getElementById('username');
    const email = document.getElementById('email');
    const bookInterest = document.getElementById('bookInterest');
    
    const usernameError = document.getElementById('usernameError');
    const emailError = document.getElementById('emailError');
    const bookInterestError = document.getElementById('bookInterestError');
    
    [usernameError, emailError, bookInterestError].forEach(error => {
        error.classList.add('hidden');
    });
    
    [username, email, bookInterest].forEach(field => {
        field.classList.remove('border-red-500');
    });
    
    let isValid = true;
    
    if (!username.value.trim()) {
        usernameError.classList.remove('hidden');
        username.classList.add('border-red-500');
        isValid = false;
    }
    
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim() || !emailPattern.test(email.value)) {
        emailError.classList.remove('hidden');
        email.classList.add('border-red-500');
        isValid = false;
    }
    
    if (!bookInterest.value.trim()) {
        bookInterestError.classList.remove('hidden');
        bookInterest.classList.add('border-red-500');
        isValid = false;
    }
    
    if (isValid) {
        localStorage.setItem('userName', username.value.trim());
        localStorage.setItem('userBook', bookInterest.value.trim());
        localStorage.setItem('userEmail', email.value.trim());
        localStorage.setItem('submissionDate', new Date().toISOString());
        
        console.log('User data stored in localStorage:', {
            name: username.value.trim(),
            book: bookInterest.value.trim(),
            email: email.value.trim()
        });
        
        document.getElementById('interestForm').style.display = 'none';
        document.getElementById('successMessage').classList.remove('hidden');
        
        setTimeout(() => {
            document.getElementById('successMessage').scrollIntoView({ 
                behavior: 'smooth' 
            });
        }, 100);
    }
}
