<!-- 원문: https://neo4j.com/docs/python-manual/current/query-simple/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 데이터베이스 쿼리하기

[데이터베이스에 연결](connect.md)하고 나면 [Cypher](#Cypher)와 `Driver.execute_query()` 메서드를 사용해 쿼리를 실행할 수 있습니다.

## 데이터베이스에 쓰기 {#_write_to_the_database}

이름이 `Alice`와 `David`인 사람을 나타내는 노드 두 개와 그 사이의 `KNOWS` 관계를 만들려면 Cypher 절 [`CREATE`](https://neo4j.com/docs/cypher-manual/current/clauses/create/)를 사용합니다.

**노드 두 개와 관계 하나 만들기**

```python
summary = driver.execute_query(""" (1)
    CREATE (a:Person {name: $name})
    CREATE (b:Person {name: $friendName})
    CREATE (a)-[:KNOWS]->(b)
    """,
    name="Alice", friendName="David",  (2)
    database_="<database-name>",  (3)
).summary
print("Created {nodes_created} nodes in {time} ms.".format(
    nodes_created=summary.counters.nodes_created,
    time=summary.result_available_after
))
```

- (1) Cypher 쿼리
- (2) 키워드 인수로 전달한 *쿼리 매개변수*
- (3) 쿼리를 실행할 데이터베이스

## 데이터베이스에서 읽기 {#_read_from_the_database}

데이터베이스에서 정보를 가져오려면 Cypher 절 [`MATCH`](https://neo4j.com/docs/cypher-manual/current/clauses/match/)를 사용합니다.

**다른 `Person`을 좋아하는 모든 `Person` 노드 가져오기**

```python
records, summary, keys = driver.execute_query("""
    MATCH (p:Person)-[:KNOWS]->(:Person)
    RETURN p.name AS name
    """,
    database_="<database-name>",
)

# Loop through results and do something with them
for record in records:  (1)
    print(record.data())  # get record as dict

# Summary information  (2)
print("The query `{query}` returned {records_count} records in {time} ms.".format(
    query=summary.query, records_count=len(records),
    time=summary.result_available_after
))
```

- (1) `records`에는 `Record` 객체의 배열로 결과가 들어 있습니다.
- (2) `summary`에는 서버가 반환한 [실행 요약](result-summary.md)이 들어 있습니다.

## 데이터베이스 업데이트하기 {#_update_the_database}

데이터베이스에 있는 엔터티의 정보를 업데이트하려면 Cypher 절 [`MATCH`](https://neo4j.com/docs/cypher-manual/current/clauses/match/)와 [`SET`](https://neo4j.com/docs/cypher-manual/current/clauses/set/)을 사용합니다.

**노드 `Alice`를 업데이트하여 `age` 프로퍼티 추가하기**

```python
records, summary, keys = driver.execute_query("""
    MATCH (p:Person {name: $name})
    SET p.age = $age
    """, name="Alice", age=42,
    database_="<database-name>",
)
print(f"Query counters: {summary.counters}.")
```

새 관계를 만들어 이미 존재하는 두 노드에 연결하려면 Cypher 절 `MATCH`와 `CREATE`를 조합해 사용합니다.

**`Alice`와 `Bob` 사이에 `:KNOWS` 관계 만들기**

```python
records, summary, keys = driver.execute_query("""
    MATCH (alice:Person {name: $name})  (1)
    MATCH (bob:Person {name: $friend})  (2)
    CREATE (alice)-[:KNOWS]->(bob)  (3)
    """, name="Alice", friend="Bob",
    database_="<database-name>",
)
print(f"Query counters: {summary.counters}.")
```

- (1) 이름이 `Alice`인 사람 노드를 가져와 변수 `alice`에 바인딩합니다.
- (2) 이름이 `Bob`인 사람 노드를 가져와 변수 `bob`에 바인딩합니다.
- (3) `alice`에 바인딩된 노드에서 나가는 새 `:KNOWS` 관계를 만들고 이름이 `Bob`인 `Person` 노드를 연결합니다.

## 데이터베이스에서 삭제하기 {#_delete_from_the_database}

노드와 그 노드에 연결된 모든 관계를 제거하려면 Cypher 절 [`DETACH DELETE`](https://neo4j.com/docs/cypher-manual/current/clauses/delete/)를 사용합니다.

**`Alice` 노드 제거하기**

```python
# This does not delete _only_ p, but also all its relationships!
records, summary, keys = driver.execute_query("""
    MATCH (p:Person {name: $name})
    DETACH DELETE p
    """, name="Alice",
    database_="<database-name>",
)
print(f"Query counters: {summary.counters}.")
```

## 쿼리 매개변수 {#query-parameters}

**매개변수를 쿼리에 직접 하드코딩하거나 이어 붙이지 마세요**. 대신 항상 자리표시자를 사용하고 동적 데이터는 [Cypher 매개변수](https://neo4j.com/docs/cypher-manual/current/syntax/parameters/)로 제공하세요. 이유는 다음과 같습니다.

1. **성능상의 이점**: Neo4j는 쿼리를 컴파일하고 캐시하지만, 쿼리 구조가 바뀌지 않을 때만 그렇게 할 수 있습니다.
2. **보안상의 이유**: [Cypher 인젝션 방지](https://neo4j.com/developer/kb/protecting-against-cypher-injection/)를 참고하세요.

쿼리 매개변수는 여러 개의 키워드 인수로 전달하거나, 딕셔너리로 묶어 `parameters_` 키워드 인수의 값으로 전달할 수 있습니다. 둘을 섞어 쓰면 키워드 인수 매개변수가 딕셔너리의 매개변수보다 우선합니다.

**쿼리 매개변수를 키워드 인수로 전달하기**

```python
driver.execute_query(
    "MERGE (:Person {name: $name})",
    name="Alice", age=42,
    database_="<database-name>",
)
```

**쿼리 매개변수를 딕셔너리로 전달하기**

```python
parameters = {
    "name": "Alice",
    "age": 42
}
driver.execute_query(
    "MERGE (:Person {name: $name})",
    parameters_=parameters,
    database_="<database-name>",
)
```

**키워드로 전달하는 쿼리 매개변수의 이름은 밑줄 하나로 끝날 수 없습니다.** 이는 [키워드 구성 매개변수](#_query_configuration)와의 충돌을 피하기 위한 것입니다. 그런 매개변수 이름을 사용해야 한다면 `parameters_` 딕셔너리로 전달하세요.

!!! note "Note"

    쿼리 구조상 일부 위치에서 매개변수를 사용할 수 없는 경우가 있습니다. 그런 드문 사용 사례에 대해서는 [프로퍼티 키, 관계 타입, 레이블의 동적 값](query-advanced.md#_dynamic_values_in_property_keys_relationship_types_and_labels)을 참고하세요.

## 오류 처리 {#error-handling}

쿼리 실행은 여러 가지 이유로 실패할 수 있으며, 그에 따라 서로 다른 [예외](https://neo4j.com/docs/api/python-driver/current/api.html#errors)가 발생합니다. `driver.execute_query()`를 사용하면, 실패가 일시적인 것으로 판단될 때(예: 서버를 일시적으로 사용할 수 없는 경우) 드라이버가 실패한 쿼리를 자동으로 다시 실행합니다.

구성된 [최대 재시도 시간](https://neo4j.com/docs/api/python-driver/current/api.html#max-transaction-retry-time-ref)이 지난 뒤에도 작업이 계속 실패하면 예외가 발생합니다.

서버에서 오는 모든 예외는 [`Neo4jError`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.exceptions.Neo4jError)의 서브클래스입니다. 예외의 코드를 사용하면 특정 오류를 안정적으로 식별할 수 있습니다. 반면 오류 메시지는 안정적인 식별 기준이 아니므로 의존해서는 안 됩니다.

**기본 오류 처리**

```python
# from neo4j.exceptions import Neo4jError

try:
    driver.execute_query('MATCH (p:Person) RETURN', database_='<database-name>')
except Neo4jError as e:
    print('Neo4j error code:', e.code)
    print('Exception message:', e.message)
'''
Neo4j error code: Neo.ClientError.Statement.SyntaxError
Exception message: Invalid input '': expected an expression, '*', 'ALL' or 'DISTINCT' (line 1, column 24 (offset: 23))
"MATCH (p:Person) RETURN"
                        ^
'''
```

예외 객체는 오류를 GQL 상태 객체로도 노출합니다. [Neo4j 오류 코드](https://neo4j.com/docs/status-codes/current/errors/all-errors/)와 [GQL 오류 코드](https://neo4j.com/docs/status-codes/current/errors/gql-errors/)의 주된 차이는 GQL 쪽이 더 세분화되어 있다는 점입니다. 하나의 Neo4j 오류 코드가 더 구체적인 여러 GQL 오류 코드로 나뉠 수 있습니다.

예외를 유발한 실제 *원인*은 선택적 GQL 상태 객체인 `__cause__`에서 찾을 수 있는 경우가 있으며, 이 객체 자체도 예외(또는 `None`)입니다. 잡은 예외의 근본 원인에 도달하려면 원인 체인을 재귀적으로 따라가야 할 수도 있습니다. 아래 예제에서 예외의 GQL 상태 코드는 `42001`이지만, 오류의 실제 원인은 상태 코드 `42I06`을 가집니다.

**GQL 관련 메서드와 함께 `Neo4jError` 사용하기**

```python
# from neo4j.exceptions import Neo4jError

try:
    driver.execute_query('MATCH (p:Person) RETURN', database_='<database-name>')
except Neo4jError as e:
    print('Exception GQL status:', e.gql_status)
    print('Exception GQL status description:', e.gql_status_description)
    print('Exception GQL classification:', e.gql_classification)
    print('Exception GQL cause:', e.__cause__)
    print('Exception GQL diagnostic record:', e.diagnostic_record)
'''
Exception GQL status: 42001
Exception GQL status description: error: syntax error or access rule violation - invalid syntax
Exception GQL classification: GqlErrorClassification.CLIENT_ERROR
Exception GQL cause: {gql_status: 42I06} {gql_status_description: error: syntax error or access rule violation - invalid input. Invalid input '', expected: an expression, '*', 'ALL' or 'DISTINCT'.} {message: 42I06: Invalid input '', expected: an expression, '*', 'ALL' or 'DISTINCT'.} {diagnostic_record: {'_classification': 'CLIENT_ERROR', '_position': {'line': 1, 'column': 24, 'offset': 23}, 'OPERATION': '', 'OPERATION_CODE': '0', 'CURRENT_SCHEMA': '/'}} {raw_classification: CLIENT_ERROR}
Exception GQL diagnostic record: {'_classification': 'CLIENT_ERROR', '_position': {'line': 1, 'column': 24, 'offset': 23}, 'OPERATION': '', 'OPERATION_CODE': '0', 'CURRENT_SCHEMA': '/'}
'''
```

GQL 상태 코드는 서버에서 발생한 정확한 오류에 따라 애플리케이션이 다르게 동작하도록 하려는 경우에 특히 유용합니다.

**서로 다른 오류 코드 구분하기**

```python
# from neo4j.exceptions import Neo4jError

try:
    driver.execute_query('MATCH (p:Person) RETURN', database_='<database-name>')
except Neo4jError as e:
    if e.find_by_gql_status('42001'):
        # Neo.ClientError.Statement.SyntaxError
        # special handling of syntax error in query
        print(e.message)
    elif e.find_by_gql_status('42NFF'):
        # Neo.ClientError.Security.Forbidden
        # special handling of user not having CREATE permissions
        print(e.message)
    else:
        # handling of all other exceptions
        print(e.message)
```

!!! note "Note"

    GQL 상태 코드 `50N42`는 예외에 GQL 상태 객체가 없을 때 반환됩니다. 드라이버가 이전 버전의 Neo4j 서버에 연결된 경우에 발생할 수 있습니다. 향후 Neo4j 서버 버전에서 더 적절한 코드로 바뀔 수 있으므로 이 상태 코드에 의존하지 마세요.

!!! tip "Tip"

    일시적인 서버 오류는 원래 요청을 변경하지 않고 재시도할 수 있습니다. 오류가 일시적인지는 `Neo4jError.is_retryable()` 메서드로 알아낼 수 있으며, 이 메서드는 다시 시도하면 성공할 가능성이 있는지를 알려 줍니다. 이는 [명시적 트랜잭션](transactions.md#explicit-transactions)에서 쿼리를 실행할 때 실패한 쿼리를 다시 실행할 가치가 있는지 판단하는 데 특히 유용합니다.

## 쿼리 구성 {#_query_configuration}

추가 키워드 인수를 제공하여 `.execute_query()`의 기본 동작을 변경할 수 있습니다. 구성 매개변수에는 접미사 `_`가 붙습니다.

### 데이터베이스 선택 {#_database_selection}

데이터베이스가 하나뿐인 인스턴스에서도 `database_` 매개변수로 **항상 데이터베이스를 명시적으로 지정하세요**. 그러면 홈 데이터베이스를 알아내기 위해 서버까지 네트워크를 한 번 왕복하는 과정이 생략되므로 드라이버가 더 효율적으로 동작합니다. 데이터베이스를 지정하지 않으면 [사용자의 홈 데이터베이스](https://neo4j.com/docs/operations-manual/current/database-administration/#manage-databases-default)가 사용됩니다.

```python
driver.execute_query(
    "MATCH (p:Person) RETURN p.name",
    database_="<database-name>",
)
```

!!! tip "Tip"

    구성 방식으로 데이터베이스를 지정하는 것이 Cypher 절 [`USE`](https://neo4j.com/docs/cypher-manual/current/clauses/use/)보다 권장됩니다. 서버가 클러스터에서 실행되는 경우 `USE`가 있는 쿼리는 [서버 측 라우팅](https://neo4j.com/docs/operations-manual/current/clustering/setup/routing/#clustering-routing)이 활성화되어 있어야 합니다. 또한 첫 시도에서 올바른 클러스터 멤버에 도달하지 못해 요청한 데이터베이스가 있는 멤버로 라우팅되어야 할 수 있으므로 쿼리 실행이 더 오래 걸릴 수 있습니다.

### 요청 라우팅 {#_request_routing}

클러스터 환경에서는 기본적으로 모든 쿼리가 리더 노드로 전달됩니다. 읽기 쿼리의 성능을 높이려면 `routing_="r"` 인수를 사용해 쿼리를 읽기 노드로 라우팅할 수 있습니다.

```python
driver.execute_query(
    "MATCH (p:Person) RETURN p.name",
    routing_="r",  # short for neo4j.RoutingControl.READ
    database_="<database-name>",
)
```

!!! note "Note"

    읽기 모드에서 *쓰기* 쿼리를 실행하면 런타임 오류가 발생하지만, **접근 제어를 위해 이 동작에 의존해서는 안 됩니다.** 두 모드의 차이는 *읽기* 트랜잭션은 클러스터의 아무 노드로나 라우팅되고, *쓰기* 트랜잭션은 프라이머리로 전달된다는 점입니다. 읽기 모드로 제출된 쓰기 쿼리가 거부된다는 보안상의 보장은 없습니다.

### 다른 사용자로 쿼리 실행하기 {#impersonation}

`auth_` 매개변수를 사용하면 다른 사용자로 쿼리를 실행할 수 있습니다. 쿼리 수준에서 사용자를 전환하는 것이 새 `Driver` 객체를 만드는 것보다 비용이 적게 듭니다. 이때 쿼리는 지정한 사용자의 보안 컨텍스트(홈 데이터베이스, 권한 등) 안에서 실행됩니다.

```python
driver.execute_query(
    "MATCH (p:Person) RETURN p.name",
    auth_=("<username>", "<password>"),
    database_="<database-name>",
)
```

`impersonated_user_` 매개변수도 비슷한 기능을 제공합니다. 차이점은 가장할 사용자의 비밀번호를 알 필요가 없다는 것입니다. 다만 `Driver`를 만들 때 사용한 사용자에게 [적절한 권한](https://neo4j.com/docs/operations-manual/current/authentication-authorization/dbms-administration/dbms-impersonate-privileges/)이 있어야 합니다.

```python
driver.execute_query(
    "MATCH (p:Person) RETURN p.name",
    impersonated_user_="<username>",
    database_="<database-name>",
)
```

### 쿼리 결과 변환하기 {#_transform_query_result}

`result_transformer_` 인수를 사용하면 쿼리 결과를 다른 데이터 구조로 변환할 수 있습니다. 드라이버는 결과를 pandas 데이터프레임이나 그래프로 변환하는 내장 메서드를 제공하며, 직접 변환기를 만들 수도 있습니다.

자세한 내용은 [쿼리 결과 다루기](transformers.md)를 참고하세요.

## 전체 예제 {#_a_full_example}

```python
from neo4j import GraphDatabase
from neo4j.exceptions import Neo4jError

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

people = [{"name": "Alice", "age": 42, "friends": ["Bob", "Peter", "Anna"]},
          {"name": "Bob", "age": 19},
          {"name": "Peter", "age": 50},
          {"name": "Anna", "age": 30}]

with GraphDatabase.driver(URI, auth=AUTH) as driver:
    try:
        # Create some nodes
        for person in people:
            records, summary, keys = driver.execute_query(
                "MERGE (p:Person {name: $person.name, age: $person.age})",
                person=person,
                database_="<database-name>",
            )

        # Create some relationships
        for person in people:
            if person.get("friends"):
                records, summary, keys = driver.execute_query("""
                    MATCH (p:Person {name: $person.name})
                    UNWIND $person.friends AS friend_name
                    MATCH (friend:Person {name: friend_name})
                    MERGE (p)-[:KNOWS]->(friend)
                    """, person=person,
                    database_="<database-name>",
                )

        # Retrieve Alice's friends who are under 40
        records, summary, keys = driver.execute_query("""
            MATCH (p:Person {name: $name})-[:KNOWS]-(friend:Person)
            WHERE friend.age < $age
            RETURN friend
            """, name="Alice", age=40,
            routing_="r",
            database_="<database-name>",
        )
        # Loop through results and do something with them
        for record in records:
            print(record)
        # Summary information
        print("The query `{query}` returned {records_count} records in {time} ms.".format(
            query=summary.query, records_count=len(records),
            time=summary.result_available_after
        ))

    except Neo4jError as e:
        print(e)
        # further logging/processing
```

자세한 내용은 [API 문서 → Driver.execute_query()](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver.execute_query)를 참고하세요.

## 용어집 {#_glossary}

<a id="LTS"></a>LTS
:   *장기 지원*(Long Term Support) 릴리스는 여러 해 동안 지원이 보장되는 릴리스입니다. Neo4j 4.4와 5.26이 LTS 버전입니다.

<a id="Aura"></a>Aura
:   [Aura](https://neo4j.com/product/auradb/)는 Neo4j의 완전관리형 클라우드 서비스입니다. 무료 요금제와 유료 요금제가 모두 있습니다.

<a id="Cypher"></a>Cypher
:   [Cypher](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/)는 데이터베이스에서 데이터를 가져올 수 있는 Neo4j의 그래프 쿼리 언어입니다. SQL과 비슷하지만 그래프를 위한 언어입니다.

<a id="APOC"></a>APOC
:   [Awesome Procedures On Cypher(APOC)](https://neo4j.com/docs/apoc/current/)는 Cypher 자체로는 쉽게 표현할 수 없는 (많은) 함수를 모아 놓은 라이브러리입니다.

<a id="Bolt"></a>Bolt
:   [Bolt](https://neo4j.com/docs/bolt/current/)는 Neo4j 인스턴스와 드라이버 사이의 상호 작용에 사용되는 프로토콜입니다. 기본적으로 포트 7687에서 수신 대기합니다.

<a id="ACID"></a>ACID
:   원자성(Atomicity), 일관성(Consistency), 격리성(Isolation), 지속성(Durability)(ACID)은 데이터베이스 트랜잭션이 안정적으로 처리되도록 보장하는 속성입니다. ACID를 준수하는 DBMS는 장애가 발생하더라도 데이터베이스의 데이터가 정확하고 일관되게 유지되도록 합니다.

<a id="eventual_consistency"></a>최종 일관성(eventual consistency)
:   모든 클러스터 멤버가 *어느 시점에는* 데이터의 최신 버전을 저장하게 된다고 보장하면 그 데이터베이스는 최종 일관성을 가집니다.

<a id="causal_consistency"></a>인과적 일관성(causal consistency)
:   클러스터의 모든 멤버가 읽기 쿼리와 쓰기 쿼리를 같은 순서로 보게 되면 그 데이터베이스는 인과적 일관성을 가집니다. 이는 *최종 일관성*보다 강한 보장입니다.

<a id="NULL"></a>NULL
:   널 표시는 타입이 아니라 값이 없음을 나타내는 자리표시자입니다. 자세한 내용은 [Cypher → `null` 다루기](https://neo4j.com/docs/cypher-manual/current/values-and-types/working-with-null/)를 참고하세요.

<a id="transaction"></a>트랜잭션(transaction)
:   트랜잭션은 전체가 *커밋*되거나 실패 시 *롤백*되는 작업 단위입니다. 은행 이체를 예로 들 수 있습니다. 은행 이체에는 여러 단계가 있지만, 한 계좌에서 돈이 빠져나갔는데 다른 계좌에는 입금되지 않는 일을 막으려면 *모든* 단계가 성공하거나 모두 되돌려져야 합니다.

<a id="backpressure"></a>백프레셔(backpressure)
:   백프레셔는 데이터의 흐름에 반대로 작용하는 힘입니다. 클라이언트가 처리할 수 있는 속도보다 빠르게 들어오는 데이터에 압도되지 않도록 합니다.

<a id="bookmark"></a>북마크(bookmark)
:   *북마크*는 데이터베이스의 어떤 상태를 나타내는 토큰입니다. 쿼리와 함께 하나 이상의 북마크를 전달하면, 서버는 북마크가 나타내는 상태가 확립되기 전에는 그 쿼리가 실행되지 않도록 합니다.

<a id="transaction_function"></a>트랜잭션 함수(transaction function)
:   트랜잭션 함수는 `execute_read` 또는 `execute_write` 호출로 실행되는 콜백입니다. 서버 장애가 발생하면 드라이버가 콜백을 자동으로 다시 실행합니다.

<a id="Driver"></a>드라이버(Driver)
:   [`Driver`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver) 객체는 Neo4j 데이터베이스와 연결을 맺는 데 필요한 세부 정보를 담고 있습니다.
