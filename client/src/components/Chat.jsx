import { useEffect, useRef, useState } from 'react';
import { Box, IconButton, Paper, Stack, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { toast } from 'react-toastify';
import { api, errMsg, getSocket } from '../api';

export default function Chat({ clientId, admin }) {
  const [msgs, setMsgs] = useState([]); const [text, setText] = useState('');
  const end = useRef();
  const me = admin ? 'admin' : 'client';
  const add = (m) => setMsgs((p) => (p.some((x) => x._id === m._id) ? p : [...p, m]));

  useEffect(() => {
    if (admin && !clientId) return;
    let live = true; setMsgs([]);
    const load = () => api.get('/messages', { params: { clientId } })
      .then((r) => live && setMsgs(r.data))
      .catch((e) => live && toast.error(`Could not load messages: ${errMsg(e)}`));
    load();

    const s = getSocket();
    const onMsg = (m) => {
      if (clientId && String(m.client) !== String(clientId)) return;
      add(m);
      if (m.sender !== me) api.get('/messages', { params: { clientId } }).catch(() => {}); // marks as read
    };
    const onBroadcast = (list) => { const m = list.find((x) => String(x.client) === String(clientId)); if (m) add(m); };
    s.on('message', onMsg);
    s.on('broadcast', onBroadcast);
    s.on('connect', load); // after (re)connecting, fetch anything missed
    s.on('connect_error', (e) => console.error('Socket error:', e.message));
    return () => { live = false; s.off('message', onMsg); s.off('broadcast', onBroadcast); s.off('connect', load); };
  }, [clientId]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async (e) => {
    e.preventDefault();
    const t = text.trim(); if (!t || (admin && !clientId)) return;
    try {
      const { data } = await api.post('/messages', { text: t, clientId });
      add(data); setText('');           // show it immediately; the socket echo is de-duplicated
    } catch (x) { toast.error(`Message not sent: ${errMsg(x)}`); }
  };

  return (
    <Paper sx={{ display: 'flex', flexDirection: 'column', height: { xs: 480, md: 560 } }}>
      <Stack spacing={1} sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        {!msgs.length && <Typography color="text.secondary" sx={{ m: 'auto' }}>No messages yet. {admin ? 'Say hello to your client.' : 'Ask your preparer anything.'}</Typography>}
        {msgs.map((m) => (
          <Box key={m._id} sx={{ alignSelf: m.sender === me ? 'flex-end' : 'flex-start', maxWidth: '78%' }}>
            <Box sx={{ px: 1.5, py: 1, borderRadius: 2, bgcolor: m.sender === me ? 'primary.main' : '#EEF1EF', color: m.sender === me ? '#fff' : 'text.primary', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{m.text}</Box>
            <Typography variant="caption" color="text.secondary">{m.broadcast ? 'Announcement · ' : ''}{new Date(m.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</Typography>
          </Box>))}
        <div ref={end} />
      </Stack>
      <Box component="form" onSubmit={send} sx={{ display: 'flex', gap: 1, p: 1.5, borderTop: '1px solid #DDE3E0' }}>
        <TextField fullWidth size="small" placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 4000 }} />
        <IconButton type="submit" color="primary" aria-label="Send message"><SendIcon /></IconButton>
      </Box>
    </Paper>
  );
}
