import { useEffect, useState } from 'react';
import axios from 'axios';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  Chip,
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
import { produtoService } from '../services/api';
import type { Produto } from '../types';

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const initialForm = {
  nome: '',
  preco: '',
  quantidadeEstoque: '',
};

export function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const feedback = useFeedback();

  useEffect(() => {
    carregarProdutos();
  }, []);

  async function carregarProdutos() {
    try {
      setLoading(true);
      const data = await produtoService.listar();
      setProdutos(data);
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
      await produtoService.salvar({
        nome: form.nome,
        preco: Number(form.preco),
        quantidadeEstoque: Number(form.quantidadeEstoque),
      });
      setForm(initialForm);
      feedback.showSuccess('Produto salvo com sucesso');
      await carregarProdutos();
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await produtoService.excluir(id);
      feedback.showSuccess('Produto removido');
      await carregarProdutos();
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Produtos e estoque
        </Typography>
        <Typography color="text.secondary">
          Controle simples dos itens disponíveis para venda.
        </Typography>
      </Box>

      <PageCard title="Novo produto">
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
              label="Preço"
              type="number"
              value={form.preco}
              onChange={(event) => setForm((prev) => ({ ...prev, preco: event.target.value }))}
              required
            />
            <TextField
              fullWidth
              label="Estoque"
              type="number"
              value={form.quantidadeEstoque}
              onChange={(event) => setForm((prev) => ({ ...prev, quantidadeEstoque: event.target.value }))}
              required
            />
            <Button type="submit" variant="contained" disabled={saving} sx={{ minWidth: 140 }}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </Stack>
        </Box>
      </PageCard>

      <PageCard title="Lista de produtos" subtitle={`${produtos.length} item(ns)`}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell>Preço</TableCell>
                <TableCell>Estoque</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {produtos.map((produto) => (
                <TableRow key={produto.id} hover>
                  <TableCell>{produto.nome}</TableCell>
                  <TableCell>{money.format(produto.preco)}</TableCell>
                  <TableCell>
                    <Chip
                      label={`${produto.quantidadeEstoque} un.`}
                      color={produto.quantidadeEstoque > 0 ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton color="error" onClick={() => handleDelete(produto.id)}>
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
