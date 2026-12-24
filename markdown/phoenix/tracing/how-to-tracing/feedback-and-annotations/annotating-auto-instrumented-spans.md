<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations/annotating-auto-instrumented-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 자동 계측된 스팬에 주석 달기

capture_span_context 컨텍스트 관리자를 사용해 자동 계측된 스팬에 주석을 답니다

LLM 애플리케이션에서 [OpenInference](https://github.com/Arize-ai/openinference)로 자동 계측된 스팬을 다룰 때는 피드백이나 주석을 적용하기 위해 스팬 컨텍스트를 캡처해야 하는 경우가 많습니다. `capture_span_context` 컨텍스트 관리자는 자신의 범위 안에 있는 모든 OpenInference 스팬을 캡처하는 편리한 방법을 제공해, 이후 작업에서 특정 스팬에 피드백을 더 쉽게 적용할 수 있게 합니다.

`capture_span_context` 컨텍스트 관리자로 다음을 할 수 있습니다.

* 특정 코드 블록 안에서 만들어진 모든 스팬을 캡처합니다

* 나중에 피드백 시스템에서 사용할 스팬 컨텍스트를 가져옵니다

* 스팬 생성과 주석 로직을 깔끔하게 분리해 유지합니다

* 스팬 ID를 수동으로 추적하지 않고 스팬에 피드백을 적용합니다

## 스팬 토폴로지 이해하기

LLM 애플리케이션이 실행되면 다양한 작업을 나타내는 스팬의 계층 구조가 만들어집니다. 예를 들어 프레임워크를 사용하면 다음과 같을 수 있습니다.

```
framework (root span)
  ├── span 1 (query processing)
  │     └── span 2 (LLM call)
  └── span 3 (response formatting)
```

`capture_span_context` 컨텍스트 관리자를 사용하면 다음에 쉽게 접근할 수 있습니다.

- **첫 번째 스팬**: 작업의 루트 스팬(전반적인 피드백과 평가에 유용)
- **마지막 스팬**: 가장 최근에 만들어진 스팬(대개 마지막 LLM 호출이며 LLM 관련 피드백에 유용)
- **모든 스팬**: 컨텍스트 안에서 만들어진 모든 스팬의 전체 목록(종합 분석에 유용)

## 사용법

### 첫 번째 스팬과 마지막 스팬에 접근하기

```python
from openinference.instrumentation import capture_span_context
from opentelemetry.trace.span import format_span_id
from phoenix.client import Client

client = Client()

def process_llm_request_with_feedback(prompt: str):
    with capture_span_context() as capture:
        # This creates multiple spans in a hierarchy when using a framework
        response = llm.invoke("Generate a summary")
        # Get user feedback (simulated)
        user_feedback = get_user_feedback(response)

        # Method 1: Get first span ID (root span - good for user feedback)
        first_span_id = capture.get_first_span_id()
        if first_span_id:
            # Apply user feedback to the first span
            client.spans.add_span_annotation(
                annotation_name="user_feedback",
                annotator_kind="HUMAN",
                span_id=first_span_id,
                label=user_feedback.label,
                score=user_feedback.score,
                explanation=user_feedback.explanation
            )

        # Method 2: Get last span ID (most recent span - often the LLM call)
        last_span_id = capture.get_last_span_id()
        if last_span_id:
            # Apply feedback to the most recent span

            client.spans.add_span_annotation(
                annotation_name="llm_response_quality",
                annotator_kind="HUMAN",
                span_id=last_span_id,
                label="helpful",
                score=4,
                explanation="The LLM provided a helpful and relevant response"
            )
```

### 첫 번째 스팬과 마지막 스팬을 사용하는 경우

**다음과 같은 경우 첫 번째 스팬(`get_first_span_id()`)을 사용하세요.**

- 전체 경험에 대한 사용자 피드백을 추가할 때
- 전체 요청/응답 주기에 대한 평가 점수를 기록할 때

**다음과 같은 경우 마지막 스팬(`get_last_span_id()`)을 사용하세요.**

- 마지막 스팬이 LLM 호출을 나타낼 때
- 최종 출력이나 생성 단계에 주석을 달려고 할 때
- 모델의 응답 품질에 대해서만 피드백을 적용할 때
- 모델별 지표나 평가를 기록할 때

### 캡처된 모든 스팬 다루기

더 복잡한 주석 시나리오를 위해 모든 스팬에 접근할 수도 있습니다.

```python
with capture_span_context() as capture:
    # Make LLM call (auto-instrumented)
    response = llm.invoke("Generate a summary")

    # Get all captured span contexts
    span_contexts = capture.get_span_contexts()

    # Apply different feedback logic to different spans
    for i, span_context in enumerate(span_contexts):
        span_id = format_span_id(span_context.span_id)

        client.spans.add_span_annotation(
            annotation_name="span_order",
            annotator_kind="CODE",
            span_id=span_id,
            label=f"span_{i}",
            metadata={"position": i, "total_spans": len(span_contexts)}
        )
```

## 다음 단계

- [프로젝트 평가자](../../../evaluation/project-evaluators/overview.md): 평가자가 새 트레이스에 주석을 달게 합니다.
- [Phoenix 클라이언트 레퍼런스](https://arize-phoenix.readthedocs.io/projects/client/): Python 클라이언트 API입니다.
