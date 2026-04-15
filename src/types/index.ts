export type Cliente = {
  id: number;
  nome: string;
  email: string;
  telefone: string;
};

export type Produto = {
  id: number;
  nome: string;
  preco: number;
  quantidadeEstoque: number;
};

export type VendaItem = {
  id?: number;
  produto: Produto;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
};

export type Venda = {
  id: number;
  cliente: Cliente;
  items: VendaItem[];
  valorTotal: number;
  data: string;
};

export type VendaPayload = {
  clienteId: number;
  items: Array<{
    produtoId: number;
    quantidade: number;
  }>;
};
