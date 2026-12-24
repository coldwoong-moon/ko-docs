<!-- 원문: https://docs.langchain.com/langsmith/export-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SDK로 트레이스 쿼리하기

[실행](observability-concepts.md#runs)(LangSmith 트레이스의 스팬 데이터)을 쿼리하는 권장 방법은 [SDK](https://reference.langchain.com/python/langsmith/)의 `runs.query` 메서드나 [API](smith-api-ref.md)의 `POST /api/v2/runs/query` 엔드포인트를 사용하는 것입니다. LangSmith는 [실행(스팬) 데이터 형식](run-data-format.md)에 명시된 간단한 형식으로 트레이스를 저장합니다.

이 페이지에서는 다음 내용을 설명합니다.

- [필터 인수 사용하기](#use-filter-arguments): SDK 매개변수를 사용한 키워드 기반 필터링.
- [필터 쿼리 언어 사용하기](#use-filter-query-language): LangSmith의 필터 구문을 사용한 복잡한 쿼리.
- [자식 실행 조건으로 트레이스 트리 쿼리하기](#query-trace-trees-with-child-run-predicates): 서버 측에서 범위를 좁힌 다음 각 트레이스의 실행과 결합하기.
- [속도 제한](#rate-limits): 제한과 모범 사례.

!!! note

    대량의 트레이스를 내보내려면 [대량 데이터 내보내기](data-export.md) 기능을 사용하는 것이 좋습니다. 큰 데이터 볼륨을 더 잘 처리하고, 자동 재시도와 파티션 간 병렬 처리를 지원합니다.

!!! note

    `runs.query`는 사용 중단된 `list_runs` / `listRuns`와 `read_run` / `readRun`을 대체합니다. LangSmith Cloud는 2027년 2월 15일에, 셀프 호스팅 LangSmith는 v0.19에서 이들을 제거합니다. 새 메서드에는 `langsmith>=0.10.15`(Python) 또는 `langsmith>=0.8.9`(TypeScript)가 필요하고, 셀프 호스팅 LangSmith에서는 v0.16 이상이 필요합니다. 전체 변경 목록은 [마이그레이션 안내](https://docs.langchain.com/langsmith/smithdb-sdk-migration-query-runs)를 참고하세요.

!!! note

    에이전트 환경, 실험, 평가자의 트레이스를 쿼리하려면 [대상을 확인](resolve-an-agent.md)하고 반환된 `session_id`를 `project_ids`의 항목으로 전달하세요. 대상을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요구 사항과 BYOC 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

## 필터 인수 사용하기

간단한 쿼리에는 쿼리 구문을 사용하지 않아도 됩니다. [필터 인수 레퍼런스](trace-query-syntax.md#filter-arguments)에 명시된 필터 인수를 사용할 수 있습니다.

!!! warning

    **사전 요구 사항**

    아래 코드 조각을 실행하기 전에 클라이언트를 초기화하고, [에이전트 환경을 확인](resolve-an-agent.md)해 `session_id`를 얻고, 시간 범위를 설정하세요.

    - `runs.query`는 `project_ids`에 에이전트 ID나 이름이 아니라 확인된 `session_id` 값을 받습니다.
    - `min_start_time`을 전달하지 않으면 지난 **1일**만 조회합니다. 아래 코드 조각은 7일 범위를 사용합니다. 쿼리 하나는 최대 401일까지 포괄할 수 있습니다.
    - `selects`(`NAME`, `INPUTS`, `OUTPUTS` 같은 대문자 필드 이름)를 전달하지 않으면 실행 `ID`만 반환합니다.
    - Python에서 `client.runs`는 비동기입니다. `asyncio.run()` 등을 사용해 `async` 함수 안에서 코드 조각을 실행하세요. 각 쿼리는 결과 페이지를 자동으로 넘기는 비동기 이터레이터를 반환합니다.

=== "Python"

    ```python
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    client = Client()
    # Replace with your agent ID and environment
    project_id = (await client.sessions.resolve(**agent_address("support-agent", "production"))).session_id
    since = datetime.now(timezone.utc) - timedelta(days=7)
    ```

다음은 키워드 인수를 사용해 실행을 나열하는 몇 가지 예입니다.

### 에이전트 환경의 모든 실행 나열하기

=== "Python"

    ```python
    all_runs = [
        run
        async for run in client.runs.query(
            project_ids=[project_id],
            min_start_time=since,
            selects=["ID", "NAME", "RUN_TYPE", "START_TIME"],
        )
    ]
    ```

### 지난 24시간의 LLM 및 채팅 실행 나열하기

=== "Python"

    ```python
    todays_llm_runs = [
        run
        async for run in client.runs.query(
            project_ids=[project_id],
            min_start_time=datetime.now(timezone.utc) - timedelta(days=1),
            run_type="LLM",
        )
    ]
    ```

### 에이전트 환경의 루트 실행 나열하기

루트 실행은 부모가 없는 실행입니다. `is_root` 값이 `True`로 할당됩니다. 이를 사용해 루트 실행을 필터링할 수 있습니다.

=== "Python"

    ```python
    root_runs = client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        is_root=True,
    )
    ```

### 오류가 없는 실행 나열하기

=== "Python"

    ```python
    correct_runs = client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        has_error=False,
    )
    ```

### 실행 ID로 실행 나열하기

실행 ID 목록이 있으면 직접 나열할 수 있습니다. `project_ids`도 함께 전달하세요. `ids`를 다른 필터와 결합할 수 있습니다.

=== "Python"

    ```python
    run_ids = ["a36092d2-4ad5-4fb4-9c0d-0dba9a2ed836", "9398e6be-964f-4aa4-8ae9-ad78cd4b7074"]
    selected_runs = client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        ids=run_ids,
    )
    ```

### ID로 단일 실행 가져오기

ID로 단일 실행을 가져오려면 `runs.retrieve` 메서드를 사용합니다. 이 메서드에는 실행이 속한 에이전트 환경의 `project_id`가 필요합니다. 공개 공유 링크의 실행에는 대신 [공개 실행 메서드](https://docs.langchain.com/langsmith/smithdb-sdk-migration-feedback)를 사용하세요.

=== "Python"

    ```python
    run_id = "a36092d2-4ad5-4fb4-9c0d-0dba9a2ed836"
    run = await client.runs.retrieve(
        run_id,
        project_id=project_id,
        selects=["NAME", "INPUTS", "OUTPUTS"],
    )

    # Access run data
    print(run.inputs)
    print(run.outputs)
    print(run.name)
    ```

!!! tip

    **LangGraph로 로컬에서 트레이스 재생하기**

    체크포인팅과 함께 LangGraph를 사용한다면 LangSmith에서 트레이스를 가져와 디버깅을 위해 로컬에서 재생할 수 있습니다. 체크포인트에서 실행을 재개하는 방법에 대한 자세한 내용은 [LangGraph의 시간 여행 및 재생 문서](https://docs.langchain.com/oss/python/langgraph/use-time-travel)를 참고하세요.

## 필터 쿼리 언어 사용하기

아래 예제는 [v2 필터 구문](trace-query-syntax.md#v2-filter-syntax)을 사용합니다. 예를 들어 `run_type:llm`은 LLM 실행과 일치합니다.

!!! note

    **ClickHouse를 사용하는 셀프 호스팅 LangSmith.** 같은 메서드에 [레거시 함수 스타일 필터](trace-query-syntax.md#filter-query-language)를 전달하세요. 예를 들어 `eq(run_type, "llm")`은 LLM 실행과 일치합니다.

### 대화 스레드의 모든 루트 실행 나열하기

대화 스레드의 실행을 가져오는 방법입니다. 스레드 설정에 대한 자세한 내용은 [스레드 설정 안내](threads.md)를 참고하세요. 스레드와 그 트레이스를 직접 나열하려면 [스레드 쿼리하기](query-threads.md)를 참고하세요.
스레드는 공유 스레드 ID를 설정해 그룹화합니다. LangSmith UI에서는 `session_id`와 `thread_id` 메타데이터 키 중 하나를 사용할 수 있습니다. 다음 쿼리는 둘 중 하나와 일치합니다.

=== "Python"

    ```python
    group_key = "<your_thread_id>"
    filter_string = f'metadata.session_id:"{group_key}" OR metadata.thread_id:"{group_key}"'
    thread_runs = client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter=filter_string,
        is_root=True,
    )
    ```

### 트레이스의 루트에 "user_score" 피드백 점수 1이 할당된 "extractor"라는 이름의 모든 실행 나열하기

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='name:extractor',
        trace_filter='feedback.user_score.score:1',
    )
    ```

### 점수가 4보다 큰 "star_rating" 키가 있는 실행 나열하기

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='feedback.star_rating.score:>4',
    )
    ```

### 완료하는 데 5초 넘게 걸린 실행 나열하기

지연 시간을 초 단위의 숫자로 전달합니다.

=== "Python"

    ```python
    client.runs.query(project_ids=[project_id], min_start_time=since, filter="latency:>5")
    ```

### 상태가 "error"가 아닌 모든 실행 나열하기

=== "Python"

    ```python
    client.runs.query(project_ids=[project_id], min_start_time=since, filter='NOT status:error')
    ```

### start_time이 특정 타임스탬프보다 큰 모든 실행 나열하기

시간 범위 자체를 제한하려면 `min_start_time`과 `max_start_time` 인수를 사용하는 것이 좋습니다. `start_time` 필터는 그 범위 안에서 결과를 좁힐 뿐입니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='start_time:>"2023-07-15T12:34:56Z"',
    )
    ```

### 검색어가 포함된 실행 찾기

V2 텍스트 검색은 인덱싱된 토큰과 대조합니다. 예를 들어 아래 쿼리는 인덱싱된 콘텐츠의 `substring` 토큰과 일치합니다.

=== "Python"

    ```python
    client.runs.query(project_ids=[project_id], min_start_time=since, filter='substring')
    ```

### git 해시 "2aa1cf4" 태그가 붙은 모든 실행 나열하기

=== "Python"

    ```python
    client.runs.query(project_ids=[project_id], min_start_time=since, filter='tags:2aa1cf4')
    ```

### 특정 타임스탬프 이후에 시작했고 상태가 오류가 아니거나 LLM 실행인 모든 실행 나열하기

타임스탬프는 `min_start_time`으로 전달하고 `OR` 조건은 `filter`에 둡니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=datetime(2026, 7, 15, 12, 34, 56, tzinfo=timezone.utc),
        filter='NOT status:error OR run_type:llm',
    )
    ```

### 복잡한 쿼리: 태그에 "experimental" 또는 "beta"가 포함되고 지연 시간이 2초보다 큰 모든 실행 나열하기

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='(tags:experimental OR tags:beta) AND latency:>2',
    )
    ```

### 전문으로 트레이스 트리 검색하기

검색어를 그대로 사용하면 실행의 인덱싱된 필드 전체에서 검색합니다. 구문을 검색하려면 여러 단어를 따옴표로 묶으세요.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='"image classification"',
    )
    ```

### 메타데이터의 존재 여부 확인하기

메타데이터 키가 존재하는지 확인하려면 `metadata.<key>:*`를 사용합니다. 특정 값과 일치시키려면 `metadata.<key>:<value>`를 사용합니다.

=== "Python"

    ```python
    # Check for any run with the "user_id" metadata key
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter="metadata.user_id:*",
    )
    # Check for runs with user_id=4070f233-f61e-44eb-bff1-da3c163895a3
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter="metadata.user_id:\"4070f233-f61e-44eb-bff1-da3c163895a3\"",
    )
    ```

### 메타데이터의 환경 세부 정보 확인하기

메타데이터로 트레이스에 환경 정보를 추가하는 것은 흔한 패턴입니다. 환경 메타데이터가 포함된 실행을 필터링하려면 위와 같은 패턴을 사용할 수 있습니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter="metadata.environment:production",
    )
    ```

### 메타데이터의 스레드 ID 확인하기

같은 대화의 트레이스를 연결하는 일반적인 방법은 공유 스레드 ID를 사용하는 것입니다. 이런 방식으로 스레드 ID를 기준으로 실행을 필터링하려면 메타데이터에서 그 ID를 검색할 수 있습니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter="metadata.thread_id:\"a1b2c3d4-e5f6-7890\"",
    )
    ```

### 메타데이터 키나 값 제외하기

`thread_id` 키가 없는 실행과 일치시키려면 `NOT metadata.thread_id:*`를 사용합니다. 키는 있어야 하고 한 값만 제외하려면 `metadata.thread_id:* AND NOT metadata.thread_id:"a1b2c3d4-e5f6-7890"`을 사용합니다.

### 여러 필터 결합하기

여러 조건을 모두 요구하려면 `AND`를 사용합니다. 다음 예제는 메타데이터에 특정 `thread_id`가 있고 이름이 `ChatOpenAI`인 실행과 일치합니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter="name:ChatOpenAI AND metadata.thread_id:\"69b12c91-b1e2-46ce-91de-794c077e8151\"",
    )
    ```

### 트리 필터

루트 실행의 "user_score" 피드백이 1이고 전체 트레이스의 어떤 실행이든 이름이 "ExpandQuery"인, "RetrieveDocs"라는 이름의 모든 실행을 나열합니다.

이런 유형의 쿼리는 트레이스 안에서 여러 상태나 단계에 도달했는지에 따라 특정 실행을 추출하고 싶을 때 유용합니다.

=== "Python"

    ```python
    client.runs.query(
        project_ids=[project_id],
        min_start_time=since,
        filter='name:RetrieveDocs',
        trace_filter='feedback.user_score.score:1',
        tree_filter='name:ExpandQuery',
    )
    ```

## 자식 실행 조건으로 트레이스 트리 쿼리하기

루트 실행의 필드와 일치시키려면 `trace_filter`를, 트레이스 트리의 임의의 실행에 있는 지원되는 검색 가능 필드와 일치시키려면 `tree_filter`를 사용합니다. 중첩된 `inputs`, `outputs`, `extra` 페이로드처럼 반환된 자식 실행의 임의 필드에 대한 조건에는 아래 단계를 사용하세요.

1. `filter`, `trace_filter`, `tree_filter`, `run_type`, 메타데이터 필터, `ls_run_depth` [시스템 메타데이터 키](ls-metadata-parameters.md#ls_run_depth)를 사용해 서버 측에서 후보 루트 트레이스를 좁힙니다.
2. `traces.list_runs` / `traces.listRuns`로 각 후보 트레이스의 실행을 가져옵니다.
3. 서버 측 필터 필드로 사용할 수 없는 필드에 로컬에서 조건을 적용합니다.

다음 예제는 출력에 특정 값이 포함된 도구 실행이 있는 루트 트레이스를 반환합니다. 서버 측 `tree_filter`는 관련 도구 실행이 포함된 트레이스로 후보를 좁히고, 로컬 조건은 `outputs` 페이로드를 확인합니다.

=== "Python"

    ```python
    import asyncio
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project_id = (await client.sessions.resolve(**agent_address("support-agent", "production"))).session_id

        matching_trace_ids = []
        async for candidate in client.runs.query(
            project_ids=[project_id],
            min_start_time=datetime.now(timezone.utc) - timedelta(days=7),
            is_root=True,
            tree_filter='run_type:tool AND name:"<tool_name>"',
            selects=["TRACE_ID"],
        ):
            response = await client.traces.list_runs(
                str(candidate.trace_id),
                project_id=project_id,
                selects=["NAME", "RUN_TYPE", "OUTPUTS"],
            )
            if any(
                run.run_type == "tool"
                and run.name == "<tool_name>"
                and "<expected_value>" in str(run.outputs or {})
                for run in response.items
            ):
                matching_trace_ids.append(candidate.trace_id)

    asyncio.run(main())
    ```

### 고급: 자식 도구 사용을 포함한 평탄화된 트레이스 보기 내보내기

다음 Python 예제는 각 트레이스에서 에이전트가 사용한 도구(중첩된 실행에서 가져옴)에 대한 정보를 포함해 트레이스의 평탄화된 보기를 내보내는 방법을 보여 줍니다.
이를 사용해 여러 트레이스에 걸친 에이전트의 동작을 분석할 수 있습니다.

이 예제는 지정한 일수 안의 모든 도구 실행을 쿼리하고 트레이스 ID별로 그룹화합니다. 그런 다음 실행 이름, 입력, 출력 등 각 루트 실행의 관련 정보를 가져와 자식 실행 정보와 결합합니다.

쿼리를 최적화하기 위해 이 예제는 다음과 같이 합니다.

1. 쿼리 시간을 줄이기 위해 도구 실행을 쿼리할 때 필요한 필드만 선택합니다.
2. ID 묶음으로 루트 실행을 가져옵니다. 루트 실행의 ID가 곧 트레이스 ID입니다.

=== "Python"

    ```python
    import asyncio
    from collections import defaultdict
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project_id = (await client.sessions.resolve(**agent_address("support-agent", "production"))).session_id
        num_days = 30
        since = datetime.now(timezone.utc) - timedelta(days=num_days)

        # Collect all tools invoked within each trace
        tools_by_trace = defaultdict(set)
        async for run in client.runs.query(
            project_ids=[project_id],
            min_start_time=since,
            run_type="TOOL",
            # We don't need inputs, outputs, and other values that may increase the query time
            selects=["TRACE_ID", "NAME"],
        ):
            tools_by_trace[str(run.trace_id)].add(run.name)

        # Fetch the root runs in batches
        data = []
        trace_ids = list(tools_by_trace)
        trace_batch_size = 50
        for i in range(0, len(trace_ids), trace_batch_size):
            async for root_run in client.runs.query(
                project_ids=[project_id],
                min_start_time=since,
                ids=trace_ids[i : i + trace_batch_size],
                selects=["ID", "NAME", "RUN_TYPE", "INPUTS", "OUTPUTS"],
            ):
                data.append(
                    {
                        "run_id": root_run.id,
                        "run_name": root_run.name,
                        "run_type": root_run.run_type,
                        "inputs": root_run.inputs,
                        "outputs": root_run.outputs,
                        "tools_involved": list(tools_by_trace[str(root_run.id)]),
                    }
                )
        return data

    data = asyncio.run(main())

    # (Optional): Convert to a pandas DataFrame
    import pandas as pd

    df = pd.DataFrame(data)
    df.head()
    ```

### 고급: 피드백이 있는 트레이스의 검색기 IO 내보내기

이 쿼리는 검색기의 동작을 바탕으로 임베딩을 파인튜닝하거나 엔드투엔드 시스템 성능 문제를 진단하려는 경우에 유용합니다.
다음 Python 예제는 특정 피드백 점수가 있는 트레이스 안의 검색기 입력과 출력을 내보내는 방법을 보여 줍니다.

=== "Python"

    ```python
    import asyncio
    from collections import defaultdict
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project_id = (await client.sessions.resolve(**agent_address("support-agent", "production"))).session_id
        num_days = 1
        since = datetime.now(timezone.utc) - timedelta(days=num_days)

        # List all retriever runs in traces with "user_score" feedback
        retriever_data = defaultdict(lambda: defaultdict(list))
        async for run in client.runs.query(
            project_ids=[project_id],
            min_start_time=since,
            run_type="RETRIEVER",
            # This time we do want to fetch the inputs and outputs, since they
            # may be adjusted by query expansion steps.
            selects=["TRACE_ID", "INPUTS", "OUTPUTS"],
            trace_filter='feedback.user_score:*',
        ):
            for k, v in (run.inputs or {}).items():
                retriever_data[str(run.trace_id)][f"retriever.inputs.{k}"].append(v)
            for k, v in (run.outputs or {}).items():
                retriever_data[str(run.trace_id)][f"retriever.outputs.{k}"].extend(v)

        # Fetch the root runs, with their feedback, in batches
        data = []
        trace_ids = list(retriever_data)
        trace_batch_size = 50
        for i in range(0, len(trace_ids), trace_batch_size):
            async for root_run in client.runs.query(
                project_ids=[project_id],
                min_start_time=since,
                ids=trace_ids[i : i + trace_batch_size],
                selects=["ID", "NAME", "INPUTS", "OUTPUTS", "FEEDBACK_STATS"],
            ):
                feedback = {
                    f"feedback.{k}": v.avg
                    for k, v in (root_run.feedback_stats or {}).items()
                }
                inputs = {f"inputs.{k}": v for k, v in (root_run.inputs or {}).items()}
                outputs = {f"outputs.{k}": v for k, v in (root_run.outputs or {}).items()}
                data.append(
                    {
                        "run_id": root_run.id,
                        "run_name": root_run.name,
                        **inputs,
                        **outputs,
                        **feedback,
                        **retriever_data[str(root_run.id)],
                    }
                )
        return data

    data = asyncio.run(main())

    # (Optional): Convert to a pandas DataFrame
    import pandas as pd

    df = pd.DataFrame(data)
    df.head()
    ```

## 속도 제한

`runs.query`(`POST /api/v2/runs/query`)에는 사용 중단된 `POST /runs/query` 엔드포인트보다 높은 전용 속도 제한이 있습니다. LangSmith Cloud에서 API 키당 10초에 300개 요청입니다. 이를 초과한 요청은 `429 Too Many Requests`를 반환합니다. 사용 중단된 엔드포인트의 테넌트별 제한은 적용되지 않습니다. 일반적인 모범 사례는 [실행 쿼리 엔드포인트 속도 제한](usage-and-billing.md#run-query-endpoint)을 참고하세요.
