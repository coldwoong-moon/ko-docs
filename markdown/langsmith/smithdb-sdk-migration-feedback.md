<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-feedback | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 피드백과 공유 메서드를 SmithDB로 마이그레이션하기

LangSmith SDK의 피드백, 주석 대기열, 공개 실행 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

이 메서드들은 주석 대기열에 실행을 추가하고 다시 읽고, 실행을 공개로 공유하고, 피드백을 만듭니다. 사용 중단 날짜, 최소 SDK 버전, 모든 메서드에 적용되는 에이전트 프롬프트는 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

## 주석 대기열: 실행 추가

주석 대기열에 실행을 추가합니다. 레거시 `POST /api/v1/annotation-queues/{queue_id}/runs`와 `POST /api/v1/annotation-queues/{queue_id}/runs/by-key` 엔드포인트는 모두 사용 중단되었습니다. 대신 주석 대기열 항목 API를 사용하세요. 각 실행은 ID와 함께 `project_id`(프로젝트 UUID)와 `start_time` 조회 키가 있는 `RUN` 항목 하나이므로, 실행을 스캔해 찾지 않고 직접 찾을 수 있습니다.

!!! note

    Python과 TypeScript에서 항목 API는 새 클라이언트 리소스(`client.annotation_queues.items` / `client.annotationQueues.items`)에 있으므로 [예외](smithdb-sdk-migration.md#exceptions) 표가 적용됩니다. 셀프 호스팅에서 항목 엔드포인트를 사용하려면 LangSmith v0.16.14 이상이 필요합니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.add_runs_to_annotation_queue()` | `client.annotation_queues.items.create()` (비동기) |

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/annotation-queues/{queue_id}/runs` | `POST /api/v1/platform/annotation-queues/{queue_id}/items` |

#### 입력

요청은 실행 ID 리스트 대신 항목 리스트(호출당 최대 100개)를 받습니다. 각 실행이 항목 하나가 됩니다.

| 필드 | 값 |
|---|---|
| `item_type` | `RUN` |
| `run_id` | 실행 ID |
| `project_id` | 실행의 프로젝트 UUID(`runs.query`로 얻은 실행의 `project_id`. `session_id`도 별칭으로 허용됩니다) |
| `start_time` | 실행의 시작 시각(RFC3339) |

`extend_trace_retention`은 바뀌지 않았습니다. 여전히 선택적 쿼리 매개변수이며 기본값은 `false`입니다. 생략하면 실행을 추가해도 보존이 바뀌지 않습니다. [데이터 보존 자동 업그레이드](usage-and-billing.md#data-retention-auto-upgrades)에 설명된 대로 추가한 실행의 트레이스를 기본 보존에서 확장 보존으로 업그레이드하려면 `true`로 설정하세요. 스레드 항목은 업그레이드되지 않습니다. 조직이나 워크스페이스가 [확장 트레이스 보존을 비활성화](data-purging-compliance.md#disable-extended-trace-retention)하면 트레이스를 업그레이드하지 않고 실행이 추가됩니다.

=== "Python"

    | 이전 | 이후 |
    |---|---|
    | `run_ids=[...]` 또는 `runs=[RunKey, ...]` | `items=[{"item_type": "RUN", "run_id", "project_id", "start_time"}, ...]` |

=== "cURL"

    | 이전 (본문) | 이후 (본문) |
    |---|---|
    | `["<run-id>", ...]` | `{"items": [{"item_type": "RUN", "run_id", "project_id", "start_time"}]}` |

#### 응답

항목 API는 `{"items": [...]}`를 반환하며, 입력마다 만들어진 대기열 항목이 하나씩 있습니다(`id`, `queue_id`, `item_type`, `run_id`, `project_id`, `start_time`, `added_at`, `last_reviewed_time`). 다른 항목 엔드포인트(업데이트, 삭제, 상태)에는 항목 `id`를 사용하세요. 레거시 Python 및 TypeScript 메서드는 아무것도 반환하지 않았습니다.

### 예제

#### 대기열에 실행 추가하기

=== "Python"

    이미 가지고 있는 실행 객체에서 실행마다 `RUN` 항목을 하나씩 만드세요.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        queue_id = "<queue-id>"
        runs = list(client.list_runs(project_name="default", limit=5))
        client.add_runs_to_annotation_queue(queue_id, run_ids=[run.id for run in runs])
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            queue_id = "<queue-id>"
            project_id = "<project-id>"
            page = await client.runs.query(
                project_ids=[project_id],
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                selects=["ID", "PROJECT_ID", "START_TIME"],
                page_size=5,
            )
            runs = page.items
            await client.annotation_queues.items.create(
                queue_id,
                items=[
                    {
                        "item_type": "RUN",
                        "run_id": str(run.id),
                        "project_id": str(run.project_id),
                        "start_time": run.start_time.isoformat(),
                    }
                    for run in runs
                ],
            )

        asyncio.run(main())
        ```

=== "cURL"

    `POST /runs`는 실행 ID 문자열의 배열을 받습니다. `POST /items`는 객체로 된 `items` 배열을 받습니다.

    === "Before"

        ```bash
        QUEUE_ID="<queue-id>"
        RUN_ID="<run-id>"

        curl -X POST "https://api.smith.langchain.com/api/v1/annotation-queues/$QUEUE_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "[\"$RUN_ID\"]"
        ```

    === "After"

        ```bash
        QUEUE_ID="<queue-id>"
        RUN_ID="<run-id>"
        PROJECT_ID="<project-id>"
        START_TIME="2026-06-01T12:00:00Z"

        curl -X POST "https://api.smith.langchain.com/api/v1/platform/annotation-queues/$QUEUE_ID/items" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "{\"items\": [{\"item_type\": \"RUN\", \"run_id\": \"$RUN_ID\", \"project_id\": \"$PROJECT_ID\", \"start_time\": \"$START_TIME\"}]}"
        ```

## 주석 대기열: 실행 읽기

주석 대기열의 실행을 나열하고 개수를 셉니다. 레거시 `GET /api/v1/annotation-queues/{queue_id}/runs`, `GET /api/v1/annotation-queues/{queue_id}/run/{index}`, `GET /api/v1/annotation-queues/{queue_id}/size` 엔드포인트는 사용 중단되었으며, `total_size`와 `total_archived`도 마찬가지입니다. 대신 주석 대기열 항목 API를 사용하세요. 한 검토 상태의 항목을 나열하거나 개수를 센 다음, 항목의 조회 키로 각 실행을 가져옵니다.

!!! note

    Python과 TypeScript에서 항목 API는 새 클라이언트 리소스(`client.annotation_queues.items` / `client.annotationQueues.items`)에 있습니다. 여기에는 [예외](smithdb-sdk-migration.md#exceptions) 표가 적용됩니다. 셀프 호스팅에서 항목을 나열하려면 LangSmith v0.16.17 이상이 필요합니다. `retrieve_placement`에는 v0.16.20 이상이 필요합니다. 개수 엔드포인트에는 v0.17.1 이상이 필요하며, 0.16 릴리스에는 포함되어 있지 않습니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.list_runs_from_annotation_queue()` | `client.annotation_queues.items.list()` (비동기 이터레이터) |
    | `client.get_run_from_annotation_queue()` | `client.annotation_queues.items.list()` |
    | 없음 | `client.annotation_queues.items.retrieve_count()` (비동기) |

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `GET /api/v1/annotation-queues/{queue_id}/runs` | `GET /api/v1/platform/annotation-queues/{queue_id}/items` |
    | `GET /api/v1/annotation-queues/{queue_id}/run/{index}` | `GET /api/v1/platform/annotation-queues/{queue_id}/items` |
    | `GET /api/v1/annotation-queues/{queue_id}/size`, `/total_size`, `/total_archived` | `GET /api/v1/platform/annotation-queues/{queue_id}/items/count` |

인덱스로 조회하는 기능은 없습니다. 특정 위치의 실행을 읽으려면 `page_size`와 이전 페이지의 커서로 목록을 페이지 단위로 넘기세요. 항목의 위치를 찾으려면 `retrieve_placement`를 사용하세요. 이 메서드는 TypeScript와 Java에서는 `retrievePlacement`, Go에서는 `GetPlacement`, cURL에서는 `GET /api/v1/platform/annotation-queues/{queue_id}/items/{item_id}/placement`입니다. 항목의 검토 상태(`section`), 0부터 시작하는 `position`, 그 지점부터 나열하기 위한 `cursor`를 반환합니다. 커서는 실행과 스레드를 함께 세며 시작 시각 경계를 무시합니다. `item_type`, `min_start_time`, `max_start_time`이 없는 목록 요청에만 전달하세요.

#### 검토 상태

항목 API에는 `status`가 필요합니다. 레거시 엔드포인트는 생략하면 `needs_my_review`를 기본값으로 사용했습니다.

| 이전 | 이후 | 포함되는 항목 |
|---|---|---|
| `needs_my_review` (또는 생략) | `needs_my_review` | 아직 검토하지 않은 항목 |
| `needs_others_review` | `needs_others_review` | 본인은 검토했지만 다른 검토자가 아직 필요한 항목 |
| `completed` | `archived` | 대기열의 검토 요구 사항을 충족한 항목 |

목록 엔드포인트의 레거시 `archived=true` 플래그도 `archived`에 대응합니다. 항목 API는 `completed`를 받지 않습니다.

`needs_my_review`와 `needs_others_review`는 호출자를 기준으로 합니다. 개인 액세스 토큰은 소유자 기준의 구분을 반환합니다. 서비스 키는 사람 검토자가 아니라 서비스 계정 기준의 구분을 반환합니다. 두 상태를 합치면 아직 대기열에 있는 모든 항목이 포함됩니다.

개수의 경우 레거시 합계는 다음과 같이 대응합니다.

| 이전 | 개수 엔드포인트의 `status` |
|---|---|
| `size` | `needs_my_review` 또는 `needs_others_review` |
| `total_size` | `all` |
| `total_archived` | `archived` (`start_time`과 `end_time`은 여전히 항목이 보관된 시각으로 필터링합니다) |

#### 항목 유형

항목 API는 실행과 스레드를 반환합니다. 레거시 엔드포인트처럼 실행만 나열하려면 `item_type`을 `RUN`으로 전달하세요. 개수 엔드포인트에는 `item_type` 필터가 없으므로 개수에 스레드 항목이 포함됩니다.

#### 응답

각 항목에는 실행 자체가 아니라 실행의 조회 키(`run_id`, `project_id`, `start_time`)와 대기열 메타데이터(`id`, `added_at`, `last_reviewed_time`, `reserved_by`, `completed_by`)가 있습니다. 실행의 이름, 입력, 출력을 읽으려면 그 키를 [실행 조회 메서드](smithdb-sdk-migration-runs.md#runs-retrieve)에 전달하세요. 목록은 페이지 처리를 위한 불투명한 `next_cursor`를 반환합니다. SDK는 여러 페이지를 자동으로 순회합니다.

개수 엔드포인트는 `{"size": <n>}` 대신 `{"count": <n>}`을 반환합니다.

### 예제

#### 검토를 기다리는 실행 나열하고 세기

=== "Python"

    레거시 Python 클라이언트에는 크기 메서드가 없었으므로 개수 기능은 새로운 것입니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        queue_id = "<queue-id>"
        runs = list(
            client.list_runs_from_annotation_queue(queue_id, status="needs_my_review")
        )
        for run in runs:
            print(run.name)

        first_run = client.get_run_from_annotation_queue(queue_id, index=0)
        ```

    === "After"

        ```python title="After"
        import asyncio

        from langsmith import Client

        async def main():
            client = Client()
            queue_id = "<queue-id>"
            count = await client.annotation_queues.items.retrieve_count(
                queue_id, status="needs_my_review"
            )
            print(count.count)

            # Items carry the run's lookup keys, not its contents.
            async for item in client.annotation_queues.items.list(
                queue_id, status="needs_my_review", item_type="RUN"
            ):
                run = await client.runs.retrieve_v2(
                    item.run_id,
                    project_id=item.project_id,
                    start_time=item.start_time,
                    selects=["NAME", "STATUS", "INPUTS", "OUTPUTS"],
                )
                print(run.name, run.status)

        asyncio.run(main())
        ```

=== "cURL"

    `GET /runs`는 전체 실행의 배열을 반환합니다. `GET /items`는 `{"items": [...], "next_cursor": ...}`를 반환하며, 각 실행은 별도의 `GET /api/v2/runs/{run_id}` 호출입니다.

    === "Before"

        ```bash
        QUEUE_ID="<queue-id>"

        SIZE=$(curl -s "https://api.smith.langchain.com/api/v1/annotation-queues/$QUEUE_ID/size?status=needs_my_review" \
          -H "x-api-key: $LANGSMITH_API_KEY")

        RUNS=$(curl -s "https://api.smith.langchain.com/api/v1/annotation-queues/$QUEUE_ID/runs?status=needs_my_review" \
          -H "x-api-key: $LANGSMITH_API_KEY")
        echo "$RUNS" | jq -r '.[] | "\(.name) \(.status)"'

        FIRST_RUN=$(curl -s "https://api.smith.langchain.com/api/v1/annotation-queues/$QUEUE_ID/run/0" \
          -H "x-api-key: $LANGSMITH_API_KEY")
        ```

    === "After"

        ```bash
        QUEUE_ID="<queue-id>"

        COUNT=$(curl -s "https://api.smith.langchain.com/api/v1/platform/annotation-queues/$QUEUE_ID/items/count?status=needs_my_review" \
          -H "x-api-key: $LANGSMITH_API_KEY")

        # Items carry the run's lookup keys, not its contents. Pass next_cursor back as
        # ?cursor= to fetch the next page.
        ITEMS=$(curl -s "https://api.smith.langchain.com/api/v1/platform/annotation-queues/$QUEUE_ID/items?status=needs_my_review&item_type=RUN" \
          -H "x-api-key: $LANGSMITH_API_KEY")

        while read -r RUN_ID PROJECT_ID START_TIME; do
          RUN=$(curl -s "https://api.smith.langchain.com/api/v2/runs/$RUN_ID?project_id=$PROJECT_ID&start_time=$START_TIME&selects=NAME&selects=STATUS&selects=INPUTS&selects=OUTPUTS" \
            -H "x-api-key: $LANGSMITH_API_KEY")
          echo "$RUN" | jq -r '"\(.name) \(.status)"'
        done < <(echo "$ITEMS" | jq -r '.items[] | "\(.run_id) \(.project_id) \(.start_time)"')
        ```

## 공개 실행 공유하고 읽기

트레이스를 공유하거나, 공개 접근을 제거하거나, 공개로 공유된 트레이스의 실행을 읽습니다. v2 메서드는 명시적인 SmithDB 좌표를 사용하며, 선택한 필드로 구성된 실행 객체를 반환합니다.

공개 읽기 메서드에는 LangSmith API 키가 필요하지 않습니다. 토큰이 있는 사람은 누구나 공유된 트레이스를 읽을 수 있으므로 공유 토큰을 시크릿으로 취급하세요.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |---|---|
    | `client.share_run()` | `client.runs.share.create()` |
    | `client.unshare_run()` | `client.runs.share.delete()` |
    | `client.list_shared_runs()` | `client.public.runs.query()` |
    | `client.read_shared_run()` | `client.public.runs.retrieve()` |
    | `client.read_run_shared_link()` | `client.runs.retrieve(selects=["SHARE_URL"])` |

    !!! note

        v2 리소스 메서드는 비동기입니다. `await`로 호출하세요.

=== "cURL"

    | 작업 | 이전 | 이후 |
    |---|---|---|
    | 공유 | `PUT /api/v1/runs/{run_id}/share` | `POST /api/v2/runs/{run_id}/share` |
    | 공유 해제 | `DELETE /api/v1/runs/{run_id}/share` | `DELETE /api/v2/runs/{trace_id}/share` |
    | 공개 실행 쿼리 | `POST /api/v1/public/{share_token}/runs/query` | `POST /api/v2/public/{share_token}/runs/query` |
    | 공개 실행 조회 | `GET /api/v1/public/{share_token}/run/{run_id}` | `GET /api/v2/public/{share_token}/run/{run_id}` |
    | 공유 상태 읽기 | `GET /api/v1/runs/{run_id}/share` | `GET /api/v2/runs/{run_id}?selects=SHARE_URL` |

    실행 ID가 없는 레거시 `GET /api/v1/public/{share_token}/run` 엔드포인트에는 직접 대응하는 v2 항목이 없습니다.

#### 공유와 공유 해제 매개변수

=== "Python"

    - `runs.share.create`는 실행 ID를 위치 인수로 받습니다. `session_id`(추적 프로젝트 UUID)와 `trace_id`(루트 트레이스 UUID)를 전달하세요.
    - `runs.share.delete`는 임의의 하위 실행 ID가 아니라 루트 트레이스 ID를 받습니다. 추적 프로젝트 UUID를 `session_id`로 전달하세요.
    - `share_id`가 제거되었습니다. 서버가 공유 토큰을 생성합니다.

=== "cURL"

    - v2 공유 요청 본문에는 `session_id`와 `trace_id`가 있습니다.
    - v2 공유 해제 경로는 루트 트레이스를 식별합니다. 요청 본문에는 `session_id`가 있습니다.
    - v2 공유 해제 작업은 멱등적이며 `204 No Content`를 반환합니다.

생성된 매개변수 타입에서 이러한 좌표가 선택 사항으로 표시될 수 있지만, 공유할 때는 `session_id`와 `trace_id`를, 공유를 해제할 때는 `session_id`를 제공하세요. SmithDB는 이 좌표를 조회에 사용합니다.

#### 공개 읽기 매개변수

- `public.runs.query`는 공유 토큰과 `selects` 리스트를 받습니다. 토큰은 쿼리의 범위를 공유된 전체 트레이스로 지정합니다. 레거시 실행 ID 필터와 커서 응답은 제거되었습니다.
- `public.runs.retrieve`에는 실행 ID, 공유 토큰, 정확한 실행 `start_time`, `selects` 리스트가 필요합니다. 저장된 정확한 시작 시각은 `public.runs.query`에서 얻으세요.
- 공개 단건 읽기는 선택한 필드만 반환합니다. 아래 예제에는 `ID`, `NAME`, `RUN_TYPE`, `STATUS`, `START_TIME`을 사용하세요.
- 인증된 실행의 공개 URL을 가져오려면 `selects=["SHARE_URL"]`로 `runs.retrieve`를 호출한 다음 `run.share_url`을 읽으세요. `start_time`을 제공하면 SmithDB가 가장 효율적으로 조회할 수 있습니다.

API 오리진으로 공개 URL을 만들지 마세요. `share_url`을 조회하면 배포에 구성된 애플리케이션 오리진을 사용하므로 Cloud와 셀프 호스팅 배포 모두에서 동작합니다.

#### 응답 형식

| 작업 | 이전 | 이후 |
|---|---|---|
| 공유 | 실행 ID, 공유된 트레이스 ID, 공유 토큰 | `share_token` |
| 공유 해제 | `{"message": "Run unshared"}` | `204 No Content` |
| 공개 실행 쿼리 | `runs`와 `cursors` | `items` |
| 공개 실행 조회 | 전체 레거시 실행 | 선택한 필드로 구성된 실행 객체 |
| 공유 상태 읽기 | 공유 상태 객체 또는 `null` | 공유된 경우 `share_url`이 있는 실행 객체 |

### 예제

`public.runs.retrieve`에는 저장된 실행의 정확한 `start_time`이 필요하므로 예제는 단건 읽기 전에 공개 트레이스를 쿼리합니다.

=== "Python"

    === "Before"

        ```python
        # Share a trace.
        share_url = client.share_run(run_id)

        # Read the shared runs and one specific run.
        runs = list(client.list_shared_runs(share_token))
        run = client.read_shared_run(share_token, run_id=run_id)

        # Check whether the run is shared.
        share_url = client.read_run_shared_link(run_id)

        # Remove public access.
        client.unshare_run(run_id)
        ```

    === "After"

        ```python
        PUBLIC_RUN_SELECTS = ["ID", "NAME", "RUN_TYPE", "STATUS", "START_TIME"]

        # Share a trace.
        share = await client.runs.share.create(
            run_id,
            session_id=project_id,
            trace_id=trace_id,
        )
        if not share.share_token:
            raise RuntimeError("The server did not return a share token")
        share_token = share.share_token

        # Query the public trace and use its stored start time for a point read.
        response = await client.public.runs.query(
            share_token,
            selects=PUBLIC_RUN_SELECTS,
        )
        runs = response.items
        item = next(run for run in runs if str(run.id) == run_id)
        run = await client.public.runs.retrieve(
            run_id,
            share_token=share_token,
            selects=PUBLIC_RUN_SELECTS,
            start_time=item.start_time,
        )

        # Retrieve the deployment-aware public URL for an authenticated run.
        authenticated_run = await client.runs.retrieve(
            run_id,
            project_id=project_id,
            start_time=item.start_time,
            selects=["SHARE_URL"],
        )
        share_url = authenticated_run.share_url

        # Remove public access by root trace ID.
        await client.runs.share.delete(trace_id, session_id=project_id)
        ```

=== "cURL"

    === "Before"

        ```bash
        # Share a run.
        curl --request PUT \
          "$API_URL/api/v1/runs/$RUN_ID/share" \
          --header "X-API-Key: $LANGSMITH_API_KEY"

        # Query the public trace and retrieve one public run.
        curl --request POST \
          "$API_URL/api/v1/public/$SHARE_TOKEN/runs/query" \
          --header "Content-Type: application/json" \
          --data '{}'
        curl "$API_URL/api/v1/public/$SHARE_TOKEN/run/$RUN_ID"

        # Read the share state, then remove public access.
        curl "$API_URL/api/v1/runs/$RUN_ID/share" \
          --header "X-API-Key: $LANGSMITH_API_KEY"
        curl --request DELETE \
          "$API_URL/api/v1/runs/$RUN_ID/share" \
          --header "X-API-Key: $LANGSMITH_API_KEY"
        ```

    === "After"

        ```bash
        # Share a trace.
        curl --request POST \
          "$API_URL/api/v2/runs/$RUN_ID/share" \
          --header "X-API-Key: $LANGSMITH_API_KEY" \
          --header "Content-Type: application/json" \
          --data "{\"session_id\":\"$PROJECT_ID\",\"trace_id\":\"$TRACE_ID\"}"

        # Query the public trace.
        curl --request POST \
          "$API_URL/api/v2/public/$SHARE_TOKEN/runs/query" \
          --header "Content-Type: application/json" \
          --data '{"selects":["ID","NAME","RUN_TYPE","STATUS","START_TIME"]}'

        # Retrieve one public run using its exact start time from the query response.
        curl --get "$API_URL/api/v2/public/$SHARE_TOKEN/run/$RUN_ID" \
          --data-urlencode "start_time=$START_TIME" \
          --data-urlencode "selects=ID" \
          --data-urlencode "selects=NAME" \
          --data-urlencode "selects=RUN_TYPE" \
          --data-urlencode "selects=STATUS" \
          --data-urlencode "selects=START_TIME"

        # Retrieve the deployment-aware public URL for an authenticated run.
        curl --get "$API_URL/api/v2/runs/$RUN_ID" \
          --header "X-API-Key: $LANGSMITH_API_KEY" \
          --data-urlencode "project_id=$PROJECT_ID" \
          --data-urlencode "start_time=$START_TIME" \
          --data-urlencode "selects=SHARE_URL"

        # Remove public access by root trace ID.
        curl --request DELETE \
          "$API_URL/api/v2/runs/$TRACE_ID/share" \
          --header "X-API-Key: $LANGSMITH_API_KEY" \
          --header "Content-Type: application/json" \
          --data "{\"session_id\":\"$PROJECT_ID\"}"
        ```

## 피드백: 만들기

실행에 대한 피드백(점수, 수정, 의견)을 만듭니다.

### 주요 변경 사항

#### 필수 매개변수

메서드 이름과 엔드포인트는 바뀌지 않았습니다. 세션(프로젝트) ID 요구 사항만 바뀝니다.

=== "Python"

    !!! warning

        `create_feedback`에는 이제 실행을 소유한 프로젝트(세션)의 UUID인 `session_id`가 필요합니다. 이전에는 선택 사항이었습니다.

    | 이전 | 이후 | 참고 |
    |---|---|---|
    | `session_id` (선택 사항) | `session_id` (**필수**) | 실행을 소유한 프로젝트의 UUID. 아직 없다면 `client.read_project()`로 확인하세요 |
    | `project_id` (선택 사항) | `project_id` (선택 사항) | 전체 프로젝트나 실험에 대한 피드백 전용입니다. `run_id`와 함께 사용하면 `ValueError`가 발생합니다. 실행 피드백에는 프로젝트를 `session_id`로 전달하세요 |
    | `start_time` (선택 사항) | `start_time` (선택 사항) | 시간대 정보가 있는 실행의 시작 시각(예: `run.start_time`). v0.18 미만의 SmithDB 전용 셀프 호스팅에서는 필수입니다 |

    !!! note

        프로젝트 UUID를 `project_id`가 아니라 `session_id`로 전달하세요. `project_id`는 프로젝트나 실험 자체에 대한 피드백(예: 실험 요약 메트릭)에 사용하며, `run_id`나 `trace_id`와 함께 전달하면 SDK에서 오류가 발생합니다.

=== "cURL"

    !!! warning

        `POST /api/v1/feedback`에는 이제 요청 본문에 `session_id` 필드가 필요합니다. 이전에는 선택 사항이었습니다.

    | 이전 | 이후 | 참고 |
    |---|---|---|
    | `session_id` (선택 사항) | `session_id` (**필수**) | 실행을 소유한 프로젝트의 UUID. 아직 없다면 `GET /api/v1/sessions`로 확인하세요 |
    | `start_time` (선택 사항) | `start_time` (선택 사항) | 실행의 시작 시각(RFC3339). v0.18 미만의 SmithDB 전용 셀프 호스팅에서는 필수입니다 |

!!! note

    **v0.18 미만의 SmithDB 전용 셀프 호스팅:** 실행의 시작 시각도 전달하세요. 이 값이 없으면 몇 시간(기본 Helm 차트 설정에서는 6시간)보다 더 전에 시작된 실행에 대한 피드백이 실패하거나 버려질 수 있습니다.

### 예제

#### 피드백을 만들 때 `session_id` 제공하기

v0.18 미만의 SmithDB 전용 셀프 호스팅에서는 앞의 참고 사항에 설명된 대로 실행의 시작 시각도 전달하세요.

=== "Python"

    `create_feedback`에는 이제 `run_id`에 더해 `session_id`가 필요합니다.

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"
        client.create_feedback(
            run_id=run_id,
            key="user_feedback",
            score=1,
        )
        ```

    === "After"

        ```python title="After"
        from langsmith import Client

        client = Client()
        run_id = "<run-id>"
        session_id = "<session-id>"
        client.create_feedback(
            run_id=run_id,
            key="user_feedback",
            score=1,
            session_id=session_id,
        )
        ```

=== "cURL"

    `POST /api/v1/feedback`에는 이제 `run_id`에 더해 `session_id` 필드가 필요합니다.

    === "Before"

        ```bash
        RUN_ID="<run-id>"

        curl -X POST "https://api.smith.langchain.com/api/v1/feedback" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg run "$RUN_ID" '{"run_id": $run, "key": "user_feedback", "score": 1}')"
        ```

    === "After"

        ```bash
        RUN_ID="<run-id>"
        SESSION_ID="<session-id>"

        curl -X POST "https://api.smith.langchain.com/api/v1/feedback" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg run "$RUN_ID" --arg session "$SESSION_ID" '{"run_id": $run, "key": "user_feedback", "score": 1, "session_id": $session}')"
        ```

## 함께 보기

- [실행 조회하기](smithdb-sdk-migration-runs.md)
- [데이터셋 실험 실행](smithdb-sdk-migration-experiments.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
