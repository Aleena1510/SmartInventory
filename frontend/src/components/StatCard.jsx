export default function StatCard({ title, value, subtitle, icon: Icon, accent = false }) {
  return (
    <div className={accent ? 'neu-blue-card' : 'neu-card-sm'}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: accent ? 'rgba(255,255,255,0.88)' : 'var(--muted)',
              marginBottom: 6,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '1.85rem',
              fontWeight: 900,
              lineHeight: 1.15,
              color: accent ? 'var(--white)' : 'var(--text)',
            }}
          >
            {value}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: '0.82rem',
                marginTop: 6,
                color: accent ? 'rgba(255,255,255,0.85)' : 'var(--muted)',
              }}
            >
              {subtitle}
            </div>
          )}
        </div>
        {Icon && (
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: accent ? 'rgba(255,255,255,0.18)' : 'var(--bg)',
              boxShadow: accent ? 'none' : 'var(--shadow-inset)',
              color: accent ? 'var(--white)' : 'var(--primary-dark)',
              flexShrink: 0,
            }}
          >
            <Icon size={22} aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
