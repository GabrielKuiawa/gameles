# Gameles — Catálogo de Jogos

Projeto desenvolvido para a disciplina de Programação para Dispositivos Móveis do curso de Sistemas para Internet da UTFPR. O Gameles combina uma aplicação mobile em React Native com uma API própria em Java Spring Boot, criada para centralizar as regras de negócio, a autenticação e o acesso aos dados persistidos. O projeto aplica, na prática, conceitos de desenvolvimento mobile, integração com serviços REST, modelagem relacional e organização de uma aplicação cliente-servidor.

## Sobre o app

O Gameles é um aplicativo mobile para descobrir e consultar jogos. A pessoa usuária pode navegar por categorias, pesquisar títulos, ver informações detalhadas — como nota, plataformas, gêneros, imagens e avaliações — e manter uma lista pessoal de desejos (*wishlist*). O catálogo é integrado à API RAWG por meio da API própria, que também controla as contas, a autenticação e os dados personalizados.

### Funcionalidades

- [x] Listar jogos e categorias
- [x] Pesquisar jogos
- [x] Exibir detalhes, imagens, vídeos e avaliações de um jogo
- [x] Navegar entre as seções principais do aplicativo
- [x] Implementar cadastro, login e logout com autenticação JWT
- [x] Armazenar senhas como hash BCrypt na API
- [x] Permitir adicionar e remover jogos da wishlist pela tela de detalhes
- [x] Exibir a wishlist da pessoa usuária na aba Favoritos
- [x] Persistir a sessão no dispositivo e os dados da wishlist no SQLite pela API
- [x] Organizar o aplicativo mobile e a API Java 27 em um monorepo
- [x] Consultar a RAWG pela API própria e persistir os dados da aplicação em SQLite
- [x] Exibir lançamentos recentes, jogos mais bem avaliados e seções por gênero na home
- [x] Carregar mais resultados ao rolar listas de jogos, gêneros e avaliações
- [x] Remover a aba Library de exemplo; a lista pessoal fica na aba Favoritos
- [x] Filtrar o catálogo por gênero, plataforma e faixa de Metacritic
- [x] Ordenar resultados por popularidade, nota, lançamento ou Metacritic

## Protótipo

O protótipo navegável e as telas do aplicativo estão disponíveis no Figma:

[Abrir protótipo do Gameles no Figma](https://www.figma.com/design/XvW8DDzVK5KlHpxnsTEj1L/Gameles?node-id=0-1&m=dev&t=GK0TbWKsGbekxdrL-1)

## Modelagem do banco de dados

### Estratégia de persistência

O back-end é uma API REST desenvolvida em Java 27 com Spring Boot. Ela é a camada intermediária entre o aplicativo mobile, o banco SQLite e serviços externos: recebe as requisições do app, valida as regras de negócio e consulta o catálogo na API RAWG. A persistência é feita com Spring Data JPA, mantendo os dados próprios do Gameles em um arquivo local e independente do dispositivo.

Os jogos exibidos em listagens, buscas e detalhes são consultados sob demanda na RAWG e não são gravados automaticamente no banco. Um registro de jogo e as informações necessárias são salvos quando a pessoa usuária o adiciona à wishlist. Nesse momento, a API armazena uma cópia dos dados relevantes e cria o vínculo com o usuário. Essa separação permite que, no futuro, a RAWG seja substituída ou complementada por outra API externa sem alterar as funcionalidades de conta e wishlist.

Senhas nunca são guardadas em texto puro: a tabela de usuários armazena apenas o hash BCrypt. O e-mail é único, evitando a criação de contas duplicadas.

### Entidades e relacionamentos

- **User:** armazena os dados da conta utilizados no cadastro e login.
- **Game:** representa os jogos salvos na wishlist, preservando os dados relevantes recebidos da API externa, como nome, imagem, descrição, lançamento e nota.
- **Genre:** registra os gêneros dos jogos. Um jogo pode ter vários gêneros e um gênero pode pertencer a vários jogos; por isso, a relação é feita pela tabela associativa `Game_Genre`.
- **Wishlist_Item:** representa cada jogo salvo por uma pessoa usuária. A combinação de usuário e jogo é única, evitando que o mesmo título seja adicionado duas vezes à wishlist.
- **Review, Screenshot e Movie:** armazenam avaliações e mídias vinculadas aos jogos quando são cadastradas pela API; o catálogo também pode consultar esses dados na RAWG.

```mermaid
erDiagram
    USER {
        integer id PK
        string name
        string email UK
        string password_hash
        datetime created_at
    }
    GAME {
        integer id PK
        string name
        string background_image
        string description
        date released
        float rating
    }
    GENRE {
        integer id PK
        string name
        string image_background
    }
    GAME_GENRE {
        integer game_id FK
        integer genre_id FK
    }
    WISHLIST_ITEM {
        integer id PK
        integer user_id FK
        integer game_id FK
        datetime created_at
    }
    REVIEW {
        integer id PK
        integer game_id FK
        string author_name
        string text
        integer rating
        datetime created_at
    }
    SCREENSHOT {
        integer id PK
        integer game_id FK
        string image_url
        integer width
        integer height
    }
    MOVIE {
        integer id PK
        integer game_id FK
        string name
        string preview_url
        string video_url
    }

    USER ||--o{ WISHLIST_ITEM : possui
    GAME ||--o{ WISHLIST_ITEM : salvo_em
    GAME ||--o{ GAME_GENRE : classificado
    GENRE ||--o{ GAME_GENRE : categoriza
    GAME ||--o{ REVIEW : recebe
    GAME ||--o{ SCREENSHOT : possui
    GAME ||--o{ MOVIE : possui
```

## Planejamento de sprints

O planejamento inicial foi dividido em seis sprints: cinco ciclos de duas semanas e uma sprint final de oito dias. O checklist de funcionalidades acima mostra o estado atual; as tarefas abaixo registram o plano original do projeto.

### Sprint 1 — Back-end e fundação do banco (dias 1 a 14)

- Criar o projeto da API com Java Spring Boot e configurar a estrutura em camadas (controller, service, repository e model).
- Configurar o SQLite e conectar a aplicação usando Spring Data JPA.
- Criar as entidades, migrações e relacionamentos do diagrama de banco.
- Definir os endpoints iniciais e documentar o contrato de comunicação entre aplicativo e API.

### Sprint 2 — Cadastro e autenticação (dias 15 a 28)

- Implementar cadastro de usuário com validação de nome, e-mail e senha.
- Implementar login, geração e validação de token de autenticação.
- Proteger rotas que exigem uma pessoa usuária autenticada.
- Criar no aplicativo as telas e os fluxos básicos de cadastro, login e logout.

### Sprint 3 — Integração do catálogo (dias 29 a 42)

- Integrar a API própria ao catálogo de jogos e à API RAWG.
- Persistir ou atualizar os dados mínimos dos jogos necessários para o funcionamento da wishlist.
- Ajustar listagem, busca e detalhes para consumir os endpoints definidos.
- Tratar carregamento, ausência de resultados e falhas de conexão no aplicativo.

### Sprint 4 — Wishlist (dias 43 a 56)

- Criar endpoints para adicionar, listar e remover jogos da wishlist.
- Garantir que um jogo não seja adicionado mais de uma vez para o mesmo usuário.
- Integrar as ações de salvar e remover na tela de detalhes.
- Construir a tela de wishlist com estado vazio, carregamento e atualização da lista.

### Sprint 5 — Melhorias de experiência e dados (dias 57 a 70)

- Implementar filtros e ordenação no catálogo.
- Refinar exibição de gêneros, avaliações, screenshots e vídeos.
- Melhorar mensagens de erro, feedback das ações e consistência visual conforme o protótipo.
- Revisar segurança básica da autenticação e integridade dos dados persistidos.

### Sprint 6 — Finalização e entrega (dias 71 a 78)

- Validar os fluxos completos: cadastro, login, navegação, busca, detalhes e wishlist.
- Corrigir problemas identificados durante a validação manual da aplicação e da API.
- Atualizar documentação, instruções de execução, modelagem e checklist de funcionalidades.
- Preparar a versão final para apresentação e entrega.

## Tecnologias

- React Native
- Expo e Expo Router
- TypeScript
- API RAWG
- Java Spring Boot
- SQLite
- Spring Data JPA

## Estrutura do monorepo

- `apps/mobile`: aplicativo Expo/React Native. O `package.json` e o `package-lock.json` ficam nesta pasta.
- `apps/api`: API Java Spring Boot. O `pom.xml` fica nesta pasta.

Cada projeto mantém seu próprio gerenciador de dependências. Este README na raiz reúne as instruções do repositório.

## Como executar

1. Clone o repositório:

   ```bash
   git clone https://github.com/GabrielKuiawa/gameles.git
   ```

2. Entre na pasta do aplicativo e instale as dependências:

   ```bash
   cd apps/mobile
   npm ci
   ```

3. Configure o endereço da API própria no arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

   ```env
   EXPO_PUBLIC_API_URL=http://localhost:8080/api
   ```

4. Ainda em `apps/mobile`, inicie o projeto:

   ```bash
   npm start
   ```

Com o computador e o celular na mesma rede, leia o QR code exibido no terminal usando o Expo Go.

### API Java

A API requer Java 27 e Maven 3.6.3 ou posterior. A configuração usa Spring Boot 4.2.0, compatível com Java 27.

```bash
cd apps/api
mvn spring-boot:run
```

A API inicia em `http://localhost:8080`; `GET /api/health` verifica se está ativa.

As entidades JPA, repositories, controllers e services da API estão em `apps/api`. O SQLite guarda os dados em `apps/api/gameles.db` quando a API é iniciada com `apps/api` como diretório de trabalho; configure `SQLITE_DB_PATH` para alterar o caminho. Configure `RAWG_API_KEY` no ambiente da API para habilitar as consultas ao catálogo RAWG e `JWT_SECRET` com pelo menos 32 bytes UTF-8 para habilitar a autenticação. O CORS permite as origens locais comuns do Expo Web. Para usar outra origem, configure `CORS_ALLOWED_ORIGINS` no ambiente da API. No Expo Go em um dispositivo físico, defina `EXPO_PUBLIC_API_URL` com o IP local do computador.

## Licença

Este projeto está sob a licença MIT.

---

Desenvolvido por Gabriel Kuiawa — UTFPR
