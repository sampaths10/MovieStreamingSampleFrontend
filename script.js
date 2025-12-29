const backendUrl = "http://localhost:8080";

// Upload Video and Thumbnail
document.getElementById('uploadForm').addEventListener('submit', async function (e) {
    e.preventDefault(); // Prevent the default form submission

    // Getting form data
    const formData = new FormData();
    const videoName = document.getElementById('name').value;
    const description = document.getElementById('description').value;
    const videoFile = document.getElementById('video').files[0];
    const imageFile = document.getElementById('image').files[0];

    // Debugging: log form data to ensure everything is being appended correctly
    console.log(videoName, description, videoFile, imageFile);

    // Append form fields to FormData
    formData.append('video', videoFile);  // 'video' should match the backend field name
    formData.append('thumbnail', imageFile);  // 'image' should match the backend field name
    formData.append('name', videoName);  // Matching the backend field name
    formData.append('description', description);  // Matching the backend field name

    const uploadButton = document.querySelector('#uploadForm button[type="submit"]');
    uploadButton.disabled = true;

    try {
        // Sending POST request to backend with the FormData
        const response = await fetch(`${backendUrl}/movies/upload`, {
            method: 'POST',
            body: formData
        });

        // Check if the response is not JSON (e.g., in case of an error)
        const contentType = response.headers.get("Content-Type");
        let result;

        // If the response is JSON, parse it
        if (contentType && contentType.includes("application/json")) {
            result = await response.json();
        } else {
            result = await response.text(); // If not JSON, get the raw text
        }

        if (response.ok) {
            alert('Video added successfully!');
            document.getElementById('uploadForm').reset();
            fetchVideos(); // Refresh gallery after upload
        } else {
            alert('Error: ' + result);
        }
    } catch (error) {
        console.log('Error:', error.message);
        alert('An error occurred while uploading the video.');
    } finally {
        uploadButton.disabled = false;
    }
});

// Fetching and displaying video gallery
async function fetchVideos() {
    const videoGallery = document.getElementById('videoGallery');
    const loadingSpinner = document.getElementById('loadingSpinner');

    try {
        loadingSpinner.style.display = 'block';  // Show loading spinner
        const response = await fetch(`${backendUrl}/movies/all`);

        if (!response.ok) {
            throw new Error('Failed to fetch videos');
        }

        const videos = await response.json();
        videoGallery.innerHTML = '';  // Clear the gallery

        videos.forEach(video => {
            const videoCard = document.createElement('div');
            videoCard.classList.add('video-card');

            const thumbnail = document.createElement('img');
            thumbnail.src = video.thumbnailUrl; // Displaying thumbnail from video object
            thumbnail.alt = video.name;

            const title = document.createElement('h3');
            title.textContent = video.name;

            const description = document.createElement('p');
            description.textContent = video.desc;

            const viewButton = document.createElement('button');
            viewButton.textContent = 'View Video';
            viewButton.onclick = function () {
                window.location.href = `videoPlayer.html?id=${video.id}`; // Passing video ID in the URL
            };

            // Append elements to video card
            videoCard.appendChild(thumbnail);
            videoCard.appendChild(title);
            videoCard.appendChild(description);
            videoCard.appendChild(viewButton);

            // Append video card to gallery
            videoGallery.appendChild(videoCard);
        });
    } catch (error) {
        console.error('Error fetching videos:', error.message);
        videoGallery.innerHTML = '<p>Error loading video gallery. Please try again later.</p>';
    } finally {
        loadingSpinner.style.display = 'none';  // Hide loading spinner
    }
}

// Function to update movie information
async function updateMovie(movieId, name, description) {
    try {
        const response = await fetch(`${backendUrl}/movies/${movieId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, description }),
        });

        if (response.ok) {
            alert('Movie updated successfully!');
            fetchVideos(); // Refresh the gallery
        } else {
            const result = await response.text();
            alert('Error: ' + result);
        }
    } catch (error) {
        console.error('Error updating movie:', error);
        alert('An error occurred while updating the movie.');
    }
}

// Function to delete a movie
async function deleteMovie(movieId) {
    if (confirm('Are you sure you want to delete this movie?')) {
        try {
            const response = await fetch(`${backendUrl}/movies/${movieId}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                alert('Movie deleted successfully!');
                fetchVideos(); // Refresh the gallery
            } else {
                const result = await response.text();
                alert('Error: ' + result);
            }
        } catch (error) {
            console.error('Error deleting movie:', error);
            alert('An error occurred while deleting the movie.');
        }
    }
}

let currentMovieId;

// Open the edit modal
function editMovie(movieId, name, description) {
    currentMovieId = movieId;
    document.getElementById('editName').value = name;
    document.getElementById('editDescription').value = description;
    document.getElementById('editModal').style.display = 'block';
}

// Close the edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
}

// Handle edit form submission
document.getElementById('editForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('editName').value;
    const description = document.getElementById('editDescription').value;
    updateMovie(currentMovieId, name, description);
    closeEditModal();
});

// Call fetchVideos to load the gallery when the page loads
window.onload = fetchVideos;
