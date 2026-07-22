import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api, apiErrorMessage } from '../../api/client';

interface SaaS {
  effective: 'active' | 'grace' | 'expired';
  daysRemaining: number | null;
}
interface Institution {
  hashId: string;
  name: string;
  plan: string;
  validTo: string | null;
  saas: SaaS;
}

function StatusChip({ saas }: { saas: SaaS }) {
  const { t } = useTranslation();
  const map = {
    active: { color: 'success' as const, label: t('institutions.active') },
    grace: { color: 'warning' as const, label: t('institutions.grace') },
    expired: { color: 'error' as const, label: t('institutions.expired') },
  };
  const c = map[saas.effective];
  return <Chip size="small" color={c.color} variant="outlined" label={c.label} />;
}

export function InstitutionsPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', adminName: '', adminMobile: '' });
  const [tempPassword, setTempPassword] = useState('');
  const [error, setError] = useState('');

  const { data } = useQuery({
    queryKey: ['institutions'],
    queryFn: async () => (await api.get('/institutions?pageSize=100')).data.data as Institution[],
  });

  const createMut = useMutation({
    mutationFn: async () => (await api.post('/institutions', form)).data,
    onSuccess: (res) => {
      setTempPassword(res.adminTempPassword ?? '');
      setForm({ name: '', adminName: '', adminMobile: '' });
      void qc.invalidateQueries({ queryKey: ['institutions'] });
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">{t('institutions.title')}</Typography>
        <Button variant="contained" onClick={() => { setOpen(true); setTempPassword(''); setError(''); }}>
          {t('institutions.new')}
        </Button>
      </Stack>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>{t('common.name')}</TableCell>
            <TableCell>{t('institutions.plan')}</TableCell>
            <TableCell>{t('institutions.validTo')}</TableCell>
            <TableCell>{t('institutions.saasStatus')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {(data ?? []).map((i) => (
            <TableRow key={i.hashId} hover>
              <TableCell>{i.name}</TableCell>
              <TableCell>{i.plan}</TableCell>
              <TableCell>{i.validTo ? new Date(i.validTo).toLocaleDateString() : '—'}</TableCell>
              <TableCell><StatusChip saas={i.saas} /></TableCell>
            </TableRow>
          ))}
          {data && data.length === 0 && (
            <TableRow>
              <TableCell colSpan={4}>
                <Typography color="text.secondary">{t('common.noData')}</Typography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{t('institutions.new')}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {tempPassword ? (
            <Alert severity="success">
              {t('institutions.tempPasswordMsg')}
              <strong>{tempPassword}</strong>
            </Alert>
          ) : (
            <Stack spacing={2} mt={1}>
              <TextField label={t('common.name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <TextField label={t('institutions.adminName')} value={form.adminName} onChange={(e) => setForm({ ...form, adminName: e.target.value })} />
              <TextField label={t('institutions.adminMobile')} value={form.adminMobile} onChange={(e) => setForm({ ...form, adminMobile: e.target.value })} />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{t('common.cancel')}</Button>
          {!tempPassword && (
            <Button variant="contained" onClick={() => createMut.mutate()} disabled={createMut.isPending || !form.name}>
              {t('common.create')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
