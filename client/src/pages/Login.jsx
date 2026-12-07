import { useState } from 'react';
import { Button, Stack, TextField, Link as MLink } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function Login() {
  const { login } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const u = await login(f.email, f.password); nav(u.mustChangePassword ? '/change-password' : '/'); }
    catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); }
  };
  return (
    <AuthShell title="Sign in" subtitle="Access your tax folder and messages.">
      <form onSubmit={submit}><Stack spacing={2}>
        <TextField label="Email" type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <TextField label="Password" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <Button type="submit" variant="contained" size="large" disabled={busy}>Sign in</Button>
        <MLink component={Link} to="/request-access" textAlign="center">Don’t have access? Request it</MLink>
      </Stack></form>
    </AuthShell>
  );
}
