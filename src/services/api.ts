import axios from 'axios';
import type { Cliente, Produto, Venda, VendaPayload } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

export const clienteService = {
  listar: async () => (await api.get<Cliente[]>('/clientes')).data,
  salvar: async (payload: Omit<Cliente, 'id'>) => (await api.post<Cliente>('/clientes', payload)).data,
  excluir: async (id: number) => api.delete(`/clientes/${id}`),
};

export const produtoService = {
  listar: async () => (await api.get<Produto[]>('/produtos')).data,
  salvar: async (payload: Omit<Produto, 'id'>) => (await api.post<Produto>('/produtos', payload)).data,
  excluir: async (id: number) => api.delete(`/produtos/${id}`),
};

export const vendaService = {
  listar: async () => (await api.get<Venda[]>('/vendas')).data,
  salvar: async (payload: VendaPayload) => (await api.post<Venda>('/vendas', payload)).data,
};

export default api;
