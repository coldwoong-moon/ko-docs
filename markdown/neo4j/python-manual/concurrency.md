<!-- 원문: https://neo4j.com/docs/python-manual/current/concurrency/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 동시 트랜잭션 실행하기

드라이버는 Python의 `asyncio`와 호환되므로 동시 워크플로를 구현할 수 있습니다. 데이터베이스와 비동기 방식으로 상호 작용하려면 `AsyncGraphDatabase.driver()`로 `AsyncDriver`를 만드세요. 모든 비동기 호출에 `await`를 사용하고 대기 대상이 되는 모든 함수를 `async`로 정의해야 한다는 점을 제외하면, 워크플로는 동기 버전과 매우 비슷합니다. 서로 다른 트랜잭션 간에 [인과적 일관성](#causal_consistency)이 필요하다면 [북마크](bookmarks.md)를 사용하세요.

**`execute_query`를 사용하는 비동기 드라이버 예제**

```python
import asyncio
from neo4j import AsyncGraphDatabase

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

async def main():
    async with AsyncGraphDatabase.driver(URI, auth=AUTH) as driver:
        records, summary, keys = await driver.execute_query(
            "MATCH (a:Person) RETURN a.name AS name",
            database_="<database-name>"
        )
        names = [record["name"] for record in records]
        print(names)

if __name__ == "__main__":
    asyncio.run(main())
```

**트랜잭션 함수를 사용하는 비동기 드라이버 예제**

```python
import asyncio
from neo4j import AsyncGraphDatabase

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

async def main():
    async with AsyncGraphDatabase.driver(URI, auth=AUTH) as driver:
        async with driver.session(database="<database-name>") as session:
            records = await session.execute_read(get_people)
            print(records)

async def get_people(tx):
    result = await tx.run("MATCH (a:Person) RETURN a.name AS name")
    records = await result.values()
    return records

if __name__ == "__main__":
    asyncio.run(main())
```

!!! tip "Tip"

    Async는 동시성 모델을 구현하지만 유일한 방법은 아닙니다. 애플리케이션에 구현하기는 `asyncio`가 더 쉬운 경우가 많지만, 멀티스레딩도 또 하나의 선택지입니다.

!!! warning "Warning"

    Python 3.8과 비동기 드라이버를 함께 사용하면 점점 느려지는 알려진 문제가 있습니다. 최상의 성능, 안정성, 보안을 위해 일반적으로 지원되는 최신 버전의 Python을 사용하는 것이 좋습니다.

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
