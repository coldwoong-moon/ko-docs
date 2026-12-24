<!-- 원문: https://neo4j.com/docs/python-manual/current/transformers/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 결과 다루기

이 절에서는 애플리케이션에 가장 편리한 형태로 데이터를 추출할 수 있도록 쿼리 결과를 다루는 방법을 보여 줍니다.

## 리스트로 받는 결과 {#_result_as_a_list}

기본적으로 [`Driver.execute_query()`](query-simple.md)는 [`EagerResult`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.EagerResult) 객체를 반환합니다.

```python
records, summary, keys = driver.execute_query(
    "MATCH (a:Person) RETURN a.name AS name, a.age AS age",
    database_="<database-name>",
)
for person in records:  (1)
    print(person)
    # person["name"] or person["age"] are also valid

# Some summary information  (2)
print("Query `{query}` returned {records_count} records in {time} ms.".format(
    query=summary.query, records_count=len(records),
    time=summary.result_available_after
))

print(f"Available keys are {keys}")  # ['name', 'age'] (3)
```

- (1) 결과 레코드는 리스트로 제공됩니다.
- (2) 결과에 대한 메타데이터와 정보가 담긴 [실행 요약](result-summary.md)입니다.
- (3) 반환된 행에서 사용할 수 있는 `keys`입니다.

## Pandas 데이터프레임으로 변환하기 {#_transform_to_pandas_dataframe}

`result_transformer_=neo4j.Result.to_df`를 설정하면 드라이버가 결과를 Pandas 데이터프레임으로 변환할 수 있습니다. 이 메서드를 사용하려면 `pandas` 라이브러리가 설치되어 있어야 합니다.

**열 2개(`n`, `m`)와 행 10개로 된 데이터프레임 반환하기**

```python
import neo4j

pandas_df = driver.execute_query(
    "UNWIND range(1, 10) AS n RETURN n, n+1 AS m",
    database_="<database-name>",
    result_transformer_=neo4j.Result.to_df
)
print(type(pandas_df))  # <class 'pandas.core.frame.DataFrame'>
```

이 변환기는 다음 두 가지 선택적 인수를 받습니다.

- `expand`: `True`이면 결과의 일부 데이터 구조가 재귀적으로 확장되고 평탄화됩니다. 자세한 내용은 [API 문서](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Result.to_df)를 참고하세요.
- `parse_dates`: `True`이면 `time.DateTime` 객체, `time.Date` 객체 또는 `None`만 들어 있는 열이 `pandas.Timestamp`로 변환됩니다.

!!! note "Note"

    `to_df`에 매개변수를 전달하려면 람다 함수를 사용하세요.

    `result_transformer_=lambda res: res.to_df(True)`

## 그래프로 변환하기 {#_transform_to_graph}

`result_transformer_=neo4j.Result.graph`를 설정하면 드라이버가 결과를 그래프 객체의 컬렉션으로 변환할 수 있습니다. 이 메서드를 최대한 활용하려면 쿼리가 단일 열이 아니라 그래프 형태의 결과를 반환해야 합니다. 그래프 변환기는 `nodes`와 `relationships` 프로퍼티를 노출하는 [`Graph`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.graph.Graph) 객체를 반환하며, 이 두 프로퍼티는 [`Node`](data-types.md#_node) 객체와 [`Relationship`](data-types.md#_relationship) 객체에 대한 집합 뷰입니다.

그래프 형식은 추가 처리나 쿼리 결과 시각화에 사용할 수 있습니다. 아래는 `pyvis` 라이브러리로 그래프를 그리는 구현 예입니다.

**`pyvis`로 그래프 결과 시각화하기**

```python
import pyvis
from neo4j import GraphDatabase
import neo4j

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

def main():
    with GraphDatabase.driver(URI, auth=AUTH) as driver:
        # Create some friends
        input_list = [("Arthur", "Guinevre"),
                      ("Arthur", "Lancelot"),
                      ("Arthur", "Merlin")]
        driver.execute_query("""
            UNWIND $pairs AS pair
            MERGE (a:Person {name: pair[0]})
            MERGE (a)-[:KNOWS]->(friend:Person {name: pair[1]})
            """, pairs=input_list,
            database_="<database-name>",
        )

        # Create a film
        driver.execute_query("""
            MERGE (film:Film {title: $title})
            MERGE (liker:Person {name: $person_name})
            MERGE (liker)-[:LIKES]->(film)
            """, title="Wall-E", person_name="Arthur",
            database_="<database-name>",
        )

        # Query to get a graphy result
        graph_result = driver.execute_query("""
            MATCH (a:Person {name: $name})-[r]-(b)
            RETURN a, r, b
            """, name="Arthur",
            result_transformer_=neo4j.Result.graph,
        )

        # Draw graph
        nodes_text_properties = {  # what property to use as text for each node
            "Person": "name",
            "Film": "title",
        }
        visualize_result(graph_result, nodes_text_properties)

def visualize_result(query_graph, nodes_text_properties):
    visual_graph = pyvis.network.Network()

    for node in query_graph.nodes:
        node_label = list(node.labels)[0]
        node_text = node[nodes_text_properties[node_label]]
        visual_graph.add_node(node.element_id, node_text, group=node_label)

    for relationship in query_graph.relationships:
        visual_graph.add_edge(
            relationship.start_node.element_id,
            relationship.end_node.element_id,
            title=relationship.type
        )

    visual_graph.show('network.html', notebook=False)

if __name__ == "__main__":
    main()
```

**위 예제의 그래프 시각화**

![pyvis 예제](../../../neo4j/python-manual/_images/pyvis-example.png.webp)

## 사용자 정의 변환기 {#_custom_transformers}

더 고급 시나리오에서는 `result_transformer_` 매개변수로 사용자 정의 함수를 제공하여 쿼리에서 나온 [`Result`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Result) 객체를 추가로 가공할 수 있습니다. 변환기는 `Result` 객체를 받아 어떤 데이터 구조든 출력할 수 있습니다. 변환기의 반환값은 다시 `.execute_query()`의 반환값이 됩니다.

변환기 함수 안에서는 [모든 `Result` 메서드](transactions.md#process-result)를 사용할 수 있습니다.

**`single`과 `consume`을 사용하는 사용자 정의 변환기**

```python
# Get a single record (or an exception) and the summary from a result.
def get_single_person(result):
    record = result.single(strict=True)
    summary = result.consume()
    return record, summary

record, summary = driver.execute_query(
    "MERGE (a:Person {name: $name}) RETURN a.name AS name",
    name="Alice",
    database_="<database-name>",
    result_transformer_=get_single_person,
)
print("The query `{query}` returned {record} in {time} ms.".format(
      query=summary.query, record=record, time=summary.result_available_after))
```

**`fetch`와 `peek`를 사용하는 사용자 정의 변환기**

```python
# Get exactly 5 records, or an exception.
def exactly_5(result):
    records = result.fetch(5)

    if len(records) != 5:
        raise Exception(f"Expected exactly 5 records, found only {len(records)}.")
    if result.peek():
        raise Exception("Expected exactly 5 records, found more.")

    return records

records = driver.execute_query("""
    UNWIND ['Alice', 'Bob', 'Laura', 'John', 'Patricia'] AS name
    MERGE (a:Person {name: name}) RETURN a.name AS name
    """, database_="<database-name>",
    result_transformer_=exactly_5,
)
```

!!! warning "Warning"

    변환기는 `Result` 객체 자체를 **반환해서는 안 됩니다**. 그렇게 하는 것은 결과 버퍼에 대한 *포인터*를 반환하는 것과 거의 같으며, 이 포인터는 쿼리의 트랜잭션이 끝나는 즉시 무효화됩니다.

    ```python
    def transformer(result):
        return result

    result = driver.execute_query(
        "MATCH (a:Person) RETURN a.name",
        result_transformer_=transformer)
    print(result)
    print(result.single())
    ```

    ```error
    neo4j.exceptions.ResultConsumedError: The result is out of scope.
    The associated transaction has been closed.
    Results can only be used while the transaction is open.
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
