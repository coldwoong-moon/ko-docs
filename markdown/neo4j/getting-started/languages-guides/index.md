<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 애플리케이션 만들기 {#language-guides}

이 페이지에서는 [애플리케이션을 만드는 데](https://neo4j.com/docs/create-aplications) 사용할 수 있는, 공식적으로 지원되는 라이브러리와 API를 나열합니다.

## 라이브러리 {#_libraries}

| 문서 | GraphAcademy 과정 |
| --- | --- |
| [Python](https://neo4j.com/docs/python-manual) | [Building Neo4j Applications with Python](https://graphacademy.neo4j.com/courses/app-python/) |
| [JavaScript](https://neo4j.com/docs/javascript-manual) | [Building Neo4j Applications with TypeScript](https://graphacademy.neo4j.com/courses/app-typescript/) |
| [Java](https://neo4j.com/docs/java-manual) | [Building Neo4j Applications with Java](https://graphacademy.neo4j.com/courses/app-java/) |
| [.NET](https://neo4j.com/docs/dotnet-manual) | [Building Neo4j Applications with .NET](https://graphacademy.neo4j.com/courses/app-dotnet/) |
| [Go](https://neo4j.com/docs/go-manual) | [Building Neo4j Applications with Go](https://graphacademy.neo4j.com/courses/app-go/) |
| [GraphQL](https://neo4j.com/docs/graphql) | [Introduction to Neo4j & GraphQL](https://graphacademy.neo4j.com/courses/graphql-basics/) |
| **Node.js** | [Building Neo4j Applications with Node.js](https://graphacademy.neo4j.com/courses/app-nodejs/) |
| [Spring Data](https://docs.spring.io/spring-data/neo4j/reference/) | [Building Neo4j Applications with Spring Data](https://graphacademy.neo4j.com/courses/app-spring-data/) |
| [Neo4j OGM](https://neo4j.com/docs/ogm-manual/) | - |

## API {#query-api}

Neo4j는 다음 API를 지원합니다.

- **[HTTP API](https://neo4j.com/docs/http-api/)(*Aura에서 사용할 수 없음*)와 [Query API](https://neo4j.com/docs/query-api)** → HTTP 요청을 통해 Neo4j 서버에 대해 Cypher 문을 실행할 수 있습니다. 이러한 API의 주된 사용 사례는 지원되는 라이브러리가 없는 언어로 클라이언트 애플리케이션을 개발하는 것입니다.
- [Change Data Capture](https://neo4j.com/docs/cdc) → 데이터베이스의 변경 사항을 실시간으로 캡처하고 추적하여, 다른 데이터 소스를 Neo4j와 동기화된 최신 상태로 유지할 수 있게 합니다.
