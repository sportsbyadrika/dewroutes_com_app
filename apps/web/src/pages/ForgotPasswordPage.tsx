import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { api, apiErrorMessage } from '../api/client';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [stage, setStage] = useState<'request' | 'reset' | 'done'>('request');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { mobile });
      setInfo(t('auth.resetSent'));
      // In dev the API returns a devToken to let you complete the flow.
      if (res.data.devToken) setToken(res.data.devToken);
      setStage('reset');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  async function doReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setStage('done');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default', p: 2 }}>
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <CardContent sx={{ p: 4 }}>
          <Stack alignItems="center" spacing={2} mb={3}>
            <Logo />
            <Typography variant="h5">{t('auth.resetTitle')}</Typography>
          </Stack>
          {info && <Alert severity="info" sx={{ mb: 2 }}>{info}</Alert>}
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {stage === 'request' && (
            <form onSubmit={requestReset}>
              <Stack spacing={2}>
                <TextField label={t('auth.mobile')} value={mobile} onChange={(e) => setMobile(e.target.value)} fullWidth required />
                <Button type="submit" variant="contained" fullWidth>
                  {t('common.confirm')}
                </Button>
              </Stack>
            </form>
          )}

          {stage === 'reset' && (
            <form onSubmit={doReset}>
              <Stack spacing={2}>
                <TextField label="Reset token" value={token} onChange={(e) => setToken(e.target.value)} fullWidth required />
                <TextField
                  label={t('auth.newPassword')}
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  fullWidth
                  required
                />
                <Button type="submit" variant="contained" fullWidth>
                  {t('common.save')}
                </Button>
              </Stack>
            </form>
          )}

          {stage === 'done' && (
            <Stack spacing={2}>
              <Alert severity="success">{t('auth.passwordChanged')}</Alert>
              <Button variant="contained" onClick={() => navigate('/login')} fullWidth>
                {t('auth.signIn')}
              </Button>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
