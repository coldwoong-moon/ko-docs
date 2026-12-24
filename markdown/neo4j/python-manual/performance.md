<!-- 원문: https://neo4j.com/docs/python-manual/current/performance/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 성능 권장 사항

## Rust 확장 사용하기 {#rust-extension}

[Python 드라이버용 Rust 확장](https://github.com/neo4j-drivers/neo4j-python-driver-rust-ext)은 일반 드라이버에 비해 [3배에서 10배의 속도 향상](https://neo4j.com/developer-blog/python-driver-10x-faster-with-rust/)을 제공하는 대체 드라이버 패키지입니다. `pip install neo4j-rust-ext`로 설치할 수 있으며, `neo4j` 패키지와 함께 설치해도 되고 대신 설치해도 됩니다. 사용 방법 면에서 두 드라이버는 동일하며, 이 가이드의 모든 내용은 두 패키지 모두에 적용됩니다.

## 항상 대상 데이터베이스 지정하기 {#target-database}

[`Driver.execute_query()`의 `database_` 매개변수](query-simple.md#_database_selection)나 [새 세션을 만들 때의 `database` 매개변수](transactions.md#_database_selection)를 사용하여 **모든 쿼리에 대상 데이터베이스를 지정하세요**. 데이터베이스를 제공하지 않으면 드라이버는 기본 데이터베이스가 무엇인지 알아내기 위해 서버에 추가 요청을 보내야 합니다. 쿼리 하나에서는 오버헤드가 아주 작지만 수백 개의 쿼리에서는 상당해집니다.

### 좋은 사례 {#_good_practices}

```python
driver.execute_query("<QUERY>", database_="<database-name>")
```

```python
driver.session(database="<database-name>")
```

### 나쁜 사례 {#_bad_practices}

```python
driver.execute_query("<QUERY>")
```

```python
driver.session()
```

## 트랜잭션의 비용 인식하기 {#transactions-cost}

쿼리는 항상 서버의 [트랜잭션](#transaction) 안에서 실행되므로, 트랜잭션이 실행되는 동안 무슨 일이 일어나든(정전, 소프트웨어 충돌 등) 데이터베이스는 항상 일관된 상태로 끝납니다. [`.execute_query()`](query-simple.md)나 [`.execute_read/write()`](transactions.md#managed-transactions)로 시작한 트랜잭션은 실패하면 드라이버가 자동으로 재시도합니다. 트랜잭션의 오버헤드는 작지만, 트랜잭션 수가 늘어나면 누적됩니다.

워크로드가 커지면 각 쿼리에 어떤 수준의 격리가 필요한지 평가하고 트랜잭션을 의도적으로 사용하세요. *안전성*과 *성능*에 대한 요구에 따라 쿼리를 실행하는 방식은 크게 세 가지가 있습니다. 공짜는 없으며 둘 사이에는 항상 절충이 따른다는 점을 기억하세요.

1. **트랜잭션 1개 ⟷ 쿼리 1개(가장 낮은 처리량, 가장 높은 안전성)**<br> 격리와 자동 재시도가 보장되므로 장애에 대해서는 가장 안전한 실행 방식이지만, 트랜잭션 오버헤드가 쿼리 수에 비례해 늘어나므로 가장 느립니다.

    **쿼리 1000개를 각각 별도의 트랜잭션으로 실행하기**

    ```python
    for i in range(1000):
        driver.execute_query("<QUERY>", database_="<database-name>")
        # or session.execute_read/write() calls, each with one query
    ```

2. **트랜잭션 1개 ⟷ 쿼리 여러 개(더 높은 처리량, 높은 안전성)**<br> 여러 쿼리를 단일 트랜잭션으로 묶으면 트랜잭션 전체는 다른 트랜잭션과 격리되지만, 트랜잭션 안의 개별 쿼리는 서로 격리되지 않으며 쿼리 하나가 실패하면 모든 쿼리가 롤백됩니다.

    **쿼리 100개씩 트랜잭션 10개 실행하기**

    ```python
    def query(tx):
        for i in range(100):
            tx.run("<QUERY>")

    with driver.session(database="<database-name>") as session:
        for i in range(10):
            people = session.execute_read(query)
    ```

3. **자동 커밋 트랜잭션(가장 높은 처리량, 가장 낮은 안전성)**<br> [자동 커밋 트랜잭션](query-advanced.md#implicit-transactions)은 서버가 처리할 수 있는 한 최대한 빠르게 쿼리를 보냅니다. 실패한 쿼리는 재시도되지 않으며, 변경 사항이 언제 데이터베이스에 기록되는지에 대한 정확한 보장이 없습니다. 클라이언트 쪽의 상한 중 하나는 연결 풀의 크기입니다. `session.run()`을 호출할 때마다 연결을 하나 빌리므로, 병렬 작업의 양은 사용 가능한 연결 수로 제한됩니다.

    **쿼리 1000개를 자동 커밋 트랜잭션으로 실행하기**

    ```python
    with driver.session(database="<database-name>") as session:
        for i in range(1000):
            session.run("<QUERY>")
    ```

## 큰 결과 집합을 한꺼번에 가져오지 않기 {#lazy-eager-loading}

많은 레코드가 나올 수 있는 쿼리를 제출할 때는 모든 레코드를 한꺼번에 가져오지 마세요. Neo4j 서버는 레코드를 배치로 가져와 준비되는 대로 드라이버에 스트리밍할 수 있습니다. 결과를 지연 로딩하면 네트워크 트래픽과 (클라이언트와 서버 양쪽의) 메모리 사용량이 분산됩니다.

편의를 위해 [`.execute_query()`](query-simple.md)는 항상 모든 결과 레코드를 한꺼번에 가져옵니다(`EagerResult`의 `Eager`가 이를 뜻합니다). 결과를 지연 로딩하려면 [`.execute_read/write()`](transactions.md#managed-transactions)(또는 직접 처리하는 다른 형태의 [트랜잭션](transactions.md))를 사용하고, 결과를 처리할 때 `Result` 객체를 `list`로 변환하지 **말고** 순회해야 합니다.

결과 처리에 대한 자세한 내용은 [트랜잭션 → 쿼리 결과 처리하기](transactions.md#process-result)를 참고하세요.

**즉시 로딩과 지연 로딩 비교**

| 즉시 로딩 | 지연 로딩 |
| --- | --- |
| • 서버는 첫 번째 레코드라도 드라이버로 보내려면 먼저 저장소에서 모든 레코드를 읽어야 합니다(즉, 클라이언트가 첫 번째 레코드를 받기까지 시간이 더 걸립니다).<br>• 애플리케이션이 레코드를 하나라도 사용하려면 먼저 드라이버가 모든 레코드를 받아야 합니다.<br>• 클라이언트는 모든 레코드를 메모리에 보유해야 합니다. | • 서버는 첫 번째 레코드를 읽어 드라이버로 보냅니다.<br>• 애플리케이션은 첫 번째 레코드가 전송되는 즉시 레코드를 처리할 수 있습니다.<br>• 나머지 레코드에 대한 대기 시간과 리소스 소비는 애플리케이션이 레코드를 더 요청할 때까지 미루어집니다.<br>• 서버가 레코드를 가져오는 시간을 클라이언트 쪽 처리에 활용할 수 있습니다.<br>• 리소스 소비가 드라이버의 가져오기 크기로 제한됩니다. |

**즉시 로딩과 지연 로딩의 시간 및 메모리 비교**

```python
import neo4j
from time import sleep, time
import tracemalloc

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

# Returns 250 records, each with properties
# - `output` (an expensive computation, to slow down retrieval)
# - `dummyData` (a list of 10000 ints, about 8 KB).
slow_query = '''
UNWIND range(1, 250) AS s
RETURN reduce(s=s, x in range(1,1000000) | s + sin(toFloat(x))+cos(toFloat(x))) AS output,
       range(1, 10000) AS dummyData
'''
# Delay for each processed record
sleep_time = 0.5

def main():
    with neo4j.GraphDatabase.driver(URI, auth=AUTH) as driver:
        driver.verify_connectivity()

        start_time = time()
        log('LAZY LOADING (execute_read)')
        tracemalloc.start()
        lazy_loading(driver)
        log(f'Peak memory usage: {tracemalloc.get_traced_memory()[1]} bytes')
        tracemalloc.stop()
        log('--- %s seconds ---' % (time() - start_time))

        start_time = time()
        log('EAGER LOADING (execute_query)')
        tracemalloc.start()
        eager_loading(driver)
        log(f'Peak memory usage: {tracemalloc.get_traced_memory()[1]} bytes')
        tracemalloc.stop()
        log('--- %s seconds ---' % (time() - start_time))

def lazy_loading(driver):

    def process_records(tx):
        log('Submit query')
        result = tx.run(slow_query)

        for record in result:
            log(f'Processing record {int(record.get("output"))}')
            sleep(sleep_time)  # proxy for some expensive operation

    with driver.session(database='<database-name>') as session:
        processed_result = session.execute_read(process_records)

def eager_loading(driver):
    log('Submit query')
    records, _, _ = driver.execute_query(slow_query, database_='<database-name>')

    for record in records:
        log(f'Processing record {int(record.get("output"))}')
        sleep(sleep_time)  # proxy for some expensive operation

def log(msg):
    print(f'[{round(time(), 2)}] {msg}')

if __name__ == '__main__':
    main()
```

**출력**

```output
[1718014256.98] LAZY LOADING (execute_read)
[1718014256.98] Submit query
[1718014256.21] Processing record 0  (1)
[1718014256.71] Processing record 1
[1718014257.21] Processing record 2
...
[1718014395.42] Processing record 249
[1718014395.92] Peak memory usage: 786254 bytes
[1718014395.92] --- 135.9284942150116 seconds ---

[1718014395.92] EAGER LOADING (execute_query)
[1718014395.92] Submit query
[1718014419.82] Processing record 0  (2)
[1718014420.33] Processing record 1
[1718014420.83] Processing record 2
...
[1718014544.52] Processing record 249
[1718014545.02] Peak memory usage: 89587150 bytes  (3)
[1718014545.02] --- 149.70468592643738 seconds ---  (4)
```

- (1) 지연 로딩에서는 첫 번째 레코드를 더 일찍 사용할 수 있습니다.
- (2) 즉시 로딩에서는 결과가 소비된 뒤에야(즉, 서버가 레코드 250개를 모두 가져온 뒤에야) 첫 번째 레코드를 사용할 수 있습니다.
- (3) 즉시 로딩에서는 애플리케이션이 레코드 250개의 리스트를 구체화하므로 메모리 사용량이 더 큽니다.
- (4) 즉시 로딩에서는 클라이언트가 마지막 레코드를 받을 때까지 기다리므로 전체 실행 시간이 더 깁니다. 반면 지연 로딩에서는 서버가 다음 레코드를 가져오는 동안 클라이언트가 레코드를 처리할 수 있습니다. 또한 지연 로딩에서는 어떤 조건이 충족된 뒤 (`Result` 객체에 `.consume()`을 호출하여) 레코드 요청을 멈춤으로써 시간과 리소스를 절약할 수 있습니다.

!!! tip "Tip"

    드라이버의 [가져오기 크기(fetch size)](https://neo4j.com/docs/api/python-driver/6.0/api.html#fetch-size-ref)는 지연 로딩의 동작에 영향을 줍니다. 이 값은 서버가 가져오기 크기만큼의 레코드를 스트리밍한 뒤, 클라이언트가 따라잡을 때까지 기다렸다가 더 가져와 보내도록 지시합니다.

    가져오기 크기를 사용하면 보통 클라이언트 쪽의 메모리 소비를 제한할 수 있으며, 특히 레코드 크기의 편차가 작은 결과에서 그렇습니다. 레코드 하나가 매우 크다면 드라이버는 여전히 객체 전체를 위한 공간을 할당해야 하므로, 가져오기 크기가 작더라도 메모리 사용량이 커질 수 있습니다.

    반면 가져오기 크기가 서버 쪽의 메모리 소비를 항상 제한하지는 않으며, 이는 쿼리에 따라 다릅니다. 예를 들어 [`ORDER BY`](https://neo4j.com/docs/cypher-manual/current/clauses/order-by/)가 있는 쿼리는 레코드를 클라이언트로 스트리밍하기 전에 정렬을 위해 전체 결과 집합을 메모리에 로드해야 합니다.

    가져오기 크기가 작을수록 클라이언트와 서버가 주고받아야 하는 메시지가 많아집니다. 특히 서버의 지연 시간이 크다면 작은 가져오기 크기가 성능을 떨어뜨릴 수 있습니다.

## 읽기 쿼리를 클러스터의 읽기 노드로 라우팅하기 {#read-mode}

클러스터에서는 다음과 같은 방법으로 **읽기 쿼리를 아무 읽기 노드로나 라우팅하세요**.

- [`Driver.execute_query()`](query-simple.md#_request_routing) 호출에서 `routing_="r"`을 지정합니다.
- `Session.execute_write()` 대신 `Session.execute_read()`를 사용합니다(관리형 트랜잭션).
- [새 세션을 만들 때 `default_access_mode=neo4j.READ_ACCESS`를 설정합니다](transactions.md#_request_routing)(명시적 트랜잭션).

### 좋은 사례 {#_good_practices_2}

```python
driver.execute_query("MATCH (p:Person) RETURN p", routing_="r")
```

```python
session.execute_read(lambda tx: tx.run("MATCH (p:Person) RETURN p"))
```

### 나쁜 사례 {#_bad_practices_2}

```python
driver.execute_query("MATCH (p:Person) RETURN p")
# defaults to routing = writers
```

```python
session.execute_write(lambda tx: tx.run("MATCH (p:Person) RETURN p"))
# don't ask to write on a read-only operation
```

## 인덱스 만들기 {#indexes}

**자주 필터링하는 프로퍼티에는 인덱스를 만드세요**. 예를 들어 `name` 프로퍼티로 `Person` 노드를 자주 조회한다면 `Person.name`에 인덱스를 만드는 것이 유익합니다. 노드와 관계 모두에 대해 Cypher 절 `CREATE INDEX`로 인덱스를 만들 수 있습니다.

```python
# Create an index on Person.name
driver.execute_query("CREATE INDEX person_name FOR (n:Person) ON (n.name)")
```

자세한 내용은 [검색 성능을 위한 인덱스](https://neo4j.com/docs/cypher-manual/current/indexes-for-search-performance/)를 참고하세요.

## 쿼리 프로파일링하기 {#profile-queries}

성능을 개선할 수 있는 쿼리를 찾으려면 [쿼리를 프로파일링](https://neo4j.com/docs/cypher-manual/current/appendix/tutorials/basic-query-tuning/#_profile_query)하세요. 쿼리 앞에 `PROFILE`을 붙이면 프로파일링할 수 있습니다. 쿼리가 너무 느려서 합리적인 시간 안에 실행조차 할 수 없다면 `PROFILE` 대신 `EXPLAIN`을 앞에 붙일 수 있습니다. 그러면 쿼리를 실행하지 않고 서버가 쿼리 실행에 사용할 계획만 반환합니다.

자세한 내용은 [쿼리 실행 요약 살펴보기 → 쿼리 실행 계획](result-summary.md#execution-plan)을 참고하세요.

## 노드 레이블 지정하기 {#node-labels}

모든 쿼리에서 **노드 레이블을 지정하세요**. 그러면 쿼리 플래너가 더 효율적으로 작동하고, 사용할 수 있는 인덱스를 활용할 수 있습니다. 레이블을 결합하는 방법은 [Cypher → 레이블 표현식](https://neo4j.com/docs/cypher-manual/current/patterns/reference/node-and-relationship-patterns/#label-expressions)을 참고하세요.

### 좋은 사례 {#_good_practices_3}

```python
driver.execute_query("MATCH (p:Person|Animal {name: $name}) RETURN p", name="Alice")
```

```python
with driver.session(database="<database-name>") as session:
    session.run("MATCH (p:Person|Animal {name: $name}) RETURN p", name="Alice")
```

### 나쁜 사례 {#_bad_practices_3}

```python
driver.execute_query("MATCH (p {name: $name}) RETURN p", name="Alice")
```

```python
with driver.session(database="<database-name>") as session:
    session.run("MATCH (p {name: $name}) RETURN p", name="Alice")
```

## 데이터 일괄 생성 {#batch-data-creation}

Cypher 절 [`WITH`](https://neo4j.com/docs/cypher-manual/current/clauses/with/)와 [`UNWIND`](https://neo4j.com/docs/cypher-manual/current/clauses/unwind/)를 사용하여 **많은 레코드를 만드는 쿼리는 일괄 처리하세요**.

### 좋은 사례 {#_good_practice}

**모든 값을 담은 쿼리 하나를 제출하기**

```python
numbers = [{"value": random()} for _ in range(10000)]
driver.execute_query("""
    UNWIND $numbers AS node
    MERGE (:Number {value: node.value})
    """, numbers=numbers,
)
```

### 나쁜 사례 {#_bad_practice}

**값마다 하나씩 많은 단일 쿼리를 제출하기**

```python
for _ in range(10000):
    driver.execute_query("MERGE (:Number {value: $value})", value=random())
```

!!! tip "Tip"

    새 데이터베이스에 대량의 데이터를 *처음 가져올* 때 가장 효율적인 방법은 [`neo4j-admin database import`](https://neo4j.com/docs/operations-manual/current/tutorial/neo4j-admin-import/) 명령입니다.

## 쿼리 매개변수 사용하기 {#query-parameters}

값을 쿼리에 하드코딩하거나 이어 붙이지 말고 **항상 [쿼리 매개변수](query-simple.md#query-parameters)를 사용하세요**. Cypher 인젝션을 막아 줄 뿐 아니라 데이터베이스의 쿼리 캐시를 더 잘 활용할 수 있습니다.

### 좋은 사례 {#_good_practices_4}

```python
driver.execute_query("MATCH (p:Person {name: $name}) RETURN p", name="Alice")
```

```python
with driver.session(database="<database-name>") as session:
    session.run("MATCH (p:Person {name: $name}) RETURN p", name="Alice")
```

### 나쁜 사례 {#_bad_practices_4}

```python
driver.execute_query("MATCH (p:Person {name: 'Alice'}) RETURN p")
# or
name = "Alice"
driver.execute_query("MATCH (p:Person {name: '" + name + "'}) RETURN p")
```

```python
with driver.session(database="<database-name>") as session:
    session.run("MATCH (p:Person {name: 'Alice'}) RETURN p")
    # or
    name = "Alice"
    session.run("MATCH (p:Person {name: '" + name + "'}) RETURN p")
```

## 동시성 {#concurrency}

멀티스레딩이든 드라이버의 비동기 버전이든 **[동시성](concurrency.md)을 사용하세요**. 애플리케이션에서 복잡하고 시간이 오래 걸리는 쿼리를 병렬화하면 성능에 더 큰 영향을 주지만, 단순한 쿼리를 많이 실행하는 경우에는 효과가 크지 않을 수 있습니다.

## 생성할 때 필요한 경우에만 `MERGE` 사용하기 {#merge}

Cypher 절 [`MERGE`](https://neo4j.com/docs/cypher-manual/current/clauses/merge/)는 지정한 패턴과 정확히 같은 것이 이미 있을 때 중복 데이터를 피할 수 있으므로 데이터 생성에 편리합니다. 그러나 이 절을 사용하면 데이터베이스가 쿼리를 *두 번* 실행해야 합니다. 먼저 패턴을 [`MATCH`](https://neo4j.com/docs/cypher-manual/current/clauses/match/)해야 하고, 그런 다음에야 (필요하면) 패턴을 [`CREATE`](https://neo4j.com/docs/cypher-manual/current/clauses/create/)할 수 있습니다.

삽입하는 데이터가 새 데이터임을 이미 알고 있다면 `MERGE`를 사용하지 말고 직접 `CREATE`를 사용하세요. 그러면 데이터베이스 쿼리 수가 사실상 절반으로 줄어듭니다.

## 알림 필터링하기 {#filter-notifications}

서버가 발생시킬 [알림의 범주와 심각도를 필터링](result-summary.md#_filter_notifications)하세요.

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
