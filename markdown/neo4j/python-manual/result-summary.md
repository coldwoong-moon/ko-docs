<!-- 원문: https://neo4j.com/docs/python-manual/current/result-summary/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 실행 요약 살펴보기

쿼리 결과의 모든 레코드가 처리되면 서버는 실행 요약을 반환하며 트랜잭션을 끝냅니다. 실행 요약은 [`ResultSummary`](https://neo4j.com/docs/api/python-driver/current/api.html#resultsummary) 객체로 제공되며, 다음과 같은 정보를 포함합니다.

- [**쿼리 카운터**](#_query_counters): 쿼리가 서버에서 일으킨 변경 사항
- [**쿼리 실행 계획**](#execution-plan): 데이터베이스가 쿼리를 어떻게 실행할지(또는 실행했는지)
- [**알림**](#_notifications): 쿼리를 실행하는 동안 서버가 발생시킨 추가 정보
- 시간 측정 정보와 쿼리 요청 요약

## 실행 요약 가져오기 {#_retrieve_the_execution_summary}

[`Driver.execute_query()`](query-simple.md)로 쿼리를 실행하면 실행 요약이 기본 반환값의 두 번째 객체로 포함됩니다.

```python
records, result_summary, keys = driver.execute_query("""
    UNWIND ["Alice", "Bob"] AS name
    MERGE (p:Person {name: name})
    """, database_="<database-name>",
)
# or result_summary = driver.execute_query('<QUERY>').summary
```

[트랜잭션 함수](transactions.md)를 사용하거나 `Driver.execute_query()`와 함께 [사용자 정의 변환기](transformers.md#_custom_transformers)를 사용하는 경우에는 `Result.consume()` 메서드로 쿼리 실행 요약을 가져올 수 있습니다. **실행 요약을 요청하면 결과 스트림이 *소진*된다는 점에 유의하세요**. 아직 처리하지 않은 레코드는 더 이상 사용할 수 없습니다.

```python
def create_people(tx):
    result = tx.run("""
        UNWIND ["Alice", "Bob"] AS name
        MERGE (p:Person {name: name})
    """)
    return result.consume()

with driver.session(database="<database-name>") as session:
    result_summary = session.execute_write(create_people)
```

## 쿼리 카운터 {#_query_counters}

`ResultSummary.counters` 프로퍼티에는 쿼리가 일으킨 작업에 대한 카운터가 ([`SummaryCounters`](https://neo4j.com/docs/api/python-driver/current/api.html#summarycounters) 객체로) 들어 있습니다.

**데이터를 삽입하고 쿼리 카운터 표시하기**

```python
summary = driver.execute_query("""
    MERGE (p:Person {name: $name})
    MERGE (f:Person {name: $friend})
    MERGE (p)-[:KNOWS]->(f)
    """, name="Mark", friend="Bob",
    database_="<database-name>",
).summary
print(summary.counters)
"""
{'_contains_updates': True, 'labels_added': 2, 'relationships_created': 1,
 'nodes_created': 2, 'properties_set': 2}
"""
```

추가로 두 가지 불리언 프로퍼티가 메타 카운터 역할을 합니다.

- `contains_updates`: 쿼리가 실행된 데이터베이스에서 쓰기 작업을 일으켰는지 여부
- `contains_system_updates`: 쿼리가 `system` 데이터베이스에서 쓰기 작업을 일으켰는지 여부

## 쿼리 실행 계획 {#execution-plan}

쿼리 앞에 `EXPLAIN`을 붙이면 서버는 쿼리를 실행하는 데 *사용할* 계획을 반환하지만 실제로 실행하지는 않습니다. 이 계획은 `ResultSummary.plan` 프로퍼티에서 확인할 수 있으며, 결과 집합을 가져오는 데 사용될 [Cypher 연산자](https://neo4j.com/docs/cypher-manual/current/planning-and-tuning/operators/)의 목록을 포함합니다. 이 정보를 사용해 잠재적인 병목이나 성능을 개선할 여지(예: 인덱스 생성)를 찾으세요.

```python
_, summary, _ = driver.execute_query("EXPLAIN MATCH (p {name: $name}) RETURN p", name="Alice")
print(summary.plan['args']['string-representation'])

"""
Planner COST
Runtime PIPELINED
Runtime version 5.0
Batch size 128

+-----------------+----------------+----------------+---------------------+
| Operator        | Details        | Estimated Rows | Pipeline            |
+-----------------+----------------+----------------+---------------------+
| +ProduceResults | p              |              1 |                     |
| |               +----------------+----------------+                     |
| +Filter         | p.name = $name |              1 |                     |
| |               +----------------+----------------+                     |
| +AllNodesScan   | p              |             10 | Fused in Pipeline 0 |
+-----------------+----------------+----------------+---------------------+

Total database accesses: ?
"""
```

쿼리 앞에 `PROFILE` 키워드를 붙이면 서버는 쿼리를 실행하는 데 사용한 실행 계획을 프로파일러 통계와 함께 반환합니다. 여기에는 사용된 연산자의 목록과 각 중간 단계에 대한 추가 프로파일링 정보가 포함됩니다. 이 계획은 `ResultSummary.profile` 프로퍼티에서 확인할 수 있습니다. 이 경우에는 쿼리가 실제로 *실행*되므로 결과 객체에 결과 레코드도 들어 있다는 점에 유의하세요.

```python
records, summary, _ = driver.execute_query("PROFILE MATCH (p {name: $name}) RETURN p", name="Alice")
print(summary.profile['args']['string-representation'])

"""
Planner COST
Runtime PIPELINED
Runtime version 5.0
Batch size 128

+-----------------+----------------+----------------+------+---------+----------------+------------------------+-----------+---------------------+
| Operator        | Details        | Estimated Rows | Rows | DB Hits | Memory (Bytes) | Page Cache Hits/Misses | Time (ms) | Pipeline            |
+-----------------+----------------+----------------+------+---------+----------------+------------------------+-----------+---------------------+
| +ProduceResults | p              |              1 |    1 |       3 |                |                        |           |                     |
| |               +----------------+----------------+------+---------+----------------+                        |           |                     |
| +Filter         | p.name = $name |              1 |    1 |       4 |                |                        |           |                     |
| |               +----------------+----------------+------+---------+----------------+                        |           |                     |
| +AllNodesScan   | p              |             10 |    4 |       5 |            120 |                 9160/0 |   108.923 | Fused in Pipeline 0 |
+-----------------+----------------+----------------+------+---------+----------------+------------------------+-----------+---------------------+

Total database accesses: 12, total allocated memory: 184
"""
```

자세한 내용과 예제는 [기본 쿼리 튜닝](https://neo4j.com/docs/cypher-manual/current/query-tuning/basic-example/#_profile_query)을 참고하세요.

## 알림 {#_notifications}

쿼리를 실행한 뒤 서버는 쿼리 결과와 함께 [알림](https://neo4j.com/docs/status-codes/current/notifications/)을 반환할 수 있습니다. 알림에는 성능 개선을 위한 권장 사항, 사용 중단된 기능의 사용에 대한 경고, Neo4j의 최적이 아닌 사용에 대한 그 밖의 힌트가 들어 있습니다.

**상한이 없는 최단 경로가 성능 알림을 발생시키는 예**

=== "GQL status code"

    `ResultSummary.gql_status_objects` 프로퍼티에는 [`GqlStatusObject`](https://neo4j.com/docs/api/python-driver/current/api.html#gqlstatusobject)의 시퀀스가 들어 있습니다. 이들은 GQL을 준수하는 상태 객체입니다.

    일부(전부는 아님) `GqlStatusObjects`는 알림이고, 일부는 *결과* 상태를 보고합니다. "성공"은 `00000`, "데이터 없음"은 `02000`, "생략된 결과"는 `00001`입니다. `ResultSummary.gql_status_objects`에는 항상 결과 상태가 담긴 항목이 하나 이상 있습니다.

    ```python
    records, summary, keys = driver.execute_query("""
        MATCH p=shortestPath((:Person {name: 'Alice'})-[*]->(:Person {name: 'Bob'}))
        RETURN p
        """, database_="<database-name>"
    )
    for status in summary.gql_status_objects:
        print("GQLSTATUS:", status.gql_status)
        print("Description:", status.status_description)
        # Not all statuses are notifications.
        print("Is notification:", status.is_notification)

        # Notification and thus vendor-specific fields.
        # These fields are only meaningful for notifications.
        if status.is_notification:
            # The position in the query that caused the notification.
            print("Position:", status.position)

            # The notification's classification is counterpart to `neo4j.NotificationCategory`.
            # However, the term `category` has a different meaning in the context of GQL.
            print("Classification:", status.classification)
            print("Unparsed classification:", status.raw_classification)

            print("Severity:", status.severity)
            print("Unparsed severity:", status.raw_severity)

        # Any raw extra information provided by the DBMS:
        print("Diagnostic record:", status.diagnostic_record)
        print("=" * 80)
    """
    GQLSTATUS: 02000
    Description: note: no data
    Is notification: False
    Diagnostic record: {'OPERATION': '', 'OPERATION_CODE': '0', 'CURRENT_SCHEMA': '/'}
    ================================================================================
    GQLSTATUS: 03N91
    Description: info: unbounded variable length pattern. The provided pattern `(:Person {name: 'Alice'})-[*]->(:Person {name: 'Bob'})` is unbounded. Shortest path with an unbounded pattern may result in long execution times. Use an upper limit (e.g. `[*..5]`) on the number of node hops in your pattern.
    Is notification: True
    Position: line: 1, column: 22, offset: 21
    Classification: NotificationClassification.PERFORMANCE
    Unparsed classification: PERFORMANCE
    Severity: NotificationSeverity.INFORMATION
    Unparsed severity: INFORMATION
    Diagnostic record: {'_classification': 'PERFORMANCE', '_status_parameters': {'pat': "(:Person {name: 'Alice'})-[*]->(:Person {name: 'Bob'})"}, '_severity': 'INFORMATION', '_position': {'offset': 21, 'line': 1, 'column': 22}, 'OPERATION': '', 'OPERATION_CODE': '0', 'CURRENT_SCHEMA': '/'}
    ================================================================================
    """
    ```

=== "neo4j status code"

    *6.0에서 사용 중단*

    `ResultSummary.summary_notifications` 프로퍼티에는 [`SummaryNotification`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.SummaryNotification) 객체의 리스트가 들어 있습니다.

    ```python
    records, summary, keys = driver.execute_query("""
        MATCH p=shortestPath((:Person {name: 'Alice'})-[*]->(:Person {name: 'Bob'}))
        RETURN p
        """, database_="<database-name>"
    )
    """
    [SummaryNotification(
        title='The provided pattern is unbounded, consider adding an upper limit to the number of node hops.',
        code='Neo.ClientNotification.Statement.UnboundedVariableLengthPattern',
        description='Using shortest path with an unbounded pattern will likely result in long execution times. It is recommended to use an upper limit to the number of node hops in your pattern.',
        severity_level=<NotificationSeverity.INFORMATION: 'INFORMATION'>,
        category=<NotificationCategory.PERFORMANCE: 'PERFORMANCE'>,
        raw_severity_level='INFORMATION',
        raw_category='PERFORMANCE',
        position=SummaryNotificationPosition(line=1, column=22, offset=21)
    )]
    """
    ```

### 알림 필터링하기 {#_filter_notifications}

기본적으로 서버는 알림의 모든 범주와 심각도에 대해 각 쿼리를 분석합니다. 관심 있는 알림의 심각도나 범주/분류를 제한하려면 `notifications_min_severity`와 `notifications_disabled_categories`/`notifications_disabled_classifications` 매개변수를 사용하세요. 서버가 발생시킬 수 있는 알림의 양을 제한하면 성능이 약간 향상됩니다. 이 매개변수는 모두 `Driver` 인스턴스를 만들 때나 세션을 만들 때 사용할 수 있습니다.

심각도 필터는 Neo4j 알림과 GQL 알림 모두에 적용됩니다. 범주 필터와 분류 필터가 따로 있는 것은 단지 GQL과 Neo4j의 용어가 다르기 때문입니다. 두 필터 모두 두 형태의 알림에 영향을 주므로 하나만 사용해야 합니다. 범주 필터와 분류 필터를 모두 제공하면 그 내용이 병합됩니다. 버전 6.0부터 `notifications_disabled_categories`는 사용 중단되었습니다.

최소 심각도를 `'OFF'`로 설정하면 알림을 완전히 비활성화할 수 있습니다.

**`WARNING` 알림만 허용하되 `HINT`나 `GENERIC` 범주는 제외하기**

```python
# at driver level
driver = neo4j.GraphDatabase.driver(
    URI, auth=AUTH,
    notifications_min_severity='WARNING',  # or 'OFF' to disable entirely
    notifications_disabled_classifications=['HINT', 'GENERIC'],  # filters categories as well
)

# at session level
session = driver.session(
    database="<database-name>",
    notifications_min_severity='INFORMATION',  # or 'OFF' to disable entirely
    notifications_disabled_classifications=['HINT']  # filters categories as well
)
```
