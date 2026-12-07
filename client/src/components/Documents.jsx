import { useEffect, useRef, useState } from 'react';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import UploadIcon from '@mui/icons-material/UploadFileOutlined';
import DownloadIcon from '@mui/icons-material/DownloadOutlined';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import CheckIcon from '@mui/icons-material/CheckCircleOutline';
import FlagIcon from '@mui/icons-material/OutlinedFlag';
import EditIcon from '@mui/icons-material/EditOutlined';
import { toast } from 'react-toastify';
import ConfirmDialog from './ConfirmDialog';
import { api, errMsg } from '../api';

const CATS = ['W-2', '1099', 'ID', 'Deductions', 'Prior return', 'Other'];
const COLOR = { uploaded: 'default', reviewed: 'success', 'needs-attention': 'warning' };
const LABEL = { uploaded: 'Uploaded', reviewed: 'Reviewed', 'needs-attention': 'Needs attention' };
const size = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

export default function Documents({ clientId, admin }) {
  const [docs, setDocs] = useState([]); const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState('W-2'); const [taxYear, setTaxYear] = useState(new Date().getFullYear() - 1);
  const [edit, setEdit] = useState(null);       // { doc, category, taxYear }
  const [del, setDel] = useState(null);         // doc waiting for delete confirmation
  const input = useRef();
  const load = () => api.get('/documents', { params: { clientId } }).then((r) => setDocs(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, [clientId]);

  const upload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('file', file); fd.append('category', category); fd.append('taxYear', taxYear);
    if (clientId) fd.append('clientId', clientId);
    setBusy(true);
    try { await api.post('/documents', fd); await load(); toast.success('Document uploaded.'); }
    catch (x) { toast.error(errMsg(x)); } finally { setBusy(false); input.current.value = ''; }
  };
  const open = async (d) => { try { window.open((await api.get(`/documents/${d._id}/url`)).data.url, '_blank', 'noopener'); } catch (x) { toast.error(errMsg(x)); } };
  const review = async (d, status) => {
    try { await api.patch(`/documents/${d._id}/review`, { status }); load(); toast.success(status === 'reviewed' ? 'Marked as reviewed.' : 'Flagged as needs attention.'); }
    catch (x) { toast.error(errMsg(x)); }
  };
  const saveType = async () => {
    try {
      await api.patch(`/documents/${edit.doc._id}/type`, { category: edit.category, taxYear: edit.taxYear });
      setEdit(null); load(); toast.success('Document type updated.');
    } catch (x) { toast.error(errMsg(x)); }
  };
  const remove = async () => {
    const d = del; setDel(null);
    try { await api.delete(`/documents/${d._id}`); load(); toast.success('Document removed.'); } catch (x) { toast.error(errMsg(x)); }
  };

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField select size="small" label="Document type" value={category} onChange={(e) => setCategory(e.target.value)} sx={{ minWidth: 170 }}>
            {CATS.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField size="small" label="Tax year" type="number" value={taxYear} onChange={(e) => setTaxYear(e.target.value)} sx={{ width: 120 }} />
          <Button variant="contained" startIcon={<UploadIcon />} disabled={busy} onClick={() => input.current.click()}>{busy ? 'Uploading…' : 'Upload document'}</Button>
          <input ref={input} type="file" hidden onChange={upload} accept=".pdf,.jpg,.jpeg,.png,.csv,.docx,.xlsx" />
          <Typography variant="caption" color="text.secondary">PDF, image, Word, Excel or CSV. Up to 10 MB.</Typography>
        </Stack>
      </Paper>
      <Paper sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Type</TableCell><TableCell>Year</TableCell><TableCell>Size</TableCell><TableCell>Status</TableCell><TableCell>Uploaded</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
          <TableBody>
            {docs.map((d) => (
              <TableRow key={d._id} hover>
                <TableCell sx={{ maxWidth: 260, wordBreak: 'break-word' }}>{d.name}</TableCell><TableCell>{d.category}</TableCell><TableCell>{d.taxYear || '–'}</TableCell>
                <TableCell>{size(d.bytes)}</TableCell><TableCell><Chip size="small" color={COLOR[d.status]} label={LABEL[d.status]} /></TableCell>
                <TableCell>{new Date(d.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  <Tooltip title="Download"><IconButton aria-label="Download" onClick={() => open(d)}><DownloadIcon /></IconButton></Tooltip>
                  {admin && <Tooltip title="Fix document type"><IconButton aria-label="Fix document type" onClick={() => setEdit({ doc: d, category: d.category, taxYear: d.taxYear || '' })}><EditIcon /></IconButton></Tooltip>}
                  {admin && <Tooltip title="Mark reviewed"><IconButton aria-label="Mark reviewed" onClick={() => review(d, 'reviewed')}><CheckIcon /></IconButton></Tooltip>}
                  {admin && <Tooltip title="Needs attention"><IconButton aria-label="Flag as needs attention" onClick={() => review(d, 'needs-attention')}><FlagIcon /></IconButton></Tooltip>}
                  {(admin || d.status === 'uploaded') && <Tooltip title="Remove"><IconButton aria-label="Remove" onClick={() => setDel(d)}><DeleteIcon /></IconButton></Tooltip>}
                </TableCell>
              </TableRow>))}
            {!docs.length && <TableRow><TableCell colSpan={7}><Box py={4} textAlign="center" color="text.secondary">No documents yet. Upload your first tax document above.</Box></TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>

      <Dialog open={!!edit} onClose={() => setEdit(null)} fullWidth maxWidth="xs">
        <DialogTitle>Fix document type</DialogTitle>
        <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-word' }}>{edit?.doc.name}</Typography>
          <TextField select label="Document type" value={edit?.category || ''} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>
            {CATS.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField>
          <TextField label="Tax year" type="number" value={edit?.taxYear ?? ''} onChange={(e) => setEdit({ ...edit, taxYear: e.target.value })} />
        </Stack></DialogContent>
        <DialogActions><Button onClick={() => setEdit(null)}>Cancel</Button><Button variant="contained" onClick={saveType}>Save</Button></DialogActions>
      </Dialog>

      <ConfirmDialog open={!!del} title="Remove document?" text={`“${del?.name}” will be permanently deleted.`} confirmLabel="Remove" onConfirm={remove} onClose={() => setDel(null)} />
    </Stack>
  );
}
