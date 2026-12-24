<!-- 원문: https://arize.com/docs/phoenix/tracing/tutorial/annotations-and-evaluations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 주석과 평가

에이전트가 실제로 좋은가요? 주석과 심사자로서의 LLM을 사용해 알아봅시다.

지원 에이전트가 실행 중이고 트레이스가 Phoenix로 들어오고 있습니다. 모든 LLM 호출, 도구 실행, 검색을 볼 수 있습니다.

사용자는 여전히 불평하고 있습니다. 어떤 응답은 도움이 되고 어떤 응답은 완전히 틀립니다. 활동을 관찰하는 것만이 아니라 품질을 측정할 방법이 필요합니다.

품질을 측정하기 위해 다음을 배웁니다.

- **사람의 피드백으로 트레이스에 주석 달기**. 레이블은 에이전트의 어디를 개선해야 하는지 보여 줍니다.
- **애플리케이션에서 사용자 반응 캡처하기**. 사용자가 불평하면 그 피드백을 데이터에 연결하고 개선에 사용합니다.
- **자동화된 심사자로서의 LLM 평가를 실행해 무엇이 실패하는지 패턴 찾기**. LLM을 사용해 수천 개의 트레이스로 분석을 확장하면 어떤 개선이 필요한지에 대해 자신 있는 데이터 기반 분석을 할 수 있습니다.

**코드를 보며 따라 하기**

각 단계는 핵심 코드 조각을 보여 줍니다. 전체 구현은 함께 제공되는 프로젝트에 있습니다.

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial)**

    실행할 수 있는 예제가 있는 TypeScript 프로젝트

## 2.1 UI에서 사람이 주석 달기

무언가를 자동화하기 전에 "좋다"는 것이 실제로 어떤 모습인지 알아야 합니다. 한 문장짜리 답변이 자세한 단락보다 나은가요? 도울 수 없을 때 에이전트가 사과해야 하나요? 이는 사용자, 브랜드, 사용 사례에 따라 다릅니다.

사람이 다는 주석으로 이러한 이해를 쌓습니다. 트레이스를 수동으로 검토하고 좋음, 나쁨, 그 중간으로 표시하면 다른 모든 것을 측정하는 황금 표준인 **정답(ground truth)**이 만들어집니다. 패턴도 눈에 띄기 시작합니다. 에이전트가 여러 부분으로 된 질문을 어려워하거나 사용자가 이전 메시지를 언급할 때 혼란스러워할 수도 있습니다.

주석의 동작 방식은 [주석](../concepts-tracing/annotations-concepts.md)을 참고하세요.

### 주석 설정 만들기

Phoenix에서 **Settings → Annotations**로 이동해 주석 유형을 만듭니다. 지원 에이전트의 유용성에 레이블을 붙이기 위한 간단한 설정을 만들겠습니다.

[동영상: Settings의 Annotations에서 helpful (1)과 unhelpful (0) 값이 있는 helpfulness라는 이름의 범주형 설정을 만드는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/config.mp4)

*helpful과 unhelpful 범주가 있는 helpfulness 주석 설정을 만듭니다.*

주석 설정의 종류는 다음과 같습니다.

| 유형        | 예                 | 사용 사례                     |
| ----------- | ----------------------- | ---------------------------- |
| 범주형 | `correct` / `incorrect` | 예/아니요 또는 다중 클래스 레이블 |
| 연속형  | 1~5 척도, 0~100%       | 숫자 점수               |
| 자유 형식    | 모든 텍스트                | 개방형 메모             |

### UI에서 주석 달기

[동영상: ORD-99999 트레이스를 열고, Annotate this span을 선택하고, helpfulness를 unhelpful로 설정하고, 설명을 추가해 저장하는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/annotations.mp4)

*ORD-99999 트레이스에 unhelpful 주석을 달고 설명을 추가합니다.*

트레이스에 주석을 단 뒤에는 주석 값으로 필터링하고, 데이터셋으로 내보내고, 주석자 간에 비교할 수 있습니다. 주석이 잘 달린 트레이스 50개만으로도 몇 주 동안의 추측보다 실패 유형에 대해 더 많이 배울 수 있습니다.

주석을 다는 모든 방법은 [트레이스에 주석 달기](../llm-traces/how-to-annotate-traces.md)를 참고하세요.

## 2.2 프로그래밍 방식 주석(사용자 피드백)

수동 주석은 정답을 제공하지만 확장되지 않습니다. 하루에 트레이스를 50개쯤 검토할 수 있겠지만 에이전트는 수천 건의 대화를 처리합니다.

때로는 사용자가 이미 무엇이 잘 동작하는지 알려 주고 있습니다. 모든 좋아요, 싫어요, "도움이 되지 않았어요" 클릭, 상담원 연결은 피드백입니다. 트레이스에 연결할 수 있도록 그 피드백을 Phoenix에 저장해 봅시다!

좋아요/싫어요 기능을 흉내 낸 다음 Phoenix의 트레이스에 주석으로 저장해 봅시다. 그러면 사용자가 얼마나 만족하는지에 대한 메트릭을 얻을 수 있습니다.

### 실행 중인 코드에서 스팬 ID 얻기

피드백을 트레이스에 연결하려면 스팬 ID가 필요합니다. 캡처하는 방법은 다음과 같습니다.

=== "Python"

    ```python
    from opentelemetry import trace
    from opentelemetry.trace import format_span_id

    def handle_support_query(user_query: str):
        tracer = trace.get_tracer("support-agent")
        
        with tracer.start_as_current_span("support-agent") as agent_span:
            # Capture the span ID for later feedback
            span_id = format_span_id(agent_span.get_span_context().span_id)
            
            # ... process query ...
            
            return {
                "query": user_query,
                "response": response,
                "spanId": span_id,
            }
    ```

웹 애플리케이션에서는 응답과 함께 `spanId`를 프런트엔드로 반환한 다음, 사용자가 좋아요/싫어요를 클릭하면 다시 보냅니다.

### Phoenix 클라이언트로 피드백 기록하기

Phoenix 클라이언트를 설치합니다.

=== "Python"

    ```bash
    pip install arize-phoenix-client
    ```

그런 다음 주석을 기록합니다.

=== "Python"

    ```python
    from phoenix.client.resources.spans import SpanAnnotationData
    from phoenix.client import Client

    phoenix_client = Client()

    # When user clicks thumbs up, store the annotation
    annotations = []
    if answer in ["y", "1", "yes"]:
        annotations.append(
            SpanAnnotationData(
                name="user_feedback",
                span_id=resp["spanId"],
                annotator_kind="HUMAN",
                result={"label": "thumbs-up", "score": 1.0},
                metadata={"category": resp["category"], "source": "interactive_tutorial"},
            )
        )

    phoenix_client.spans.log_span_annotations(
        span_annotations=annotations,
        sync=False,
    )
    ```

지원 에이전트를 실행합니다. 응답을 생성한 뒤 각 응답을 평가해 달라고 요청합니다.

- 좋아요(좋은 응답)는 `y`를 입력합니다
- 싫어요(나쁜 응답)는 `n`을 입력합니다
- 건너뛰려면 `s`를 입력합니다

피드백은 Phoenix에 주석으로 전송됩니다. 각 트레이스의 **Annotations** 탭에서 평가를 확인하세요.

## 2.3 심사자로서의 LLM 평가

사용자 피드백을 수집하고 어떤 응답이 도움이 되지 않았는지 찾았습니다. 이제 *왜* 실패했는지 이해해야 합니다. 도구 호출이 오류를 반환했나요? 검색이 관련 없는 컨텍스트를 가져왔나요?

도움이 되지 않은 트레이스를 하나하나 클릭하는 대신 이 분석을 자동화할 수 있습니다. 평가자 두 개를 만들겠습니다. 하나는 `lookupOrderStatus` 도구용이고 다른 하나는 FAQ 검색 관련성용입니다. 이 평가자는 자식 스팬에 주석을 달므로 도움이 되지 않은 트레이스를 클릭하면 무엇이 잘못되었는지 바로 볼 수 있습니다.

LLM 심사자의 동작 방식은 [심사자로서의 LLM](../../evaluation/concepts-evals/llm-as-a-judge.md)을 참고하세요.

### Phoenix Evals 패키지 설치하기

=== "Python"

    ```bash
    pip install arize-phoenix-evals
    ```

### 도구 결과 평가자

도구 호출이 성공했나요, 아니면 오류를 반환했나요? 간단한 코드 기반 확인입니다.

=== "Python"

    ```python
    import json
    from phoenix.client.resources.spans import SpanAnnotationData

    # Filter for tool spans (lookupOrderStatus)
    tool_spans = [span for span in spans if span.get("name") == "lookupOrderStatus"]

    # Tool Result Evaluator - code-based check
    tool_annotations = []

    for span in tool_spans:
        # Access span_id from context
        context = span.get("context", {})
        span_id = context.get("span_id", "") if isinstance(context, dict) else ""

        # Access attributes (may be a dict or JSON string)
        attributes = span.get("attributes", {})
        if isinstance(attributes, str):
            attributes = json.loads(attributes)

        output_value = attributes.get("output.value", "")

        # Simple check: does the output contain "error" or "not found"?
        output_str = json.dumps(output_value) if not isinstance(output_value, str) else output_value
        has_error = "error" in output_str.lower() or "not found" in output_str.lower()

        tool_annotations.append(
            SpanAnnotationData(
                name="tool_result",
                span_id=span_id,
                annotator_kind="CODE",
                result={"label": "error" if has_error else "success", "score": 0.0 if has_error else 1.0},
                metadata={
                    "evaluator": "tool_result",
                    "type": "code",
                },
            )
        )
    ```

### 검색 관련성 평가자

검색된 컨텍스트가 실제로 질문과 관련이 있었나요?

=== "Python"

    ```python
    import json
    from phoenix.evals import LLM, ClassificationEvaluator
    from phoenix.client.resources.spans import SpanAnnotationData

    # Filter for retrieval spans (RETRIEVER kind) - FAQ retrieval
    retrieval_spans = [
        span for span in spans
        if span.get("span_kind") == "RETRIEVER" or span.get("name") == "faq-retrieval"
    ]

    # Create an LLM-as-Judge evaluator that determines if retrieved context was relevant
    llm = LLM(provider="openai", model="gpt-4o-mini")

    retrieval_relevance_evaluator = ClassificationEvaluator(
        name="retrieval_relevance",
        prompt_template="""You are evaluating whether the retrieved context is relevant to answering the user's prompt.

    Classify the retrieval as:
    - RELEVANT: The context contains information that directly helps answer the question
    - IRRELEVANT: The context does NOT contain useful information for the question

    You are comparing the "Context" object and the "prompt" object.

    [Context and Prompt]: {input}""",
        llm=llm,
        choices={"relevant": 1, "irrelevant": 0},
    )

    # Evaluate each retrieval span
    rag_annotations = []

    for span in retrieval_spans:
        # Access span_id from context
        context = span.get("context", {})
        span_id = context.get("span_id", "") if isinstance(context, dict) else ""

        # Access attributes (may be a dict or JSON string)
        attributes = span.get("attributes", {})
        if isinstance(attributes, str):
            attributes = json.loads(attributes)

        # Logic to extract the query and retrieved documents here

        # Build input for evaluator: query + retrieved context
        context_text = "\n\n".join(documents)
        evaluation_input = f"Query: {query}\n\nRetrieved Context:\n{context_text}"

        result = retrieval_relevance_evaluator.evaluate({"input": evaluation_input})
        score_result = result[0] if isinstance(result, list) else result

        rag_annotations.append(
            SpanAnnotationData(
                name="retrieval_relevance",
                span_id=span_id,
                annotator_kind="LLM",
                result={
                    "label": score_result.label,
                    "score": score_result.score if hasattr(score_result, "score") else (1.0 if score_result.label == "relevant" else 0.0),
                },
                metadata={
                    "model": "gpt-4o-mini",
                    "evaluator": "retrieval_relevance",
                },
            )
        )
    ```

### Phoenix에 평가 기록하기

함께 제공되는 프로젝트의 전체 평가 스크립트가 두 평가자를 모두 처리합니다.

=== "Python"

    ```python
    all_eval_annotations = tool_annotations + rag_annotations

    phoenix_client.spans.log_span_annotations(
        span_annotations=all_eval_annotations,
        sync=False,
    )
    ```

### 평가 스크립트 실행하기

- **[전체 TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/tracing-tutorial/evaluate-traces.ts)**

    `pnpm evaluate`로 평가 스크립트를 실행합니다

이 스크립트는 다음을 수행합니다.

1. Phoenix에서 도구 스팬과 RAG 스팬을 가져옵니다
2. 각각을 평가합니다.

    - 도구 스팬: 성공 또는 오류(코드 기반 확인)
    - 검색 스팬: 관련 있음 또는 관련 없음(LLM 기반)

3. 결과를 자식 스팬의 주석으로 다시 기록합니다

### 디버깅 워크플로

이제 완전한 디버깅 워크플로가 생겼습니다.

1. **에이전트를 실행하고**(`pnpm start`) 피드백을 제공합니다(좋아요/싫어요)
2. **평가를 실행해**(`pnpm evaluate`) 자식 스팬에 주석을 답니다
3. Phoenix에서 **도움이 되지 않은 트레이스를 클릭합니다**
4. **자식 스팬 주석을 확인합니다.**

    - `tool_result = error` → 주문을 찾지 못했습니다
    - `retrieval_relevance = irrelevant` → FAQ가 지식 베이스에 없었습니다

이를 통해 트레이스가 실패했다는 *사실*뿐 아니라 *왜* 실패했는지 정확히 알 수 있습니다.

[동영상: ORD-99999 트레이스를 열고, ai.toolCall 스팬을 선택하고, 주석을 테이블로 표시하는 모습.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/tracing/tutorial/evals-vew.mp4)

*ORD-99999 트레이스: 주문이 데이터베이스에 없으므로 ai.toolCall 스팬에 tool_result = error 주석이 있습니다.*

이 예제에서 에이전트는 사용자의 주문 번호에 대해 도움이 되지 않는 답변을 합니다. 도구 스팬을 빠르게 확인하면 주문 번호 ORD-99999가 주문 데이터베이스에 없다는 것을 알 수 있습니다! 자동화된 평가는 사람보다 훨씬 빠르게 트레이스와 스팬 데이터를 깊이 살펴볼 수 있으므로 주석의 근본 원인 오류를 아주 빠르게 짚어낼 수 있습니다!

## 요약

축하합니다! 이제 완전한 품질 피드백 루프가 생겼습니다.

| 단계                    | 하는 일                              | 알게 되는 것                                 |
| ----------------------- | ---------------------------------------- | ---------------------------------------------- |
| **1. 사용자 피드백**    | 응답을 도움이 됨/도움이 되지 않음으로 평가      | 어떤 트레이스가 실패했는지                            |
| **2. 자식 스팬 평가** | `pnpm evaluate` 실행                      | *왜* 실패했는지(도구 오류? 나쁜 검색?) |
| **3. 분석**         | 도움이 되지 않은 트레이스 클릭              | 근본 원인(없는 주문, 지식 베이스에 없는 FAQ)      |
| **4. 수정**              | 프롬프트, 지식 베이스, 도구 업데이트 | 에이전트 개선                              |

이것이 실제로 확장되는 디버깅 워크플로입니다! 모든 트레이스를 수동으로 검토하는 대신 다음과 같이 합니다.

- 피드백을 사용해 실패를 찾습니다
- 자동화된 평가를 사용해 실패를 진단합니다
- 트레이스 세부 정보를 사용해 근본 원인을 이해합니다

## 다음 단계

이제 트레이스에 사람의 피드백과 자동화된 평가가 모두 주석으로 달려 있습니다. 어떤 응답이 실패했는지 찾고 이유를 진단할 수 있습니다.

하지만 아직 빠진 조각이 있습니다. 실제 고객 지원은 단일 쿼리가 아니라 SupportBot과 고객 간의 전체 대화입니다. "내 주문 상태가 어떤가요?" 다음에 "언제 도착하나요?"가, 그다음에 "주소를 바꿀 수 있나요?"가 이어집니다.

다음으로 여러 턴의 대화를 **세션**으로 추적하는 방법을 배웁니다. 고립된 쿼리만이 아니라 고객의 전체 여정을 볼 수 있습니다.

[**3장: 세션으로 계속하기 →**](sessions.md)
