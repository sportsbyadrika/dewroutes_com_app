import { Box, Card, CardContent, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AppLayout } from './components/AppLayout';

export function App() {
  const { t } = useTranslation();
  return (
    <AppLayout userInitials="DR">
      <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
        <Card sx={{ maxWidth: 560, width: '100%', boxShadow: '0 10px 30px -12px rgba(13,27,42,.22)' }}>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h4" gutterBottom>
              {t('shell.welcome')}
            </Typography>
            <Typography color="text.secondary">{t('shell.welcomeSub')}</Typography>
          </CardContent>
        </Card>
      </Box>
    </AppLayout>
  );
}
