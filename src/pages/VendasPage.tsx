import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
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
import { clienteService, produtoService, vendaService } from '../services/api';
import type { Cliente, Produto, Venda } from '../types';

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

type CarrinhoItem = {
  produtoId: number;
  nome: string;
  quantidade: number;
  preco: number;
};

export function VendasPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [itens, setItens] = useState<CarrinhoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const feedback = useFeedback();

  useEffect(() => {
    carregarDados();
  }, []);

  const total = useMemo(
    () => itens.reduce((acc, item) => acc + item.preco * item.quantidade, 0),
    [itens],
  );

  async function carregarDados() {
    try {
      setLoading(true);
      const [clientesData, produtosData, vendasData] = await Promise.all([
        clienteService.listar(),
        produtoService.listar(),
        vendaService.listar(),
      ]);
      setClientes(clientesData);
      setProdutos(produtosData);
      setVendas(vendasData);
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function adicionarItem() {
    const produto = produtos.find((item) => item.id === Number(produtoId));
    const qtd = Number(quantidade);

    if (!produto) {
      feedback.showError('Selecione um produto');
      return;
    }

    if (qtd <= 0) {
      feedback.showError('Informe uma quantidade válida');
      return;
    }

    if (qtd > produto.quantidadeEstoque) {
      feedback.showError('Quantidade maior que o estoque disponível');
      return;
    }

    setItens((prev) => {
      const existente = prev.find((item) => item.produtoId === produto.id);

      if (existente) {
        const novaQuantidade = existente.quantidade + qtd;
        if (novaQuantidade > produto.quantidadeEstoque) {
          feedback.showError('Estoque insuficiente para somar esse item');
          return prev;
        }

        return prev.map((item) =>
          item.produtoId === produto.id ? { ...item, quantidade: novaQuantidade } : item,
        );
      }

      return [
        ...prev,
        {
          produtoId: produto.id,
          nome: produto.nome,
          quantidade: qtd,
          preco: produto.preco,
        },
      ];
    });

    setProdutoId('');
    setQuantidade('1');
  }

  function removerItem(produtoIdRemover: number) {
    setItens((prev) => prev.filter((item) => item.produtoId !== produtoIdRemover));
  }

  async function finalizarVenda() {
    try {
      if (!clienteId) {
        feedback.showError('Selecione um cliente');
        return;
      }

      if (itens.length === 0) {
        feedback.showError('Adicione pelo menos um produto');
        return;
      }

      setSaving(true);
      await vendaService.salvar({
        clienteId: Number(clienteId),
        items: itens.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
        })),
      });

      setItens([]);
      setClienteId('');
      feedback.showSuccess('Venda registrada com sucesso');
      await carregarDados();
    } catch (error) {
      feedback.showError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Vendas
        </Typography>
        <Typography color="text.secondary">
          Selecione o cliente, adicione os produtos e conclua a venda.
        </Typography>
      </Box>

      <PageCard title="Nova venda">
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={2.5}>
            <TextField select label="Cliente" value={clienteId} onChange={(event) => setClienteId(event.target.value)}>
              {clientes.map((cliente) => (
                <MenuItem key={cliente.id} value={cliente.id}>
                  {cliente.nome}
                </MenuItem>
              ))}
            </TextField>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <TextField select fullWidth label="Produto" value={produtoId} onChange={(event) => setProdutoId(event.target.value)}>
                {produtos.map((produto) => (
                  <MenuItem key={produto.id} value={produto.id}>
                    {produto.nome} • estoque {produto.quantidadeEstoque}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Quantidade"
                type="number"
                value={quantidade}
                onChange={(event) => setQuantidade(event.target.value)}
                sx={{ maxWidth: 180 }}
              />
              <Button variant="outlined" onClick={adicionarItem}>
                Adicionar
              </Button>
            </Stack>

            <Divider />

            <Stack spacing={1.5}>
              {itens.length === 0 ? (
                <Typography color="text.secondary">Nenhum item adicionado.</Typography>
              ) : (
                itens.map((item) => (
                  <Box
                    key={item.produtoId}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: 1.5,
                      border: '1px solid #e5e7eb',
                      borderRadius: 2,
                    }}
                  >
                    <Stack>
                      <Typography fontWeight={600}>{item.nome}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.quantidade} x {money.format(item.preco)}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip label={money.format(item.preco * item.quantidade)} color="primary" />
                      <IconButton color="error" onClick={() => removerItem(item.produtoId)}>
                        <DeleteOutlineIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }}>
              <Typography variant="h6">Total: {money.format(total)}</Typography>
              <Button variant="contained" onClick={finalizarVenda} disabled={saving}>
                {saving ? 'Finalizando...' : 'Finalizar venda'}
              </Button>
            </Stack>
          </Stack>
        )}
      </PageCard>

      <PageCard title="Últimas vendas" subtitle={`${vendas.length} venda(s)`}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Itens</TableCell>
                <TableCell>Data</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vendas.map((venda) => (
                <TableRow key={venda.id} hover>
                  <TableCell>{venda.cliente?.nome}</TableCell>
                  <TableCell>{venda.items.map((item) => `${item.produto.nome} (${item.quantidade})`).join(', ')}</TableCell>
                  <TableCell>{new Date(venda.data).toLocaleString('pt-BR')}</TableCell>
                  <TableCell align="right">{money.format(venda.valorTotal)}</TableCell>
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
