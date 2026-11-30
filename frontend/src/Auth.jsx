
import { useState } from 'react';
import { loginUser, registerUser } from './api';
import './Auth.css';

function Auth({ onLogin, onClose }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        try {
            let result;

            if (isRegister) {
                result = await registerUser({
                    username,
                    email,
                    password
                });

                setMessage('Registration successful! Please log in.');
                setIsRegister(false);
                setPassword('');
            } else {
                result = await loginUser({ email, password });

                localStorage.setItem('anthemleToken', result.token);
                localStorage.setItem(
                    'anthemleUser',
                    JSON.stringify(result.user)
                );

                onLogin(result.user, result.token);
                onClose();
            }
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="authOverlay">
            <div className="authCard">
                <button
                    className="authClose"
                    onClick={onClose}
                    aria-label="Close"
                >
                    ×
                </button>

                <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
                <p>
                    {isRegister
                        ? 'Join the Anthemle community.'
                        : 'Log in to sync your progress.'}
                </p>

                <form onSubmit={handleSubmit}>
                    {isRegister && (
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            minLength={3}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? 'Please wait...'
                            : isRegister
                                ? 'Create Account'
                                : 'Log In'}
                    </button>
                </form>

                {message && <p className="authMessage">{message}</p>}

                <p className="authSwitch">
                    {isRegister
                        ? 'Already have an account?'
                        : "Don't have an account?"}

                    <button
                        onClick={() => {
                            setIsRegister(prev => !prev);
                            setMessage('');
                        }}
                    >
                        {isRegister ? 'Log In' : 'Sign Up'}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Auth;
