<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/setup-tracing/setup-sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션 설정하기

대화의 모든 트레이스에 세션 ID를 추가해 Phoenix가 트레이스를 하나의 세션으로 묶게 합니다.

대화의 각 턴은 별도의 트레이스입니다. 세션은 하나의 대화나 스레드의 트레이스를 묶으므로 대화를 한 단위로 읽을 수 있습니다. 그러면 대화가 잘못된 턴을 찾고, 각 대화의 비용과 토큰을 확인하고, 전체 대화를 평가하거나 주석을 달 수 있습니다. Phoenix가 세션에 대해 보여 주는 내용은 [세션](../../llm-traces/sessions.md)을 참고하세요.

다음 단계에서는 [추적 설정하기](../../../get-started/get-started-tracing.md)의 `support-agent` 앱에 세션을 추가합니다. 앱이 이미 Phoenix로 트레이스를 보내고 있어야 합니다.

## 1단계: 세션 ID 선택하기

세션 ID는 `session.id` 스팬 어트리뷰트입니다. Phoenix는 세션 ID가 같은 모든 트레이스를 하나의 세션에 넣습니다.

스레드 ID, 채팅 ID, 티켓 ID처럼 앱이 이미 대화에 대해 보관하는 ID를 사용하세요. 좋은 세션 ID는 다음과 같습니다.

- 대화의 모든 턴에서 같은 값을 유지합니다.
- 대화마다 다릅니다. Phoenix는 프로젝트별로 세션 ID를 구분하지 않으므로 두 프로젝트에서 같은 ID를 사용하지 마세요.
- 비어 있지 않은 문자열입니다. Phoenix는 앞뒤의 공백을 제거합니다.

다음 값은 세션 ID로 사용하지 마세요.

| 값 | 결과 |
| --- | --- |
| 요청마다 새로 만든 UUID | 각 턴이 서로 다른 세션이 됩니다. |
| `default` 같은 고정된 값 | 관련 없는 대화가 하나의 세션으로 합쳐집니다. |
| 사용자 ID | 한 사용자의 모든 대화가 하나의 세션으로 합쳐집니다. 사용자 ID는 3단계에서 따로 설정하세요. |
| 이메일 주소나 기타 개인 데이터 | ID가 UI, 내보내기, 필터에 표시됩니다. |

## 2단계: 각 턴에 세션 ID 붙이기

각 턴을 세션 컨텍스트 안에서 실행하세요. 컨텍스트는 턴의 코드가 실행되는 동안 세션 ID를 보관합니다.

=== "Python"

    ```bash
    pip install -U arize-phoenix-otel openai openinference-instrumentation-openai
    ```

    ```python
    from openai import OpenAI
    from phoenix.otel import register, using_session

    tracer_provider = register(
        project_name="support-agent",
        protocol="http/protobuf",
        auto_instrument=True,
    )
    tracer = tracer_provider.get_tracer(__name__)
    client = OpenAI()

    SYSTEM_PROMPT = (
        "You are a customer support agent for an online store. Answer the customer's question."
    )

    def answer_turn(
        *, conversation_id: str, history: list[dict[str, str]], question: str
    ) -> str:
        with using_session(conversation_id):
            with tracer.start_as_current_span(
                "support-agent", openinference_span_kind="agent"
            ) as span:
                span.set_input(question)
                history.append({"role": "user", "content": question})
                response = client.chat.completions.create(
                    model="gpt-5-mini",
                    messages=[{"role": "system", "content": SYSTEM_PROMPT}, *history],
                )
                reply = response.choices[0].message.content or ""
                history.append({"role": "assistant", "content": reply})
                span.set_output(reply)
                return reply
    ```

    `using_session`은 데코레이터로도 동작합니다.

OpenInference 추적기는 스팬이 시작될 때 컨텍스트의 세션 ID를 각 스팬으로 복사합니다. 자동 계측된 OpenAI 스팬도 이를 받으므로 스팬마다 설정할 필요가 없습니다.

[다이어그램: using_session 안에서 만든 스팬은 그 세션 ID를 받습니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/context-attributes.html?theme=light&layout=wide&v=c8eff6dfe30711c5)

- 턴의 루트 스팬을 컨텍스트 안에서 시작하세요. 컨텍스트가 열리기 전이나 닫힌 뒤에 시작한 스팬은 세션 ID를 받지 못합니다.
- 루트 스팬의 입력과 출력을 설정하세요. 세션 보기는 이를 각 턴의 메시지로 표시합니다.
- 한 트레이스의 모든 스팬에 하나의 세션 ID를 사용하세요. 트레이스의 스팬들이 서로 다른 세션 ID를 가지면 Phoenix는 처음 받은 ID를 사용합니다.

!!! note

    일부 계측은 다른 값에서 세션 ID를 설정합니다.

    - LangChain 계측은 실행 메타데이터에서 `session_id`, `thread_id`, `conversation_id`를 읽습니다.
    - OpenTelemetry GenAI 컨벤션을 사용하는 스팬에서는 Phoenix가 `gen_ai.conversation.id`를 세션 ID로 읽습니다.

## 3단계: 사용자 ID 추가하기(선택 사항)

같은 방식으로 고객의 ID를 추가하세요. Phoenix는 세션의 첫 번째 `user.id`를 **user** 열에 표시하며, 이 값으로 세션을 필터링할 수 있습니다. 한 사용자가 여러 세션을 가질 수 있습니다.

=== "Python"

    `phoenix.otel`에서 `using_user`를 임포트하고 `using_session`과 함께 엽니다.

    ```python
    with using_session(conversation_id), using_user(customer_id):
        ...
    ```

`customer_id`와 `customerId`는 앱에서 사용하는 고객 ID입니다.

## 4단계: 대화를 보내고 세션 찾기

같은 세션 ID로 두 개 이상의 턴을 보내세요. 이 대화에서 마지막 질문은 앞선 턴이 있어야만 의미가 통합니다.

=== "Python"

    ```python
    conversation_id = "conv_7f3a9c2e"  # In your app, the ID of the chat thread.
    history: list[dict[str, str]] = []

    for question in [
        "Where is my order #48213? The tracking page hasn't updated in four days.",
        "Can you send it to my work address instead?",
        "When will it arrive there?",
    ]:
        answer_turn(conversation_id=conversation_id, history=history, question=question)
    ```

`support-agent` 프로젝트를 열고 **Sessions**를 선택합니다. 대화는 행 하나로 표시됩니다. **total traces**는 턴마다 트레이스가 하나씩이므로 3입니다. 행에는 첫 입력, 마지막 출력, 전체 대화의 토큰, 비용, 지연 시간도 표시됩니다.

![support-agent 프로젝트의 Sessions 탭. 각 행은 세션 ID, 첫 입력, 마지막 출력, p50 지연 시간, 총 토큰, 총 비용, 총 트레이스 수가 있는 대화입니다](../../../../../phoenix/img/images_phoenix-docs-images_tracing_how-to-tracing_setup-tracing_sessions-list-2026-12.webp)

*대화마다 행이 하나씩 있는 프로젝트의 Sessions 탭*

세션 ID를 선택해 세션을 엽니다. **Turns**는 각 턴의 입력과 출력을 순서대로 보여 줍니다. 각 턴에서 트레이스를 열어 스팬을 볼 수 있습니다.

![턴이 3개인 세션. 왼쪽 목록은 각 턴의 토큰, 비용, 지연 시간을 보여 줍니다. 오른쪽에서 Turn 01과 Turn 02는 고객의 메시지, 에이전트의 답변, 각 턴의 트레이스 링크를 보여 줍니다.](../../../../../phoenix/img/mages_phoenix-docs-images_tracing_how-to-tracing_setup-tracing_session-detail-2026-12.webp)

*세션의 Turns 보기에 표시된 세 턴짜리 대화*

각 턴이 서로 다른 행으로 나타난다면 턴들의 세션 ID가 서로 다른 것입니다. **Sessions**가 비어 있다면 세션 ID가 있는 스팬이 없는 것입니다. 스팬이 세션 컨텍스트 안에서 시작되는지 확인하세요.

## 5단계: 세션 활용하기

- **대화 평가하기.** **Session** 대상으로 [프로젝트 평가자를 추가하세요](../../../evaluation/project-evaluators/add-a-project-evaluator.md). [평가 지연](../../../evaluation/project-evaluators/overview.md#evaluation-delay) 동안 새 턴이 도착하지 않으면 대화에 점수를 매깁니다.
- **대화에 주석 달기.** 세션을 열고 **Annotate**를 선택합니다. [UI에서 주석 달기](../feedback-and-annotations/annotating-in-the-ui.md)를 참고하세요.
- **세션 필터링하기.** `num_traces > 5`, `user.id == 'cust_1042'`, `'refund' in any_input` 같은 [세션 필터](../filter-expressions.md#session-filters)를 사용하세요.

## 다음 단계

- [세션](../../llm-traces/sessions.md): 세션의 의미와 Phoenix가 세션에 대해 보여 주는 내용입니다.
- [세션으로 대화 따라가기](https://arize.com/docs/phoenix/learn/sessions): 대화 하나를 읽고 후속 답변을 확인하는 학습 과정입니다.
- [추적 튜토리얼: 세션](../../tutorial/sessions.md): 지원 에이전트에 세션을 추가한 다음 코드로 전체 대화를 평가합니다.
- [어트리뷰트, 메타데이터, 사용자 추가하기](../add-metadata/customize-spans.md): 메타데이터와 태그 같은 다른 컨텍스트 어트리뷰트입니다.
