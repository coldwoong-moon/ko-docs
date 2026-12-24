<!-- 원문: https://neo4j.com/docs/python-manual/current/query-advanced/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 추가 쿼리 메커니즘

## 암시적(자동 커밋) 트랜잭션 {#implicit-transactions}

!!! tip "Tip"

    [`CALL { ... } IN TRANSACTIONS`](https://neo4j.com/docs/cypher-manual/current/subqueries/subqueries-in-transactions/) 쿼리에는 암시적 트랜잭션만 사용할 수 있습니다.

암시적 트랜잭션은 가장 기본적이고 제한된 형태의 트랜잭션입니다. [`.execute_query()`](query-simple.md)나 [관리형 트랜잭션](transactions.md#managed-transactions)과 달리, 암시적 트랜잭션은 자동 재시도에 대해 제한적인 보장만 제공합니다. 버전 6.2부터 서버가 멱등으로 표시한 오류가 발생하면 암시적 트랜잭션을 한 번 재시도합니다. 드라이버 수준과 세션 수준 모두에서 구성 옵션 [`disable_auto_commit_retries`](https://neo4j.com/docs/api/python-driver/current/api.html#session-disable-auto-commit-retries-ref)로 암시적 트랜잭션의 자동 재시도를 비활성화할 수 있습니다.

암시적 트랜잭션은 [`Session.run()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.run) 메서드로 실행합니다. 이 메서드는 [적절히 처리](transactions.md#process-result)해야 하는 `Result` 객체를 반환합니다.

```python
with driver.session(database="<database-name>") as session:
    res = session.run("CREATE (a:Person {name: $name})", name="Licia")
    res.consume()
```

암시적 트랜잭션이 확실히 커밋되도록 하려면 모든 레코드를 소비하세요(결과에 `.consume()`을 호출하거나 모든 레코드를 순회합니다). 모든 레코드를 소비하지 않으면 예상 밖의 동작이 나타날 수 있습니다. 세션의 수명 중 암시적 트랜잭션이 정확히 언제 커밋되는지에 대한 보장이 없기 때문입니다.

!!! warning "Caution"

    암시적 트랜잭션을 커밋하기 위해 세션 종료에 의존하지 마세요. 보류 중인 쿼리는 세션이 닫히기 전에 데이터베이스에 커밋되지만 성공한다는 보장이 없으며, 결과를 어떤 방식으로든 명시적으로 처리하지 않으면 예외가 발생하지 않습니다. 다음 예제에는 잘못된 쿼리가 들어 있지만 예외가 발생하지 않을 수 있습니다.

    ```python
    with driver.session(database="<database-name>") as session:
        session.run("""
        UNWIND [4, 2, 1, 0] AS i
        CALL (i) {
          CREATE (:Person {num: 100/i}) // Fails for i = 0
        } IN TRANSACTIONS OF 2 ROWS
        RETURN i
        """)
    ```

드라이버는 `session.run()` 호출의 쿼리가 데이터베이스와의 읽기 세션을 필요로 하는지 쓰기 세션을 필요로 하는지 알아낼 수 없으므로 기본적으로 쓰기로 처리합니다. 암시적 트랜잭션에 읽기 쿼리만 있다면, 세션을 만들 때 키워드 인수 `default_access_mode=neo4j.READ_ACCESS`를 설정하여 [이를 드라이버에 알리면](transactions.md#_request_routing) 성능이 향상됩니다.

### CSV 파일 가져오기 {#_import_csv_files}

`Session.run()`의 가장 일반적인 사용 사례는 Cypher 절 [`LOAD CSV`](https://neo4j.com/docs/cypher-manual/current/clauses/load-csv/)로 대용량 CSV 파일을 데이터베이스로 가져오면서 트랜잭션의 크기로 인한 타임아웃 오류를 방지하는 것입니다.

**CSV 데이터를 Neo4j 데이터베이스로 가져오기**

```python
with driver.session(database="<database-name>") as session:
    result = session.run("""
        LOAD CSV FROM 'https://data.neo4j.com/bands/artists.csv' AS line
        CALL {
            WITH line
            MERGE (:Artist {name: line[1], age: toInteger(line[2])})
        } IN TRANSACTIONS OF 2 ROWS
    """)
    print(result.consume().counters)
```

!!! note "Note"

    `LOAD CSV`가 편리할 수 있지만, CSV 파일의 파싱을 Python 애플리케이션에 맡기고 `LOAD CSV`를 사용하지 않는 것도 *잘못*은 아닙니다. 오히려 파싱 로직을 애플리케이션으로 옮기면 가져오기 과정을 더 잘 제어할 수 있습니다. 효율적인 대량 데이터 삽입은 [성능 → 데이터 일괄 생성](performance.md#batch-data-creation)을 참고하세요.

자세한 내용은 [Cypher → 절 → Load CSV](https://neo4j.com/docs/cypher-manual/current/clauses/load-csv/)를 참고하세요.

### 트랜잭션 구성 {#_transaction_configuration}

[`Query`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Query) 객체를 사용하면 쿼리 타임아웃을 지정하고 트랜잭션에 메타데이터를 첨부할 수 있습니다. 메타데이터는 ([`unit_of_work`](transactions.md#unit_of_work-decorator) 데코레이터에서 설명한 대로) 서버 로그에 표시됩니다.

```python
from neo4j import Query

with driver.session(database="<database-name>") as session:
    query = Query("CREATE (a:Person {name: $name})",
                  timeout=1.0,
                  metadata={"app_name": "people"})
    result = session.run(query, name="John")
```

## 프로퍼티 키, 관계 타입, 레이블의 동적 값 {#_dynamic_values_in_property_keys_relationship_types_and_labels}

일반적으로 매개변수를 쿼리에 직접 이어 붙이지 말고 [쿼리 매개변수](query-simple.md#query-parameters)를 사용해야 합니다. 그러나 쿼리 구조상 일부 위치에서 매개변수를 사용할 수 없는 경우가 있습니다. 매개변수는 리터럴과 표현식, 그리고 [노드 레이블과 관계 타입](https://neo4j.com/docs/cypher-manual/current/clauses/match/#dynamic-match)에는 사용할 수 있지만 프로퍼티 키에는 사용할 수 없으므로 `MATCH (n) WHERE n.$param = 'something'`은 유효하지 않습니다.

문자열을 이어 붙일 때는 [Cypher 인젝션](https://neo4j.com/developer/kb/protecting-against-cypher-injection/)을 막기 위해 동적 값을 백틱으로 감싸고 직접 이스케이프하세요. Cypher는 유니코드를 처리하므로 유니코드 리터럴 `\u0060`도 처리해야 한다는 점에 유의하세요.

**이어 붙이기 전에 동적 프로퍼티 키를 직접 이스케이프하기**

```python
key = "nam\\u0060e"
# convert \u0060 to literal backtick and then escape backticks
escaped_key = key.replace("\\u0060", "`").replace("`", "``")

driver.execute_query(
    f"MATCH (p:Person {{`{escaped_key}`: $name}}) RETURN p.name",
    name="Alice",
    database_="<database-name>"
)
# rewritten to
# MATCH (p:Person {`nam``e`: $name}) RETURN p.name
```

문자열을 이어 붙이지 않는 또 다른 방법은 동적 레이블과 프로퍼티 키를 지원하는 [`apoc.merge.node`](https://neo4j.com/docs/apoc/current/overview/apoc.merge/apoc.merge.node/)와 같은 [APOC](#APOC) 프로시저를 사용하는 것입니다.

**`apoc.merge.node`를 사용해 동적 레이블/프로퍼티 키를 가진 노드 만들기**

```python
property_key = "name"
label = "Person"

driver.execute_query(
    "CALL apoc.merge.node($labels, $properties)",
    labels=[label], properties={property_key: "Alice"},
    database_="<database-name>"
)
```

!!! note "Note"

    Docker에서 Neo4j를 실행한다면 컨테이너를 시작할 때 APOC를 활성화해야 합니다. [APOC → 설치 → Docker](https://neo4j.com/docs/apoc/current/installation/#docker)를 참고하세요.

## 로깅 {#_logging}

드라이버는 기본 `logging` 라이브러리를 통해 `neo4j`라는 이름의 로거에 메시지를 기록합니다. 로그 메시지를 표준 출력으로 보내려면 [watch](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.debug.watch) 함수를 사용하세요.

```python
import sys
from neo4j.debug import watch

watch("neo4j", out=sys.stdout)
```

**드라이버 연결 시의 로그 출력 예**

```log
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,616  [#0000]  _: <POOL> created, routing address IPv4Address(('localhost', 7687))
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,616  [#0000]  _: <POOL> acquire routing connection, access_mode='WRITE', database='neo4j'
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,616  [#0000]  _: <ROUTING> checking table freshness (readonly=False): table expired=True, has_server_for_mode=False, table routers={IPv4Address(('localhost', 7687))} => False
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,616  [#0000]  _: <POOL> attempting to update routing table from IPv4Address(('localhost', 7687))
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,616  [#0000]  _: <RESOLVE> in: localhost:7687
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,617  [#0000]  _: <RESOLVE> dns resolver out: 127.0.0.1:7687
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,617  [#0000]  _: <POOL> _acquire router connection, database='neo4j', address=ResolvedIPv4Address(('127.0.0.1', 7687))
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,617  [#0000]  _: <POOL> trying to hand out new connection
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,617  [#0000]  C: <OPEN> 127.0.0.1:7687
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,619  [#AF18]  C: <MAGIC> 0x6060B017
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,619  [#AF18]  C: <HANDSHAKE> 0x00000005 0x00020404 0x00000104 0x00000003
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,620  [#AF18]  S: <HANDSHAKE> 0x00000005
[DEBUG   ] [Thread 139807941394432] [Task None           ] 2023-03-31 09:31:39,620  [#AF18]  C: HELLO {'user_agent': 'neo4j-python/5.6.0 Python/3.10.6-final-0 (linux)', 'routing': {'address': 'localhost:7687'}, 'scheme': 'basic', 'principal': 'neo4j', 'credentials': '*******'}
```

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
