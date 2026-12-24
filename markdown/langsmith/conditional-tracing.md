<!-- 원문: https://docs.langchain.com/langsmith/conditional-tracing | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 조건부 추적

환경 변수 `LANGSMITH_TRACING=true`를 전역으로 설정하면 트레이스가 자동으로 LangSmith에 전송됩니다. 이 안내에서는 특정 요청에 대해 추적을 선택적으로 끄거나 사용자 지정하는 방법을 보여 줍니다.

다음과 같은 경우에 조건부 추적을 사용합니다.

- **데이터 보존 정책 준수**: 일부 고객은 규정 준수나 개인정보 보호를 이유로 데이터를 전혀 보존하지 않도록 요구할 수 있습니다.
- **민감한 작업 처리**: PII, 자격 증명, 기밀 데이터가 관련된 작업의 추적을 끕니다.
- **테넌트별 설정 구현**: 고객에 따라 트레이스를 다른 에이전트 환경으로 보내거나 다른 설정을 적용합니다.
- **비용 통제**: 중요한 작업에 대한 가시성은 유지하면서 가치가 낮은 요청의 추적을 끕니다.
- **기능 플래그 지원**: 특정 기능이나 실험적 코드 경로가 활성화되었을 때만 추적을 켭니다.

!!! tip

    전체 실행 중 일부 비율만 기록해 트레이스 양을 줄이려면 [트레이스 샘플링 비율 설정하기](sample-traces.md)를 참고하세요.

[`tracing_context`](https://reference.langchain.com/python/langsmith/run_helpers/tracing_context) 컨텍스트 관리자(Python)와 [`tracingEnabled`](https://reference.langchain.com/javascript/langsmith/index/RunTree/tracingEnabled) 옵션(TypeScript)을 사용하면 코드를 재구성하거나 환경 변수를 바꾸지 않고도 런타임에 전역 추적 설정을 재정의할 수 있습니다.

!!! note

    다음 절에서는 에이전트 로직과 비즈니스 요구 사항에 맞게 조정할 수 있는 언어별 예제를 제공합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

동적 라우팅을 활성화하기 전에 각 에이전트를 등록하세요. 복제본 설정에는 각 대상 환경의 `tracer_session_name`이 필요합니다. 복제를 활성화하기 전에 그 값을 가져오세요.

=== "Python"

    ## 추적 컨텍스트의 동작 방식

    [`tracing_context`](https://reference.langchain.com/python/langsmith/run_helpers/tracing_context) 컨텍스트 관리자를 사용하면 그 범위 안에서 실행되는 코드에 대해 전역 추적 설정이 재정의됩니다. 즉, 자동 추적을 전역으로 켜 둔 채 특정 함수 호출의 추적 동작을 선택적으로 제어할 수 있습니다.

    제어에는 세 가지 우선순위 수준이 있습니다.

    1. **`tracing_context(enabled=...)`**: 가장 높은 우선순위(범위가 한정된 추적 제어용 컨텍스트 관리자).
    1. **`ls.configure(enabled=...)`**: 전역 설정(전역 추적 동작을 설정).
    1. **환경 변수**: 가장 낮은 우선순위(`LANGSMITH_TRACING`).

    ## 특정 호출의 추적 끄기

    특정 작업의 추적을 끄려면 `enabled=False`를 지정한 `tracing_context`로 감쌉니다.

    ```python
    import langsmith as ls
    from langsmith import traceable

    # LANGSMITH_TRACING=true is set globally

    @traceable
    def my_function(input_text: str):
        return process(input_text)

    # Default invocation - is traced
    result = my_function("regular data")

    # Disable tracing for sensitive data
    with ls.tracing_context(enabled=False):
        result = my_function("sensitive data")  # not traced
    ```

    이 패턴은 특정 데이터를 기록하면 안 된다는 것을 알고 있는 일회성 상황에 유용합니다.

    ## 비즈니스 로직에 따라 조건부 추적 켜기

    클라이언트 설정이나 요청 속성 같은 런타임 조건에 따라 추적을 동적으로 켜거나 끌 수 있습니다.

    ```python
    import langsmith as ls
    from langsmith import traceable

    @traceable
    def my_function(input_text: str):
        return process(input_text)

    def client_requires_zero_retention(client_id: str) -> bool:
        """
        Check if a client has a zero-retention policy.

        In production, this would query a database, configuration service,
        or feature flag system. Consider caching results for performance.
        """
        # Example: Query from database or config
        zero_retention_clients = get_zero_retention_clients()  # Your implementation
        return client_id in zero_retention_clients

    def handle_request(client_id: str, user_input: str):
        """
        Process a request with conditional tracing based on client requirements.
        """
        should_disable = client_requires_zero_retention(client_id)

        with ls.tracing_context(enabled=not should_disable):
            return my_function(user_input)

    # Example usage
    handle_request("client-a", "some input")  # Traced or not based on client settings
    ```

    ## 요청별로 추적 설정 사용자 지정하기

    트레이스를 서로 다른 에이전트로 보내거나 요청별 메타데이터를 추가하는 등 추적 설정을 동적으로 사용자 지정할 수도 있습니다.

    ```python
    import langsmith as ls
    from langsmith import traceable

    @traceable
    def my_function(input_text: str):
        return process(input_text)

    def handle_request(client_id: str, user_input: str, region: str):
        """
        Route traces to registered client-specific agents with custom metadata.
        """
        client_tier = get_client_tier(client_id)  # e.g., "enterprise", "standard"

        with ls.tracing_context(
            enabled=True,
            address=ls.agent_address(f"client-{client_id}", "production"),
            tags=["production", f"tier-{client_tier}", f"region-{region}"],
            metadata={
                "client_id": client_id,
                "region": region,
                "tier": client_tier
            }
        ):
            return my_function(user_input)

    # Register client-abc first; traces go to its Production environment
    handle_request("abc", "some input", "us-west")
    ```

    이 패턴은 다음과 같은 경우에 유용합니다.

    - **멀티테넌트 서비스**: 고객 트레이스를 별도 에이전트로 격리합니다
    - **지역별 배포**: 지리적 지역별로 성능과 동작을 추적합니다
    - **기능 브랜치**: 실험적 기능의 트레이스를 에이전트의 Development 환경으로 보냅니다
    - **사용자 세분화**: 사용자 등급, 코호트, A/B 테스트 그룹별로 동작을 분석합니다

    ## 자동 추적과 함께 사용하기

    [`tracing_context`](https://reference.langchain.com/python/langsmith/run_helpers/tracing_context) 컨텍스트 관리자는 자동 추적과 함께 동작합니다. `LANGSMITH_TRACING=true`를 전역으로 설정해 두고 `tracing_context`로 특정 요청의 설정을 재정의할 수 있습니다.

    ```python
    import os
    import langsmith as ls

    # Global environment variable set
    os.environ["LANGSMITH_TRACING"] = "true"

    @ls.traceable
    def process_data(data: str):
        return data.upper()

    # Automatically traced (respects LANGSMITH_TRACING)
    process_data("hello")

    # Override global setting - disable for this call
    with ls.tracing_context(enabled=False):
        process_data("sensitive")  # not traced

    # Override global setting - enable with custom config
    with ls.tracing_context(
        enabled=True,
        address=ls.agent_address("<your-agent-id>", "staging")
    ):
        process_data("important")  # Traced to the registered agent's Staging environment
    ```

    ## 추적 컨텍스트 중첩하기

    `tracing_context` 블록을 중첩하면 가장 안쪽 컨텍스트가 우선합니다.

    ```python title="Python"
    import langsmith as ls

    @ls.traceable
    def inner_function(data: str):
        return data

    @ls.traceable
    def outer_function(data: str):
        # This call respects the inner context
        return inner_function(data)

    # Outer context disables tracing
    with ls.tracing_context(enabled=False):
        # But inner context re-enables it
        with ls.tracing_context(enabled=True):
            outer_function("data")  # is traced
    ```

    평소에는 추적하지 않는 구간 안에서 디버깅을 위해 일시적으로 추적을 켜고 싶을 때 유용합니다.

    ## 조건에 따라 입력과 출력 가리기

    때로는 실행 시간, 구조, 오류, 메타데이터를 유지하도록 트레이스를 기록하되, 특정 요청(예: 엄격한 개인정보 보호 요구 사항이 있는 테넌트의 트레이스)의 입력과 출력은 숨기고 싶을 수 있습니다. 이는 [추적을 완전히 끄는 것](#disable-tracing-for-specific-invocations)과도 다르고, 클라이언트가 보내는 모든 트레이스에 같은 가림을 적용하는 [`Client(hide_inputs=...)`](mask-inputs-outputs.md#hide-inputs-and-outputs)와도 다릅니다.

    요청별로 가리려면 [`tracing_context`](https://reference.langchain.com/python/langsmith/run_helpers/tracing_context)에 `replicas` 매개변수를 사용하고, 기록되는 실행의 `inputs`와 `outputs`를 재정의하는 `updates` 딕셔너리를 전달합니다. `tracing_context`의 범위는 현재 실행 컨텍스트로 한정되므로, 가림 정책이 다른 동시 요청 사이에 경합이 발생하지 않습니다.

    ```python
    import langsmith as ls
    from langsmith import traceable

    @traceable
    def my_agent(user_input: str) -> str:
        return process(user_input)

    def should_redact(tenant_id: str) -> bool:
        """Return True if traces for this tenant should have inputs/outputs masked."""
        return tenant_id in get_redacted_tenants()

    def handle_request(tenant_id: str, user_input: str) -> str:
        replica: dict = {"project_name": "my-project"}
        if should_redact(tenant_id):
            # Recorded run will have empty inputs/outputs but full structure,
            # timing, metadata, and any errors.
            replica["updates"] = {"inputs": {}, "outputs": {}}

        with ls.tracing_context(replicas=[replica]):
            return my_agent(user_input)
    ```

    `updates`에는 실행 필드의 어떤 부분집합이든 사용할 수 있습니다(예: 표시를 남기려면 `{"inputs": {"redacted": True}}`, 출력만 가리려면 `{"outputs": {}}`). 같은 패턴으로 대상마다 다른 가림 정책을 적용할 수도 있습니다. 각 복제본은 자체 `project_name`, `api_key`, `updates`를 지정할 수 있습니다. 복제본에 대한 전체 레퍼런스는 [복제본으로 여러 대상에 트레이스 쓰기](trace-replicas.md)를 참고하세요.

    !!! note

        `updates`로 입력이나 출력을 가릴 때는 항상 복제본에 `project_name`을 설정하세요. 복제본의 `project_name`이 활성 트레이스의 대상과 일치하면 `updates`가 버려지고 가려지지 않은 입력/출력이 전송될 수 있습니다.

    ## 배포된 에이전트에서 추적 사용자 지정하기

    [Agent Server](agent-server.md)에서는 추적이 기본적으로 켜져 있습니다. [팩토리 함수](graph-rebuild.md)를 사용할 때 yield하는 그래프를 `tracing_context`로 감싸 실행별로 추적을 제어할 수 있습니다. 사용자 지정 메타데이터를 추가하거나, 추적을 완전히 끄거나, 인증된 사용자에 따라 추적을 사용자 지정할 때 유용합니다.

    ### 그래프의 추적 끄기

    ```python
    import contextlib
    import langsmith as ls
    from langgraph_sdk.runtime import ServerRuntime

    @contextlib.asynccontextmanager
    async def make_graph(runtime: ServerRuntime):
        graph = build_my_graph()

        # You can use tracing_context to dynamically enable/disable tracing,
        # set metadata or tags, select an agent environment, etc.
        with ls.tracing_context(enabled=False, metadata={"foo": "bar"}):
            yield graph
    ```

    ### 사용자별 추적

    ```python
    import contextlib
    import langsmith as ls
    from langgraph_sdk.runtime import ServerRuntime

    def get_agent_for_user(user_id: str) -> str | None:
        ...
        return "<your-agent-id>"

    graph = build_my_graph()

    @contextlib.asynccontextmanager
    async def make_graph(runtime: ServerRuntime):
        user = runtime.user
        # Select a registered agent for the user or disable tracing
        agent_id = get_agent_for_user(user.identity)

        if agent_id is None:
            with ls.tracing_context(enabled=False):
                yield graph
        else:
            with ls.tracing_context(
                enabled=True,
                address=ls.agent_address(agent_id, "production"),
                metadata={"user_id": user.identity, "foo": "bar"},
            ):
                yield graph
    ```

    ## 재사용 가능한 추적 래퍼

    조건부 추적 로직을 자동으로 적용하는 데코레이터를 만듭니다.

    ```python title="Python"
    import functools
    import langsmith as ls
    from langsmith import traceable

    def conditional_trace(check_function):
        """
        Decorator that conditionally traces based on a check function.

        Args:
            check_function: Function that returns True if tracing should be enabled
        """
        def decorator(func):
            traced_func = traceable(func)

            @functools.wraps(func)
            def wrapper(*args, **kwargs):
                should_trace = check_function(*args, **kwargs)
                with ls.tracing_context(enabled=should_trace):
                    return traced_func(*args, **kwargs)
            return wrapper
        return decorator

    # Usage
    def should_trace_client(client_id: str, *args, **kwargs) -> bool:
        return not client_requires_zero_retention(client_id)

    @conditional_trace(should_trace_client)
    def process_request(client_id: str, data: str):
        return data.upper()

    # Automatically applies conditional tracing based on client_id
    process_request("client-a", "some data")
    ```

## 샘플링과의 비교

조건부 추적과 [샘플링](sample-traces.md)은 목적이 다릅니다.

| 기능 | 조건부 추적 | 샘플링 |
|---------|-------------------|----------|
| **제어** | 결정적(명시적으로 켜고 끔) | 확률적(무작위 샘플링) |
| **사용 사례** | 비즈니스 로직, 규정 준수, 요청별 결정 | 비용 최적화, 대용량 관측 |
| **예측 가능성** | 특정 요청에 대해 보장된 동작 | 트래픽의 통계적 표현 |
| **설정** | 런타임 코드 로직 | 환경 변수 또는 클라이언트 설정 |

두 방법을 결합해 세밀하게 제어할 수 있습니다.

## 관련 문서

- [환경 변수 없이 추적하기](trace-without-env-vars.md): 환경 변수 대신 프로그래밍 방식으로 추적을 설정합니다.
- [트레이스 샘플링 비율 설정하기](sample-traces.md): 트레이스를 확률적으로 샘플링해 양을 줄입니다
- [입력과 출력 마스킹하기](mask-inputs-outputs.md): 추적을 완전히 끄는 대신 트레이스의 민감한 데이터를 숨깁니다.
- [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md): 사용자 지정 어트리뷰트로 트레이스를 분류하고 필터링합니다.
