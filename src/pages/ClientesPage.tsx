import { useEffect, useState } from 'react';
import axios from 'axios';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { FeedbackSnackbar } from '../components/FeedbackSnackbar';
import { PageCard } from '../components/PageCard';
import { useFeedback } from '../hooks/useFeedback';
import { clienteService } from '../services/api';
import type { Cliente } from '../types';

const initialForm = {
  nome: '',
  email: '',
  telefone: '',
};

export function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const feedback = useFeedback();

  useEffect(() => {
    carregarClientes();
  }, []);

  async function carregarClientes() {
    try {
      setLoading(true);
      const data = await clienteService.listar();
      setClientes(data);
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      setSaving(true);
      await clienteService.salvar(form);
      setForm(initialForm);
      feedback.showSuccess('Cliente salvo com sucesso');
      await carregarClientes();
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await clienteService.excluir(id);
      feedback.showSuccess('Cliente removido');
      await carregarClientes();
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Clientes
        </Typography>
        <Typography color="text.secondary">
          Cadastro rápido e visualização da base atual.
        </Typography>
      </Box>

      <PageCard title="Novo cliente">
        <Box component="form" onSubmit={handleSubmit}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              fullWidth
              label="Nome"
              value={form.nome}
              onChange={(event) => setForm((prev) => ({ ...prev, nome: event.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Telefone"
              value={form.telefone}
              onChange={(event) => setForm((prev) => ({ ...prev, telefone: event.target.value }))}
              required
            />
            <Button type="submit" variant="contained" disabled={saving} sx={{ minWidth: 140 }}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </Stack>
        </Box>
      </PageCard>

      <PageCard title="Lista de clientes" subtitle={`${clientes.length} registro(s)`}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {clientes.map((cliente) => (
                <TableRow key={cliente.id} hover>
                  <TableCell>{cliente.nome}</TableCell>
                  <TableCell>{cliente.email}</TableCell>
                  <TableCell>{cliente.telefone}</TableCell>
                  <TableCell align="right">
                    <IconButton color="error" onClick={() => handleDelete(cliente.id)}>
                      <DeleteOutlineIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </PageCard>

      <FeedbackSnackbar
        open={feedback.open}
        message={feedback.message}
        severity={feedback.severity}
        onClose={feedback.close}
      />
    </Stack>
  );
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || 'Não foi possível concluir a operação';
  }

  return 'Não foi possível concluir a operação';
}
