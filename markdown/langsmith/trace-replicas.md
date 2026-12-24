<!-- 원문: https://docs.langchain.com/langsmith/trace-replicas | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 복제본으로 여러 대상에 트레이스 쓰기

환경 변수나 런타임 설정으로 구성하는 복제본(replica)을 사용해 모든 트레이스를 여러 에이전트 환경이나 워크스페이스로 동시에 보냅니다.

복제본을 사용하면 모든 트레이스를 여러 에이전트 환경이나 워크스페이스로 동시에 보낼 수 있습니다. [동적 라우팅](conditional-tracing.md#customize-tracing-configuration-per-request)이 각 트레이스를 한 대상으로 보내는 반면, 복제본은 설정된 모든 대상에 트레이스를 병렬로 복제합니다.

복제본은 다음과 같은 용도로 사용합니다.

- 디버깅을 위해 프로덕션 트레이스를 Staging 환경이나 개인 워크스페이스에 미러링하기.
- 에이전트 코드를 바꾸지 않고 멀티테넌트 격리를 위해 여러 워크스페이스에 쓰기.
- 복제본별 메타데이터 재정의를 사용해 같은 서버의 서로 다른 에이전트 환경으로 트레이스 보내기.

라우팅을 활성화하기 전에 각 복제본과 테넌트 워크스페이스를 포함한 모든 대상을 프로비저닝하세요. 각 복제본의 `project_name` 또는 `projectName`을 대상 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정합니다.

## 환경 변수로 복제본 설정하기

`LANGSMITH_RUNS_ENDPOINTS` 환경 변수를 JSON 값으로 설정합니다. 두 가지 형식을 지원합니다.

- **객체 형식**: 각 엔드포인트 URL을 API 키에 매핑합니다. 각 URL은 한 번만 나타나므로 두 복제본이 URL을 공유하면 배열 형식을 사용하세요.

    ```bash
    export LANGSMITH_RUNS_ENDPOINTS='{
    "https://api.smith.langchain.com": "ls__key_us_workspace",
    "https://eu.api.smith.langchain.com": "ls__key_eu_workspace"
    }'
    ```

- **배열 형식**: 복제본 객체의 리스트입니다. 같은 URL을 가리키는 복제본이 여러 개 필요하거나 복제본별로 `project_name`을 설정하려는 경우에 유용합니다.

    ```bash
    export LANGSMITH_RUNS_ENDPOINTS='[
    {"api_url": "https://api.smith.langchain.com", "api_key": "ls__key1", "project_name": "<production-tracer-session-name>"},
    {"api_url": "https://api.smith.langchain.com", "api_key": "ls__key2", "project_name": "<staging-tracer-session-name>"}
    ]'
    ```

각 복제본은 `project_name`을 받습니다. `LANGSMITH_RUNS_ENDPOINTS`는 에이전트 주소를 받지 않습니다.

!!! warning

    `LANGSMITH_RUNS_ENDPOINTS`는 `LANGSMITH_ENDPOINT`와 함께 사용할 수 없습니다. 둘 다 설정하면 LangSmith에서 오류가 발생합니다. 엔드포인트를 설정할 때는 하나만 사용하세요.

## 런타임에 복제본 설정하기

코드에서 복제본을 직접 전달할 수도 있습니다. 요청이나 테넌트마다 대상이 다를 때 유용합니다.

=== "Python"

    ```python
    from langsmith import traceable, tracing_context
    from langsmith.run_trees import WriteReplica, ApiKeyAuth

    @traceable
    def my_pipeline(query: str) -> str:
        # Your agent logic here
        return f"Answer to: {query}"

    replicas = [
        WriteReplica(
            api_url="https://api.smith.langchain.com",
            auth=ApiKeyAuth(api_key="ls__key_workspace_a"),
            project_name="<production-tracer-session-name>",
        ),
        WriteReplica(
            api_url="https://api.smith.langchain.com",
            auth=ApiKeyAuth(api_key="ls__key_workspace_b"),
            project_name="<staging-tracer-session-name>",
            # Optionally override fields on the replicated run
            updates={"metadata": {"environment": "staging"}},
        ),
    ]

    with tracing_context(replicas=replicas):
        my_pipeline("What is LangSmith?")
    ```

`project_name` 대신 복제본의 `address`를 대상의 [에이전트 주소](log-traces-to-agent.md)로 설정할 수 있습니다.

`updates` 필드를 사용하면 주 트레이스는 바꾸지 않고 특정 복제본의 실행에만 추가 필드([메타데이터나 태그](ls-metadata-parameters.md) 등)를 병합할 수도 있습니다. 복제본 오류는 치명적이지 않습니다. 복제본 엔드포인트를 사용할 수 없으면 LangSmith는 주 트레이스에 영향을 주지 않고 오류를 기록합니다.

!!! warning

    분산 트레이스에서는 인증이 전파되지 않습니다. 트레이스가 여러 서비스에 걸쳐 있으면 LangSmith는 복제본의 `project_name`과 `updates`를 다운스트림 서비스에 자동으로 전달하지만 API 키나 자격 증명은 전달하지 않습니다. 각 서비스는 복제본 대상에 사용할 자격 증명을 직접 설정해야 합니다.

<a id="replicate-within-the-same-server-project-only-replicas"></a>

## 같은 서버의 환경 간에 복제하기

모든 복제본이 같은 LangSmith 서버를 사용한다면 `api_url`과 `auth`를 생략하고 `project_name`만 지정할 수 있습니다. SDK는 기본 클라이언트의 자격 증명을 재사용합니다.

=== "Python"

    ```python
    from langsmith import traceable, tracing_context
    from langsmith.run_trees import WriteReplica

    @traceable
    def my_pipeline(query: str) -> str:
        return f"Answer to: {query}"

    with tracing_context(
        replicas=[
            WriteReplica(project_name="<production-tracer-session-name>"),
            WriteReplica(project_name="<staging-tracer-session-name>", updates={"metadata": {"env": "staging"}}),
        ]
    ):
        my_pipeline("What is LangSmith?")
    ```

## 모든 복제본 인스턴스에 피드백 남기기

복제본을 사용하면 각 복제본이 모든 실행의 사본을 받습니다. 특정 복제본의 실행에 피드백을 제출하려면 그 복제본의 실행 ID가 필요합니다. Python SDK 0.10.8 이상과 JS SDK 0.8.5 이상에서는 한 복제본을 **주(primary)** 복제본으로 지정하고 `compute_run_id_for_secondary_replica`를 사용해 나머지 모든 복제본의 실행 ID를 결정적으로 계산할 수 있습니다.

**주** 복제본은 원래 실행 ID를 그대로 유지합니다. 각 **보조(secondary)** 복제본은 원래 실행 ID와 보조 대상의 `tracer_session_name`에서 파생된 결정적 실행 ID를 받습니다. `compute_run_id_for_secondary_replica(original_run_id, project_name)`으로 보조 실행 ID를 계산해 `create_feedback`을 호출할 때 전달하세요. 실행 ID가 UUID v7이 아니거나 `project_name`이 비어 있으면 두 SDK 모두 오류를 발생시킵니다.

=== "Python"

    ```python
    from langsmith import (
        Client,
        compute_run_id_for_secondary_replica,
        trace,
        tracing_context,
    )

    primary_client = Client(api_key="primary-key")
    secondary_client = Client(api_key="secondary-key")

    primary_project = "<primary-tracer-session-name>"
    secondary_project = "<replica-tracer-session-name>"

    with tracing_context(
        replicas=[
            {
                "project_name": primary_project,
                "primary": True,
                "client": primary_client,
            },
            {
                "project_name": secondary_project,
                "primary": False,
                "client": secondary_client,
            },
        ]
    ):
        with trace("answer-question", inputs={"question": "Capital of France?"}) as run:
            run.outputs = {"answer": "Paris"}

    # Compute the secondary replica's run ID from the original run ID and project name
    secondary_run_id = compute_run_id_for_secondary_replica(
        run.id,
        secondary_project,
    )

    # Each destination has its own session_id; resolve it for feedback
    primary_session_id = primary_client.read_project(project_name=primary_project).id
    secondary_session_id = secondary_client.read_project(project_name=secondary_project).id

    # Submit feedback to the primary replica using the original run ID
    primary_client.create_feedback(
        trace_id=run.id,
        key="user-rating",
        score=1,
        session_id=primary_session_id,
    )

    # Submit feedback to the secondary replica using the computed run ID
    secondary_client.create_feedback(
        trace_id=secondary_run_id,
        key="user-rating",
        score=1,
        session_id=secondary_session_id,
    )
    ```

!!! note

    `compute_run_id_for_secondary_replica` / `computeRunIdForSecondaryReplica` 도우미는 Python SDK 0.10.8 이상과 JS SDK 0.8.5 이상에서 사용할 수 있습니다. 이전 SDK 버전을 사용한다면 업그레이드해야 이 기능을 사용할 수 있습니다.

## LangSmith와 OpenTelemetry 대상 간 라우팅하기

재배포하거나 에이전트 로직을 수정하지 않고도 특정 호출이 트레이스를 LangSmith로 보낼지, OpenTelemetry(OTel) 백엔드로 보낼지, 둘 다로 보낼지 런타임에 결정할 수 있습니다. 환경별로, 또는 요청별로 관측 백엔드를 전환하면서 런타임에 결정하고 싶을 때 유용합니다.

`tracing_mode` 생성자 인수나 `LANGSMITH_TRACING_MODE` 환경 변수로 추적 모드를 설정합니다. 둘 다 같은 값을 받으며, 명시적인 `tracing_mode` 인수가 항상 환경 변수보다 우선합니다.

- **`"langsmith"`(기본값)**: 트레이스를 네이티브 방식으로 LangSmith에 보냅니다.
- **`"otel"`**: 트레이스를 OpenTelemetry 스팬으로 설정된 OTel 백엔드에 내보냅니다.
- **`"hybrid"`(Python 전용)**: 단일 복제본에서 LangSmith와 OTel 백엔드 모두로 보냅니다.

!!! note

    `Client`에서 사용 중단된 `otel_enabled` 매개변수(Python 전용)를 사용하고 있다면 `tracing_mode`로 마이그레이션하세요. `Client(otel_enabled=True)` → `Client(tracing_mode="hybrid")`. `otel_enabled`를 전달해도 여전히 동작하지만 `FutureWarning`이 발생합니다.

설정된 `Client`를 복제본에 직접 전달해 원하는 모드를 런타임에 적용합니다.

=== "Python"

    ```python
    from langsmith import Client, traceable, tracing_context
    from langsmith.run_trees import WriteReplica
    from langsmith.wrappers import wrap_openai
    import openai

    # Create clients with different tracing modes
    ls_client = Client()                            # tracing_mode="langsmith" (default)
    otel_client = Client(tracing_mode="otel")       # tracing_mode="otel"
    hybrid_client = Client(tracing_mode="hybrid")   # tracing_mode="hybrid" (both)

    openai_client = wrap_openai(openai.Client())

    @traceable()
    def joke():
        response = openai_client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[{"role": "user", "content": "Tell me a short joke."}],
        )
        return response.choices[0].message.content

    # Mix tracing modes across replicas in a single invocation:
    # one replica sends via LangSmith's native format, another as OTel spans.
    with tracing_context(replicas=[
        WriteReplica(client=ls_client),    # tracing_mode="langsmith"
        WriteReplica(client=otel_client),  # tracing_mode="otel"
    ]):
        joke()

    # Alternatively, a single hybrid replica sends to both simultaneously.
    with tracing_context(replicas=[WriteReplica(client=hybrid_client)]):
        joke()

    # Swap replica lists at runtime, for example based on a feature flag or environment.
    def get_replicas(send_to_otel: bool):
        replicas = [WriteReplica(client=ls_client)]
        if send_to_otel:
            replicas.append(WriteReplica(client=otel_client))
        return replicas

    with tracing_context(replicas=get_replicas(send_to_otel=True)):   # LangSmith + OTel
        joke()

    with tracing_context(replicas=get_replicas(send_to_otel=False)):  # LangSmith only
        joke()
    ```

각 `Client`의 `tracing_mode`가 그 복제본의 내보내기 경로를 결정합니다. Python에서는 `"hybrid"` 모드가 단일 복제본 안에서 두 대상을 모두 처리합니다. TypeScript에는 `"hybrid"` 모드가 없으므로 "둘 다로 보내기"에는 클라이언트마다 하나씩, 두 개의 별도 복제본을 사용합니다. 각 복제본은 자신의 클라이언트를 독립적으로 확인하므로 단일 `tracing_context` 안에서 모드를 섞을 수도 있습니다. 예를 들어 한 복제본은 계속 LangSmith로 보내면서 두 번째 복제본으로 같은 트레이스를 OTel 컬렉터에 전달할 수 있습니다.
