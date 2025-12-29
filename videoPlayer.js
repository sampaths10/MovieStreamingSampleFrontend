const urlParams = new URLSearchParams(window.location.search);
const videoId = urlParams.get('id');

async function fetchVideo(videoId) {
    try {
        const response = await fetch(`http://localhost:8080/movies/${videoId}`);
        if (!response.ok) {
            throw new Error('Video not found or server error');
        }

        const video = await response.json();

        document.getElementById('videoTitle').textContent = video.name;
        document.getElementById('videoDescription').textContent = video.description; // Updated to match backend

        // Set video source from backend
        const videoPlayer = document.getElementById('videoPlayer');
        document.getElementById('videoSource').src = video.videoUrl;
        videoPlayer.load();

        // Populate edit form with correct values
        document.getElementById('editName').value = video.name;
        document.getElementById('editDescription').value = video.description; // Updated to match backend
    } catch (error) {
        console.error('Error fetching video:', error);
        alert('Error loading video data. Please try again later.');
    }
}

// Open edit modal
document.getElementById('editBtn').addEventListener('click', function () {
    document.getElementById('editModal').style.display = 'block';
});

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const updatedName = document.getElementById('editName').value;
    const updatedDescription = document.getElementById('editDescription').value;

    try {
        const response = await fetch(`http://localhost:8080/movies/${videoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: updatedName, description: updatedDescription }), // Updated key to match backend
        });

        if (response.ok) {
            alert('Movie updated successfully!');
            closeEditModal();
            fetchVideo(videoId); // Refresh details
        } else {
            const result = await response.text();
            alert('Error: ' + result);
        }
    } catch (error) {
        console.error('Error updating movie:', error);
        alert('An error occurred while updating the movie.');
    }
});

// Handle delete action
document.getElementById('deleteBtn').addEventListener('click', async function () {
    if (confirm('Are you sure you want to delete this movie?')) {
        try {
            const response = await fetch(`http://localhost:8080/movies/${videoId}`, { method: 'DELETE' });

            if (response.ok) {
                alert('Movie deleted successfully!');
                window.location.href = 'index.html'; // Redirect to home
            } else {
                const result = await response.text();
                alert('Error: ' + result);
            }
        } catch (error) {
            console.error('Error deleting movie:', error);
            alert('An error occurred while deleting the movie.');
        }
    }
});

fetchVideo(videoId);
