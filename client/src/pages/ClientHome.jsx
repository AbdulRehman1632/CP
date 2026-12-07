import { useState } from 'react';
import { Stack, Tab, Tabs, Typography } from '@mui/material';
import Documents from '../components/Documents';
import Chat from '../components/Chat';
import { useAuth } from '../AuthContext';

export default function ClientHome() {
  const { user } = useAuth(); const [tab, setTab] = useState(0);
  return (
    <Stack spacing={3}>
      <div><Typography variant="h4">Welcome, {user.name.split(' ')[0]}</Typography>
        <Typography color="text.secondary">Upload your tax documents to your private folder and message your preparer.</Typography></div>
      <Tabs value={tab} onChange={(e, v) => setTab(v)}><Tab label="My documents" /><Tab label="Messages" /></Tabs>
      {tab === 0 ? <Documents /> : <Chat />}
    </Stack>
  );
}
