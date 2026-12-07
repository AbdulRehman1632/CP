import { useEffect, useState } from 'react';
import { Button, Paper, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Documents from '../components/Documents';
import Chat from '../components/Chat';
import { api, errMsg } from '../api';

export default function AdminClientDetail() {
  const { id } = useParams(); const [c, setC] = useState(null); const [tab, setTab] = useState(0);
  useEffect(() => { api.get(`/clients/${id}`).then((r) => setC(r.data)).catch((e) => toast.error(errMsg(e))); }, [id]);
  if (!c) return null;
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const save = async () => {
    try { await api.patch(`/clients/${id}`, { name: c.name, phone: c.phone, notes: c.notes }); toast.success('Client details saved.'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Stack spacing={3}>
      <div><Typography variant="h4">{c.name}</Typography><Typography color="text.secondary">{c.email}</Typography></div>
      <Tabs value={tab} onChange={(e, v) => setTab(v)}><Tab label="Documents" /><Tab label="Messages" /><Tab label="Details" /></Tabs>
      {tab === 0 && <Documents clientId={id} admin />}
      {tab === 1 && <Chat clientId={id} admin />}
      {tab === 2 && <Paper sx={{ p: 3, maxWidth: 560 }}><Stack spacing={2}>
        <TextField label="Full name" value={c.name} onChange={set('name')} />
        <TextField label="Phone" value={c.phone || ''} onChange={set('phone')} />
        <TextField label="Internal notes" multiline minRows={4} value={c.notes || ''} onChange={set('notes')} helperText="Only admins can see notes." />
        <Button variant="contained" onClick={save} sx={{ alignSelf: 'flex-start' }}>Save changes</Button>
      </Stack></Paper>}
    </Stack>
  );
}
