<!-- 원문: https://docs.langchain.com/langsmith/smithdb-sdk-migration-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 메서드를 SmithDB로 마이그레이션하기

LangSmith SDK의 트레이스 메서드를 SmithDB 기반의 대응 메서드로 마이그레이션합니다.

이 메서드들은 트레이스를 쿼리하고 트레이스 안의 실행을 나열합니다. 사용 중단 날짜, 최소 SDK 버전, 모든 메서드에 적용되는 에이전트 프롬프트는 [SmithDB 기반 API로 마이그레이션하기](smithdb-sdk-migration.md)를 참고하세요.

**이후** 예제는 v2 필터 구문을 사용합니다.

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** 이 백엔드에서 지원되는 필터는 [레거시 구문 레퍼런스](trace-query-syntax.md#filter-query-language)를 참고하세요.

## 트레이스: 쿼리

단일 추적 프로젝트의 트레이스(루트 실행) 리스트를 반환합니다. 각 항목에는 트레이스의 루트 실행과 함께, 선택적으로 `trace_aggregates` 아래에 트레이스 전체 집계(`total_tokens`, `total_cost`, `first_token_time`)가 있으므로 클라이언트가 `trace_id`로 병합할 필요가 없습니다.

트레이스는 `start_time` 범위 안에서 스캔됩니다. `min_start_time`의 기본값은 요청 24시간 전이고, `max_start_time`의 기본값은 요청 시각입니다. 범위를 넓히거나 좁히려면 둘 중 하나를 명시적으로 설정하세요.

필터(`trace_filter`, `tree_filter`)와 필드 프로젝션(`selects`)을 지원합니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.list_runs(is_root=True)` (범용) | `client.traces.query()` |

    !!! note

        `client.traces.query()`는 비동기이며 페이지네이터를 반환합니다. 모든 페이지의 개별 트레이스를 얻으려면 `async for`로 순회하고, 첫 페이지를 얻으려면 `await`하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/traces/TracesResource/query)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/runs/query` (`is_root=true`) | `POST /api/v2/traces/query` |

#### 쿼리 매개변수

=== "Python"

    - `session`(프로젝트 UUID 리스트)이 단일 UUID인 `project_id`가 됩니다. `traces.query`는 호출마다 정확히 하나의 프로젝트로 범위가 지정됩니다.
    - `is_root`가 제거되었습니다. `traces.query`는 항상 암묵적으로 루트 실행으로 범위가 지정됩니다.
    - 범용 `filter`(모든 실행을 대상으로 평가)에는 직접 대응하는 항목이 없습니다. 대신 `trace_filter`나 `tree_filter`를 사용하세요.
    - `trace_filter`와 `tree_filter`는 `list_runs`에서 이어지며 SmithDB 기반 배포에서 v2 필터 구문을 지원합니다.
    - `trace_ids`는 새로 추가되었습니다. 알려진 트레이스 UUID 집합으로 제한하는 빠른 경로이며, 대규모에서 같은 의미의 `trace_filter`보다 효율적입니다.
    - `start_time`(기본값 없음)이 `min_start_time`이 되며, 생략하면 기본값은 24시간 전입니다.
    - `max_start_time`은 새로 추가되었으며 기본값은 요청 시각입니다. `list_runs`의 `end_time`은 스캔 범위의 경계가 아니라 실행 자체의 종료 타임스탬프로 필터링했습니다.
    - `select`의 이름이 `selects`로 바뀌었습니다. 항목은 `trace_aggregates`(`total_tokens`, `total_cost`, `first_token_time`)나 `root_run`(그 밖의 모든 것)으로 전달됩니다.

=== "cURL"

    - `session`(프로젝트 UUID 리스트)이 단일 UUID인 `project_id`가 됩니다.
    - `is_root`가 제거되었습니다. 엔드포인트는 항상 암묵적으로 루트 실행으로 범위가 지정됩니다.
    - 범용 `filter`에는 직접 대응하는 항목이 없습니다. 대신 `trace_filter`나 `tree_filter`를 사용하세요. 둘 다 `POST /api/v1/runs/query`에 이미 있었습니다.
    - `trace_ids`는 새로 추가되었습니다. 알려진 트레이스 UUID 집합으로 제한하는 빠른 경로입니다.
    - `start_time`(기본값 없음)이 `min_start_time`이 되며, 생략하면 기본값은 24시간 전입니다.
    - `max_start_time`은 새로 추가되었으며 기본값은 요청 시각입니다.
    - `select`의 이름이 `selects`로 바뀌었습니다.

#### 응답 필드

=== "Python"

    - `root_run`은 '실행: 쿼리'와 같은 `Run` 형태(`id`, `name`, `run_type`, `status` 등)이며 `selects`로 제어됩니다.
    - `total_tokens`/`total_cost`가 `root_run`에서 `trace_aggregates`로 옮겨졌으며, 루트 실행만이 아니라 트레이스의 모든 실행을 합산합니다. 집계 필드를 선택하지 않으면 응답에서 `trace_aggregates`가 완전히 생략됩니다.
    - `trace_aggregates.first_token_time`이 새로 추가되었습니다.

=== "cURL"

    JSON 응답 필드는 아래 항목과 같이 `snake_case`를 사용합니다.

    - `root_run`은 '실행: 쿼리'와 같은 형태이며 `selects`로 제어됩니다.
    - `total_tokens`/`total_cost`가 `root_run`에서 `trace_aggregates`로 옮겨졌으며, 루트 실행만이 아니라 트레이스의 모든 실행을 합산합니다.
    - `trace_aggregates.first_token_time`이 새로 추가되었습니다.

### 예제

#### 트레이스(루트 실행) 나열하기

`list_runs(is_root=True)`를 대체해 프로젝트의 모든 트레이스(루트 실행)를 가져옵니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        project = client.read_project(project_name="default")

        root_runs = list(client.list_runs(project_id=project.id, is_root=True, limit=5))
        for root_run in root_runs:
            print(root_run.trace_id, root_run.name)
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            count = 0
            async for trace in client.traces.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
                selects=["NAME"],
            ):
                print(trace.root_run.trace_id, trace.root_run.name)
                count += 1
                if count >= 5:
                    break

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "is_root": true, "limit": 5}')" \
          | jq '(.runs // []) | map({trace_id: .trace_id, name: .name})'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v2/traces/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "page_size": 5,
            "selects": ["NAME"]
          }')" | jq '.items | map({trace_id: .root_run.trace_id, name: .root_run.name})'
        ```

#### 트레이스의 총토큰과 비용 가져오기

트레이스의 토큰과 비용 합계를 v1이 보관하던 루트 실행 대신 `trace_aggregates`에서 읽습니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        project = client.read_project(project_name="default")

        root_runs = list(client.list_runs(project_id=project.id, is_root=True, limit=5))

        for root_run in root_runs:
            print(root_run.trace_id, root_run.total_tokens, root_run.total_cost)
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            count = 0
            async for trace in client.traces.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
                selects=["NAME", "TOTAL_TOKENS", "TOTAL_COST"],
            ):
                count += 1
                if trace.trace_aggregates is not None:
                    print(
                        trace.root_run.name,
                        trace.trace_aggregates.total_tokens,
                        trace.trace_aggregates.total_cost,
                    )
                if count >= 5:
                    break

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        START_TIME=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        RESP=$(curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg start "$START_TIME" '{"session": [$pid], "is_root": true, "limit": 5, "start_time": $start}')")
        echo "$RESP" | jq '(.runs // [])[] | {trace_id, total_tokens, total_cost}'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)
        curl -X POST "https://api.smith.langchain.com/api/v2/traces/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "page_size": 5,
            "selects": ["NAME", "TOTAL_TOKENS", "TOTAL_COST"]
          }')"
        ```

#### 상태로 트레이스를 찾거나 ID로 트레이스 가져오기

`trace_filter`를 사용해 상태(예: 오류 발생)로 트레이스를 필터링하거나, 필터링을 건너뛰고 `trace_ids`로 알려진 트레이스를 직접 더 빠르게 가져옵니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        project = client.read_project(project_name="default")

        # v1 has no root-run-only filter concept — is_root plus a regular filter is
        # the closest equivalent, still scanning every run to match.
        error_traces = client.list_runs(
            project_id=project.id,
            is_root=True,
            filter='eq(status, "error")',
            limit=5,
        )
        for run in error_traces:
            print(run.trace_id)
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")

            # trace_filter is implicitly root-run-only — no is_root needed.
            count = 0
            async for trace in client.traces.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
                trace_filter='status:error',
            ):
                print(trace.root_run.trace_id)
                count += 1
                if count >= 5:
                    break

            # trace_ids is a fast-path when you already know which traces you want.
            trace_id = "<trace-id>"
            async for trace in client.traces.query(
                project_id=str(project.id),
                min_start_time=datetime.now(timezone.utc) - timedelta(days=30),
                max_start_time=datetime.now(timezone.utc),
                trace_ids=[trace_id],
            ):
                print(trace.root_run.trace_id)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')

        # v1 has no root-run-only filter concept — is_root plus a regular filter is
        # the closest equivalent, still scanning every run to match.
        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" '{"session": [$pid], "is_root": true, "filter": "eq(status, \"error\")", "limit": 5}')" \
          | jq '(.runs // []) | map(.trace_id)'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')

        MAX_START=$(date -u +%Y-%m-%dT%H:%M:%SZ)
        MIN_START=$(date -u -d '-1 month' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v-1m +%Y-%m-%dT%H:%M:%SZ)

        # trace_filter is implicitly root-run-only — no is_root needed.
        curl -s -X POST "https://api.smith.langchain.com/api/v2/traces/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "page_size": 5,
            "trace_filter": "status:error"
          }')" | jq '.items | map(.root_run.trace_id)'

        # trace_ids is a fast-path when you already know which traces you want.
        TRACE_ID="<trace-id>"
        curl -s -X POST "https://api.smith.langchain.com/api/v2/traces/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg min "$MIN_START" --arg max "$MAX_START" --arg tid "$TRACE_ID" '{
            "project_id": $pid,
            "min_start_time": $min,
            "max_start_time": $max,
            "trace_ids": [$tid]
          }')" | jq '.items | map(.root_run.trace_id)'
        ```

## 트레이스: 실행 나열

최소/최대 시작 시각 범위 안에서 트레이스 ID의 실행을 반환합니다. `filter`는 선택 사항이며, `selects`를 반복해서 사용해 반환할 필드를 선택할 수 있습니다.

### 주요 변경 사항

#### 메서드 이름

=== "Python"

    | 이전 | 이후 |
    |--------|-------|
    | `client.list_runs(trace_id=...)` (범용) | `client.traces.list_runs()` |

    !!! note

        `client.traces.list_runs()`는 이제 비동기입니다. `await`로 호출하세요.

    매개변수와 필드의 전체 목록은 [레퍼런스](https://reference.langchain.com/python/langsmith/_openapi_client/resources/traces/TracesResource/list_runs)를 참고하세요.

=== "cURL"

    | 이전 | 이후 |
    |--------|-------|
    | `POST /api/v1/runs/query` (`trace` 필드) | `GET /api/v2/traces/{trace_id}/runs` |

#### 쿼리 매개변수

=== "Python"

    - `trace_id`/`trace`가 쿼리 매개변수에서 경로 매개변수로 옮겨졌습니다.
    - `project_id`(SmithDB 파티션 키)가 새로 추가되었으며 **필수**입니다. `list_runs(trace_id=...)`에는 필요하지 않았습니다.
    - `filter`는 SmithDB 기반 배포에서 v2 구문을 지원합니다.
    - `min_start_time`/`max_start_time`이 새로 추가되었습니다. `traces.query`와 달리 둘 다 기본값이 없으므로, 둘 다 생략하면 실행이 시간으로 전혀 필터링되지 않습니다. 각각 선택 사항이지만 하나를 설정하면 반드시 둘을 함께 전달해야 합니다.
    - `select`의 이름이 `selects`로 바뀌었으며, `traces.query`와 같은 44개 값의 열거형을 사용합니다.

=== "cURL"

    - `trace`가 본문 필드에서 경로 구간 `{trace_id}`로 옮겨졌습니다.
    - `project_id`(SmithDB 파티션 키)가 새로 추가되었으며 **필수**입니다. `POST /api/v1/runs/query`에는 필요하지 않았습니다.
    - `filter`는 SmithDB 기반 배포에서 v2 구문을 지원합니다.
    - `min_start_time`/`max_start_time`이 새로 추가되었습니다. `traces.query`와 달리 둘 다 기본값이 없으므로, 둘 다 생략하면 실행이 시간으로 전혀 필터링되지 않습니다. 각각 선택 사항이지만 하나를 설정하면 반드시 둘을 함께 전달해야 합니다.
    - `select`의 이름이 `selects`로 바뀌었습니다.

#### 응답 필드

=== "Python"

    응답에는 `items` 필드 하나가 있습니다. `start_time` 순서로 된 `Run` 객체의 리스트이며 [실행: 쿼리](smithdb-sdk-migration-query-runs.md) 응답과 같은 형태입니다.

=== "cURL"

    JSON 응답에는 `items` 배열 필드 하나가 있습니다. `start_time` 순서로 된 트레이스의 실행이며 [실행: 쿼리](smithdb-sdk-migration-query-runs.md) 응답과 같은 형태입니다.

### 예제

#### 트레이스의 모든 실행 나열하기

트레이스 ID를 사용해 한 트레이스에 속한 모든 실행을 가져옵니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        project = client.read_project(project_name="default")
        trace_id = "<trace-id>"
        runs = list(client.list_runs(project_id=project.id, trace_id=trace_id))
        for run in runs:
            print(run.name, run.run_type, run.status)
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            trace_id = "<trace-id>"
            response = await client.traces.list_runs(
                trace_id,
                project_id=str(project.id),
                selects=["NAME", "RUN_TYPE", "STATUS"],
            )
            for run in response.items:
                print(run.name, run.run_type, run.status)

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        TRACE_ID="<trace-id>"

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg tid "$TRACE_ID" '{"session": [$pid], "trace": $tid}')" \
          | jq '.runs // []'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')
        TRACE_ID="<trace-id>"

        curl -G "https://api.smith.langchain.com/api/v2/traces/$TRACE_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          --data-urlencode "project_id=$PROJECT_ID" \
          --data-urlencode "selects=NAME" \
          --data-urlencode "selects=RUN_TYPE" \
          --data-urlencode "selects=STATUS"
        ```

#### 트레이스의 LLM 호출만 가져오기

트레이스의 실행을 LLM 호출만처럼 특정 실행 유형으로 좁힙니다.

=== "Python"

    === "Before"

        ```python title="Before"
        from langsmith import Client

        client = Client()
        project = client.read_project(project_name="default")
        trace_id = "<trace-id>"
        llm_runs = list(
            client.list_runs(
                project_id=project.id,
                trace_id=trace_id,
                filter='eq(run_type, "llm")',
            )
        )
        ```

    === "After"

        ```python title="After"
        import asyncio
        from datetime import datetime, timedelta, timezone

        from langsmith import Client

        async def main():
            client = Client()
            project = await client.aread_project(project_name="default")
            trace_id = "<trace-id>"
            response = await client.traces.list_runs(
                trace_id,
                project_id=str(project.id),
                filter='run_type:llm',
                selects=["NAME", "STATUS"],
            )
            llm_runs = response.items

        asyncio.run(main())
        ```

=== "cURL"

    === "Before"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v1/sessions?name=default&limit=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.[0].id')
        TRACE_ID="<trace-id>"

        curl -s -X POST "https://api.smith.langchain.com/api/v1/runs/query" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          -H "Content-Type: application/json" \
          -d "$(jq -n --arg pid "$PROJECT_ID" --arg tid "$TRACE_ID" '{"session": [$pid], "trace": $tid, "filter": "eq(run_type, \"llm\")"}')" \
          | jq '.runs // []'
        ```

    === "After"

        ```bash
        PROJECT_ID=$(curl -s "https://api.smith.langchain.com/api/v2/sessions?name=default&page_size=1" \
          -H "x-api-key: $LANGSMITH_API_KEY" | jq -r '.items[0].id')
        TRACE_ID="<trace-id>"

        curl -G "https://api.smith.langchain.com/api/v2/traces/$TRACE_ID/runs" \
          -H "x-api-key: $LANGSMITH_API_KEY" \
          --data-urlencode "project_id=$PROJECT_ID" \
          --data-urlencode "filter=run_type:llm" \
          --data-urlencode "selects=NAME" \
          --data-urlencode "selects=STATUS"
        ```

## 함께 보기

- [실행 쿼리하기](smithdb-sdk-migration-query-runs.md)
- [스레드](smithdb-sdk-migration-threads.md)
- [마이그레이션 개요](smithdb-sdk-migration.md)
- [SDK로 AI를 사용해 대화 콘텐츠 검색하기](filter-traces.md#search-with-ai-using-the-sdk)
