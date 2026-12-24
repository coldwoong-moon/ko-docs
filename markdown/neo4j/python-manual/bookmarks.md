<!-- 원문: https://neo4j.com/docs/python-manual/current/bookmarks/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 병렬 트랜잭션 조정하기

Neo4j 클러스터로 작업할 때는 대부분의 경우 [인과적 일관성](#causal_consistency)이 기본적으로 지켜져, 쿼리가 이전 쿼리의 변경 사항을 읽을 수 있도록 보장됩니다. 그러나 병렬로 실행되는 여러 [트랜잭션](transactions.md)에 대해서는 기본적으로 그렇지 않습니다. 이 경우 *북마크*를 사용하면 한 트랜잭션이 자신의 작업을 실행하기 전에 다른 트랜잭션의 결과가 클러스터 전체에 전파되기를 기다리게 할 수 있습니다. 이는 필수 사항이 아니며, 북마크를 기다리면 성능에 부정적인 영향을 줄 수 있으므로 **서로 다른 트랜잭션 간의 인과적 일관성이 *필요한* 경우에만 [북마크](#bookmark)를 사용해야 합니다**.

## `.execute_query()`와 북마크 {#_bookmarks_with_execute_query}

[`.execute_query()`로 데이터베이스를 쿼리](query-simple.md)하면 드라이버가 북마크를 대신 관리합니다. 이 경우 추가 조치 없이도 이후 쿼리가 이전 변경 사항을 읽을 수 있음이 보장됩니다.

```python
driver.execute_query("<QUERY 1>")

# subsequent .execute_query() calls will be causally chained

driver.execute_query("<QUERY 2>") # can read result of <QUERY 1>
driver.execute_query("<QUERY 3>") # can read result of <QUERY 2>
```

북마크 관리와 인과적 일관성을 비활성화하려면 `.execute_query()` 호출에서 `bookmark_manager_=None`을 설정하세요.

```python
driver.execute_query(
    "<QUERY>",
    bookmark_manager_=None,
)
```

## 단일 세션 안의 북마크 {#_bookmarks_within_a_single_session}

단일 세션 안에서 실행되는 쿼리에 대해서는 북마크 관리가 자동으로 이루어집니다. 같은 세션 안의 쿼리는 인과적으로 연결됩니다.

```python
with driver.session() as session:
    session.execute_write(lambda tx: tx.run("<QUERY 1>"))
    session.execute_write(lambda tx: tx.run("<QUERY 2>"))  # can read QUERY 1
    session.execute_write(lambda tx: tx.run("<QUERY 3>"))  # can read QUERY 1,2
```

## 여러 세션에 걸친 북마크 {#_bookmarks_across_multiple_sessions}

애플리케이션이 여러 세션을 사용한다면, 한 세션이 모든 트랜잭션을 완료한 뒤에 다른 세션이 쿼리를 실행하도록 해야 할 수 있습니다.

아래 예제에서 `session_a`와 `session_b`는 동시에 실행될 수 있지만 `session_c`는 두 세션의 결과가 전파될 때까지 기다립니다. 이렇게 하면 `session_c`가 작업하려는 `Person` 노드가 실제로 존재함이 보장됩니다.

**북마크를 사용해 여러 세션 조정하기**

```python
from neo4j import GraphDatabase, Bookmarks

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

def main():
    with GraphDatabase.driver(URI, auth=AUTH) as driver:
        driver.verify_connectivity()
        create_some_friends(driver)

def create_some_friends(driver):
    saved_bookmarks = Bookmarks()  # To collect the sessions' bookmarks

    # Create the first person and employment relationship
    with driver.session(database="<database-name>") as session_a:
        session_a.execute_write(create_person, "Alice")
        session_a.execute_write(employ, "Alice", "Wayne Enterprises")
        saved_bookmarks += session_a.last_bookmarks()  (1)

    # Create the second person and employment relationship
    with driver.session(database="<database-name>") as session_b:
        session_b.execute_write(create_person, "Bob")
        session_b.execute_write(employ, "Bob", "LexCorp")
        saved_bookmarks += session_b.last_bookmarks()  (1)

    # Create a friendship between the two people created above
    with driver.session(
        database="<database-name>", bookmarks=saved_bookmarks
    ) as session_c:  (2)
        session_c.execute_write(create_friendship, "Alice", "Bob")
        session_c.execute_read(print_friendships)

# Create a person node
def create_person(tx, name):
    tx.run("MERGE (:Person {name: $name})", name=name)

# Create an employment relationship to a pre-existing company node
# This relies on the person first having been created.
def employ(tx, person_name, company_name):
    tx.run("""
        MATCH (person:Person {name: $person_name})
        MATCH (company:Company {name: $company_name})
        CREATE (person)-[:WORKS_FOR]->(company)
        """, person_name=person_name, company_name=company_name
    )

# Create a friendship between two people
def create_friendship(tx, name_a, name_b):
    tx.run("""
        MATCH (a:Person {name: $name_a})
        MATCH (b:Person {name: $name_b})
        MERGE (a)-[:KNOWS]->(b)
        """, name_a=name_a, name_b=name_b
    )

# Retrieve and display all friendships
def print_friendships(tx):
    result = tx.run("MATCH (a)-[:KNOWS]->(b) RETURN a.name, b.name")
    for record in result:
        print("{} knows {}".format(record["a.name"], record["b.name"]))

if __name__ == "__main__":
    main()
```

- (1) `Session.last_bookmarks()`를 사용해 서로 다른 세션의 북마크를 모으고 결합하여 `Bookmarks` 객체에 저장합니다.
- (2) `bookmarks` 매개변수로 이 북마크를 사용해 다른 세션을 초기화합니다.

![드라이버의 북마크 전달](../../../neo4j/python-manual/_images/driver-passing-bookmarks.svg)

!!! tip "Tip"

    북마크를 사용하면 쿼리가 최신 변경 사항이 클러스터 전체에 전파될 때까지 기다려야 하므로 성능에 부정적인 영향을 줄 수 있습니다. 가능하면 쿼리를 단일 트랜잭션이나 단일 세션 안에 묶으세요.

## `.execute_query()`와 세션 함께 사용하기 {#_mix_execute_query_and_sessions}

일부는 `.execute_query()`로, 일부는 세션으로 실행하는 트랜잭션 간의 인과적 일관성을 보장하려면 `bookmark_manager=driver.execute_query_bookmark_manager`로 세션을 만드세요. 이것이 `.execute_query()` 호출의 기본 북마크 관리자이므로, 모든 작업이 같은 북마크 관리자 아래에서 실행되어 인과적 일관성을 갖게 됩니다.

```python
driver.execute_query("<QUERY 1>")

with driver.session(
    bookmark_manager=driver.execute_query_bookmark_manager
) as session:
    # every query inside this session will be causally chained
    # (i.e., can read what was written by <QUERY 1>)
    session.execute_write(lambda tx: tx.run("<QUERY 2>"))

# subsequent execute_query calls will be causally chained
# (i.e., can read what was written by <QUERY 2>)
driver.execute_query("<QUERY 3>")
```

## 사용자 정의 `BookmarkManager` 구현하기 {#_implement_a_custom_bookmarkmanager}

*북마크 관리자*는 드라이버가 북마크를 추적하고 세션의 일관성을 자동으로 유지하는 데 사용하는 인터페이스입니다.

[`BookmarkManager`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.api.BookmarkManager) 인터페이스를 서브클래싱하여 사용자 정의 북마크 관리자를 구현하거나, 드라이버가 [`GraphDatabase.bookmark_manager()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.GraphDatabase.bookmark_manager)로 제공하는 기본 구현을 사용할 수 있습니다. 북마크 관리자를 구현할 때는 모든 메서드가 동시성에 안전해야 한다는 점을 염두에 두세요.

인터페이스의 세부 사항은 [API 문서](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.api.BookmarkManager)에서 확인할 수 있습니다.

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
