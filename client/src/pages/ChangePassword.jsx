import { useState } from 'react';
import { Button, Stack, TextField } from '@mui/material';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../AuthContext';
import { errMsg } from '../api';

export default function ChangePassword() {
  const { user, changePassword } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ cur: '', next: '' });
  if (!user) return <Navigate to="/login" replace />;
  const submit = async (e) => {
    e.preventDefault();
    try { await changePassword(f.cur, f.next); toast.success('Password updated.'); nav('/'); } catch (x) { toast.error(errMsg(x)); }
  };
  return (
    <AuthShell title="Choose a new password" subtitle="Replace the temporary password from your email.">
      <form onSubmit={submit}><Stack spacing={2}>
        <TextField label="Temporary password" type="password" required value={f.cur} onChange={(e) => setF({ ...f, cur: e.target.value })} />
        <TextField label="New password" type="password" required helperText="At least 10 characters, with letters and numbers." value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
        <Button type="submit" variant="contained" size="large">Save password</Button>
      </Stack></form>
    </AuthShell>
  );
}
