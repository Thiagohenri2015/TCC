# Smart Stock — Sistema Web

Sistema web de controle de estoque desenvolvido como parte do TCC **Smart Stock**, de Engenharia da Computação: um projeto de IoT para estoque com empilhadeira.

O firmware da empilhadeira está no repositório [smart-stock-empilhadeira](https://github.com/Thiagohenri2015/smart-stock-empilhadeira).

## Funcionalidades

- Login com token JWT
- Cadastro de usuários e tipos de usuário
- Cadastro de prateleiras (quadra e lote)
- Cadastro de itens, com código de rastreio, tamanho, quantidade e prateleira
- Registro de operações de entrada e saída

## Tecnologias

- **Back-end:** Node.js, Express 5, MySQL (mysql2), JSON Web Token
- **Front-end:** HTML, CSS, JavaScript e Bootstrap

## Estrutura

```
app.js        inicialização do servidor e rotas das páginas
router/       rotas da API
middleware/   validações e autenticação
control/      controladores
model/        acesso ao banco de dados
views/        telas
```

## Como executar

Requisitos: Node.js 20.6 ou superior e MySQL.

> O script de criação do banco de dados ainda será adicionado ao repositório.

```bash
git clone https://github.com/Thiagohenri2015/smart-stock-web.git
cd smart-stock-web
npm install
cp .env.example .env    # ajuste os dados do banco e a JWT_SECRET
node --env-file=.env app.js
```

Acesse http://localhost/login. O servidor usa a porta 80.

## API

| Recurso | Caminho |
|---|---|
| Usuários (login em `POST /usuarios/login`) | `/usuarios` |
| Tipos de usuário | `/tipos-usuarios` |
| Prateleiras | `/prateleiras` |
| Itens | `/itens` |
| Operações | `/operacoes` |

## Próximos passos

- Exigir autenticação em todas as rotas que expõem ou alteram dados
- Trocar o MD5 das senhas por bcrypt
- Atualizar a quantidade do item ao registrar entrada ou saída
- Adicionar o script do banco, capturas de tela e testes automatizados

## Autor

[Thiagohenri2015](https://github.com/Thiagohenri2015)
