import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { verifyEmailApi, resendVerificationApi } from '../../api/auth.api';
import { useToast } from '../../context/ToastContext';

export default function VerifyEmail() {
  const { token } = useParams();
  const toast = useToast();
  const isResendMode = !token || token === 'resend';

  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendDone, setResendDone] = useState(false);

  const handleVerify = async () => {
    setError('');
    setVerifying(true);
    try {
      const { data } = await verifyEmailApi(token);
      setVerified(true);
      toast.success(data.message || 'Email verified!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Verification failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async (e) => {
    e.preventDefault();
    setResending(true);
    setError('');
    try {
      const { data } = await resendVerificationApi(resendEmail);
      setResendDone(true);
      toast.success(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not resend link';
      setError(msg);
      toast.error(msg);
    } finally {
      setResending(false);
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
      <div className="neu-card" style={{ width: '100%', maxWidth: 440, textAlign: 'center' }}>
        {!isResendMode ? (
          verified ? (
            <>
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
                <CheckCircle2 size={28} />
              </div>
              <h1 style={{ margin: '0 0 10px', fontSize: '1.5rem' }}>
                Email Verified
              </h1>
              <p className="text-muted" style={{ margin: '0 0 22px' }}>
                Your SmartStock account is now active. You can sign in.
              </p>
              <Link to="/login" className="btn btn-primary">
                Sign In Now
              </Link>
            </>
          ) : (
            <>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  margin: '0 auto 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-inset)',
                  color: 'var(--primary-dark)',
                }}
              >
                <Mail size={26} />
              </div>
              <h1 style={{ margin: '0 0 10px', fontSize: '1.5rem' }}>
                Verify Your Email
              </h1>
              <p className="text-muted" style={{ margin: '0 0 22px' }}>
                Click the button below to confirm your email address and activate your account.
              </p>
              {error && (
                <div className="alert alert-error" role="alert">
                  {error}
                </div>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleVerify}
                disabled={verifying}
                style={{ width: '100%', marginBottom: 14 }}
              >
                {verifying ? 'Verifying...' : 'Verify Email'}
              </button>
              <Link to="/verify-email/resend" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                Need a new verification link?
              </Link>
            </>
          )
        ) : (
          <>
            <h1 className="headline-light" style={{ margin: '0 0 8px', fontSize: '1.75rem' }}>
              Resend Verification
            </h1>
            <p className="text-muted" style={{ margin: '0 0 20px', fontSize: '0.92rem' }}>
              Enter your email address to receive a new verification link.
            </p>
            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}
            {resendDone ? (
              <div className="alert alert-success">
                If your account exists and is unverified, a new link has been sent.
              </div>
            ) : (
              <form onSubmit={handleResend} style={{ textAlign: 'left' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="resend-email">
                    Email Address
                  </label>
                  <input
                    id="resend-email"
                    type="email"
                    className="form-control"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={resending}
                >
                  <Send size={16} />
                  <span>{resending ? 'Sending...' : 'Send Verification Link'}</span>
                </button>
              </form>
            )}
            <p style={{ marginTop: 18, fontSize: '0.9rem' }}>
              <Link to="/login" style={{ fontWeight: 700 }}>
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
