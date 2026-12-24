<!-- 원문: https://neo4j.com/docs/getting-started/languages-guides/java/java-procedures/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 프로시저와 함수 {#java-procedures}

## 사용자 정의 프로시저와 함수 {#custom-proc-func}

[사용자 정의 **프로시저**와 **함수**](https://neo4j.com/docs/java-reference/current/extending-neo4j/)는 Cypher 안에서 사용할 수 있으며 전용 기능을 캡슐화합니다.

Java 클래스의 메서드에 애너테이션을 지정하고 결과 jar 파일을 Neo4j 설치에 배포하기만 하면 쿼리 언어 안에서 새 기능을 쉽게 사용할 수 있습니다.

프로시저나 함수를 구현하려면 Neo4j Embedded Java API를 사용합니다. 이 API는 `Node`, `Relationship`, `Path` 객체를 다루는 그래프 데이터베이스용 객체 지향 API 외에도, 세밀하게 사용자 지정할 수 있는 고속 순회 및 그래프 알고리즘 구현을 제공합니다.

Java API의 코드 예제는 [Java 개발자 매뉴얼](https://neo4j.com/docs/java-reference/current/)에서 자세히 다루므로 이 페이지에서는 제공하지 않습니다.

Neo4j도 메타데이터, 클러스터, 쿼리, 사용자 관리 등을 위한 내장 프로시저에 이 기능을 사용합니다.

이미 여러 라이브러리가 프로시저와 함수를 사용하여 기능을 제공하고 있습니다. 아래는 [APOC](https://neo4j.com/docs/apoc/current/) 라이브러리의 예제입니다.

```cypher
MATCH (start:City {name: 'Berlin'}),(end:City {name: 'Malmö'})
CALL apoc.algo.dikjstra(start, end, "ROUTE","distance") yield path, weight
RETURN path
ORDER BY weight ASC LIMIT 10
```

시작하는 데 도움이 되도록 [템플릿 프로젝트](https://github.com/neo4j-examples/neo4j-procedure-template)와 [Java 개발자 매뉴얼](https://neo4j.com/docs/java-reference/current/extending-neo4j/procedures/)의 문서를 제공합니다.
