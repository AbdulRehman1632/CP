import { useEffect, useState } from 'react';
import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { api, errMsg } from '../api';

const COLOR = { pending: 'warning', approved: 'success', denied: 'default' };
const EMPTY = { name: '', email: '', phone: '', password: '' };

export default function AdminClients() {
  const nav = useNavigate(); const [rows, setRows] = useState([]);
  const [dlg, setDlg] = useState(false); const [f, setF] = useState(EMPTY); const [creds, setCreds] = useState(null);
  const load = () => api.get('/clients').then((r) => setRows(r.data));
  useEffect(() => { load(); }, []);

  const act = async (id, what) => {
    try {
      const { data } = await api.patch(`/clients/${id}/${what}`);
      if (what === 'approve' || what === 'reset-password') setCreds({ email: data.client.email, password: data.tempPassword, emailed: data.emailed });
      else toast.success(what === 'deny' ? 'Access removed.' : 'Done.');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const add = async () => {
    try {
      const { data } = await api.post('/clients', f);
      setDlg(false); setF(EMPTY);
      setCreds({ email: data.client.email, password: data.tempPassword, emailed: data.emailed });
      toast.success('Client added.'); load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Stack spacing={3}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <div><Typography variant="h4">Clients</Typography><Typography color="text.secondary">Approve access requests and open client folders.</Typography></div>
        <Button variant="contained" onClick={() => setDlg(true)}>Add client</Button>
      </Stack>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Phone</TableCell><TableCell>Access</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {rows.map((c) => (
              <TableRow key={c._id} hover>
                <TableCell>{c.name}</TableCell><TableCell>{c.email}</TableCell><TableCell>{c.phone || '–'}</TableCell>
                <TableCell><Chip size="small" color={COLOR[c.status]} label={c.status[0].toUpperCase() + c.status.slice(1)} /></TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  {c.status !== 'approved' && <Button size="small" onClick={() => act(c._id, 'approve')}>Approve</Button>}
                  {c.status === 'approved' && <Button size="small" onClick={() => nav(`/admin/clients/${c._id}`)}>Open folder</Button>}
                  {c.status === 'approved' && <Button size="small" onClick={() => act(c._id, 'reset-password')}>Reset password</Button>}
                  {c.status !== 'denied' && <Button size="small" color="error" onClick={() => act(c._id, 'deny')}>{c.status === 'approved' ? 'Revoke' : 'Deny'}</Button>}
                </TableCell>
              </TableRow>))}
            {!rows.length && <TableRow><TableCell colSpan={5} align="center" sx={{ py: 5, color: 'text.secondary' }}>No clients yet. Add one, or wait for an access request.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={dlg} onClose={() => setDlg(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add client</DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <TextField label="Full name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <TextField label="Email" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <TextField label="Phone" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <TextField label="Password (optional)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })}
            helperText="Leave empty to generate one. The client changes it on first login." />
        </Stack></DialogContent>
        <DialogActions><Button onClick={() => setDlg(false)}>Cancel</Button><Button variant="contained" onClick={add}>Add client</Button></DialogActions>
      </Dialog>

      <Dialog open={!!creds} onClose={() => setCreds(null)} fullWidth maxWidth="xs">
        <DialogTitle>Client login details</DialogTitle>
        <DialogContent>
          <Alert severity={creds?.emailed ? 'success' : 'warning'} sx={{ mb: 2 }}>
            {creds?.emailed ? 'These details were also emailed to the client.' : 'Email could not be sent. Share these details with the client yourself.'}
          </Alert>
          <Typography>Email: <b>{creds?.email}</b></Typography>
          <Typography>Temporary password: <b>{creds?.password}</b></Typography>
          <Typography variant="caption" color="text.secondary">This password is shown only once. The client must choose a new one at first login.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { navigator.clipboard.writeText(`Email: ${creds.email}\nPassword: ${creds.password}`); toast.info('Copied to clipboard.'); }}>Copy</Button>
          <Button variant="contained" onClick={() => setCreds(null)}>Done</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
