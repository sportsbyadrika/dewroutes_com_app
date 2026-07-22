import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';
import { api, apiErrorMessage } from '../api/client';
import { setLanguage, SUPPORTED_LANGUAGES, type AppLanguage } from '../i18n';

export function ProfilePage() {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [language, setLang] = useState<AppLanguage>((user?.preferredLanguage as AppLanguage) ?? 'en');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.patch('/profile/me', { name, email, preferredLanguage: language });
      setUser(res.data.user);
      setLanguage(language);
      setProfileMsg(t('common.save') + ' ✓');
    } catch (err) {
      setProfileErr(apiErrorMessage(err));
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    try {
      await api.post('/profile/change-password', { currentPassword, newPassword });
      setPwMsg(t('auth.passwordChanged'));
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwErr(apiErrorMessage(err));
    }
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        {t('user.profile')}
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
        <Box>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                {t('user.updateProfile')}
              </Typography>
              {profileMsg && <Alert severity="success" sx={{ mb: 2 }}>{profileMsg}</Alert>}
              {profileErr && <Alert severity="error" sx={{ mb: 2 }}>{profileErr}</Alert>}
              <form onSubmit={saveProfile}>
                <Stack spacing={2}>
                  <TextField label={t('common.name')} value={name} onChange={(e) => setName(e.target.value)} fullWidth />
                  <TextField label={t('common.email')} value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
                  <TextField
                    select
                    label={t('user.language')}
                    value={language}
                    onChange={(e) => setLang(e.target.value as AppLanguage)}
                    fullWidth
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <MenuItem key={l} value={l}>
                        {t(`language.${l}`)}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button type="submit" variant="contained">
                    {t('common.save')}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Box>
        <Box>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                {t('user.changePassword')}
              </Typography>
              {pwMsg && <Alert severity="success" sx={{ mb: 2 }}>{pwMsg}</Alert>}
              {pwErr && <Alert severity="error" sx={{ mb: 2 }}>{pwErr}</Alert>}
              <form onSubmit={changePassword}>
                <Stack spacing={2}>
                  <TextField
                    label={t('auth.currentPassword')}
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    fullWidth
                    required
                  />
                  <TextField
                    label={t('auth.newPassword')}
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    fullWidth
                    required
                  />
                  <Button type="submit" variant="contained">
                    {t('common.save')}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
