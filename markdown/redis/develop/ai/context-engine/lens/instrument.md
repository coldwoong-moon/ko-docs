<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/instrument/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 에이전트 계측하기

Redis Iris SDK로 턴, 검색, 메모리 회상, 프롬프트 조립, 모델 호출, 사용자 지정 단계를 기록합니다.

Redis Iris 소프트웨어 개발 키트(SDK)의 Lens 모듈인 `redis_iris.lens`로 각 에이전트 턴과 그 안의 단계를 기록합니다. 이 예제들에는 [빠른 시작](quickstart.md#configure-the-sdk)의 Lens 연결 값이 필요합니다.

## Lens 켜기

시작할 때 `lens.init()`을 한 번 호출합니다. 이 호출은 Lens를 켜고, 모델 호출을 추적하고, Lens가 턴을 묶는 기준이 되는 에이전트 ID를 설정합니다.

=== "Python"

    ```python
    from redis_iris import lens

    lens.init(agent_id="support-bot")
    ```

대신 `IRIS_LENS_AGENT_ID`로 에이전트 ID를 설정하고 인수 없이 `lens.init()`을 호출할 수 있습니다. `lens.init()`에 전달한 `agent_id`는 이 변수를 재정의합니다.

`lens.init()`이 없으면 Lens는 `IRIS_LENS_ENDPOINT`가 설정되어 있을 때 첫 Lens 또는 Iris 서비스 호출에서 시작하며, 모델 호출을 제외한 모든 것을 기록합니다. `Iris(IrisSettings(lens=...))`에 Lens 설정을 전달할 수도 있습니다. 모든 설정은 [Lens 구성하기](configure.md)를 참고하세요.

## 턴 열기

각 에이전트 교환을 `lens.turn()`으로 감싸고 세션 ID를 전달합니다. Lens UI는 세션 ID가 있는 턴만 표시합니다. 선택적으로 스레드 ID, 사용자 ID, 프로세스 기본값을 재정의하는 에이전트 ID를 전달할 수 있습니다. Lens UI와 읽기 API에서 사용자별로 세션을 필터링하려면 사용자 ID를 전달하세요.

=== "Python"

    ```python
    import uuid

    session_id = f"session-{uuid.uuid4().hex[:8]}"

    with lens.turn(session_id, thread_id="thread-1", user_id="user-1042") as turn:
        turn.set_attribute("app.channel", "web")
        answer = "Your refund was issued on May 2."
        turn.set_outcome("completed")
    ```

`set_attribute()`를 사용하여 턴에 자체 필드를 추가하고, `set_outcome()`을 사용하여 턴이 어떻게 끝났는지 기록합니다. 값은 [턴 결과](concepts.md#turn-outcomes)를 참고하세요.

`lens.turn()`은 비동기 코드에서도 똑같이 동작합니다. 한 교환의 `await` 호출들을 `with`로 감싸서 여세요.

## Iris 서비스가 기록하는 내용

Agent Memory, Agent Playbooks, Context Gateway 호출은 동기 형식과 비동기 형식 모두에서 열린 턴 안에 자체 단계를 기록합니다.

| 서비스 | 기록되는 단계 |
| ------- | -------------- |
| Agent Memory | 메모리 회상, 세션 이벤트, 메모리 쓰기와 삭제. |
| Agent Playbooks | 발견, 스킬 로드, 스킬 리소스 읽기, 제안. |
| Context Gateway | 도구 목록 조회와 각 도구 호출(업스트림 도구 이름 포함). |

이 단계들은 `AgentMemory`, `AgentPlaybooks`와 같은 Redis Iris 서비스 객체에서 나옵니다. 서비스의 생성된 클라이언트(`.client`)에 대한 호출을 기록하려면 `lens.memory_recall()`, `lens.retrieval()` 또는 `lens.span()`으로 감싸세요.

## 모델 호출 추적하기

`llm-tracing` extra를 설치한 다음 시작할 때 `lens.init()`을 호출합니다.

```bash
python -m pip install 'redis-iris[llm-tracing]'
```

그러면 Lens는 LangGraph를 포함하여 OpenAI, Anthropic, Amazon Bedrock, LangChain 클라이언트 라이브러리를 통한 호출을 기록합니다. 각 모델 호출은 프롬프트, 완성, 토큰 수를 기록하고, 턴은 토큰 총계를 기록합니다.

## 자체 검색 기록하기

Iris 서비스는 자체 결과를 기록합니다. 자체 벡터 검색과 같은 다른 소스의 경우 호출을 `lens.retrieval()`로 감싸고 결과를 `(id, score, text)` 튜플로 기록하세요.

=== "Python"

    ```python
    question = "How long do refunds take?"
    documents = [
        ("doc-17", 0.88, "Refunds post within 5 to 7 business days."),
        ("doc-04", 0.61, "Store credit is available immediately."),
    ]

    with lens.turn(session_id) as turn:
        with lens.retrieval(query=question, data_source="help-center") as search:
            search.results(documents)
        turn.set_outcome("completed")
    ```

점수를 반환하지 않는 소스에는 점수로 `None`을 전달하세요. Lens는 이를 0점이 아니라 점수 없음으로 기록합니다.

## 사용자 지정 단계 추가하기

작업을 `lens.span()`으로 감싸면 턴에 기록됩니다. 어트리뷰트는 키워드 인수로 전달하거나 단계에 설정합니다.

=== "Python"

    ```python
    with lens.turn(session_id) as turn:
        with lens.span("rank_documents", candidates=len(documents)) as step:
            ranked = sorted(documents, key=lambda d: d[1], reverse=True)
            step.set_attribute("app.top_document", ranked[0][0])
        turn.set_outcome("completed")
    ```

사용자 지정 단계는 턴 추적의 일부이며, 읽기 API는 이를 턴의 `spans`에 반환합니다.

## 다른 계측 포함하기

Lens는 데이터베이스 드라이버와 같은 기본 저수준 스코프 집합을 제외하고, 다른 OpenTelemetry 계측이 턴 안에서 만든 스팬을 내보냅니다. 턴 밖에서 만들어지거나 제외된 스코프에서 나온 스팬도 내보내려면 호출을 `lens.include()`로 감싸세요. 이는 데코레이터 또는 컨텍스트 관리자로 동작합니다.

=== "Python"

    ```python
    @lens.include()
    def search_vector_store(query):
        # Spans that another OpenTelemetry instrumentation creates in here are exported to Lens.
        return documents
    ```

## 턴 ID 가져오기

턴 ID를 읽어 턴을 자체 로그에 연결하거나 읽기 애플리케이션 프로그래밍 인터페이스(API)로 [턴을 가져옵니다](read-api.md#get-a-turn). 턴 안에서는 `lens.current_trace_id()`를 호출합니다. 턴이 끝난 후에는 턴 핸들에서 `trace_id`를 읽습니다.

=== "Python"

    ```python
    with lens.turn(session_id) as turn:
        print(f"Turn ID: {lens.current_trace_id()}")
        turn.set_outcome("completed")
    print(f"Turn ID after the turn: {turn.trace_id}")
    ```

## 프로세스 간에 턴 전달하기

큐 워커와 같은 다른 프로세스에서 턴이 계속되는 경우, 작업과 함께 턴의 컨텍스트를 전달하세요. `lens.inject()`를 호출하여 턴 컨텍스트를 딕셔너리에 쓰고, 반대편에서 `lens.continue_from()`을 호출하여 턴을 재개합니다.

=== "Python"

    ```python
    def enqueue(job):
        print(f"Queued job with {len(job['lens'])} Lens headers")
        return job

    def worker(job):
        with lens.continue_from(job["lens"]):
            with lens.span("summarize_case"):
                pass

    with lens.turn(session_id) as turn:
        job = enqueue({"case": "case-881", "lens": lens.inject()})
        worker(job)
        turn.set_outcome("completed")
    ```

워커에서 기록된 단계는 같은 턴에 합류합니다. 딕셔너리에는 세션, 사용자, 에이전트 ID가 들어 있으므로 신뢰하는 서비스에만 보내고, 자체 서비스가 만든 딕셔너리에서만 재개하세요.

한 프로세스 안에서는 `llm-tracing` extra와 함께 사용하는 `lens.init()`이 코드가 시작하는 스레드로 턴을 전달합니다.

## 종료하기

수명이 짧은 프로세스가 종료되기 전에 `lens.shutdown()`을 호출합니다.

=== "Python"

    ```python
    if not lens.shutdown(timeout_millis=10_000):
        print("Lens did not finish exporting before the timeout")
    ```

`shutdown()`은 내보내기 큐가 플러시될 때까지 기다리고, 플러시가 완료되면 `True`를 반환합니다. 실패한 내보내기는 `iris.lens` 로거에 경고를 남깁니다. `shutdown()`은 프로세스의 나머지 기간 동안 Lens를 끄기도 하므로, 프로그램이 추적을 마쳤을 때 한 번만 호출하세요. 오래 실행되는 서비스는 지속적으로 내보내며 서비스가 중지될 때만 이를 호출합니다.
