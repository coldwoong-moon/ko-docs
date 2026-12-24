<!-- 원문: https://docs.langchain.com/langsmith/attach-user-feedback | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SDK로 사용자 피드백 기록하기

LangSmith에서는 [트레이스](observability-concepts.md#traces)에 [피드백](observability-concepts.md#feedback)을 쉽게 붙일 수 있습니다. 피드백은 사용자, 주석 작성자, 자동 평가자 등에게서 올 수 있으며, 에이전트를 모니터링하고 평가하는 데 매우 중요합니다.

이 페이지는 [SDK](reference.md)로 피드백을 기록하는 방법을 자세히 설명합니다. 피드백 객체의 구조는 [피드백 데이터 형식](feedback-data-format.md)을 참고하세요.

!!! note

    트레이스를 보내기 전에 한 번 [에이전트를 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)으로 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## `create_feedback()` / `createFeedback` 사용하기

!!! info

    **하위 실행**
    트레이스(루트 실행) 자체뿐만 아니라 트레이스의 **어떤** 하위 실행에도 사용자 피드백을 붙일 수 있습니다.
    RAG 파이프라인의 검색 단계나 생성 단계처럼 에이전트의 특정 단계를 비평할 때 유용합니다.

!!! tip

    **비차단 생성(Python 전용)**
    [`create_feedback()`](https://reference.langchain.com/python/langsmith/client/Client/create_feedback)에 `trace_id=`를 전달하면 Python 클라이언트가 피드백 생성을 자동으로 백그라운드에서 처리합니다.
    피드백 생성 때문에 에이전트가 차단되지 않아야 하는 저지연 환경에서 필수적입니다.

다음 예제는 하위 실행 두 개가 있는 트레이스를 만든 다음, 루트 실행과 하위 실행 중 하나에 피드백을 기록합니다. TypeScript 코드 조각은 에이전트에서 `runId`를 이미 얻었다고 가정하고 동등한 `createFeedback` 호출 형태를 보여 줍니다.

=== "Python"

    ```python
    import asyncio

    from langsmith import Client, trace, traceable

    @traceable
    def foo(x):
        return {"y": x * 2}

    @traceable
    def bar(y):
        return {"z": y - 1}

    client = Client()

    inputs = {"x": 1}
    with trace(name="foobar", inputs=inputs) as root_run:
        result = foo(**inputs)
        result = bar(**result)
        root_run.outputs = result
        trace_id = root_run.id
        child_runs = root_run.child_runs

    # Resolve the session_id for the agent environment
    if root_run.address is not None:
        resolved = asyncio.run(client.sessions.resolve(**root_run.address))
        session_id = resolved.session_id
    else:
        session_id = client.read_project(project_name=root_run.session_name).id

    # Provide feedback for a trace (a.k.a. a root run)
    client.create_feedback(
        key="user_feedback",
        score=1,
        trace_id=trace_id,
        session_id=session_id,
        comment="the user said that ..."
    )

    # Provide feedback for a child run
    foo_run_id = [run for run in child_runs if run.name == "foo"][0].id
    client.create_feedback(
        key="correctness",
        score=0,
        run_id=foo_run_id,
        # trace_id= is optional but recommended to enable batched and backgrounded
        # feedback ingestion.
        trace_id=trace_id,
        session_id=session_id,
    )
    ```

에이전트 주소로 `session_id`를 조회하려면 셀프 호스팅 LangSmith v0.18 이상과 `langsmith>=0.14.9`(Python) 또는 `langsmith@>=0.11.0`(TypeScript)이 필요합니다. BYOC 데이터 플레인에서는 아직 지원되지 않습니다. 자세한 내용은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

[`create_feedback()`](https://reference.langchain.com/python/langsmith/client/Client/create_feedback) / [`createFeedback`](https://reference.langchain.com/javascript/langsmith/client/Client)으로 진행 중인 실행에도 피드백을 기록할 수 있습니다. 진행 중인 실행의 실행 ID를 얻는 방법은 [추적되는 함수 안에서 현재 실행(스팬)에 접근하기](access-current-span.md)를 참고하세요.

<a id="collect-feedback-from-client-side-applications"></a>

## 사용자 인터페이스에서 피드백 수집하기

API 키를 노출하지 않고 브라우저나 다른 클라이언트 측 환경에서 피드백을 수집해야 한다면 **사전 서명된 피드백 토큰**을 사용하세요. 이 토큰은 특정 실행과 피드백 키로 범위가 제한된, 클라이언트가 직접 호출할 수 있는 URL을 생성합니다.

전체 안내는 [사전 서명된 URL로 피드백 수집하기](presigned-feedback-tokens.md)를 참고하세요.

사용자 피드백을 포함한 다양한 어트리뷰트로 트레이스를 필터링하는 방법은 [트레이스 필터링하기](filter-traces.md)를 참고하세요.
