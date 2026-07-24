import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useAuth } from '../auth/AuthContext';
import { apiErrorMessage } from '../api/client';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(mobile, password);
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err, t('auth.invalidCredentials')));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background:
          'radial-gradient(1100px 500px at 78% -8%,rgba(22,163,74,.12),transparent 60%),radial-gradient(900px 500px at 8% 12%,rgba(15,118,110,.10),transparent 55%),#f5f9f8',
        p: 2,
      }}
    >
      <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
        <LanguageSwitcher />
      </Box>
      <Card sx={{ maxWidth: 420, width: '100%', boxShadow: '0 30px 60px -20px rgba(13,27,42,.28)' }}>
        <CardContent sx={{ p: 4 }}>
          <Stack alignItems="center" spacing={2} mb={3}>
            <Logo />
            <Typography variant="h5">{t('auth.signInTitle')}</Typography>
          </Stack>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <form onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField
                label={t('auth.mobile')}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                autoComplete="username"
                fullWidth
                required
              />
              <TextField
                label={t('auth.password')}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                fullWidth
                required
              />
              <Button type="submit" variant="contained" size="large" disabled={busy} fullWidth>
                {t('auth.signIn')}
              </Button>
              <Link
                component="button"
                type="button"
                underline="hover"
                onClick={() => navigate('/forgot-password')}
                sx={{ alignSelf: 'center' }}
              >
                {t('auth.forgotPassword')}
              </Link>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
