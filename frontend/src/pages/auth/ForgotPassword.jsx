import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { forgotPasswordApi } from '../../api/auth.api';
import { useToast } from '../../context/ToastContext';

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await forgotPasswordApi(email);
      setSent(true);
      toast.success(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Request failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="container"
      style={{
        minHeight: 'calc(100vh - 220px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '36px 20px',
      }}
    >
      <div className="neu-card" style={{ width: '100%', maxWidth: 420 }}>
        <h1 className="headline-light" style={{ margin: '0 0 8px', fontSize: '1.8rem' }}>
          Forgot Password
        </h1>
        <p className="text-muted" style={{ margin: '0 0 20px', fontSize: '0.92rem' }}>
          Enter your email and we will send a 15-minute password reset link.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {sent ? (
          <div className="alert alert-success">
            If an account with that email exists, a password reset link has been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="fp-email">
                Email Address
              </label>
              <input
                id="fp-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              <KeyRound size={16} />
              <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem' }}>
          <Link to="/login" style={{ fontWeight: 700 }}>
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
