<!-- 원문: https://neo4j.com/docs/python-manual/current/transactions/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 직접 트랜잭션 실행하기

[`execute_query()`로 데이터베이스를 쿼리](query-simple.md)하면 드라이버가 자동으로 *트랜잭션*을 만듭니다. 트랜잭션은 전체가 *커밋*되거나 실패 시 *롤백*되는 작업 단위입니다. 예를 들어 [데이터베이스를 업데이트](query-simple.md#_update_the_database)할 때 `MATCH`와 `CREATE`를 이어서 사용하는 것처럼 하나의 쿼리에 여러 Cypher 문을 포함할 수는 있지만, 여러 쿼리를 두고 그 사이에 클라이언트 로직을 끼워 넣을 수는 없습니다.

이러한 고급 사용 사례를 위해 드라이버는 트랜잭션을 직접 제어하는 함수를 제공합니다. 가장 일반적인 형태는 *관리형 트랜잭션*이며, `.execute_query()`의 흐름을 풀어헤쳐 더 많은 지점에서 원하는 동작을 지정할 수 있게 하는 방법이라고 생각하면 됩니다.

## 세션 만들기 {#_create_a_session}

트랜잭션을 실행하기 전에 *세션*을 얻어야 합니다. 세션은 드라이버와 서버 사이의 쿼리 채널 역할을 하며, [인과적 일관성](#causal_consistency)이 지켜지도록 보장합니다.

세션은 [`Driver.session()`](https://neo4j.com/docs/api/python-driver/current/api.html#session) 메서드로 만들며, 키워드 인수 `database`로 [대상 데이터베이스](#_database_selection)를 지정할 수 있습니다. 다른 매개변수는 [세션 구성](#_session_configuration)을 참고하세요.

```python
with driver.session(database="<database-name>") as session:
    ...
```

세션을 만드는 것은 가벼운 작업이므로 큰 비용 없이 세션을 만들고 없앨 수 있습니다. 사용이 끝나면 항상 [세션을 닫으세요](#_close_sessions).

**세션은 스레드 안전하지 *않습니다***. 주 `Driver` 객체는 스레드 간에 공유할 수 있지만, 세션은 스레드마다 따로 만들어야 합니다.

## 관리형 트랜잭션 실행하기 {#managed-transactions}

트랜잭션에는 여러 쿼리가 들어갈 수 있습니다. Neo4j는 [ACID](#ACID)를 준수하므로 **트랜잭션 안의 쿼리는 전체가 실행되거나 전혀 실행되지 않습니다**. 트랜잭션의 일부만 성공하고 나머지는 실패하는 일은 없습니다. 함께 작동하여 하나의 *논리적* 데이터베이스 작업을 이루는 관련 쿼리를 묶을 때 트랜잭션을 사용하세요.

관리형 트랜잭션은 데이터베이스에서 데이터를 가져오려는지 변경하려는지에 따라 [`Session.execute_read()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.execute_read) 메서드나 [`Session.execute_write()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.execute_write) 메서드로 만듭니다. 두 메서드 모두 *트랜잭션 함수* 콜백을 받으며, 이 콜백이 쿼리를 수행하고 결과를 처리하는 일을 맡습니다.

**이름이 `Al`로 시작하는 사람 가져오기**

```python
def match_person_nodes(tx, name_filter): (3)
    result = tx.run(""" (4)
        MATCH (p:Person) WHERE p.name STARTS WITH $filter
        RETURN p.name AS name ORDER BY name
        """, filter=name_filter)
    return list(result)  # a list of Record objects (5)

with driver.session(database="<database-name>") as session:  (1)
    people = session.execute_read(  (2)
        match_person_nodes,
        "Al",
    )
    for person in people:
        print(person.data())  # obtain dict representation
```

- (1) 세션을 만듭니다. 하나의 세션은 여러 쿼리의 컨테이너가 될 수 있습니다. `with` 구문으로 만들지 않았다면 사용이 끝난 뒤 닫는 것을 잊지 마세요.
- (2) `.execute_read()`(또는 `.execute_write()`) 메서드는 트랜잭션의 진입점입니다. *트랜잭션 함수* 콜백과 임의 개수의 위치 인수 및 키워드 인수를 받으며, 이 인수들은 트랜잭션 함수로 전달됩니다.
- (3) 트랜잭션 함수 콜백은 쿼리 실행을 담당합니다.
- (4) [`Transaction.run()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Transaction.run) 메서드로 쿼리를 실행합니다. 쿼리를 실행할 때마다 [`Result`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Result) 객체가 반환됩니다.
- (5) `Result`의 메서드를 사용하여 [결과를 처리](#process-result)합니다.

**매개변수를 쿼리에 직접 하드코딩하거나 이어 붙이지 마세요**. 성능과 보안을 위해 대신 [쿼리 매개변수](query-simple.md#query-parameters)를 사용하세요.

**트랜잭션 함수는 `Result` 객체를 직접 반환해서는 안 됩니다**. 대신 항상 어떤 방식으로든 [결과를 처리](#process-result)하고, 최소한 리스트로 변환하세요. 트랜잭션 함수 안에서 `return` 문은 트랜잭션을 커밋하며, 예외가 발생하면 트랜잭션은 자동으로 롤백됩니다.

**여러 쿼리, 클라이언트 로직, 롤백 가능성이 있는 트랜잭션**

```python
from neo4j import GraphDatabase

URI = "<database-uri>"
AUTH = ("<username>", "<password>")
employee_threshold=10

def main():
    with GraphDatabase.driver(URI, auth=AUTH) as driver:
        with driver.session(database="<database-name>") as session:
            for i in range(100):
                name = f"Thor{i}"
                org_id = session.execute_write(employ_person_tx, name)
                print(f"User {name} added to organization {org_id}")

def employ_person_tx(tx, name):
    # Create new Person node with given name, if not exists already
    result = tx.run("""
        MERGE (p:Person {name: $name})
        RETURN p.name AS name
        """, name=name
    )

    # Obtain most recent organization ID and the number of people linked to it
    result = tx.run("""
        MATCH (o:Organization)
        RETURN o.id AS id, COUNT{(p:Person)-[r:WORKS_FOR]->(o)} AS employees_n
        ORDER BY o.created_date DESC
        LIMIT 1
    """)
    org = result.single()

    if org is not None and org["employees_n"] == 0:
        raise Exception("Most recent organization is empty.")
        # Transaction will roll back -> not even Person is created!

    # If org does not have too many employees, add this Person to that
    if org is not None and org.get("employees_n") < employee_threshold:
        result = tx.run("""
            MATCH (o:Organization {id: $org_id})
            MATCH (p:Person {name: $name})
            MERGE (p)-[r:WORKS_FOR]->(o)
            RETURN $org_id AS id
            """, org_id=org["id"], name=name
        )

    # Otherwise, create a new Organization and link Person to it
    else:
        result = tx.run("""
            MATCH (p:Person {name: $name})
            CREATE (o:Organization {id: randomuuid(), created_date: datetime()})
            MERGE (p)-[r:WORKS_FOR]->(o)
            RETURN o.id AS id
            """, name=name
        )

    # Return the Organization ID to which the new Person ends up in
    return result.single()["id"]

if __name__ == "__main__":
    main()
```

실패가 일시적인 것으로 판단되면(예: 서버를 일시적으로 사용할 수 없는 경우) 드라이버는 실패한 트랜잭션을 자동으로 다시 실행합니다. 구성된 [최대 재시도 시간](https://neo4j.com/docs/api/python-driver/current/api.html#max-transaction-retry-time)이 지난 뒤에도 작업이 계속 실패하면 오류가 발생합니다.

트랜잭션이 다시 실행될 수 있으므로 **트랜잭션 함수는 *멱등*이어야 합니다**(즉, 여러 번 실행해도 같은 효과를 내야 합니다). 몇 번이나 실행될지 미리 알 수 없기 때문입니다. 실제로는 예를 들어 전역 변수를 수정하거나 전역 변수에 의존해서는 안 된다는 뜻입니다. 트랜잭션 함수는 여러 번 실행될 수 있지만, 그 안의 데이터베이스 쿼리는 항상 한 번만 실행된다는 점에 유의하세요.

세션은 여러 트랜잭션을 연달아 실행할 수 있지만 **한 세션 안에서 특정 시점에 활성 상태일 수 있는 트랜잭션은 하나뿐입니다**. 여러 트랜잭션을 동시에 유지하려면 동시 세션을 여러 개 사용하세요.

### 트랜잭션 함수 구성 {#unit_of_work-decorator}

데코레이터 [`unit_of_work()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.unit_of_work)를 사용하면 트랜잭션 함수를 더 세밀하게 제어할 수 있습니다. 다음을 지정할 수 있습니다.

- 트랜잭션 타임아웃(초). 이보다 오래 실행되는 트랜잭션은 서버가 종료합니다. 기본값은 서버 쪽에서 설정됩니다. 최솟값은 1밀리초(`0.001`)입니다.
- 트랜잭션에 첨부되는 메타데이터 딕셔너리. 이 메타데이터는 서버의 `query.log`에 기록되며 Cypher 명령 `SHOW TRANSACTIONS`의 출력에 표시됩니다. 트랜잭션에 태그를 붙일 때 사용하세요.

```python
from neo4j import unit_of_work

@unit_of_work(timeout=5, metadata={"app_name": "people_tracker"})
def count_people(tx):
    result = tx.run("MATCH (a:Person) RETURN count(a) AS people")
    record = result.single()
    return record["people"]

with driver.session(database="<database-name>") as session:
    people_n = session.execute_read(count_people)
```

## 명시적 트랜잭션 실행하기 {#explicit-transactions}

[`Session.begin_transaction()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.begin_transaction) 메서드로 트랜잭션을 직접 시작하면 트랜잭션을 완전히 제어할 수 있습니다. 그런 다음 [`Transaction.run()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Transaction.run) 메서드로 명시적 트랜잭션 안에서 쿼리를 실행합니다.

```python
with driver.session(database="<database-name>") as session:
    with session.begin_transaction() as tx:
        # use tx.run() to run queries and tx.commit() when done
        tx.run("<QUERY 1>")
        tx.run("<QUERY 2>")

        tx.commit()
```

명시적 트랜잭션은 [`Transaction.commit()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Transaction.commit)으로 커밋하거나 [`Transaction.rollback()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Transaction.rollback)으로 롤백할 수 있습니다. 명시적인 동작을 취하지 않으면 드라이버가 트랜잭션의 수명이 끝날 때 자동으로 롤백합니다.

!!! tip "Tip"

    `tx.run()`으로 실행한 쿼리가 일시적인 서버 오류로 실패한 경우에는 원래 요청을 변경하지 않고 재시도할 수 있습니다. 오류가 일시적인지는 `Neo4jError.is_retryable()` 메서드로 알아낼 수 있으며, 이 메서드는 다시 시도하면 성공할 가능성이 있는지를 알려 줍니다.

명시적 트랜잭션은 같은 트랜잭션의 Cypher 실행을 여러 함수에 나누어야 하는 애플리케이션이나, 단일 트랜잭션 안에서 여러 쿼리를 실행해야 하지만 관리형 트랜잭션이 제공하는 자동 재시도는 필요 없는 애플리케이션에 가장 유용합니다.

**외부 API가 관련된 명시적 트랜잭션 예제**

```python
import neo4j

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

def main():
    with neo4j.GraphDatabase.driver(URI, auth=AUTH) as driver:
        customer_id = create_customer(driver)
        other_bank_id = 42
        transfer_to_other_bank(driver, customer_id, other_bank_id, 999)

def create_customer(driver):
    result, _, _ = driver.execute_query("""
        MERGE (c:Customer {id: rand()})
        RETURN c.id AS id
    """, database_ = "<database-name>")
    return result[0]["id"]

def transfer_to_other_bank(driver, customer_id, other_bank_id, amount):
    with driver.session(database="<database-name>") as session:
        with session.begin_transaction() as tx:
            if not customer_balance_check(tx, customer_id, amount):
                # give up
                return

            other_bank_transfer_api(customer_id, other_bank_id, amount)
            # Now the money has been transferred => can't rollback anymore
            # (cannot rollback external services interactions)

            try:
                decrease_customer_balance(tx, customer_id, amount)
                tx.commit()
            except Exception as e:
                request_inspection(customer_id, other_bank_id, amount, e)
                raise  # roll back

def customer_balance_check(tx, customer_id, amount):
    query = ("""
        MATCH (c:Customer {id: $id})
        RETURN c.balance >= $amount AS sufficient
    """)
    result = tx.run(query, id=customer_id, amount=amount)
    record = result.single(strict=True)
    return record["sufficient"]

def other_bank_transfer_api(customer_id, other_bank_id, amount):
    # make some API call to other bank
    pass

def decrease_customer_balance(tx, customer_id, amount):
    query = ("""
        MATCH (c:Customer {id: $id})
        SET c.balance = c.balance - $amount
    """)
    result = tx.run(query, id=customer_id, amount=amount)
    result.consume()

def request_inspection(customer_id, other_bank_id, amount, e):
    # manual cleanup required; log this or similar
    print("WARNING: transaction rolled back due to exception:", repr(e))
    print("customer_id:", customer_id, "other_bank_id:", other_bank_id,
          "amount:", amount)

if __name__ == "__main__":
    main()
```

## 쿼리 결과 처리하기 {#process-result}

쿼리에 대한 드라이버의 출력은 [`Result`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Result) 객체이며, 이 객체는 클라이언트 쪽에서 어느 정도 파싱이 필요한 풍부한 데이터 구조로 Cypher 결과를 감쌉니다. 알아 두어야 할 주요 사항은 두 가지입니다.

- **서버가 결과 레코드를 한꺼번에 즉시 가져와 반환하지 않습니다**. 대신 결과는 *지연 스트림*으로 들어옵니다. 구체적으로, 드라이버가 서버에서 레코드를 받으면 레코드는 먼저 백그라운드 큐에 *버퍼링*됩니다. 레코드는 애플리케이션이 *소비*할 때까지 버퍼에 머무르며, 소비되는 시점에 *버퍼에서 제거*됩니다. 더 이상 사용할 수 있는 레코드가 없으면 결과가 *소진*된 것입니다.
- **결과는 *커서*처럼 동작합니다**. 따라서 별도의 데이터 구조에 저장해 두지 않았다면 스트림에서 이전 레코드를 가져올 방법이 없습니다.

아래 애니메이션은 단일 쿼리의 경로를 따라가며 드라이버가 결과 레코드를 어떻게 다루는지, 애플리케이션이 결과를 어떻게 처리해야 하는지 보여 줍니다.

<video
  class="rounded-corners"
  controls
  width="100%"
  src="../../../common-content/5/_images/result.mp4"
  poster="../../../common-content/5/_images/result-poster.jpg"
  type="video/mp4"></video>

**결과를 처리하는 가장 쉬운 방법은 리스트로 변환하는 것**이며, 이렇게 하면 [`Record`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Record) 객체의 리스트를 얻습니다. 그 외에도 `Result` 객체는 레코드를 처리하기 위한 여러 메서드를 구현합니다. 가장 자주 필요한 메서드는 아래와 같습니다.

<a id="result-methods"></a>

| 이름 | 설명 |
| --- | --- |
| `value(key=0, default=None)` | 결과의 나머지를 리스트로 반환합니다. `key`를 지정하면 해당 프로퍼티만 포함되며, `default`를 사용하면 그 프로퍼티가 없는 노드에 대한 값을 지정할 수 있습니다. |
| `fetch(n)` | 결과에서 레코드를 최대 `n`개 반환합니다. |
| `single(strict=False)` | 다음 레코드이자 유일하게 남은 레코드를 반환하거나 `None`을 반환합니다. 이 메서드를 호출하면 항상 결과가 소진됩니다.<br><br>사용할 수 있는 레코드가 하나보다 많거나 적은 경우 다음과 같이 동작합니다.<br>• `strict==False`: 경고가 생성되고 (있는 경우) 첫 번째 레코드가 반환됩니다.<br>• `strict==True`: [`ResultNotSingleError`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.exceptions.ResultNotSingleError)가 발생합니다. |
| `peek()` | 다음 레코드를 소비하지 않고 반환합니다. 레코드는 이후 처리를 위해 버퍼에 남습니다. |
| `data(*keys)` | JSON과 비슷한 덤프를 반환합니다. 디버깅과 프로토타이핑 용도로만 사용하세요. |
| `consume()` | 쿼리 [결과 요약](result-summary.md)을 반환합니다. 결과를 소진시키므로 데이터 처리가 끝났을 때만 호출해야 합니다. |
| `graph()` | 결과를 그래프 객체의 컬렉션으로 변환합니다. [그래프로 변환하기](transformers.md#_transform_to_graph)를 참고하세요. |
| `to_df(expand, parse_dates)` | 결과를 Pandas 데이터프레임으로 변환합니다. [Pandas 데이터프레임으로 변환하기](transformers.md#_transform_to_pandas_dataframe)를 참고하세요. |

`Result` 메서드의 전체 목록은 [API 문서의 Result](https://neo4j.com/docs/api/python-driver/current/api.html#result)를 참고하세요.

## 세션 구성 {#_session_configuration}

### 데이터베이스 선택 {#_database_selection}

데이터베이스가 하나뿐인 인스턴스에서도 `database` 매개변수로 **항상 데이터베이스를 명시적으로 지정하세요**. 그러면 홈 데이터베이스를 알아내기 위해 서버까지 네트워크를 한 번 왕복하는 과정이 생략되므로 드라이버가 더 효율적으로 동작합니다. 데이터베이스를 지정하지 않으면 [사용자의 홈 데이터베이스](https://neo4j.com/docs/operations-manual/current/database-administration/#manage-databases-default)가 사용됩니다.

```python
with driver.session(
    database="<database-name>"
) as session:
    ...
```

!!! tip "Tip"

    구성 방식으로 데이터베이스를 지정하는 것이 Cypher 절 [`USE`](https://neo4j.com/docs/cypher-manual/current/clauses/use/)보다 권장됩니다. 서버가 클러스터에서 실행되는 경우 `USE`가 있는 쿼리는 [서버 측 라우팅](https://neo4j.com/docs/operations-manual/current/clustering/setup/routing/#clustering-routing)이 활성화되어 있어야 합니다. 또한 첫 시도에서 올바른 클러스터 멤버에 도달하지 못해 요청한 데이터베이스가 있는 멤버로 라우팅되어야 할 수 있으므로 쿼리 실행이 더 오래 걸릴 수 있습니다.

### 요청 라우팅 {#_request_routing}

클러스터 환경에서는 모든 세션이 쓰기 모드로 열려 리더로 라우팅됩니다. `default_access_mode` 매개변수를 명시적으로 `neo4j.READ_ACCESS`로 설정하면 이를 변경할 수 있습니다. `.execute_read()`와 `.execute_write()`는 세션의 기본 접근 모드를 자동으로 재정의한다는 점에 유의하세요.

```python
import neo4j

with driver.session(
    database="<database-name>",
    default_access_mode=neo4j.READ_ACCESS
) as session:
    ...
```

!!! note "Note"

    읽기 모드에서 *쓰기* 쿼리를 실행하면 런타임 오류가 발생하지만, **접근 제어를 위해 이 동작에 의존해서는 안 됩니다.** 두 모드의 차이는 *읽기* 트랜잭션은 클러스터의 아무 노드로나 라우팅되고, *쓰기* 트랜잭션은 프라이머리로 전달된다는 점입니다. 읽기 모드로 제출된 쓰기 쿼리가 거부된다는 보안상의 보장은 없습니다.

### 다른 사용자로 쿼리 실행하기 {#impersonation}

`auth` 매개변수를 사용하면 다른 사용자로 쿼리를 실행할 수 있습니다. 세션 수준에서 사용자를 전환하는 것이 새 `Driver` 객체를 만드는 것보다 비용이 적게 듭니다. 이때 쿼리는 지정한 사용자의 보안 컨텍스트(홈 데이터베이스, 권한 등) 안에서 실행됩니다.

```python
with driver.session(
    database="<database-name>",
    auth=("<username>", "<password>")
) as session:
    ...
```

`impersonated_user` 매개변수도 비슷한 기능을 제공합니다. 차이점은 가장할 사용자의 비밀번호를 알 필요가 없다는 것입니다. 다만 `Driver`를 만들 때 사용한 사용자에게 [적절한 권한](https://neo4j.com/docs/operations-manual/current/authentication-authorization/dbms-administration/dbms-impersonate-privileges/)이 있어야 합니다.

```python
with driver.session(
    database="<database-name>",
    impersonated_user="<username>"
) as session:
    ...
```

## 세션 닫기 {#_close_sessions}

각 연결 풀에는 **유한한 수의 세션**이 있으므로, 세션을 열기만 하고 닫지 않으면 애플리케이션이 사용할 세션이 바닥날 수 있습니다. 따라서 애플리케이션의 사용이 끝나면 세션을 자동으로 닫아 주는 `with` 문으로 세션을 만드는 것이 좋습니다. 세션이 닫히면 나중에 재사용할 수 있도록 연결 풀로 반환됩니다.

`with`를 사용하지 않는다면 세션 사용이 끝났을 때 `.close()` 메서드를 호출하는 것을 잊지 마세요.

```python
session = driver.session(database="<database-name>")

# session usage

session.close()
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
