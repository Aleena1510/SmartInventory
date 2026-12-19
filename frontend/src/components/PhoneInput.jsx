const COUNTRY_CODES = [
  { code: '+92', label: 'PK (+92)' },
  { code: '+1', label: 'US/CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+966', label: 'SA (+966)' },
  { code: '+91', label: 'IN (+91)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+49', label: 'DE (+49)' },
  { code: '+33', label: 'FR (+33)' },
  { code: '+81', label: 'JP (+81)' },
  { code: '+86', label: 'CN (+86)' },
];

export function parsePhoneValue(raw = '') {
  const trimmed = String(raw || '').trim();
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  for (const item of sorted) {
    if (trimmed.startsWith(item.code)) {
      const rest = trimmed.slice(item.code.length).replace(/\D/g, '').slice(0, 10);
      return { code: item.code, number: rest };
    }
  }
  const generic = trimmed.match(/^(\+[1-9]\d{0,2})[\s-]*(.*)$/);
  if (generic) {
    return {
      code: generic[1],
      number: generic[2].replace(/\D/g, '').slice(0, 10),
    };
  }
  return {
    code: '+92',
    number: trimmed.replace(/\D/g, '').slice(0, 10),
  };
}

export function formatPhoneValue(code, number) {
  const digits = String(number || '').replace(/\D/g, '').slice(0, 10);
  return digits ? `${code} ${digits}` : '';
}

export function isPhoneComplete(raw) {
  const { number } = parsePhoneValue(raw);
  return /^\d{10}$/.test(number);
}

export default function PhoneInput({
  id = 'phone-input',
  value,
  onChange,
  required = false,
}) {
  const { code, number } = parsePhoneValue(value);
  const hasKnownCode = COUNTRY_CODES.some((c) => c.code === code);
  const options = hasKnownCode
    ? COUNTRY_CODES
    : [{ code, label: `Code (${code})` }, ...COUNTRY_CODES];

  const handleCodeChange = (nextCode) => {
    onChange(number ? `${nextCode} ${number}` : nextCode);
  };

  const handleNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    onChange(digits ? `${code} ${digits}` : '');
  };

  const valid = number.length === 10;

  return (
    <div>
      <div style={{ display: 'flex', gap: 10 }}>
        <select
          className="form-control"
          style={{ width: 138, flexShrink: 0, fontWeight: 700 }}
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          aria-label="Country code"
        >
          {options.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>

        <input
          id={id}
          type="tel"
          inputMode="numeric"
          className="form-control"
          value={number}
          onChange={handleNumberChange}
          required={required}
          maxLength={10}
          minLength={required ? 10 : undefined}
          pattern={required || number.length > 0 ? '\\d{10}' : undefined}
          title="Enter exactly 10 digits after the country code"
          placeholder="3001234567 (10 digits)"
        />
      </div>
      <div
        className="text-muted"
        style={{
          fontSize: '0.78rem',
          marginTop: 5,
          color:
            number.length > 0 && !valid
              ? 'var(--danger-text)'
              : valid
                ? 'var(--success-text)'
                : 'var(--muted)',
          fontWeight: number.length > 0 ? 700 : 400,
        }}
      >
        {number.length === 0
          ? 'Select country code and enter 10 digits'
          : valid
            ? `Valid: ${code} ${number} (10/10 digits)`
            : `${number.length}/10 digits — enter exactly 10 digits`}
      </div>
    </div>
  );
}
