<!-- 원문: https://neo4j.com/docs/python-manual/current/upgrade/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 이전 버전에서 업그레이드하기

이 페이지에는 버전 5.28에서 6.x까지 드라이버의 새 기능과 호환성이 깨지는 변경 사항의 목록이 있습니다. 전체 변경 목록은 [드라이버 변경 로그](https://github.com/neo4j/neo4j-python-driver/wiki/6.x-changelog)를 참고하세요.

6.x 계열의 최신 드라이버 버전은 Neo4j 서버 4.4, 5.x, 202[56].x와 모두 호환되므로 서버를 업그레이드하기 전에 드라이버를 업그레이드할 수 있습니다. 동시에 드라이버 버전 5.28은 Neo4j 서버 202[56].x와 상위 호환되므로 드라이버보다 서버를 먼저 업그레이드할 수도 있습니다. 다만 서버 업그레이드보다 애플리케이션 업그레이드를 롤백하기가 더 쉬우므로 드라이버부터 시작하는 것이 좋습니다.

!!! tip "Tip"

    Neo4j 서버를 새 버전으로 업그레이드할 때는 애플리케이션의 Cypher 쿼리도 업데이트해야 할 수 있습니다. Drivers Migration Assistant는 Cypher 변경 사항을 다루지 않습니다.<br>

    [Cypher → 사용 중단, 추가, 호환성](https://neo4j.com/docs/cypher-manual/current/deprecations-additions-removals-compatibility/)을 참고하세요.

## 새 기능 {#new-features}

|  |  |
| --- | --- |
| **새 타입 `Vector`**<br><br>[`Vector`](data-types.md#vector) 타입을 사용하면 Cypher `VECTOR` 객체를 데이터베이스에 저장하고 데이터베이스에서 가져올 수 있습니다. `VECTOR` 타입은 임베딩과 같은 동종 숫자의 리스트를 효율적으로 저장하는 데 적합합니다. | **오류의 GQL 상태 객체**<br><br>예외 객체는 오류를 GQL 상태 객체로도 노출합니다. Neo4j 오류 코드와 GQL 오류 코드의 주된 차이는 후자가 더 세분화되어 있다는 점입니다. 자세한 내용은 [오류 처리](query-simple.md#error-handling)를 참고하세요. |
| **pandas 3 지원**<br><br>버전 6.2부터 드라이버는 `pandas` 3.x와 호환됩니다.<br><br>pandas 3과 함께 사용하면 드라이버가 간접적으로 다르게 동작할 수 있습니다. 예를 들어 문자열만 있는 열이 포함된 `Result`에 `Result.to_df`를 호출하면 그 열의 `dtype`이 `object`인 `pandas.DataFrame`이 생성됩니다. pandas 3을 사용하면 `dtype`이 `StringDtype`이 됩니다. |  |

## 호환성이 깨지는 변경 사항과 사용 중단 {#breaking-changes}

사용 중단된 기능은 다음 메이저 릴리스에서 제거될 가능성이 높습니다.

| 버전 | 메시지 | 상태 |
| --- | --- | --- |
| 6.0 | **환경**<br>• Python 3.7, 3.8, 3.9에 대한 지원이 중단되었습니다.<br>• 패키지 별칭 `neo4j-driver`는 6.0부터 업데이트를 받지 않습니다. 대신 `neo4j`를 설치하세요.<br>• `setup.py`가 제거되었습니다. `pyproject.toml`을 지원하는 충분히 최신인 패키징/빌드 도구를 사용하세요. | *제거됨* |
| 6.0 | [`Session`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session): `.read_transaction()`과 `.write_transaction()` 메서드가 제거되고 [`.execute_read()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.execute_read)와 [`.execute_write()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.execute_write)로 대체되었습니다. 새 메서드에서는 트랜잭션 함수의 첫 번째 인수가 [`ManagedTransaction`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.ManagedTransaction) 객체입니다. 이 객체는 `.commit()`, `.rollback()`, `.close()`, `.closed()` 메서드를 제공하지 않는다는 점을 제외하면 일반 `Transaction` 객체처럼 동작합니다. | *제거됨* |
| 6.0 | 드라이버 객체와 세션 객체가 더 이상 `__del__()`(소멸자)을 통해 암시적으로 닫히지 않습니다. 소멸자가 호출된다는 보장이 없으므로 이 동작은 비결정적이었습니다. 대신 `ResourceWarning`이 발생합니다.<br><br><br>`driver.close()`를 명시적으로 호출하거나 `with` 문으로 드라이버를 만드세요. | *제거됨* |
| 6.0 | [`Driver`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver): 구성 옵션 `trust`를 더 이상 사용할 수 없습니다. [`trusted_certificates`](https://neo4j.com/docs/api/python-driver/current/api.html#trusted-certificates-ref)와 [`ssl_context`](https://neo4j.com/docs/api/python-driver/current/api.html#ssl-context-ref) 옵션을 사용할 수 있습니다. | *제거됨* |
| 6.0 | **북마크**<br>• `Session.last_bookmark()` 메서드가 제거되고 [`Session.last_bookmarks()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Session.last_bookmarks)로 대체되었습니다. 로직은 비슷하지만 새 메서드는 `str` 대신 [`Bookmarks`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Bookmarks)를 반환합니다.<br>• `Bookmark`가 제거되고 [`Bookmarks`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Bookmarks)로 대체되었습니다.<br>• `Driver.session()`은 더 이상 bookmarks 인수로 원시 문자열 북마크를 받지 않습니다. 대신 [`Bookmarks`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Bookmarks) 객체를 사용하세요. | *제거됨* |
| 6.0 | **임포트**<br>• 다음 모듈은 내부용이며 클라이언트 코드에서 사용해서는 안 되므로 대체 없이 임포트가 제거되었습니다. `neo4j.packstream`, `neo4j.routing`, `neo4j.config`, `neo4j.meta`, `neo4j.data`. `neo4j.meta.version`은 `neo4j.__version__`으로 노출됩니다.<br>• `neo4j.time`에서 하위 모듈을 임포트할 수 없습니다. 대신 모든 것을 `neo4j.time`에서 직접 임포트하세요.<br>• `neo4j.work`와 그 하위 모듈을 임포트할 수 없습니다. 대신 모든 것을 `neo4j`에서 직접 임포트하세요.<br>• 다음 객체는 내부용이며 클라이언트 코드에서 사용해서는 안 되므로 대체 없이 제거되었습니다. `neo4j.spatial.hydrate_point`, `neo4j.spatial.dehydrate_point`, `neoj4.Config`, `neoj4.PoolConfig`, `neoj4.SessionConfig`, `neoj4.WorkspaceConfig`, `neo4j.data.DataDehydrator`, `neo4j.data.DataHydrator`.<br>• 다음 모듈이 제거되었습니다. `neo4j.conf`, `neo4j.data`, `neo4j.meta`, `neo4j.packstream`, `neo4j.routing`, `neo4j.time.arithmetic`, `neo4j.time.clock_implementation`, `neo4j.time.hydration`, `neo4j.time.metaclasses`, `neo4j.work`, `neo4j.work.query`, `neo4j.work.summary`<br>• `api.Version`은 이제 사용되지 않으므로 제거되었습니다. `ServerInfo.protocol_version`은 이제 `api.Version`이 아니라 `tuple[int, int]`입니다. 대부분의 경우 그대로 바꿔 쓸 수 있습니다.<br>• 문서화되지 않은 상수, 도우미 함수, 그 밖의 내부 항목이 비공개가 되었습니다. 전체 목록은 [변경 로그](https://github.com/neo4j/neo4j-python-driver/blob/6.x/CHANGELOG.md)를 참고하세요. | *제거됨* |
| 6.0 | `SummaryNotificationPosition` 클래스가 제거되고 [`SummaryInputPosition`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.SummaryInputPosition)으로 대체되었습니다. | *제거됨* |
| 6.0 | [`Neo4jError`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.exceptions.Neo4jError): `.is_retriable()` 메서드가 제거되고 [`.is_retryable()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.exceptions.Neo4jError.is_retryable)로 대체되었습니다. | *제거됨* |
| 6.0 | 매직 메서드 `Record.__getslice__()`가 제거되었습니다. 이 메서드를 직접 호출하고 있었다면 대신 `Record.__getitem__(slice(...))` 또는 간단히 `record[...]`를 사용하세요. | *제거됨* |
| 6.0 | 특정 상황에서 발생하는 오류가 변경되었습니다. 전체 목록은 [변경 로그](https://github.com/neo4j/neo4j-python-driver/blob/6.x/CHANGELOG.md)를 참고하세요. | *변경됨* |
| 6.0 | 그래프 타입 집합(`neo4j.graph.EntitySetView`)을 더 이상 레거시 `id`(`int`, 예: `graph.nodes[0]`)로 인덱싱할 수 없습니다. 대신 `element_id`(`str`, 예: `graph.nodes["..."]`)를 사용하세요. | *변경됨* |
| 5.0 | [`Node`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.graph.Node), [`Relationship`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.graph.Relationship): 프로퍼티 `id`(int)가 사용 중단되고 `element_id`(str)로 대체되었습니다. 이는 [`Graph`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.graph.Graph) 객체에도 영향을 줍니다. `graph.nodes[...]`와 `graph.relationships[...]`를 정수로 인덱싱하는 것이 사용 중단되고 문자열로 인덱싱하는 것으로 대체되었습니다. | *사용 중단* |
| 6.0 | Neo4j 상태 코드 형태의 [**알림**](result-summary.md#_notifications)이 사용 중단되고 GQL 상태 객체로 대체되었습니다.<br><br>그 결과는 다음과 같습니다.<br>• [`SummaryNotification`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.SummaryNotification) 객체가 사용 중단되고 [`GqlStatusObject`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.GqlStatusObject)로 대체되었습니다.<br>• [`NotificationCategory`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.NotificationCategory)와 [`NotificationDisabledCategory`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.NotificationDisabledCategory) 객체가 사용 중단되고 [`NotificationClassification`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.NotificationClassification)과 [`NotificationDisabledClassification`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.NotificationDisabledClassification)으로 대체되었습니다.<br>• [`ResultSummary.notifications`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.ResultSummary.notifications)와 [`ResultSummary.summary_notifications`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.ResultSummary.summary_notifications) 어트리뷰트가 사용 중단되고 [`ResultSummary.gql_status_objects`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.ResultSummary.gql_status_objects)로 대체되었습니다.<br>• `notifications_disabled_categories`를 통한 [알림 필터링](result-summary.md#_filter_notifications)이 사용 중단되고 `notifications_disabled_classifications`로 대체되었습니다. | *사용 중단* |
| 6.0 | 모듈 `neo4j.time.ClockTime`과 그 접근자가 사용 중단되었습니다. | *사용 중단* |
| 6.0 | [`GraphDatabase.bookmark_manager()`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.GraphDatabase.bookmark_manager)에 원시 문자열 북마크를 `initial_bookmarks`로 전달하는 것이 사용 중단되었습니다. 대신 [`Bookmarks`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Bookmarks) 객체를 사용하세요. | *사용 중단* |
