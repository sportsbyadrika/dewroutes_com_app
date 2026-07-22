import { Button } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';

interface NavItem {
  to: string;
  labelKey: string;
  roles: string[];
}

const ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.dashboard', roles: ['institution_admin', 'staff', 'delivery_partner'] },
  { to: '/institutions', labelKey: 'nav.institutions', roles: ['super_admin'] },
  { to: '/leads', labelKey: 'nav.leads', roles: ['super_admin'] },
];

export function NavLinks() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (!user) return null;
  const items = ITEMS.filter((i) => i.roles.includes(user.role));
  return (
    <>
      {items.map((i) => (
        <Button
          key={i.to}
          color={pathname === i.to ? 'primary' : 'inherit'}
          onClick={() => navigate(i.to)}
          sx={{ fontWeight: pathname === i.to ? 700 : 500 }}
        >
          {t(i.labelKey)}
        </Button>
      ))}
    </>
  );
}
