import { createTheme } from '@mui/material/styles';
export default createTheme({
  palette: {
    primary: { main: '#14372B' }, secondary: { main: '#A9772A' },
    background: { default: '#F3F5F4', paper: '#FFFFFF' }, text: { primary: '#17211D', secondary: '#55625C' },
    success: { main: '#2E7D4F' }, warning: { main: '#B26A00' },
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Public Sans", system-ui, sans-serif',
    h4: { fontFamily: 'Newsreader, serif', fontWeight: 600 }, h5: { fontFamily: 'Newsreader, serif', fontWeight: 600 },
    h6: { fontFamily: 'Newsreader, serif', fontWeight: 600 }, button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #DDE3E0' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600, color: '#55625C' } } },
  },
});
