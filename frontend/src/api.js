const API_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};

// Register a new player
export const registerUser = (userData) => {
    return request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
};

// Log in an existing player
export const loginUser = (credentials) => {
    return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    });
};

// Retrieve the logged-in player's identity
export const verifyUser = (token) => {
    return request('/auth/verify', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};

// Save game progress
export const saveProgress = (progress, token) => {
    return request('/progress', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(progress)
    });
};

// Retrieve today's game progress
export const getTodayProgress = (date, token) => {
    return request(`/progress/today?date=${encodeURIComponent(date)}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};

// Retrieve player statistics
export const getPlayerStats = (token) => {
    return request('/progress/stats', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};

// Retrieve the public global leaderboard

export const getLeaderboard = () => request('/progress/leaderboard');