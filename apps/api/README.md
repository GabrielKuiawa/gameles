# Gameles API

API REST do Gameles em Java 27 e Spring Boot 4.2.0. As entidades e os services usam armazenamento em memória por enquanto; os dados são perdidos ao reiniciar a aplicação. Nenhum banco de dados está configurado.

Lombok gera getters, setters e construtores das entidades. O processamento de anotações está configurado explicitamente no Maven para funcionar com Java 23 ou superior.

Execute `mvn spring-boot:run` nesta pasta. A API requer Maven 3.6.3 ou posterior.

## Endpoints

- `GET /api/health`
- `GET` e `POST /api/users`
- `GET /api/users/{id}`
- `GET` e `POST /api/games`
- `GET /api/games/{id}`
- `GET` e `POST /api/genres`
- `GET` e `POST /api/games/{gameId}/reviews`
- `GET` e `POST /api/games/{gameId}/screenshots`
- `GET` e `POST /api/games/{gameId}/movies`
- `GET /api/users/{userId}/wishlist`
- `POST` e `DELETE /api/users/{userId}/wishlist/{gameId}`

## CORS para o aplicativo

O bean `CorsConfig` permite chamadas dos endereços locais comuns do Expo Web. Para outro endereço de desenvolvimento, defina `CORS_ALLOWED_ORIGINS` como uma lista de origens separadas por vírgula, por exemplo `http://localhost:8081,http://192.168.1.10:8081`. Em dispositivos móveis, use o IP local do computador como base URL da API; `localhost` no telefone aponta para o próprio telefone.

## Integração RAWG

`GET /api/games/{id}` consulta os detalhes em `https://api.rawg.io/api/games/{id}`. Na Run Configuration do IntelliJ, adicione `RAWG_API_KEY=sua_chave`. A chave é enviada à RAWG como parâmetro `key` e não deve ser commitada. A RAWG exige uma chave em cada requisição, conforme a [documentação oficial](https://rawg.io/apidocs).
