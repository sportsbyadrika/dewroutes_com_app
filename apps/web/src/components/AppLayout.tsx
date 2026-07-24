import { useState, type ReactNode } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Container,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Toolbar,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import LockResetIcon from '@mui/icons-material/LockReset';
import LogoutIcon from '@mui/icons-material/Logout';
import { useTranslation } from 'react-i18next';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';

interface AppLayoutProps {
  children: ReactNode;
  userInitials?: string;
  onProfile?: () => void;
  onChangePassword?: () => void;
  onSignOut?: () => void;
  nav?: ReactNode;
}

/** Top navbar layout: logo-left, primary nav, language switcher, user avatar menu. */
export function AppLayout({
  children,
  userInitials = 'DR',
  onProfile,
  onChangePassword,
  onSignOut,
  nav,
}: AppLayoutProps) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky">
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2 }}>
            <Logo />
            <Box sx={{ flexGrow: 1, display: 'flex', gap: 1, ml: 3 }}>{nav}</Box>
            <LanguageSwitcher />
            <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="User menu">
              <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 14 }}>
                {userInitials}
              </Avatar>
            </IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
              <MenuItem
                onClick={() => {
                  setAnchor(null);
                  onProfile?.();
                }}
              >
                <ListItemIcon>
                  <PersonIcon fontSize="small" />
                </ListItemIcon>
                {t('user.updateProfile')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setAnchor(null);
                  onChangePassword?.();
                }}
              >
                <ListItemIcon>
                  <LockResetIcon fontSize="small" />
                </ListItemIcon>
                {t('user.changePassword')}
              </MenuItem>
              <Divider />
              <MenuItem
                onClick={() => {
                  setAnchor(null);
                  onSignOut?.();
                }}
              >
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                {t('nav.signOut')}
              </MenuItem>
            </Menu>
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  );
}
