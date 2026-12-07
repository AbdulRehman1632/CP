import { useEffect, useState } from 'react';
import { Badge, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItemButton, ListItemText, Paper, Stack, TextField, Typography } from '@mui/material';
import CampaignIcon from '@mui/icons-material/CampaignOutlined';
import Chat from '../components/Chat';
import { toast } from 'react-toastify';
import { api, errMsg, getSocket } from '../api';

export default function AdminMessages() {
  const [threads, setThreads] = useState([]); const [sel, setSel] = useState(null);
  const [bc, setBc] = useState(false); const [text, setText] = useState('');
  const load = () => api.get('/messages/threads').then((r) => setThreads(r.data));
  useEffect(() => {
    load(); const s = getSocket();
    s.on('message', load); s.on('broadcast', load);
    return () => { s.off('message', load); s.off('broadcast', load); };
  }, []);
  useEffect(() => { if (sel) setTimeout(load, 400); }, [sel]);

  const send = async () => {
    try {
      const { data } = await api.post('/messages/broadcast', { text });
      setBc(false); setText(''); toast.success(`Announcement sent to ${data.sent} client${data.sent === 1 ? '' : 's'}.`);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <div><Typography variant="h4" sx={{ mb: 0.5 }}>Messages</Typography>
          <Typography color="text.secondary">New messages from clients appear here instantly.</Typography></div>
        <Button variant="contained" startIcon={<CampaignIcon />} onClick={() => setBc(true)}>New announcement</Button>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '300px 1fr' }, gap: 2 }}>
        <Paper sx={{ maxHeight: 560, overflowY: 'auto' }}>
          <List disablePadding>
            {threads.map((t) => (
              <ListItemButton key={t._id} selected={sel === t._id} onClick={() => setSel(t._id)}>
                <ListItemText primary={t.name} secondary={t.last ? new Date(t.last).toLocaleDateString() : 'No messages yet'} />
                <Badge color="secondary" badgeContent={t.unread} />
              </ListItemButton>))}
            {!threads.length && <Typography sx={{ p: 3 }} color="text.secondary">Approved clients will appear here.</Typography>}
          </List>
        </Paper>
        {sel ? <Chat key={sel} clientId={sel} admin /> : <Paper sx={{ display: 'grid', placeItems: 'center', minHeight: 300, color: 'text.secondary' }}>Select a client to read the conversation.</Paper>}
      </Box>

      <Dialog open={bc} onClose={() => setBc(false)} fullWidth maxWidth="sm">
        <DialogTitle>New announcement</DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">This message goes to all {threads.length} approved client{threads.length === 1 ? '' : 's'}. It appears in each client’s own chat, marked as an announcement.</Typography>
          <TextField multiline minRows={4} autoFocus label="Message" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 4000 }} />
        </Stack></DialogContent>
        <DialogActions>
          <Button onClick={() => setBc(false)}>Cancel</Button>
          <Button variant="contained" disabled={!text.trim()} onClick={send}>Send to all clients</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
