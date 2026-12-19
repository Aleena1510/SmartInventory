import { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateMeApi, changePasswordApi } from '../../api/auth.api';
import PhoneInput, { isPhoneComplete } from '../../components/PhoneInput';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profile.phone && !isPhoneComplete(profile.phone)) {
      toast.error('Phone number must include a country code and exactly 10 digits');
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await updateMeApi(profile);
      setUser(data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pw.newPassword.length < 8) {
      setPwError('New password must be at least 8 characters');
      return;
    }
    if (pw.newPassword !== pw.confirmPassword) {
      setPwError('New passwords do not match');
      return;
    }
    setSavingPw(true);
    try {
      const { data } = await changePasswordApi({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success(data.message || 'Password updated');
    } catch (err) {
      const msg = err.response?.data?.message || 'Password update failed';
      setPwError(msg);
      toast.error(msg);
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 className="headline-light" style={{ margin: '0 0 22px', fontSize: '2rem' }}>
        My Profile
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
        }}
      >
        <form className="neu-card" onSubmit={handleProfileSubmit}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem' }}>Account Details</h2>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-email">
              Email Address
            </label>
            <input
              id="prof-email"
              className="form-control"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-name">
              Full Name
            </label>
            <input
              id="prof-name"
              className="form-control"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
              minLength={2}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-phone">
              Phone (Optional)
            </label>
            <PhoneInput
              id="prof-phone"
              value={profile.phone}
              onChange={(val) => setProfile({ ...profile, phone: val })}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-address">
              Default Shipping Address
            </label>
            <textarea
              id="prof-address"
              className="form-control"
              rows={3}
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              placeholder="Street, City, Postal Code"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={savingProfile}>
            <Save size={16} />
            <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </form>

        <form className="neu-card" onSubmit={handlePasswordSubmit}>
          <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem' }}>Change Password</h2>

          {pwError && (
            <div className="alert alert-error" role="alert">
              {pwError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="pw-curr">
              Current Password
            </label>
            <input
              id="pw-curr"
              type="password"
              className="form-control"
              value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pw-new">
              New Password (min 8 characters)
            </label>
            <input
              id="pw-new"
              type="password"
              className="form-control"
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              required
              minLength={8}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pw-conf">
              Confirm New Password
            </label>
            <input
              id="pw-conf"
              type="password"
              className="form-control"
              value={pw.confirmPassword}
              onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })}
              required
              minLength={8}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={savingPw}>
            <KeyRound size={16} />
            <span>{savingPw ? 'Updating...' : 'Update Password'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
