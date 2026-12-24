<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/sessions/list-sessions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 세션 나열하고 정렬하기

소유자, 네임스페이스 또는 시간으로 세션을 필터링하고, 결과를 정렬하고, 페이지 매김을 따라갑니다.

세션 나열을 사용하면 사용자가 이전 대화를 다시 열 수 있습니다. 세션 행에는 ID와, 사용 가능한 소유자, 타임스탬프, 네임스페이스 메타데이터가 들어 있습니다. 대화 이벤트나 요약 텍스트는 들어 있지 않습니다. 에이전트의 대화 컨텍스트를 구성하려면 `memory.conversation(owner=..., session_id=...).transcript()`(Python), `iris agent-memory sessions show` 또는 `GET /iris/data/v1/agent-memory/stores/{storeId}/sessions/{sessionId}`로 선택한 세션을 가져오세요.

## 나열 작업 선택하기

| 필요한 결과 | REST 엔드포인트 | Python | CLI |
|:----------------|:--------------|:-------|:----|
| 한 소유자의 모든 세션 ID | `GET /iris/data/v1/agent-memory/stores/{storeId}/sessions?ownerId=...` | `memory.sessions(owner)` | `iris agent-memory sessions list --owner` |
| 필터, 정렬, 페이지 매김이 있는 세션 행 | `GET /iris/data/v1/agent-memory/stores/{storeId}/sessions` | `memory.client.list_sessions` | 사용할 수 없음 |

REST 작업은 `items`와 선택적인 `nextCursor`를 반환합니다. 총개수는 반환하지 않습니다. `memory.sessions(owner)`는 모든 페이지를 대신 따라가고 ID만 반환합니다.

이 예제들은 [빠른 시작](../quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

빠른 시작 사용자의 세션 ID를 나열하려면 다음과 같이 합니다.

=== "Python"

    ```python
    for session_id in memory.sessions(OWNER_ID):
        print(session_id)
    ```

=== "TypeScript"

    ```typescript
    const owned = await memory.listSessions(undefined, undefined, OWNER_ID);
    for (const session of owned.items) console.log(session.sessionId);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode "ownerId=$OWNER_ID" | jq -r '.items[].sessionId'
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-memory sessions list --owner quickstart-user
    ```

사용자의 개인 대화를 조회하려면 `ownerId`를 사용자의 인증된 ID로 설정하세요. 세션 소유자는 첫 이벤트의 `actorId`입니다. 정확한 네임스페이스 ID도 요구하려면 `namespaceId`를 추가하세요. 여기에는 하위 네임스페이스, 사용 중단된 네임스페이스 레이블, 네임스페이스 리소스가 없는 세션이 포함되지 않습니다. 소유자와 네임스페이스 일치는 대소문자를 구분합니다.

필터가 없는 요청에는 `includeAll=true`를 설정해야 합니다. `includeAll=true`를 다른 필터와 함께 사용하지 마세요. 저장소 전체 또는 공유 네임스페이스를 나열하는 요청은 보내기 전에 애플리케이션에서 권한을 확인하세요. 필터는 레코드를 선택할 뿐, 호출자가 그 레코드에 접근할 권리가 있음을 입증하지 않습니다.

## 생성 시간 또는 마지막 업데이트로 필터링하기

다음 쿼리 매개변수에는 `2026-11-01T00:00:00Z`와 같은 RFC 3339 타임스탬프를 사용합니다.

| 시간 경계 | 생성 시간 | 마지막 업데이트 |
|:-----------|:--------------|:------------|
| 이후 | `createdAtGt` | `updatedAtGt` |
| 해당 시각 또는 이후 | `createdAtGte` | `updatedAtGte` |
| 이전 | `createdAtLt` | `updatedAtLt` |
| 해당 시각 또는 이전 | `createdAtLte` | `updatedAtLte` |

활동 기간을 지정하려면 `updatedAtGte`와 `updatedAtLt`를 결합하세요. 타임스탬프마다 하한 하나와 상한 하나를 사용합니다. 시간 경계는 `ownerId` 및 `namespaceId`와 결합할 수 있습니다. 시간 필터는 해당 타임스탬프를 알 수 없는 세션을 제외합니다.

이 예제는 지난 7일 동안 업데이트된 한 사용자의 세션을 나열합니다.

=== "Python"

    ```python
    from datetime import datetime, timedelta, timezone

    end = datetime.now(timezone.utc)
    start = end - timedelta(days=7)
    activity = memory.client.list_sessions(
        owner_id=OWNER_ID, updated_at_gte=start, updated_at_lt=end, limit=20,
    )
    for item in activity.items:
        print(item.session_id, item.updated_at)
    ```

=== "TypeScript"

    ```typescript
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1_000);
    const activity = await memory.listSessions(
      20, undefined, OWNER_ID, undefined, undefined, undefined,
      undefined, undefined,               // sortBy, sortOrder
      undefined, undefined, undefined, undefined, // creation time bounds
      undefined, start, end,             // updatedAtGt, updatedAtGte, updatedAtLt
    );
    for (const session of activity.items) console.log(session.sessionId, session.updatedAt);
    ```

=== "cURL"

    ```shell
    END=$(date -u +%s)
    START=$((END - 7 * 24 * 60 * 60))
    curl --fail-with-body --silent --show-error --get "$MEMORY_API/sessions" -H "$AUTH" \
      --data-urlencode "ownerId=$OWNER_ID" --data-urlencode 'limit=20' \
      --data-urlencode "updatedAtGte=$(jq -nr --argjson time "$START" '$time | todateiso8601')" \
      --data-urlencode "updatedAtLt=$(jq -nr --argjson time "$END" '$time | todateiso8601')" |
      jq '.items[] | {sessionId, updatedAt}'
    ```

## 세션 행 정렬하고 페이지 매기기

기본값은 `sortBy=updatedAt`과 `sortOrder=DESC`이므로 최근 활동이 먼저 나타납니다. `sortBy`는 `sessionId`, `createdAt`, `updatedAt`을 허용합니다. `sortOrder`는 `ASC` 또는 `DESC`를 허용합니다. 생략하면 `sessionId`는 오름차순, 타임스탬프는 내림차순입니다. `limit`은 1~200을 허용하며 기본값은 100입니다.

한 소유자의 세션 행을 가장 최근에 업데이트된 세션부터 나열하려면 모든 페이지를 따라갑니다.

=== "Python"

    ```python
    cursor = None
    while True:
        page = memory.client.list_sessions(
            owner_id=OWNER_ID,
            sort_by=models.SessionListSortBy.UPDATED_AT,
            sort_order=models.SessionListSortOrder.DESC,
            limit=20,
            cursor=cursor,
        )
        for session in page.items:
            print(session.session_id, session.updated_at, session.namespace_id)
        cursor = page.next_cursor
        if not cursor:
            break
    ```

=== "TypeScript"

    ```typescript
    let cursor: string | undefined;
    do {
      const page = await memory.listSessions(
        20, cursor, OWNER_ID, undefined, undefined, undefined, "updatedAt", "DESC",
      );
      for (const session of page.items) console.log(session.sessionId, session.updatedAt, session.namespaceId);
      cursor = page.nextCursor;
    } while (cursor);
    ```

=== "cURL"

    ```shell
    CURSOR=''
    while :; do
      PAGE=$(curl --fail-with-body --silent --show-error --get \
        "$MEMORY_API/sessions" -H "$AUTH" \
        --data-urlencode "ownerId=$OWNER_ID" \
        --data-urlencode 'sortBy=updatedAt' --data-urlencode 'sortOrder=DESC' \
        --data-urlencode 'limit=20' ${CURSOR:+--data-urlencode "cursor=$CURSOR"})
      jq -c '.items[] | {sessionId, updatedAt, namespaceId}' <<< "$PAGE"
      CURSOR=$(jq -r '.nextCursor // empty' <<< "$PAGE")
      [ -n "$CURSOR" ] || break
    done
    ```

반환된 각 `nextCursor`를 `cursor`로 전달합니다. 시간 경계를 포함한 모든 필터와 정렬 옵션은 그대로 유지하세요. 커서가 없으면 중지합니다. 커서는 불투명하므로 REST 요청에서는 URL 인코딩하세요. 필터나 정렬을 변경하려면 이전 커서 없이 새로 요청해야 합니다.

나열된 행과 단일 세션 읽기는 모두 알려진 경우 `createdAt`과 `updatedAt`을 반환합니다. 오래된 세션 행에는 `ownerId`와 알 수 없는 타임스탬프가 생략될 수 있습니다. 이벤트 추가, 이벤트 제거, 요약 쓰기는 `updatedAt`을 갱신합니다. 요약을 사용할 수 있는지 확인하려면 단일 세션 응답을 확인하세요.
