# Gameles API

API REST do Gameles em Java 27 e Spring Boot 4.2.0. A persistência local usa SQLite com Spring Data JPA; o arquivo padrão `gameles.db` é criado no diretório de trabalho da aplicação. Defina `SQLITE_DB_PATH` para escolher outro caminho. O schema é atualizado automaticamente na inicialização.

Lombok gera getters, setters e construtores das entidades. O processamento de anotações está configurado explicitamente no Maven para funcionar com Java 23 ou superior.

Execute `mvn spring-boot:run` nesta pasta. A API requer Maven 3.6.3 ou posterior.

## Endpoints

- `GET /api/health`
- `GET` e `POST /api/users`
- `GET /api/users/{id}`
- `GET /api/games?page=1&page_size=20&search=zelda` e `POST /api/games`
- `GET /api/games/{id}`
- `GET /api/genres?page_size=18`, `GET /api/genres/{id}` e `POST /api/genres`
- `GET` e `POST /api/games/{gameId}/reviews`
- `GET` e `POST /api/games/{gameId}/screenshots`
- `GET` e `POST /api/games/{gameId}/movies`
- `GET /api/users/{userId}/wishlist`
- `POST` e `DELETE /api/users/{userId}/wishlist/{gameId}`

## CORS para o aplicativo

O bean `CorsConfig` permite chamadas dos endereços locais comuns do Expo Web. Para outro endereço de desenvolvimento, defina `CORS_ALLOWED_ORIGINS` como uma lista de origens separadas por vírgula, por exemplo `http://localhost:8081,http://192.168.1.10:8081`. Em dispositivos móveis, use o IP local do computador como base URL da API; `localhost` no telefone aponta para o próprio telefone.

## Integração RAWG

As rotas GET de jogos, gêneros, avaliações, screenshots e vídeos consultam a RAWG e devolvem a resposta original. Parâmetros de consulta recebidos em `/api/games`, `/api/genres`, `/reviews` e `/screenshots` são encaminhados à API externa. As rotas POST de usuários, jogos, gêneros, avaliações, screenshots, vídeos e wishlist persistem os dados no SQLite; as consultas de catálogo à RAWG continuam sob demanda.

Na Run Configuration do IntelliJ, adicione `RAWG_API_KEY=sua_chave`. A chave é enviada à RAWG como parâmetro `key` e não deve ser commitada. A RAWG exige uma chave em cada requisição, conforme a [documentação oficial](https://rawg.io/apidocs).
