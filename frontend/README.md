## Execução

```bash
npm install
npm run dev        # Desenvolvimento
npm run build      # Produção
npm run preview    # Preview build
```

Acessa em: **http://localhost:5173**

## Estrutura

```
src/
├── components/
│   ├── AlunoCrud.tsx       (Listagem, edição, deleção)
│   ├── AlunoForm.tsx       (Formulário criar/editar)
│   ├── ProfessorCrud.tsx   (Listagem, edição, deleção)
│   ├── ProfessorForm.tsx   (Formulário criar/editar)
│   └── App.tsx             (Router principal)
├── hooks/
│   └── useWebSocket.ts     (WebSocket management)
├── services/
│   └── api.ts              (Axios HTTP client)
├── types/
│   └── index.ts            (TypeScript interfaces)
└── styles/
    ├── index.css           (Global)
    ├── App.css             (App layout)
    ├── Crud.css            (Tables/buttons)
    └── Form.css            (Forms)
```


### Alunos
- Nome
- Idade

### Professores
- Nome
- Disciplina

## API

Backend em: **http://localhost:3000**

```bash
# GET
curl http://localhost:3000/alunos
curl http://localhost:3000/professores

# POST
curl -X POST http://localhost:3000/alunos \
  -H "Content-Type: application/json" \
  -d '{"nome":"João","idade":8}'

# PUT
curl -X PUT http://localhost:3000/alunos/1 \
  -H "Content-Type: application/json" \
  -d '{"nome":"João Silva","idade":9}'

# DELETE
curl -X DELETE http://localhost:3000/alunos/1
```

## Build

```bash
npm run build 
```

Arquivos em: `dist/`

## Dependências Principais

- react: 18.2.0
- typescript: 5.2.2
- vite: 5.0.8
- axios: 1.6.0
- socket.io-client: 4.5.4

## Troubleshooting

| Problema | Solução |
|----------|---------|
| Porta 5173 em uso | `npm run dev -- --port 5174` |
| API não responde | Verifique Docker: `docker compose ps` |
| Módulo não encontrado | `npm install` novamente |