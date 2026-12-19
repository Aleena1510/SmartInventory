import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  title = 'Nothing here yet',
  description = '',
  action = null,
  icon: Icon = PackageOpen,
}) {
  return (
    <div
      className="neu-card"
      style={{
        textAlign: 'center',
        padding: '44px 24px',
        maxWidth: 480,
        margin: '24px auto',
      }}
    >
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
        <Icon size={28} aria-hidden="true" />
      </div>
      <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>{title}</h3>
      {description && (
        <p className="text-muted" style={{ margin: '0 0 18px', fontSize: '0.94rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
