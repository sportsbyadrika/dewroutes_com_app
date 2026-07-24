import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/AuthContext';

/** Placeholder dashboard — role-aware KPIs land in Batch 10. */
export function DashboardPage() {
  const { t } = useTranslation();
  const { user, institution } = useAuth();
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {t('shell.welcome')}
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        {t('shell.welcomeSub')}
      </Typography>
      <Card sx={{ mt: 3, maxWidth: 520 }}>
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            {t('user.profile')}
          </Typography>
          <Typography variant="h6">{user?.name}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
            <Chip size="small" label={user?.role} color="primary" variant="outlined" />
            {institution && <Chip size="small" label={institution.name} />}
            {institution && <Chip size="small" label={institution.status} color="success" variant="outlined" />}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
