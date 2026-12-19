import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, MailCheck } from 'lucide-react';
import { registerApi } from '../../api/auth.api';
import { useToast } from '../../context/ToastContext';

export default function Register() {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await registerApi(form);
      setDone(true);
      toast.success(data.message || 'Check your email to verify');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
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
      <div className="neu-card" style={{ width: '100%', maxWidth: 440 }}>
        {done ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                margin: '0 auto 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--success-bg)',
                color: 'var(--success-text)',
              }}
            >
              <MailCheck size={28} aria-hidden="true" />
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: '1.5rem' }}>
              Check your email
            </h1>
            <p className="text-muted" style={{ margin: '0 0 22px' }}>
              We sent a verification link to <strong>{form.email}</strong>. Open
              the link to activate your account before logging in.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-primary">
                Go to Login
              </Link>
              <Link to="/verify-email/resend" className="btn btn-secondary">
                Resend Link
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: 22 }}>
              <h1 className="headline-light" style={{ margin: '0 0 6px', fontSize: '1.9rem' }}>
                Create Account
              </h1>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.92rem' }}>
                Join SmartStock to place and track orders
              </p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  minLength={2}
                  placeholder="Alex Rivera"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  placeholder="alex@example.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password (min 8 characters)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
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
                <UserPlus size={18} aria-hidden="true" />
                <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              </button>
            </form>

            <p
              className="text-muted"
              style={{ textAlign: 'center', marginTop: 18, fontSize: '0.9rem' }}
            >
              Already have an account?{' '}
              <Link to="/login" style={{ fontWeight: 700 }}>
                Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
