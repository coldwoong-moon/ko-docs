<!-- 원문: https://arize.com/docs/phoenix/tracing/tutorial/sessions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 세션

Phoenix에서 여러 턴의 대화를 하나의 단위로 추적합니다

지원 에이전트는 단일 쿼리를 잘 처리합니다. 분류가 동작합니다. 도구 호출이 실행됩니다. RAG가 관련 문서를 검색합니다. 하지만 실제 고객 지원은 단일 쿼리가 아니라 전체 대화입니다.

"내 주문 상태가 어떤가요?" → "언제 도착하나요?" → "주소를 바꿀 수 있나요?"

이들은 각각 별도의 트레이스입니다. 세션이 없으면 데이터에서 서로 연결되지 않은 점일 뿐입니다. 고객이 같은 주문에 대해 세 번 물었다는 것이나, 에이전트가 턴 사이에 주문 ID를 잊고 다시 물었다는 것을 볼 수 없습니다.

세션이 이를 바꿉니다. 공유 세션 ID로 트레이스를 묶으면 고립된 데이터 포인트가 대화 스레드로 바뀝니다. Phoenix에서 주고받은 전체 내용을 보고, 대화 전반의 메트릭(총 토큰 수, 해결까지의 턴 수)을 추적하고, "봇이 내가 한 말을 잊었다" 같은 문제를 디버깅할 수 있습니다.

다음으로 지원 에이전트에 세션 추적을 추가하고, 여러 턴의 대화를 실행하고, 개별 턴만이 아니라 대화를 완전한 단위로 평가합니다.

Phoenix가 트레이스를 세션으로 묶는 방식은 [세션](../llm-traces/sessions.md)을 참고하세요. 설정 단계만 보려면 [세션 설정하기](../how-to-tracing/setup-tracing/setup-sessions.md)를 참고하세요.

**코드를 보며 따라 하기**

각 단계는 핵심 코드 조각을 보여 줍니다. 전체 구현은 함께 제공되는 프로젝트에 있습니다.

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial)**

    실행할 수 있는 예제가 있는 TypeScript 프로젝트

# 3.1 세션 설정하기

!!! info

    [세션을 활성화한 전체 에이전트 코드](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/support-agent.ts)를 참고하세요.

에이전트에 세션 추적을 추가하는 일은 놀라울 만큼 간단합니다. 두 가지가 필요합니다.

1. **세션 ID**: 각 대화의 고유 식별자. 앱의 스레드 ID나 대화가 시작될 때 만드는 UUID 등입니다
2. **컨텍스트 전파**: 자식 스팬이 세션 ID를 상속하게 하는 것

핵심은 세션 ID가 단지 스팬 어트리뷰트라는 점입니다. 부모 스팬에 설정하면 Phoenix가 관련된 모든 트레이스를 자동으로 묶습니다.

## 의존성 설치하기

추적을 등록하고 세션 컨텍스트를 설정하려면 Phoenix OTEL이 필요합니다.

=== "Python"

    ```bash
    pip install arize-phoenix-otel
    ```

## 에이전트에 세션 추적 추가하기

세션을 지원하도록 지원 에이전트를 수정하는 방법은 다음과 같습니다.

=== "Python"

    ```python
    from typing import List, Optional

    from opentelemetry import trace
    from phoenix.otel import SpanAttributes, using_session

    tracer = trace.get_tracer("support-agent")

    def handle_support_query(
        user_query: str,
        session_id: Optional[str] = None,
        conversation_history: List[Message] = None,
        session_context: SessionContext = None,
    ) -> AgentResponse:
        if conversation_history is None:
            conversation_history = []
        if session_context is None:
            session_context = {"lastMentionedOrderId": None, "turnCount": 0}

        def run_agent() -> AgentResponse:
            with tracer.start_as_current_span(
                "support-agent",
                attributes={
                    SpanAttributes.OPENINFERENCE_SPAN_KIND: "AGENT",
                    SpanAttributes.INPUT_VALUE: user_query,
                    **({SpanAttributes.SESSION_ID: session_id} if session_id else {}),
                    "conversation.turn": session_context["turnCount"] + 1,
                },
            ) as agent_span:
                # ... agent logic ...

        # If we have a session ID, propagate it to all child spans
        if session_id:
            with using_session(session_id):
                return run_agent()
            
        return run_agent()
    ```

    핵심 추가 사항은 다음과 같습니다.

    1. **`SpanAttributes.SESSION_ID`**: 세션 ID의 표준 어트리뷰트 이름
    2. **`using_session()`**: 세션 ID를 모든 자식 스팬에 전파하는 컨텍스트 관리자

## 대화 이력 추적하기

여러 턴의 대화에서는 지금까지 나온 말도 추적해야 합니다. 간단한 메시지 타입은 다음과 같습니다.

=== "Python"

    ```python
    from typing import List, Literal, Optional, TypedDict

    class Message(TypedDict):
        role: Literal["user", "assistant"]
        content: str

    class SessionContext(TypedDict):
        lastMentionedOrderId: Optional[str]
        turnCount: int  
    ```

턴 사이에 메시지를 이력에 추가하고, 에이전트가 기억해야 하는 컨텍스트(고객이 언급한 주문 ID 등)를 업데이트합니다.

# 3.2 여러 턴의 대화 실행하기

이제 세션이 동작하는 모습을 봅시다. 다음은 에이전트가 컨텍스트를 유지하는 능력을 테스트하는 대화 시나리오입니다.

=== "Python"

    ```python
    import uuid

    session_id = str(uuid.uuid4())
    conversation_history: List[Message] = []
    session_context: SessionContext = {"lastMentionedOrderId": None, "turnCount": 0}

    # Turn 1: Ask about an order
    turn1 = handle_support_query(
        "What's the status of order ORD-12345?",
        session_id,
        conversation_history,
        session_context
    )

    # Update history
    conversation_history.append({"role": "user", "content": "What's the status of order ORD-12345?"})
    conversation_history.append({"role": "assistant", "content": turn1["response"]})
    session_context["lastMentionedOrderId"] = "ORD-12345"
    session_context["turnCount"] += 1

    # Turn 2: Follow-up question (no order ID)
    turn2 = handle_support_query(
        "When will it arrive?",
        session_id,
        conversation_history,
        session_context
    )

    # The agent should remember ORD-12345 from the previous turn
    ```

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/support-agent.ts)**

    세션 데모를 실행합니다: `pnpm sessions`

세 가지 대화 시나리오를 실행합니다.

1. **주문 문의**: 고객이 주문에 대해 물은 다음 후속 질문을 합니다
2. **FAQ 대화**: 한 세션에서 여러 FAQ 질문을 합니다
3. **혼합 대화**: 주문과 FAQ 주제를 오갑니다

## Phoenix에서 볼 수 있는 내용

[동영상: Sessions 탭을 열고, 주문 문의 세션을 열고, 세 턴을 스크롤하는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/sessions.mp4)

*Sessions 탭: 각 대화는 세션 하나이며, 세션은 턴을 채팅 이력으로 표시합니다.*

**이제 사용자 세션별로 묶인 트레이스를 보고 분석할 수 있습니다!**

# 3.3 세션 수준 평가

!!! info

    [세션 평가 코드](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/evaluate-traces.ts)를 참고하세요.

이제 Phoenix에서 전체 대화를 볼 수 있지만 모든 세션을 수동으로 검토하는 방식은 확장되지 않습니다. 매일 수백 건의 대화가 발생하므로 자동화된 인사이트가 필요합니다.

여기에서 심사자로서의 LLM 평가가 빛을 발합니다. 세션을 하나씩 클릭하는 대신 전체 대화를 자동으로 평가하고 다음과 같은 질문에 답할 수 있습니다.

- **기억이 유지되고 있나요?** 에이전트가 주문 ID, 고객 선호, 대화 앞부분의 컨텍스트를 기억하나요?
- **문제가 해결되고 있나요?** 대화가 고객의 문제를 해결하며 끝나나요, 아니면 해결되지 않은 채 흐지부지되나요?
- **대화가 어디에서 무너지나요?** 어떤 세션에 혼란, 반복, 컨텍스트 손실의 징후가 있나요?

모든 세션에 평가자를 실행하면 집계 메트릭("대화의 85%가 일관성을 유지합니다")을 얻고 문제가 있는 세션만 빠르게 필터링할 수 있습니다.

평가자는 **설명**도 생성하므로 세션이 *왜* 일관되지 않거나 해결되지 않은 것으로 표시되었는지 이해할 수 있습니다.

## 대화 일관성 평가자

이 평가자는 에이전트가 대화 내내 컨텍스트를 유지했는지 확인합니다.

=== "Python"

    ```python
    from phoenix.evals import LLM, ClassificationEvaluator

    llm = LLM(provider="openai", model="gpt-5")

    conversation_coherence_evaluator = ClassificationEvaluator(
        name="conversation_coherence",
        prompt_template="""You are evaluating whether a customer support agent maintained context throughout a multi-turn conversation.

    A conversation is COHERENT if:
    - The agent remembers information from earlier turns
    - The agent doesn't ask for information already provided
    - Responses build on previous context appropriately
    - The conversation flows naturally

    A conversation is INCOHERENT if:
    - The agent "forgets" things the customer said earlier
    - The agent asks for the same information multiple times
    - Responses seem disconnected from previous turns
    - The customer has to repeat themselves

    [Full Conversation]:
    {input}

    Did the agent maintain context throughout this conversation?""",
        llm=llm,
        choices={"coherent": 1, "incoherent": 0},
    )
    ```

## 해결 평가자

이 평가자는 고객의 문제가 실제로 해결되었는지 판단합니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator

    resolution_evaluator = ClassificationEvaluator(
        name="resolution_status",
        prompt_template="""You are evaluating whether a customer's issue was resolved in a support conversation.

    The issue is RESOLVED if:
    - The customer got the information they needed
    - Their question was answered
    - The conversation ended with the customer's needs met

    The issue is UNRESOLVED if:
    - The customer didn't get what they needed
    - Questions went unanswered
    - The agent couldn't help with the request

    [Full Conversation]:
    {input}

    Was the customer's issue resolved?""",
        llm=llm,
        choices={"resolved": 1, "unresolved": 0},
    )
    ```

## 세션 평가 실행하기

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/evaluate-traces.ts)**

    세션 평가를 실행합니다: `pnpm evaluate:sessions`

전체 평가 흐름은 다음과 같습니다. 먼저 Phoenix에서 스팬을 가져와 세션 ID로 묶습니다.

=== "Python"

    ```python
    import json
    from typing import Dict, List, Any
    from phoenix.client.resources.spans import SpanAnnotationData
    from phoenix.otel import SpanAttributes

    # Fetch all agent spans
    spans = phoenix_client.spans.get_spans(
        project_identifier="support-bot",
        limit=200,
    )

    # Filter to agent spans and group by session ID
    agent_spans = [span for span in spans if span.get("name") == "support-agent"]

    session_groups: Dict[str, List[Any]] = {}
    for span in agent_spans:
        # Access attributes (may be a dict or JSON string)
        attributes = span.get("attributes", {})
        if isinstance(attributes, str):
            attributes = json.loads(attributes)
        
        session_id = attributes.get("session.id") or attributes.get(SpanAttributes.SESSION_ID)
        if session_id:
            if session_id not in session_groups:
                session_groups[session_id] = []
            session_groups[session_id].append(span)

    print(f"Found {len(session_groups)} sessions")
    ```

각 세션에 대해 대화 기록을 만들고 평가자를 실행합니다.

=== "Python"

    ```python
    from phoenix.client.resources.sessions import SessionAnnotationData

    session_annotations = []

    for session_id, session_spans in session_groups.items():
        # Sort by turn number
        session_spans.sort(key=lambda s: (
            json.loads(s.get("attributes", "{}")) if isinstance(s.get("attributes"), str) else s.get("attributes", {})
        ).get("conversation.turn", 0))
        
        # Build conversation transcript
        transcript_parts = []
        for i, span in enumerate(session_spans):
            # Access attributes
            attributes = span.get("attributes", {})
            if isinstance(attributes, str):
                attributes = json.loads(attributes)
            
            input_value = attributes.get("input.value", "")
            output_value = attributes.get("output.value", "")
            turn_num = attributes.get("conversation.turn", i + 1)
            
            transcript_parts.append(f"Turn {turn_num}:\nUser: {input_value}\nAgent: {output_value}")
        
        transcript = "\n\n".join(transcript_parts)
        
        if not transcript.strip():
            continue
        
        # Run coherence evaluator
        coherence_result = conversation_coherence_evaluator.evaluate({"input": transcript})
        coherence_score = coherence_result[0] if isinstance(coherence_result, list) else coherence_result
        
        # Run resolution evaluator
        resolution_result = resolution_evaluator.evaluate({"input": transcript})
        resolution_score = resolution_result[0] if isinstance(resolution_result, list) else resolution_result
        
        # Collect annotations
        session_annotations.append(
            SessionAnnotationData(
                session_id=session_id,
                name="conversation_coherence",
                annotator_kind="LLM",
                result={
                    "label": coherence_score.label,
                    "score": coherence_score.score if hasattr(coherence_score, "score") else (1.0 if coherence_score.label == "coherent" else 0.0),
                },
                metadata={"model": "gpt-5", "turnCount": len(session_spans)},
            )
        )
        
        session_annotations.append(
            SessionAnnotationData(
                session_id=session_id,
                name="resolution_status",
                annotator_kind="LLM",
                result={
                    "label": resolution_score.label,
                    "score": resolution_score.score if hasattr(resolution_score, "score") else (1.0 if resolution_score.label == "resolved" else 0.0),
                },
                metadata={"model": "gpt-5", "turnCount": len(session_spans)},
            )
        )
    ```

마지막으로 모든 세션 주석을 Phoenix에 기록합니다.

=== "Python"

    ```python
    phoenix_client.sessions.log_session_annotations(
        session_annotations=session_annotations,
        sync=False,  
    )
    print(f"✅ Logged {len(session_annotations)} session annotations")
    ```

# 세션 수준 평가 보기와 분석하기

세션 수준 평가자를 실행했으니 이제 지원 봇이 사용자 세션 전반에서 얼마나 잘 동작하는지 봅시다.

[동영상: 혼합 대화 세션을 열고, 세 턴을 읽은 다음, Annotations 탭을 여는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/session-evals.mp4)

*conversation_coherence와 resolution_status 주석 및 그 설명이 있는 혼합 대화 세션입니다.*

**턴 1**: 사용자가 주문 ORD-67890에 대해 묻습니다. 에이전트는 주문을 올바르게 조회하고, 처리 중이며 12월 15일 도착 예정이라고 알립니다.

**턴 2**: 사용자가 주제를 완전히 바꿉니다. "How do I cancel my subscription?" 이는 주문 질문이 아니라 FAQ 질문입니다. 에이전트는 RAG로 처리하고 올바른 취소 방법을 안내합니다.

**턴 3**: 여기가 진짜 시험입니다. 사용자가 "Back to my order - what's the carrier?"라고 말합니다. 주문 ID를 다시 말하지 않습니다. "my order"라고만 합니다.

에이전트가 기억했나요? 네. 사용자에게 다시 말해 달라고 하지 않고 ORD-67890을 올바르게 참조해 운송사 상태(대기 중)를 제공했습니다.

세션 수준 주석은 우리가 본 것을 확인해 줍니다.

- **conversation_coherence: coherent (score: 1.0)** - 설명은 "the agent correctly referenced the order ID and consistent details across turns... and also handled the separate subscription question without losing track."라고 언급합니다.
- **resolution_status: resolved (score: 1.0)** - 설명은 "the agent answered the user's questions: provided order status and ETA, explained cancellation steps, and clarified that the carrier is currently pending."라고 확인합니다.

세션 평가가 제공하는 것이 바로 이것입니다. 각 턴을 수동으로 검토하는 대신 모든 세션의 일관성 점수와 해결 점수를 훑어볼 수 있습니다. "incoherent"나 "unresolved"로 표시된 세션을 찾으면 클릭해 설명을 보고 무엇이 잘못되었는지 이해하세요.

# 요약

세션을 사용해 추적 데이터를 고립된 쿼리에서 대화 스레드로 바꾸었습니다. 세션을 사용해 얻은 이점은 다음과 같습니다.

| 세션이 없을 때                | 세션이 있을 때                       |
| ------------------------------- | ----------------------------------- |
| 서로 연결되지 않은 개별 트레이스 | 전체 대화 이력           |
| 컨텍스트 손실을 볼 수 없음          | "봇이 내가 한 말을 잊었다"가 보임 |
| 턴별 메트릭만 있음           | 총 토큰 수, 해결까지의 턴 수   |
| 단일 응답 평가       | 전체 대화 평가       |

워크플로는 다음과 같습니다.

1. 에이전트에 **세션 ID를 추가합니다**(한 번만 설정)
2. 턴 사이에 **대화 이력을 추적합니다**
3. Phoenix의 Sessions 탭에서 **세션을 봅니다**
4. 일관성 평가자와 해결 평가자로 **대화를 평가합니다**
5. 문제가 있는 세션을 클릭해 **패턴을 디버깅합니다**

# 이제 할 수 있는 일

이제 LLM 애플리케이션을 관측할 수 있습니다. 다음을 할 수 있습니다.

- 모든 LLM 호출, 도구 실행, 검색 추적하기
- 사람의 피드백과 심사자로서의 LLM으로 트레이스에 주석 달기
- 여러 턴의 대화를 세션으로 추적하기

# 다음 단계

여기에서 다음 내용을 살펴볼 수 있습니다.

- [**데이터 내보내기**](../how-to-tracing/importing-and-exporting-traces/exporting-annotated-spans.md): 파인튜닝을 위해 주석이 달린 트레이스를 내보냅니다
- [**멀티모달 추적**](../how-to-tracing/advanced/multimodal-tracing.md): 멀티모달 애플리케이션을 위한 추적
- [**비용 추적**](../how-to-tracing/cost-tracking.md): 각 트레이스와 세션의 비용을 추적합니다
- [**프로젝트 평가자**](../../evaluation/project-evaluators/add-a-project-evaluator.md): 새 세션이 도착하면 자동으로 점수를 매깁니다

지금까지 배운 추적, 주석, 평가, 세션 패턴은 모든 LLM 애플리케이션에 적용됩니다. 구체적인 평가자와 메트릭은 달라지지만 접근 방식은 같습니다. 모든 것을 관찰하고, 중요한 것을 측정하고, 데이터를 사용해 개선합니다.
