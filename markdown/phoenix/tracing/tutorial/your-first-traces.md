<!-- 원문: https://arize.com/docs/phoenix/tracing/tutorial/your-first-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 첫 번째 트레이스

지원 에이전트를 만들고 모든 LLM 호출, 도구 실행, RAG 검색을 추적합니다

에이전트와 LLM 애플리케이션을 만들 때는 내부에서 실제로 무슨 일이 일어나는지 보기 어렵습니다. 여러 프롬프트, 설명이 잘 된 도구, 데이터 검색을 갖춘 포괄적인 에이전트 아키텍처를 구성하더라도 다음과 같은 질문에 답해야 합니다.

- 에이전트는 왜 이 도구 대신 저 도구를 선택했나요?
- LLM이 그 응답을 생성할 때 실제로 어떤 컨텍스트가 전달되었나요?
- 지연 시간은 모두 어디에서 발생하나요? 모델인가요, 검색인가요, 아니면 다른 것인가요?
- 사용자가 잘못된 답변을 받았는데, 파이프라인의 어느 단계가 실패했나요?

코드 몇 줄만 추가하면 에이전트를 구동하는 모든 LLM 호출, 도구 실행, 검색 작업을 모니터링할 수 있습니다. 에이전트를 더 효과적이고 효율적으로 디버깅, 모니터링, 분석해 개인 프로젝트에서 프로덕션 수준의 애플리케이션으로 바꾸는 방법을 배웁니다.

**코드를 보며 따라 하기**

각 단계는 핵심 코드 조각을 보여 줍니다. 전체 구현은 함께 제공되는 프로젝트에 있습니다.

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial)**

    실행할 수 있는 예제가 있는 TypeScript 프로젝트

# SupportBot

SupportBot은 샘플 지원 에이전트입니다. 다음과 같은 일을 합니다.

1. 들어오는 쿼리를 **분류합니다**(주문 상태 또는 FAQ)
2. 적절한 핸들러로 **라우팅합니다**.

    - **주문 상태**: 도구를 사용해 주문 정보를 조회한 다음 고객을 위해 요약합니다
    - **FAQ**: 임베딩으로 지식 베이스를 검색한 다음 RAG를 사용해 답변을 생성합니다

문제는 사용자가 불평하고 있다는 것입니다. 응답은 느리고 답변은 틀리지만 이유를 알 수 없습니다. 에이전트는 블랙박스입니다. 사용자가 무엇을 물었는지, 에이전트가 어떻게 답했는지는 볼 수 있지만 실제로 실행된 에이전트의 개별 구성 요소는 볼 수 없습니다.

가시성을 얻기 위해 추적을 설정해 봅시다.

# 추적 설정하기

먼저 의존성을 설치하고 Phoenix로 트레이스를 보내도록 OpenTelemetry를 설정합니다.

## 의존성 설치하기

=== "Python"

    ```bash
    pip install arize-phoenix-otel arize-phoenix-client openai openinference-instrumentation-openai numpy
    ```

## Phoenix 시작하기

Phoenix로 트레이스를 보내려면 실행 중인 Phoenix 인스턴스가 필요합니다.

실행 중인 Phoenix 인스턴스가 필요합니다. 로컬, 컨테이너, 자체 인프라에서 실행하려면 [Phoenix 시작하기](../../get-started.md#run-phoenix)를 참고하세요. 로컬 인스턴스는 [http://localhost:6006](http://localhost:6006)에서 제공됩니다.

이제 애플리케이션이 이 인스턴스를 가리키게 합니다.

=== "Python"

    ```python
    import os

    os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "http://localhost:6006"
    os.environ["OPENAI_API_KEY"] = "<ENTER YOUR OPENAI API KEY>"
    ```

!!! note

    [인증](https://arize.com/docs/phoenix/self-hosting/features/authentication)이 활성화된 배포를 가리키나요? 그 배포로 트레이스를 보내세요(예: `https://phoenix.example.com/v1/traces`). 코드에서 트레이스 URL을 전달하지 않는다면 `PHOENIX_COLLECTOR_ENDPOINT`를 기본 URL인 `https://phoenix.example.com`으로 설정하세요. 그러면 Phoenix OTel 패키지가 `/v1/traces`를 추가합니다. `PHOENIX_API_KEY`는 배포의 **Settings** 페이지에서 얻은 API 키로 설정하세요. 로컬 `phoenix serve`에는 키가 필요하지 않습니다.

## 추적 구성하기

=== "Python"

    `register` 함수에서 `auto_instrument=True`를 설정하면 설치된 [OpenInference](https://github.com/Arize-ai/openinference) 패키지를 살펴보고 자동으로 계측하므로 라이브러리마다 수동으로 설정할 필요가 없습니다.

    ```python
    from phoenix.otel import register

    tracer_provider = register(
        project_name="support-bot",
        auto_instrument=True
    )
    ```

# LLM 호출 추적하기

모든 LLM 호출은 결정 지점입니다. 모델은 어떤 프롬프트를 받았나요? 무엇을 출력했나요? 얼마나 걸렸고 토큰을 몇 개 사용했나요?

추적이 없으면 자체 로깅이나 디버깅을 만들어야 하고, 그래서 완전한 관측성을 가로막는 핵심 데이터를 놓치게 됩니다. 추적을 사용하면 다음을 포함해 모든 LLM 상호작용의 전체 기록을 얻습니다

- 입력 메시지(시스템, 사용자, 어시스턴트 프롬프트)
- LLM 출력
- 모델 이름, 모델 제공자
- 호출 매개변수
- 토큰 수
- 지연 시간

SupportBot에서 LLM 호출을 추적하면 분류 단계를 관측할 수 있습니다. 모든 지원 쿼리가 정확히 어떤 클래스인지, 무엇이 그 분류로 이어졌는지 볼 수 있습니다.

최종 생성 단계도 관측할 수 있습니다. 최종 출력이 사용자에게 어떻게 전달되었고, 최종 출력을 생성한 마지막 LLM 호출에 어떤 컨텍스트가 들어갔나요?

=== "Python"

    계측이 활성화되어 있으면 호출이 자동으로 추적됩니다.

    ```python
    user_query = "Where is my order?"

    result = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": "Classify the query as 'order_status' or 'faq'"},
            {"role": "user", "content": user_query},
        ],
    )
    ```

**Phoenix에서 볼 수 있는 내용:**

[동영상: 트레이스를 열고, doGenerate 스팬을 선택하고, 분류 출력을 읽는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/classification-trace.mp4)

*분류 트레이스: LLM 스팬에 프롬프트와 모델이 반환하는 JSON 범주가 표시됩니다.*

# 도구 호출 추적하기

도구를 사용하면 에이전트가 데이터베이스, API, 외부 시스템과 상호작용할 수 있습니다. 도구가 얼마나 잘 동작하는지 파악하려면 다음과 같은 질문에 답해야 합니다

- LLM이 올바른 도구를 호출하기로 결정했나요?
- 매개변수를 올바르게 추출했나요?
- 도구가 예상한 결과를 반환했나요?

추적을 사용하면 LLM의 결정, 전달된 정확한 매개변수, 도구의 응답을 포함한 전체 사슬을 볼 수 있으므로 어느 단계가 잘못되었는지 추측할 필요가 없습니다.

LLM이 도구를 호출하면 그 실행이 자식 스팬으로 자동 추적됩니다. Phoenix에서는 LLM의 결정, 전달된 정확한 매개변수, 도구의 응답을 포함한 전체 사슬을 볼 수 있습니다.

=== "Python"

    OpenAI Python SDK에서는 도구 호출을 실행하는 도우미 함수가 필요하며, 도구 실행을 추적하려면 스팬을 수동으로 만들어야 합니다.

    ```python
    tools = [
      # tools defined here
    ]

    # Helper function to execute tools
    def execute_tool_call(tool_call, database):
        """Execute a tool call and return the result."""
        function_name = tool_call.function.name
        function_args = json.loads(tool_call.function.arguments)

        with tracer.start_as_current_span(
            function_name,
            attributes={
                SpanAttributes.OPENINFERENCE_SPAN_KIND: "TOOL",
                SpanAttributes.TOOL_NAME: function_name,
                SpanAttributes.TOOL_PARAMETERS: json.dumps(function_args),
                SpanAttributes.INPUT_VALUE: json.dumps(function_args),
            },
        ) as tool_span:
          # Helper function logic here
      

    messages = [
        {
            "role": "system",
            "content": "You are a helpful customer support agent....",
        },
        {"role": "user", "content": user_query},
    ]

    result = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages,
        tools=tools,
        tool_choice="auto",
    )

    message = result.choices[0].message
    messages.append(message)

    # Execute tool if called, then get final response
    if message.tool_calls:
        for tool_call in message.tool_calls:
            tool_result = execute_tool_call(tool_call, ORDER_DATABASE)
            messages.append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "content": json.dumps(tool_result),
            })

        # Final LLM call with tool result
        final_result = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
        )
        final_response = final_result.choices[0].message.content
    else:
        final_response = message.content
    ```

**Phoenix에서 볼 수 있는 내용:**

[동영상: 트레이스를 연 다음 첫 번째 LLM 스팬, ai.toolCall 스팬, 두 번째 LLM 스팬을 차례로 선택하는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/tool-call.mp4)

*도구 호출 트레이스: 첫 번째 LLM 호출이 lookupOrderStatus를 요청하고, 도구 스팬이 주문을 반환하고, 두 번째 LLM 호출이 답변을 작성합니다.*

1. **LLM 스팬**: 모델이 `lookupOrderStatus`를 호출하기로 결정합니다
2. **도구 스팬**: 도구 이름, 입력(`orderId`), 출력을 표시합니다
3. **LLM 스팬**: 모델이 결과를 요약합니다

# RAG 파이프라인 추적하기

RAG 파이프라인은 여러 곳에서 실패할 수 있습니다. 임베딩이 쿼리의 의도를 담지 못하거나, 검색이 관련 없는 문서를 반환하거나, LLM이 좋은 컨텍스트를 잘못 사용할 수 있습니다. 사용자가 나쁜 답변을 받았을 때 어느 단계가 실패했나요? 추적을 사용하면 어떤 문서가 검색되었는지, 프롬프트에 어떤 컨텍스트가 삽입되었는지, LLM이 이를 어떻게 사용했는지를 포함한 전체 파이프라인을 볼 수 있습니다. 어디에서 문제가 생겼는지 정확히 짚어낼 수 있습니다.

RAG에서는 임베딩 호출과 생성 호출을 모두 추적합니다. 각 `embed` 호출은 자체 스팬이 됩니다.

=== "Python"

    ```python
    # Embed the query - traced automatically
    embedding_response = client.embeddings.create(
        model="text-embedding-ada-002",
        input=user_query
    )
    query_embedding = embedding_response.data[0].embedding

    # Generate with retrieved context - traced automatically
    rag_result = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": f"You are a helpful customer support agent. Answer the user's question using ONLY the information provided in the context below. Be friendly and concise.\n\nContext:\n{rag_context}",
            },
            {"role": "user", "content": user_query},
        ],
    )
    ```

**Phoenix에서 볼 수 있는 내용:**

[동영상: rag-pipeline 트레이스를 열고, 임베딩 스팬을 선택한 다음, LLM 스팬을 열어 시스템 프롬프트를 펼치는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/rag-initial.mp4)

*RAG 트레이스: FAQ 항목과 쿼리의 임베딩 스팬에 이어, 시스템 프롬프트에 검색된 컨텍스트가 있는 LLM 스팬이 나옵니다.*

생성 스팬은 시스템 프롬프트에 있는 검색된 컨텍스트를 표시하므로 검색이 올바른 문서를 찾았는지 바로 확인할 수 있습니다.

# 부모 스팬으로 작업 묶기

사용자 요청 하나가 여러 LLM 호출, 도구 실행, 검색을 일으킬 수 있습니다. 이 모두를 부모 스팬 하나 아래에 두어 한 요청의 모든 작업이 함께 중첩되게 해 봅시다. 부모 스팬을 클릭하면 분류, 도구 호출, 검색, 생성의 전체 실행 트리를 하나의 뷰에서 볼 수 있고 시간 관계도 한눈에 볼 수 있습니다.

!!! info

    [추적이 그룹화된 전체 에이전트](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/support-agent.ts)를 참고하세요.

한 요청의 모든 작업을 하나의 트레이스로 보려면 OpenTelemetry API를 사용해 부모 스팬으로 감쌉니다.

=== "Python"

    ```python
    from opentelemetry import trace
    from phoenix.otel import SpanAttributes

    def handle_support_query(user_query: str) -> AgentResponse:
        tracer = trace.get_tracer("support-agent")

        with tracer.start_as_current_span(
            "support-agent",
            attributes={
                SpanAttributes.OPENINFERENCE_SPAN_KIND: "AGENT",
                SpanAttributes.INPUT_VALUE: user_query,
            },
        ) as agent_span:
            try:
                # All LLM calls, tool executions, and embeddings inside here
                # will appear as children of this span
                
                agent_span.set_attribute(SpanAttributes.OUTPUT_VALUE, result)
                agent_span.set_status(trace.Status(trace.StatusCode.OK))
                return result
            except Exception as error:
                agent_span.set_status(trace.Status(trace.StatusCode.ERROR))
                raise
    ```

# 데모 실행하기

최종 SupportBot 에이전트는 분류기, 주문 상태 도구, FAQ 검색을 하나의 에이전트로 결합합니다.

튜토리얼 코드는 에이전트에 테스트 쿼리 7개를 실행합니다.

```typescript
const queries = [
  "What's the status of order ORD-12345?",  // Order found
  "How can I get a refund?",                 // FAQ in knowledge base
  "Where is my order ORD-67890?",            // Order found
  "I forgot my password",                    // FAQ in knowledge base
  "What's the status of order ORD-99999?",   // Order NOT found
  "How do I upgrade to premium?",            // FAQ NOT in knowledge base
  "Can you help me with something?",         // Vague request
];
```

- **[전체 TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/support-agent.ts)**

    처음부터 끝까지 다루는 TypeScript 튜토리얼

코드가 각 응답에 대한 피드백을 요청할 수 있습니다. 지금은 건너뛰고(`s` 누르기) 트레이스에 집중해도 됩니다.

# 트레이스 보기

[http://localhost:6006](http://localhost:6006)에서 Phoenix를 엽니다. 쿼리마다 하나씩 `support-agent` 트레이스 7개가 보입니다.

[동영상: FAQ 트레이스를 열어 분류와 컨텍스트를 본 다음, ORD-99999 트레이스를 열고 ai.toolCall 스팬을 선택하는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/final-first.mp4)

*지원 에이전트 트레이스: 분류와 검색된 컨텍스트가 있는 FAQ 쿼리에 이어, 도구가 오류를 반환하는 ORD-99999 쿼리가 나옵니다.*

아무 트레이스나 클릭하면 전체 실행 트리를 볼 수 있습니다. 흥미로운 두 가지 사례를 살펴봅시다.

### 트레이스 1: "Can you help me with something random?"

지원 쿼리 분류기는 다음과 같은 분류를 내놓았습니다.

```
{
  "category": "faq",
  "confidence": "low",
  "reasoning": "The query is vague and doesn't specify a relevant topic, but it suggests a need for assistance, placing it within a general support context."
}
```

Confidence: low는 커다란 위험 신호입니다! 지원 쿼리 분류기가 사용자의 지원 쿼리를 자신 있게 분류하지 못했다는 뜻이며, 쿼리가 에이전트의 범위를 벗어났을 수 있음을 나타냅니다.

마지막 스팬은 검색된 가장 관련성 높은 컨텍스트를 보여 줍니다. 내용은 다음과 같습니다

```
Context:
Q: How do I reset my password?
A: Go to Settings > Security > Reset Password. You'll receive an email with a reset link that expires in 24 hours.

Q: How do I update my profile information?
A: Go to Account Settings > Profile. You can update your name, email, phone number, and address there.
```

이 컨텍스트는 사용자의 질문과 전혀 관련이 없습니다.

따라서 트레이스 덕분에 최종 답변이 왜 다음과 같았는지 제대로 파악할 수 있습니다.

```
I’d be happy to help, but I can only assist with questions related to account settings, passwords, and profile information. Let me know if you need help with those!
```

### 트레이스 2: "What's the status of order ORD-99999?"

지원 쿼리 분류기는 다음과 같은 분류를 내놓았습니다.

```
{
  "category": "order_status",
  "confidence": "high",
  "reasoning": "The query directly asks about the status of a specific order, indicating it is related to order tracking."
}
```

음. 분류기는 이 질문이 에이전트의 범위에 정확히 들어간다고 생각하는 것 같습니다. 계속 살펴봅시다.

지원 에이전트 LLM 스팬은 다음과 같은 도구 호출을 선택했습니다.

```
lookupOrderStatus("{\"orderId\":\"ORD-99999\"}")
```

괜찮아 보입니다...

lookOrderStatus 도구 호출의 결과는 다음과 같습니다.

```
{"error":"Order ORD-99999 not found in our system"}
```

아하! ORD-99999는 유효하지 않은 주문 번호인 것 같습니다!

그래서 최종 출력은 다음과 같았습니다.

```
Hi there! I checked on your order with the ID ORD-99999, but it seems that I couldn't find any details at the moment. If you could provide me with more information or check back later, I'd be happy to assist you further!
```

# 요약

이제 다음을 할 수 있습니다.

- **LLM 호출 추적** - 추적이 등록되면 입력, 출력, 토큰, 지연 시간을 자동으로 캡처합니다
- **도구 호출 추적** - 도구 결정, 매개변수, 응답을 자식 스팬으로 봅니다
- **RAG 파이프라인 추적** - 임베딩을 모니터링하고 생성 프롬프트에서 검색된 컨텍스트를 봅니다
- **부모 스팬으로 묶기** - 한 요청의 모든 작업을 하나의 트레이스에 중첩합니다
- **트레이스 보기와 분석** - Phoenix에서 실행 트리를 살펴보며 에이전트 동작을 디버깅합니다

# 다음 단계

이제 애플리케이션 내부를 볼 수 있습니다. 모든 LLM 호출, 도구 실행, 검색이 보입니다. 지금까지는 트레이스를 수동으로 분석하는 데 시간을 썼습니다. 그런데 이 분석을 수천 개의 트레이스에 걸쳐 어떻게 **자동화**할 수 있을까요? 애플리케이션을 측정하는 **메트릭**을 만들 수 있도록 이 분석을 Phoenix에 어떻게 저장할 수 있을까요?

다음으로 [주석과 평가](annotations-and-evaluations.md)에서 다음 내용을 배웁니다.

- 트레이스에 주석을 달아 품질 문제 표시하기
- 사용자 피드백(좋아요/싫어요)을 캡처해 트레이스에 연결하기
- 자동화된 심사자로서의 LLM 평가를 실행해 무엇이 실패하는지 패턴 찾기
