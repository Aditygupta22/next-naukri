import { resolveAssetUrl } from '@/utils/assets';
import styles from './CompanyAvatar.module.scss';

const palette = ['#2563EB', '#7C3AED', '#059669', '#D97706', '#DB2777', '#0891B2'];

export default function CompanyAvatar({ name = 'Company', logoUrl, size = 'md' }) {
  const resolvedLogoUrl = resolveAssetUrl(logoUrl);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const tone = palette[(name.charCodeAt(0) || 0) % palette.length];

  return (
    <div
      className={`${styles.avatar} ${size === 'sm' ? styles.sm : ''} ${size === 'lg' ? styles.lg : ''}`}
      style={resolvedLogoUrl ? undefined : { background: `${tone}18`, color: tone }}
    >
      {resolvedLogoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={resolvedLogoUrl} alt={name} />
      ) : (
        initials || 'NN'
      )}
    </div>
  );
}
