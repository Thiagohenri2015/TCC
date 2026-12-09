# Smart Stock — Sistema Web

Sistema web de controle de estoque desenvolvido como parte do TCC **Smart Stock**, de Engenharia da Computação: um projeto de IoT para estoque com empilhadeira.

Cada entrada ou saída registrada é publicada via MQTT e executada pela empilhadeira. O firmware, a monografia e as fotos estão no repositório [smart-stock-empilhadeira](https://github.com/Thiagohenri2015/smart-stock-empilhadeira).

## Telas

| Login | Menu |
|---|---|
| ![Login](docs/telas/login.png) | ![Menu](docs/telas/menu.png) |
| ![Itens](docs/telas/itens.png) | ![Prateleiras](docs/telas/prateleiras.png) |

## Funcionalidades

- Login com token JWT
- Cadastro de usuários e tipos de usuário
- Cadastro de prateleiras (quadra e lote)
- Cadastro de itens, com código de rastreio, tamanho, quantidade e prateleira
- Registro de operações de entrada e saída, com envio do comando à empilhadeira por MQTT

## Tecnologias

- **Back-end:** Node.js, Express 5, MySQL (mysql2), JSON Web Token, MQTT (Mosquitto)
- **Front-end:** HTML, CSS, JavaScript e Bootstrap

## Estrutura

```
app.js        inicialização do servidor e rotas das páginas
router/       rotas da API
middleware/   validações e autenticação
control/      controladores
model/        acesso ao banco de dados e ao broker MQTT
views/        telas
Base_de_Dados/  script do banco
```

## Como executar

Requisitos: Node.js, MySQL ou MariaDB e Mosquitto. Crie o banco importando `Base_de_Dados/BancoEmpilhadeira.sql`. O primeiro acesso é `admin@exemplo.com`, senha `123456` (troque depois).

```bash
git clone https://github.com/Thiagohenri2015/smart-stock-web.git
cd smart-stock-web
npm install
cp .env.example .env    # ajuste o banco, a JWT_SECRET e o broker
npm start
```

Acesse http://localhost/login. A porta é definida por `PORTA_SERVICO` (padrão 80).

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
- Adicionar testes automatizados

## Autor

[Thiagohenri2015](https://github.com/Thiagohenri2015), com colaboração de Uriel da Conceição.
