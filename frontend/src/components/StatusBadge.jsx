import {
  Clock,
  Loader as SpinnerIcon,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Ban,
} from 'lucide-react';

const STATUS_MAP = {
  Pending: { variant: 'warn', icon: Clock, label: 'Pending' },
  Processing: { variant: 'info', icon: SpinnerIcon, label: 'Processing' },
  Shipped: { variant: 'info', icon: Truck, label: 'Shipped' },
  Delivered: { variant: 'success', icon: CheckCircle2, label: 'Delivered' },
  Cancelled: { variant: 'danger', icon: XCircle, label: 'Cancelled' },
  'In Stock': { variant: 'success', icon: CheckCircle2, label: 'In Stock' },
  'Low Stock': { variant: 'warn', icon: AlertTriangle, label: 'Low Stock' },
  'Out of Stock': { variant: 'danger', icon: XCircle, label: 'Out of Stock' },
  Active: { variant: 'success', icon: ShieldCheck, label: 'Active' },
  Deactivated: { variant: 'danger', icon: Ban, label: 'Deactivated' },
  Verified: { variant: 'success', icon: CheckCircle2, label: 'Verified' },
  Unverified: { variant: 'warn', icon: Clock, label: 'Unverified' },
};

export default function StatusBadge({ status, label }) {
  const cfg = STATUS_MAP[status] || {
    variant: 'neutral',
    icon: Clock,
    label: status,
  };
  const Icon = cfg.icon;
  return (
    <span className={`status-badge status-badge--${cfg.variant}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{label || cfg.label}</span>
    </span>
  );
}
