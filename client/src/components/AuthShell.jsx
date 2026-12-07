import { Box, Paper, Typography } from '@mui/material';
export default function AuthShell({ title, subtitle, children }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, bgcolor: 'primary.main' }}>
      <Box sx={{ width: '100%', maxWidth: 420 }}>
        <Typography variant="h4" sx={{ color: '#fff', mb: 3, textAlign: 'center' }}>Tax Magic</Typography>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h5">{title}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3, mt: 0.5 }}>{subtitle}</Typography>
          {children}
        </Paper>
      </Box>
    </Box>
  );
}
