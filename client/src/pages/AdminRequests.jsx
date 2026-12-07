import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import { api, errMsg, getSocket } from '../api';

export default function AdminRequests() {
  const [rows, setRows] = useState([]); const [tab, setTab] = useState(0); const [creds, setCreds] = useState(null);
  const load = () => api.get('/clients').then((r) => setRows(r.data.filter((c) => c.status !== 'approved')));
  useEffect(() => { load(); const s = getSocket(); s.on('requests-changed', load); return () => s.off('requests-changed', load); }, []);

  const pending = rows.filter((c) => c.status === 'pending');
  const denied = rows.filter((c) => c.status === 'denied');
  const list = tab === 0 ? pending : denied;

  const act = async (id, what) => {
    try {
      const { data } = await api.patch(`/clients/${id}/${what}`);
      if (what === 'approve') setCreds({ email: data.client.email, password: data.tempPassword, emailed: data.emailed });
      else toast.success('Request denied.');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Stack spacing={3}>
      <div><Typography variant="h4">Access requests</Typography>
        <Typography color="text.secondary">People who asked for portal access. Approve to email their login details.</Typography></div>
      <Tabs value={tab} onChange={(e, v) => setTab(v)}>
        <Tab label={<Badge color="secondary" badgeContent={pending.length} sx={{ '& .MuiBadge-badge': { right: -14 } }}>Pending</Badge>} />
        <Tab label="Denied" />
      </Tabs>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Phone</TableCell><TableCell>Requested</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {list.map((c) => (
              <TableRow key={c._id} hover>
                <TableCell>{c.name}</TableCell><TableCell>{c.email}</TableCell><TableCell>{c.phone || '–'}</TableCell>
                <TableCell>{new Date(c.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Button size="small" variant="contained" onClick={() => act(c._id, 'approve')}>Approve</Button>
                  {c.status === 'pending' && <Button size="small" color="error" sx={{ ml: 1 }} onClick={() => act(c._id, 'deny')}>Deny</Button>}
                </TableCell>
              </TableRow>))}
            {!list.length && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary' }}>{tab === 0 ? 'No pending requests. You’re all caught up.' : 'No denied requests.'}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
      <Dialog open={!!creds} onClose={() => setCreds(null)} fullWidth maxWidth="xs">
        <DialogTitle>Client login details</DialogTitle>
        <DialogContent>
          <Alert severity={creds?.emailed ? 'success' : 'warning'} sx={{ mb: 2 }}>
            {creds?.emailed ? 'These details were also emailed to the client.' : 'Email could not be sent. Share these details with the client yourself.'}
          </Alert>
          <Typography>Email: <b>{creds?.email}</b></Typography>
          <Typography>Temporary password: <b>{creds?.password}</b></Typography>
          <Typography variant="caption" color="text.secondary">Shown only once. The client chooses a new password at first login.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { navigator.clipboard.writeText(`Email: ${creds.email}\nPassword: ${creds.password}`); toast.info('Copied to clipboard.'); }}>Copy</Button>
          <Button variant="contained" onClick={() => setCreds(null)}>Done</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
