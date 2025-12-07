const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

/* Transações iniciais para teste */
let transacoes = [
  {
    id: 1,
    descricao: "Aluguel",
    valor: 1200,
    tipo: "despesa",
    categoria: "Moradia",
    formaPagamento: "dinheiro",
    data: "2024-03-01",
    parcelado: false,
    totalParcelas: 1,
    parcelaAtual: 1
  },
  {
    id: 2,
    descricao: "Salário",
    valor: 5000,
    tipo: "receita",
    categoria: "Salário",
    formaPagamento: "dinheiro",
    data: "2024-03-05",
    parcelado: false,
    totalParcelas: 1,
    parcelaAtual: 1
  },
  {
    id: 3,
    descricao: "Supermercado",
    valor: 450,
    tipo: "despesa",
    categoria: "Alimentação",
    formaPagamento: "dinheiro",
    data: "2024-03-10",
    parcelado: false,
    totalParcelas: 1,
    parcelaAtual: 1
  }
];

/* Categorias fixas + permite personalizadas depois */
let categorias = [
  { id: 1, nome: "Alimentação", tipo: "fixa", cor: "#FF6B6B" },
  { id: 2, nome: "Moradia", tipo: "fixa", cor: "#4ECDC4" },
  { id: 3, nome: "Transporte", tipo: "fixa", cor: "#FFD166" },
  { id: 4, nome: "Lazer", tipo: "fixa", cor: "#06D6A0" },
  { id: 5, nome: "Saúde", tipo: "fixa", cor: "#118AB2" },
  { id: 6, nome: "Educação", tipo: "fixa", cor: "#073B4C" },
  { id: 7, nome: "Outros", tipo: "fixa", cor: "#6A0572" }
];

/* Cartões - começa com um, pode adicionar depois */
let cartoes = [
  { 
    id: 1, 
    nome: "Cartão Principal", 
    tipo: "credito", 
    cor: "#EF476F", 
    diaFechamento: 7,
    limite: 5000,
    utilizado: 0
  }
];

/* ENDPOINTS PARA TRANSAÇÕES */

/* GET /transacoes - Lista todas (com filtro opcional por mês/ano) */
app.get('/transacoes', (req, res) => {
  const { mes, ano, tipo } = req.query;
  
  let resultado = [...transacoes];
  
  /* Filtra por mês e ano */
  if (mes && ano) {
    resultado = resultado.filter(t => {
      const data = new Date(t.data);
      return (data.getMonth() + 1) == mes && data.getFullYear() == ano;
    });
  }
  
  /* Filtra por tipo (receita/despesa) */
  if (tipo) {
    resultado = resultado.filter(t => t.tipo === tipo);
  }
  
  /* Ordena por data (mais recente primeiro) */
  resultado.sort((a, b) => new Date(b.data) - new Date(a.data));
  
  res.json(resultado);
});

/* POST /transacoes - Cria nova transação */
app.post('/transacoes', (req, res) => {
  const novaTransacao = {
    id: Date.now(),
    descricao: req.body.descricao || "Sem descrição",
    valor: parseFloat(req.body.valor) || 0,
    tipo: req.body.tipo || "despesa",
    categoria: req.body.categoria || "Outros",
    formaPagamento: req.body.formaPagamento || "dinheiro",
    data: req.body.data || new Date().toISOString().split('T')[0],
    parcelado: req.body.parcelado || false,
    totalParcelas: req.body.totalParcelas || 1,
    parcelaAtual: req.body.parcelaAtual || 1,
    nota: req.body.nota || ""
  };
  
  /* Se for parcelado, gerar as parcelas automaticamente */
  if (novaTransacao.parcelado && novaTransacao.totalParcelas > 1) {
    const parcelas = [];
    
    for (let i = 1; i <= novaTransacao.totalParcelas; i++) {
      const dataParcela = new Date(novaTransacao.data);
      dataParcela.setMonth(dataParcela.getMonth() + (i - 1));
      
      const parcela = {
        ...novaTransacao,
        id: Date.now() + i,
        parcelaAtual: i,
        data: dataParcela.toISOString().split('T')[0],
        descricao: `${novaTransacao.descricao} (${i}/${novaTransacao.totalParcelas})`
      };
      
      parcelas.push(parcela);
    }
    
    transacoes.push(...parcelas);
    
    /* Atualiza limite utilizado do cartão */
    if (novaTransacao.formaPagamento === "cartao") {
      const cartao = cartoes.find(c => c.id == 1);
      if (cartao) {
        cartao.utilizado += novaTransacao.valor;
      }
    }
    
    res.status(201).json(parcelas);
  } else {
    transacoes.push(novaTransacao);
    
    /* Atualiza limite utilizado do cartão */
    if (novaTransacao.formaPagamento === "cartao" && novaTransacao.tipo === "despesa") {
      const cartao = cartoes.find(c => c.id == 1);
      if (cartao) {
        cartao.utilizado += novaTransacao.valor;
      }
    }
    
    res.status(201).json(novaTransacao);
  }
});

/* GET /transacoes/:id - Busca transação específica */
app.get('/transacoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const transacao = transacoes.find(t => t.id === id);
  
  if (!transacao) {
    return res.status(404).json({ error: "Transação não encontrada" });
  }
  
  res.json(transacao);
});

/* PUT /transacoes/:id - Atualiza transação */
app.put('/transacoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = transacoes.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Transação não encontrada" });
  }
  
  /* Calcula diferença no valor para atualizar limite do cartão */
  const valorAntigo = transacoes[index].valor;
  const valorNovo = req.body.valor ? parseFloat(req.body.valor) : valorAntigo;
  const diferenca = valorNovo - valorAntigo;
  
  /* Atualiza transação */
  transacoes[index] = { ...transacoes[index], ...req.body };
  
  /* Atualiza limite do cartão se for despesa no cartão */
  if (transacoes[index].formaPagamento === "cartao" && transacoes[index].tipo === "despesa") {
    const cartao = cartoes.find(c => c.id == 1);
    if (cartao) {
      cartao.utilizado += diferenca;
    }
  }
  
  res.json(transacoes[index]);
});

/* DELETE /transacoes/:id - Remove transação */
app.delete('/transacoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = transacoes.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Transação não encontrada" });
  }
  
  /* Remove do limite do cartão se for despesa no cartão */
  const transacao = transacoes[index];
  if (transacao.formaPagamento === "cartao" && transacao.tipo === "despesa") {
    const cartao = cartoes.find(c => c.id == 1);
    if (cartao) {
      cartao.utilizado -= transacao.valor;
    }
  }
  
  transacoes.splice(index, 1);
  res.status(204).send();
});

/* ENDPOINTS PARA CATEGORIAS */

app.get('/categorias', (req, res) => {
  res.json(categorias);
});

app.post('/categorias', (req, res) => {
  const novaCategoria = {
    id: Date.now(),
    nome: req.body.nome || "Nova Categoria",
    tipo: "personalizada",
    cor: req.body.cor || "#6A0572"
  };
  
  categorias.push(novaCategoria);
  res.status(201).json(novaCategoria);
});

/* ENDPOINTS PARA CARTÕES */

app.get('/cartoes', (req, res) => {
  res.json(cartoes);
});

app.put('/cartoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = cartoes.findIndex(c => c.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Cartão não encontrado" });
  }
  
  cartoes[index] = { ...cartoes[index], ...req.body };
  res.json(cartoes[index]);
});

/* ENDPOINTS PARA RELATÓRIOS */

/* GET /resumo?mes=X&ano=Y - Resumo mensal */
app.get('/resumo', (req, res) => {
  const { mes, ano } = req.query;
  
  if (!mes || !ano) {
    return res.status(400).json({ error: "Parâmetros 'mes' e 'ano' são obrigatórios" });
  }
  
  const transacoesMes = transacoes.filter(t => {
    const data = new Date(t.data);
    return (data.getMonth() + 1) == mes && data.getFullYear() == ano;
  });
  
  const receitas = transacoesMes
    .filter(t => t.tipo === 'receita')
    .reduce((sum, t) => sum + t.valor, 0);
    
  const despesas = transacoesMes
    .filter(t => t.tipo === 'despesa')
    .reduce((sum, t) => sum + t.valor, 0);
  
  /* Gastos por categoria */
  const gastosPorCategoria = {};
  transacoesMes
    .filter(t => t.tipo === 'despesa')
    .forEach(t => {
      gastosPorCategoria[t.categoria] = (gastosPorCategoria[t.categoria] || 0) + t.valor;
    });
  
  res.json({
    receitas,
    despesas,
    saldo: receitas - despesas,
    totalTransacoes: transacoesMes.length,
    gastosPorCategoria,
    cartoes: cartoes.map(c => ({
      ...c,
      disponivel: c.limite - c.utilizado
    }))
  });
});

/* GET /orcamento-futuro - Previsão para os próximos meses */
app.get('/orcamento-futuro', (req, res) => {
  const hoje = new Date();
  const mesesFuturos = [];
  
  /* Próximos 6 meses */
  for (let i = 0; i < 6; i++) {
    const mesData = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    const mes = mesData.getMonth() + 1;
    const ano = mesData.getFullYear();
    
    const transacoesMes = transacoes.filter(t => {
      const data = new Date(t.data);
      return (data.getMonth() + 1) == mes && data.getFullYear() == ano;
    });
    
    const despesas = transacoesMes
      .filter(t => t.tipo === 'despesa')
      .reduce((sum, t) => sum + t.valor, 0);
      
    const receitas = transacoesMes
      .filter(t => t.tipo === 'receita')
      .reduce((sum, t) => sum + t.valor, 0);
    
    mesesFuturos.push({
      mes: mesData.toLocaleString('pt-BR', { month: 'long', year: 'numeric' }),
      mesNumero: mes,
      ano,
      despesas,
      receitas,
      saldo: receitas - despesas,
      transacoes: transacoesMes.length
    });
  }
  
  res.json(mesesFuturos);
});

/* ROTA RAIZ */
app.get('/', (req, res) => {
  res.json({
    message: "🚀 App Fin Backend - API Funcionando!",
    versao: "1.0.0",
    endpoints: {
      transacoes: {
        listar: "GET /transacoes",
        criar: "POST /transacoes",
        buscar: "GET /transacoes/:id",
        atualizar: "PUT /transacoes/:id",
        deletar: "DELETE /transacoes/:id"
      },
      categorias: {
        listar: "GET /categorias",
        criar: "POST /categorias"
      },
      cartoes: {
        listar: "GET /cartoes",
        atualizar: "PUT /cartoes/:id"
      },
      relatorios: {
        resumo: "GET /resumo?mes=X&ano=Y",
        orcamentoFuturo: "GET /orcamento-futuro"
      }
    },
    status: {
      totalTransacoes: transacoes.length,
      totalCategorias: categorias.length,
      totalCartoes: cartoes.length,
      servidor: "online",
      porta: PORT
    }
  });
});

/* INICIA SERVIDOR */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`\n=========================================`);
  console.log(`✅  App Fin Backend rodando!`);
  console.log(`📊  Porta: ${PORT}`);
  console.log(`🌐  URL: http://localhost:${PORT}`);
  console.log(`\n📋  Endpoints principais:`);
  console.log(`   📍  http://localhost:${PORT}/`);
  console.log(`   💰  http://localhost:${PORT}/transacoes`);
  console.log(`   📊  http://localhost:${PORT}/resumo?mes=3&ano=2024`);
  console.log(`   🔮  http://localhost:${PORT}/orcamento-futuro`);
  console.log(`=========================================\n`);
});