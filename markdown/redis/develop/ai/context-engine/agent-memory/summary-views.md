<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/summary-views/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Summary View로 장기 메모리 요약하기

소유자가 있는 장기 메모리 요약을 만들고, 새로 고치고, 텍스트 또는 구조화된 결과를 읽습니다.

Summary View는 선택한 장기 메모리를 재사용할 수 있는 텍스트 또는 구조화된 요약으로 만듭니다. 예를 들어 여행 어시스턴트는 일치하는 모든 메모리를 각 모델 요청에 추가하는 대신 간결한 프로필을 유지할 수 있습니다.

**정의**(definition)는 소스, 필터, 그룹화, 출력, 새로 고침 정책을 지정합니다. **파티션**(partition)은 그룹화 값의 정확한 조합에 대해 구체화된 결과 하나입니다. 그룹화하지 않은 정의에는 결과가 하나 있습니다. 결과는 파생 데이터이며, 장기 메모리 검색에 들어가거나 소스 레코드를 대체하지 않습니다.

Summary View는 장기 메모리를 사용합니다. [자동 요약](sessions/index.md#configure-automatic-summarization)은 세션 안의 대화 이벤트를 요약합니다. 지원되는 Summary View 소스는 `LONG_TERM`입니다. 문서가 관리하는 MemoryETL 레코드는 Summary View 소스에서 제외됩니다.

## 서비스와 신원 준비하기

Summary View는 Redis Cloud에서 사용할 수 있으며 자체 관리형 배포에서는 활성화되어 있습니다. 자체 관리형 모델 및 용량 설정은 [Summary View 구성하기](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/configuration/#enable-summary-views)를 참고하세요.

이 예제들은 [빠른 시작](quickstart.md)에서 이어집니다. 같은 `.env` 연결 값을 로드하고 그 사용자 ID를 재사용하세요. 예제를 펼치면 연결까지 처리하는 전체 프로그램을 복사할 수 있습니다.

실행할 때마다 프로그램의 모든 쓰기가 반복됩니다. 새 멱등성 키를 사용하는 세션 이벤트 쓰기와 메모리 생성은 새 레코드를 추가하므로, 다시 실행하기 전에 정리를 실행하거나 식별자를 변경하세요.

서버는 호출자의 인증된 사용자 ID에서 정의의 변경할 수 없는 `ownerId`를 할당합니다. 생성 요청에서는 소유자 필드를 제공할 수 없습니다.

소유권 적용이 활성화된 자체 관리형 저장소에서 뷰를 만들려면 에이전트 키를 사용할 때를 포함하여 인증된 사용자 ID가 필요합니다. [위임된 사용자 신원](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#delegate-a-user-with-an-agent-key)을 사용하고 모든 Summary View 요청에 사용자 토큰을 보내세요. 각 Python 호출에 `http_headers={"X-Iris-User-Token": user_token}`을 전달하거나, 각 cURL 요청에 `-H "X-Iris-User-Token: $USER_TOKEN"`을 추가합니다. 검증된 사용자가 소유자가 되므로 그 사용자의 ID로 소스를 필터링하세요.

소유권 적용이 비활성화된 자체 관리형 저장소에서는 사용자가 없는 에이전트 키가 어느 공개 범위의 뷰든 만들고, 새로 고치고, 읽을 수 있습니다. 호출자에게 인증된 사용자 ID가 없으면 `ownerId`는 비어 있습니다. 공개 범위를 선택하기 전에 저장소의 [유효 소유권 정책](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/authentication/#server-side-ownership-enforcement)을 확인하세요.

### 비공개 또는 공유 공개 범위 선택하기

소유권 적용이 활성화된 자체 관리형 저장소에서는 다음과 같습니다.

| 공개 범위 | 읽을 수 있는 사람 | 소스 |
|:-----------|:-------------|:--------|
| `PRIVATE`(기본값) | 정의 소유자. | 소유자의 개인 메모리와 저장소가 인가한 공유 메모리를 정의의 필터로 좁힌 것. |
| `SHARED` | 저장소 읽기 접근 권한이 있는 호출자. 수명 주기 제어는 소유자가 유지합니다. | 공유 메모리만. 개인 레코드는 공유 뷰를 통해 게시할 수 없습니다. |

공유는 특정 팀을 의미하지 않습니다. 백엔드에서 팀 소속을 적용하거나 별도의 저장소와 권한을 사용하세요.

소유권 적용이 비활성화되면 저장소 읽기 접근 권한이 있는 모든 호출자가 `PRIVATE` 뷰를 읽을 수 있습니다. `PRIVATE` 뷰와 `SHARED` 뷰 모두 개인 메모리를 포함할 수 있습니다. 개인 데이터에 대한 접근은 백엔드가 인가해야 합니다. 뷰는 생성 시점의 소스 접근 정책을 기록합니다. 변경 후 정책이 저장소의 유효 정책과 다른 뷰는 교체하세요. 서버와 워커의 구성을 일치시키세요.

## 뷰 만들고, 새로 고치고, 읽기

이 예제들은 빠른 시작 사용자를 위한 비공개 프로필 하나를 만들고, 전체 새로 고침을 요청하고, 결과를 폴링합니다. 먼저 그 사용자의 일반 장기 메모리를 만드세요. 메모리를 쓰는 다른 방법은 [사용자 지정 메모리 직접 만들기](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/long-term-memory/#create-a-custom-memory-directly)를 참고하세요.

=== "Python"

    ```python
    memory.remember("The user is vegetarian and prefers spicy food.", owner=OWNER_ID)
    memory.remember("The user wants to visit Tokyo and Kyoto next month.", owner=OWNER_ID)
    ```

=== "TypeScript"

    ```typescript
    const seeded = await memory.bulkCreateLongTermMemories({
      idempotencyKey: crypto.randomUUID(),
      memories: [
        { memoryId: crypto.randomUUID(), text: "The user is vegetarian and prefers spicy food.", ownerId: OWNER_ID },
        { memoryId: crypto.randomUUID(), text: "The user wants to visit Tokyo and Kyoto next month.", ownerId: OWNER_ID },
      ],
    });
    for (const error of seeded.errors ?? []) console.log("Not created:", error);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" --arg key "$(uuidgen)" '{
      memories: [
        {memoryId: "example-diet", ownerId: $owner, text: "The user is vegetarian and prefers spicy food."},
        {memoryId: "example-trip", ownerId: $owner, text: "The user wants to visit Tokyo and Kyoto next month."}
      ],
      idempotencyKey: $key
    }' > memories.json
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/memories" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @memories.json | jq .
    ```

뷰를 만들고 이후 요청을 위해 ID를 저장합니다.

=== "Python"

    ```python
    view = memory.client.create_summary_view(
        name="example-travel-profile",
        source=models.SummaryViewSource.LONG_TERM,
        visibility=models.SummaryViewVisibility.PRIVATE,
        group_by=[],
        filter_={"owner_id": {"eq": OWNER_ID}},
        output={
            "format_": "TEXT",
            "instructions": "Summarize the travel preferences in these memories.",
        },
        refresh_policy={"mode": "MANUAL"},
    )
    view_id = view.view_id
    print("View ID:", view_id, "owner:", repr(view.owner_id))
    ```

=== "TypeScript"

    ```typescript
    const view = await memory.createSummaryView({
      name: "example-travel-profile",
      source: "LONG_TERM",
      visibility: "PRIVATE",
      groupBy: [],
      filter: { ownerId: { eq: OWNER_ID } },
      output: {
        format: "TEXT",
        instructions: "Summarize the travel preferences in these memories.",
      },
      refreshPolicy: { mode: "MANUAL" },
    });
    const viewId = view.viewId;
    console.log("View ID:", viewId, "owner:", view.ownerId);
    ```

=== "cURL"

    ```shell
    jq -n --arg owner "$OWNER_ID" '{
      name: "example-travel-profile",
      source: "LONG_TERM",
      visibility: "PRIVATE",
      groupBy: [],
      filter: {ownerId: {eq: $owner}},
      output: {format: "TEXT", instructions: "Summarize the travel preferences in these memories."},
      refreshPolicy: {mode: "MANUAL"}
    }' > view.json
    VIEW_ID=$(curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/summary-views" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data-binary @view.json | jq -er .viewId)
    echo "View ID: $VIEW_ID"
    ```

전체 새로 고침을 요청합니다. 생성과 새로 고침은 비동기이며 응답에는 생성된 출력이 들어 있지 않습니다.

=== "Python"

    ```python
    accepted = memory.client.refresh_summary_view(
        view_id=view_id, target=models.SummaryViewRefreshTarget.FULL,
    )
    print("Refresh accepted:", accepted.accepted)
    ```

=== "TypeScript"

    ```typescript
    const refresh = await memory.refreshSummaryView(viewId, { target: "FULL" });
    console.log("Refresh accepted:", refresh.accepted);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$MEMORY_API/summary-views/$VIEW_ID/refresh" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' --data '{"target": "FULL"}' | jq .
    ```

결과가 준비될 때까지 폴링합니다. 일치하는 소스가 없는 새로 고침이 성공하면 `EMPTY`를 반환합니다.

=== "Python"

    ```python
    Status = models.SummaryViewResultStatus
    for _ in range(60):  # generation runs in the background
        result = memory.client.get_summary_view_result(
            view_id=view_id, include_source_memory_ids=True,
        )
        if result.status == Status.FAILED:
            raise RuntimeError(f"Refresh failed: {result.error_code}")
        if result.status == Status.EMPTY:
            print("No matching source memories.")
            break
        if result.status == Status.READY and not result.stale and result.value is not None:
            print(result.value.text)
            print(f"{result.summarized_memory_count} of {result.source_memory_count} memories,",
                  "truncated:", result.truncated)
            break
        time.sleep(5)
    else:
        raise TimeoutError(f"Continue polling view {view_id}")
    ```

=== "TypeScript"

    ```typescript
    for (let attempt = 0; ; attempt += 1) {
      const result = await memory.getSummaryViewResult(
        viewId, undefined, undefined, undefined, undefined, true,
      );
      if (result.status === "FAILED") throw new Error(`Refresh failed: ${result.errorCode}`);
      if (result.status === "EMPTY") {
        console.log("No matching source memories.");
        break;
      }
      if (result.status === "READY" && !result.stale && result.value && "text" in result.value) {
        console.log(result.value.text);
        console.log(`${result.summarizedMemoryCount} of ${result.sourceMemoryCount} memories, truncated: ${result.truncated}`);
        break;
      }
      if (attempt === 59) throw new Error(`Continue polling view ${viewId}`);
      await new Promise((resolve) => setTimeout(resolve, 5_000));
    }
    ```

=== "cURL"

    ```shell
    for _ in $(seq 60); do  # generation runs in the background
      RESULT=$(curl --fail-with-body --silent --show-error --get \
        "$MEMORY_API/summary-views/$VIEW_ID/result" \
        -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
        --data-urlencode 'includeSourceMemoryIds=true')
      case "$(jq -r .status <<< "$RESULT")" in
        FAILED) jq . <<< "$RESULT"; exit 1 ;;
        EMPTY) echo "No matching source memories."; break ;;
        READY) if jq -e '.stale == false and .value != null' <<< "$RESULT" > /dev/null; then
            jq '{text: .value.text, sourceMemoryCount, summarizedMemoryCount, truncated}' <<< "$RESULT"
            break
          fi ;;
      esac
      sleep 5
    done
    ```

텍스트 출력은 `value.text`를, 구조화된 출력은 `value.data`를 사용합니다. Python 출력 구성은 `format_`과 `schema_`를 사용하며 `format`과 `schema`로 직렬화됩니다. 모든 결과에 `value`가 있다고 가정하지 마세요.

### 비동기 결과 상태 처리하기

| 상태 | 애플리케이션 동작 |
|:-------|:---------------------|
| `COLD` | 이 그룹에 저장된 결과가 없습니다. 아직 생성되지 않았거나 제거되었을 수 있습니다. |
| `PENDING` | 작업이 대기열에 있습니다. 소스가 변경되었거나 접근할 수 없게 되어 이전 출력이 보류될 수 있습니다. |
| `READY` | 값을 사용할 수 있습니다. `stale`과 적용 범위 필드를 확인하세요. |
| `EMPTY` | 일치하는 소스가 없습니다. 생성된 값이 없습니다. |
| `REFRESHING` | 새 작업이 실행 중입니다. 마지막 정상 값이 남아 있을 수 있습니다. |
| `FAILED` | `errorCode`를 검사하세요. 마지막 정상 값이 남아 있거나 `value`가 없을 수 있습니다. |

`stale`은 상태와 독립적입니다. 결과를 현재 정의 및 소스 변경과 비교합니다. 오래된 마지막 정상 값을 사용할지, 기다릴지, 직접 회상으로 대체할지 결정하세요. 없는 값을 빈 요약으로 바꾸지 마세요.

결과 읽기는 기여한 소스 레코드를 검증합니다. 삭제되거나, 변경되거나, 새로 접근할 수 없게 된 소스 때문에 이전 출력이 보류되고 복구가 요청될 수 있습니다. 복구는 비동기이며, 이전 값이 계속 사용 가능하다는 보장은 없습니다.

### 새로 고침 진행 상황 추적하기

더 새로운 시도가 진행 중이면 결과에 `refresh`가 포함될 수 있습니다. 캐시된 결과를 제공할지는 `value`와 `stale`로 결정하세요. 시도를 검사할 때는 `refresh.status`를 사용합니다.

| 상태 | 의미 |
|:-------|:--------|
| `QUEUED` | 작업이 워커를 기다리고 있습니다. |
| `RUNNING` | 워커가 새로 고침 리스를 보유하고 있습니다. |
| `INTERRUPTED` | 워커의 리스가 만료되었으며 다른 시도가 작업을 복구할 수 있습니다. |
| `FAILED` | 마지막 시도가 실패했습니다. 결과의 오류를 검사하고 필요에 따라 재시도하세요. |

`lastHeartbeatAt`은 워커 활동을 보여 줍니다. `lastProgressAt`은 워커가 소스를 처리하고 출력을 생성함에 따라 업데이트됩니다. 최종 실패로 더 새로운 변경이 대기 중으로 남으면 연속 뷰는 조정 중에 이를 반영합니다. 수동 뷰의 경우 실패를 해결한 후 새로 고침을 다시 요청하세요.

같은 파티션에 대한 반복된 새로 고침 요청은 대기 중인 작업을 공유합니다. 빌드 중의 변경은 빌드가 성공한 후 후속 작업 하나를 대기열에 넣을 수 있습니다. 즉시 수동 새로 고침은 지연된 작업을 앞당길 수 있습니다. 이미 재시도 중인 작업은 백오프를 유지합니다.

## 소스 필터링하고 그룹화하기

소유자, 세션, 안정적인 네임스페이스 ID, 주제, 메모리 유형, 생성 시간, 유형이 지정된 어트리뷰트에는 `filter`를 사용하세요. `filter.op`의 기본값은 `ALL`이며, `ANY`는 선택적 필터를 OR로 결합합니다. 정확한 파티션 스코프, 시간 윈도, 자체 관리형 소유권 확인은 독립적으로 적용됩니다. 네임스페이스로 필터링하려면 `namespaceId`를 사용하세요.

`groupBy`는 서로 다른 필드를 최대 네 개까지 받습니다. `ownerId`, `sessionId`, `namespaceId`, `memoryType`입니다. 결과 읽기나 `target: PARTITION` 새로 고침은 정확히 그 필드들을 제공해야 합니다. 스코프 필드가 없거나 더 있으면 유효하지 않습니다. `groupBy: []`는 단일 결과를 만들며, 이를 읽을 때는 모든 스코프 필드를 생략하세요.

`groupBy: ["ownerId", "namespaceId"]`에는 다음 파티션 새로 고침 본문을 사용합니다.

```json
{
  "target": "PARTITION",
  "scope": {"ownerId":"<user-id>","namespaceId":"<namespace-id>"}
}
```

결과를 읽을 때는 같은 스코프를 쿼리 매개변수로 보내세요. `target: FULL`은 현재 파티션과 이전 파티션을 조정합니다.

`evictionPolicy.maxPartitions`는 배포 제한 안에서 그룹화된 결과의 상한을 정합니다. 정책을 생략하면 그룹화된 뷰는 운영자의 파티션 제한을 사용하며, 단일 결과 뷰는 이를 생략합니다. 일치하는 소스 변경은 스코프를 최근 상태로 만들지만 읽기는 그렇지 않습니다. 제거된 스코프는 `COLD`를 반환할 수 있습니다.

`timeWindowSeconds`는 소스 선택을 위한 롤링 윈도를 설정합니다. 기본 시간 기준인 `createdAt`은 Agent Memory가 각 메모리를 저장한 시간을 사용합니다. 윈도는 뷰가 사용하는 메모리에만 영향을 줍니다.

뷰를 만들 때 `"timeBasis": "eventTime"`을 설정하고 `timeWindowSeconds` 값을 포함하세요. 예를 들어 14일 윈도에는 `1209600`을 사용합니다. 이렇게 하면 과거 세션을 가져온 데이터가 최근 뷰에 들어가지 않습니다. Agent Memory는 소스 제한을 적용하기 전에 대상 메모리의 순위를 이벤트 시간으로 매깁니다.

14일 이벤트 시간 뷰를 만들고 새로 고칩니다. 예제는 새로 고침 진행 상황을 검사하기 위해 결과를 한 번 읽습니다.

=== "Python"

    ```python
    from redis_iris.agent_memory import AgentMemory

    memory = AgentMemory.from_env()

    view = memory.client.create_summary_view(
        name="example-recent-travel",
        source="LONG_TERM",
        visibility="PRIVATE",
        group_by=[],
        filter_={"owner_id": {"eq": "quickstart-user"}},
        output={"format_": "TEXT", "instructions": "Summarize recent travel preferences."},
        refresh_policy={"mode": "MANUAL"},
        time_basis="eventTime",
        time_window_seconds=1209600,
    )
    memory.client.refresh_summary_view(view_id=view.view_id, target="FULL")
    result = memory.client.get_summary_view_result(view_id=view.view_id)
    if result.refresh:
        print(result.refresh.status, result.refresh.last_progress_at)
    print("Result status:", result.status, "Stale:", result.stale)
    ```

=== "TypeScript"

    ```typescript
    import { AgentMemory } from "@redis-iris/agent-memory";

    const memory = new AgentMemory({
      serverURL: process.env.IRIS_AGENT_MEMORY_URL!,
      storeId: process.env.IRIS_AGENT_MEMORY_STORE_ID!,
      apiKey: process.env.IRIS_AGENT_MEMORY_API_KEY!,
    });

    const view = await memory.createSummaryView({
      name: "example-recent-travel",
      source: "LONG_TERM",
      visibility: "PRIVATE",
      groupBy: [],
      filter: { ownerId: { eq: "quickstart-user" } },
      output: { format: "TEXT", instructions: "Summarize recent travel preferences." },
      refreshPolicy: { mode: "MANUAL" },
      timeBasis: "eventTime",
      timeWindowSeconds: 1209600,
    });
    await memory.refreshSummaryView(view.viewId, { target: "FULL" });
    const result = await memory.getSummaryViewResult(view.viewId);
    if (result.refresh) console.log(result.refresh.status, result.refresh.lastProgressAt);
    console.log("Result status:", result.status, "Stale:", result.stale);
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    MEMORY_API="${IRIS_AGENT_MEMORY_URL%/}/iris/data/v1/agent-memory/stores/$IRIS_AGENT_MEMORY_STORE_ID"
    AUTH="Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY"

    VIEW_ID=$(curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/summary-views" \
      -H "$AUTH" -H 'Content-Type: application/json' --data '{
        "name":"example-recent-travel","source":"LONG_TERM","visibility":"PRIVATE","groupBy":[],
        "filter":{"ownerId":{"eq":"quickstart-user"}},
        "output":{"format":"TEXT","instructions":"Summarize recent travel preferences."},
        "refreshPolicy":{"mode":"MANUAL"},"timeBasis":"eventTime","timeWindowSeconds":1209600
      }' | jq -er '.viewId')
    curl --fail-with-body --silent --show-error -X POST "$MEMORY_API/summary-views/$VIEW_ID/refresh" \
      -H "$AUTH" -H 'Content-Type: application/json' --data '{"target":"FULL"}' >/dev/null
    curl --fail-with-body --silent --show-error "$MEMORY_API/summary-views/$VIEW_ID/result" \
      -H "$AUTH" | jq '{status, stale, refresh: (.refresh | if . then {status, lastProgressAt} else null end)}'
    ```

- 세션에서 파생된 메모리의 이벤트 시간은 기록된 추출 소스에서 렌더링된 메시지 시간 중 가장 최신 시간입니다. 세션을 가져올 때 원래 메시지 타임스탬프를 보내세요.
- 새로 직접 만든 메모리의 이벤트 시간은 메모리의 생성 시간입니다.
- 뷰는 이 기능을 사용할 수 있기 전에 쓰인 레코드를 포함하여 저장된 이벤트 시간이 없는 메모리를 건너뜁니다. Agent Memory는 타임스탬프를 소급하여 채우지 않습니다.

다른 시간 기준을 선택하려면 새 뷰를 만드세요. 자체 관리형 배포에서는 이벤트 시간 뷰를 만들기 전에 Agent Memory 컨트롤 플레인, 데이터 플레인 서버, 워커를 업그레이드하세요. 이전 바이너리로 롤백하기 전에 이벤트 시간 뷰를 비활성화하세요. 이전 워커는 저장 시간으로 소스를 선택합니다.

캐시된 결과에 사용된 소스가 윈도에서 벗어나면 결과는 `stale: true`를 보고합니다. 연속 뷰는 다음 조정 때 새로 고쳐집니다. 수동 뷰의 경우 새로 고침을 요청하세요.

## 구조화된 출력과 연속 새로 고침 선택하기

구조화된 출력을 사용하려면 `output`을 다음으로 바꿉니다.

```json
{
  "format": "STRUCTURED",
  "instructions": "Summarize only preferences supported by the selected memories.",
  "schema": {
    "fields": [
      {"name":"cities","type":"STRING_LIST","description":"Cities the user wants to visit"},
      {"name":"vegetarian","type":"BOOLEAN","description":"Whether the user has stated a vegetarian diet"}
    ]
  }
}
```

스키마는 `STRING`, `INTEGER`, `FLOAT`, `BOOLEAN`, `STRING_LIST`, `FLOAT_LIST` 또는 `OBJECT` 유형의 필드를 1~50개 받습니다. 생성된 필드는 선택 사항입니다. 임의의 JSON Schema, 필수 필드 선언, 중첩 객체 스키마는 지원되지 않습니다. 텍스트 출력은 `schema`를 생략해야 하고 구조화된 출력에는 이 필드가 필요합니다. 유효하지 않은 생성 데이터는 `OUTPUT_VALIDATION_FAILED`로 보고됩니다.

연속 새로 고침에는 다음을 사용합니다.

```json
{"mode":"CONTINUOUS","debounceSeconds":5,"reconcileIntervalSeconds":60}
```

조정 간격은 필수이며 배포 제한 안에 있어야 합니다. 디바운스는 변경을 합치고, 조정은 이동하는 시간 윈도와 같은 변화도 처리합니다. 수동 모드에서는 두 간격 필드를 모두 생략합니다. 두 모드 모두 대기열, 소스, 생성, 동시성 제한 안에서 비동기로 실행됩니다.

## 적용 범위 확인하고 정의 관리하기

`sourceMemoryCount`와 `summarizedMemoryCount`를 검사하세요. 선택 과정에서 레코드 전체가 생략되거나(`sourcesOmitted`) 포함된 콘텐츠가 잘릴 수 있습니다(`sourceContentTruncated`). `truncated`는 둘을 결합합니다. 모든 레코드가 포함되었더라도 `truncated`를 확인하세요. 일부 텍스트가 잘렸을 수 있습니다. 개수를 측정하는 동안 동시 쓰기로 소스 집합이 바뀔 수 있습니다.

선택된 소스 ID가 필요하면 `includeSourceMemoryIds=true`를 요청하세요. 이 ID는 일치하는 모든 항목이 아니라 기여한 레코드를 식별합니다. `computedAt`, `sourceUpdatedAt`, `definitionVersion`은 최신성을 평가하는 데 도움이 됩니다.

| 작업 | Python 메서드 | REST |
|:-------|:--------------|:-----|
| 정의 나열 | `memory.client.list_summary_views` | `GET /summary-views` |
| 정의 읽기 | `memory.client.get_summary_view` | `GET /summary-views/{viewId}` |
| 정의 업데이트 | `memory.client.update_summary_view` | `PATCH /summary-views/{viewId}` |
| 정의 삭제 | `memory.client.delete_summary_view` | `DELETE /summary-views/{viewId}` |

REST 경로는 `/iris/data/v1/agent-memory/stores/{storeId}`에 상대적입니다. 목록은 `items`와 선택적 `nextCursor`를 반환하며, 같은 쿼리와 함께 `cursor`로 전달하세요. 정의 상태(`ACTIVE`, `DISABLED`, `DELETING`)는 결과 상태와 별개입니다. 각 Python 메서드에는 `_async` 변형도 있습니다.

이 예제는 생성을 유발하지 않는 설명 업데이트를 수행하고 저장소의 정의를 나열합니다.

=== "Python"

    ```python
    updated = memory.client.update_summary_view(
        view_id=view_id, description="Travel preferences for trip planning.",
    )
    print(updated.name, "version", updated.definition_version)
    for item in memory.client.list_summary_views(limit=20).items:
        print(item.view_id, item.name, item.state)
    ```

=== "TypeScript"

    ```typescript
    const updated = await memory.updateSummaryView(viewId, {
      description: "Travel preferences for trip planning.",
    });
    console.log(updated.name, "version", updated.definitionVersion);
    for (const item of (await memory.listSummaryViews(20)).items) {
      console.log(item.viewId, item.name, item.state);
    }
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X PATCH "$MEMORY_API/summary-views/$VIEW_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"description": "Travel preferences for trip planning."}' | jq '{name, definitionVersion}'
    curl --fail-with-body --silent --show-error --get \
      "$MEMORY_API/summary-views" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" \
      --data-urlencode 'limit=20' | jq '.items[] | {viewId, name, state}'
    ```

| 변경 | 효과 |
|:-------|:-------|
| 이름 또는 설명 | 생성을 유발하지 않습니다. |
| 필터, 출력 또는 새로 고침 정책 | `definitionVersion`을 증가시킵니다. |
| `groupBy` | `definitionVersion`을 증가시키고 파티션 레이아웃을 교체합니다. |
| 소유자, 공개 범위, 소스 또는 시간 기준 | 이 필드를 변경하려면 새 정의를 만드세요. |
| `state: DISABLED` | 뷰를 비활성화합니다. 다시 활성화하면 새로 고침 작업이 요청됩니다. |

`clearFilter: true`와 `clearTimeWindow: true`는 해당 설정을 제거합니다. 대체 값을 함께 제공하지 마세요.

정리가 실행되는 동안 삭제는 `202`를 반환합니다. 반복된 삭제는 멱등적이며, 일정과 결과가 제거되기 전에 정의가 `DELETING`이 됩니다. 소스 메모리는 남습니다.

=== "Python"

    ```python
    memory.client.delete_summary_view(view_id=view_id)
    ```

=== "TypeScript"

    ```typescript
    await memory.deleteSummaryView(viewId);
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X DELETE "$MEMORY_API/summary-views/$VIEW_ID" \
      -H "Authorization: Bearer $IRIS_AGENT_MEMORY_API_KEY" | jq .
    ```

할당량 실패의 경우 API 오류와 배포 제한을 검사하세요. 생성 또는 소스 접근 실패의 경우 중복을 만드는 대신 뷰 ID를 유지하고 보고된 오류를 해결하세요. [수집 웹훅](ingestion-webhooks.md)은 게시 전에 생성된 콘텐츠를 거부할 수 있습니다.
