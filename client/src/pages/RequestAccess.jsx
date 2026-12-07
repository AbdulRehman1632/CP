import { useState } from 'react';
import { Alert, Button, Stack, TextField, Link as MLink } from '@mui/material';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import AuthShell from '../components/AuthShell';
import { api, errMsg } from '../api';

export default function RequestAccess() {
  const [f, setF] = useState({ name: '', email: '', phone: '' }); const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { const m = (await api.post('/auth/request-access', f)).data.message; setMsg(m); toast.success('Request sent.'); }
    catch (x) { toast.error(errMsg(x)); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <AuthShell title="Request portal access" subtitle="We review every request. Approved clients get login details by email.">
      {msg ? <Stack spacing={2}><Alert severity="success">{msg}</Alert><MLink component={Link} to="/login">Back to sign in</MLink></Stack> :
        <form onSubmit={submit}><Stack spacing={2}>
          <TextField label="Full name" required value={f.name} onChange={set('name')} />
          <TextField label="Email" type="email" required value={f.email} onChange={set('email')} />
          <TextField label="Phone (optional)" value={f.phone} onChange={set('phone')} />
          <Button type="submit" variant="contained" size="large">Send request</Button>
          <MLink component={Link} to="/login" textAlign="center">I already have an account</MLink>
        </Stack></form>}
    </AuthShell>
  );
}
