import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { resetPasswordApi } from '../../api/auth.api';
import { useToast } from '../../context/ToastContext';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await resetPasswordApi(token, password);
      toast.success(data.message || 'Password reset successful');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset failed';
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
          Set New Password
        </h1>
        <p className="text-muted" style={{ margin: '0 0 20px', fontSize: '0.92rem' }}>
          Choose a strong password of at least 8 characters.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="rp-pass">
              New Password
            </label>
            <input
              id="rp-pass"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="••••••••"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rp-confirm">
              Confirm Password
            </label>
            <input
              id="rp-confirm"
              type="password"
              className="form-control"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            <Lock size={16} />
            <span>{submitting ? 'Updating...' : 'Reset Password'}</span>
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem' }}>
          <Link to="/login" style={{ fontWeight: 700 }}>
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
