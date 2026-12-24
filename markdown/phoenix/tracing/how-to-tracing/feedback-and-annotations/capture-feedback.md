<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations/capture-feedback | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 클라이언트로 주석 달기

Phoenix 클라이언트를 사용해 최종 사용자 피드백을 캡처합니다

애플리케이션 사용자의 피드백을 수집해 Phoenix에 스팬 주석으로 기록합니다.

[다이어그램: 사용자 피드백이 평가 대상 스팬에 도달하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/feedback-span-id.html?theme=light&layout=wide&v=41fd3f8bbf743447)

프런트엔드가 백엔드로 질문을 보냅니다. 백엔드는 추적되는 호출을 실행하고 스팬을 Phoenix로 내보냅니다. 호출의 루트 스팬이 활성화되어 있는 동안 백엔드는 OpenTelemetry에서 스팬 ID를 읽어 답변과 함께 반환합니다. 이후 사용자가 답변을 평가하면 프런트엔드가 같은 스팬 ID와 함께 피드백을 되돌려 보냅니다. 백엔드는 피드백을 Phoenix에 스팬 주석으로 기록합니다. Phoenix는 그 스팬 ID를 가진 스팬에 주석을 붙입니다.

Phoenix는 피드백이 **주석** 형태이기를 기대합니다. 주석은 다음 필드로 구성됩니다.

```json
{
  "span_id": "67f6740bbe1ddc3f",  // the id of the span to annotate
  "name": "correctness",  // the name of your annotation
  "annotator_kind": "HUMAN",  // HUMAN, LLM, CODE, DECISION, or AGENT
  "result": {
    "label": "correct",  // A human-readable category for the feedback
    "score": 0.85,  // a numeric score, can be 0 or 1, or a range like 0 to 100
    "explanation": "The response answered the question I asked"
  },
  "metadata": {
    "model": "gpt-4",
    "threshold_ms": 500,
    "confidence": "high"
  },
  "identifier": "user-123"  // optional, identifies the annotation and enables upserts
}
```

**레이블**, **점수**, **설명**을 제공할 수 있습니다. Phoenix에서 주석은 (**correctness** 같은) 이름을 가지며, **주석자**(**LLM**, **HUMAN**, **CODE**, **DECISION**, **AGENT**)와 연결되고, Phoenix에 기록한 **스팬**에 붙일 수 있습니다. **DECISION**은 결정 모델이 생성한 주석을 표시합니다. **AGENT**는 AI 에이전트가 생성한 주석을 표시합니다.

!!! warning

    Phoenix에서는 같은 이름의 주석 여러 개를 같은 스팬에 기록할 수 있습니다. 예를 들어 한 스팬에 서로 다른 "correctness" 주석이 5개 있을 수 있습니다. 최종 사용자 피드백을 수집할 때 유용합니다.

    **참고:** "identifier" 값이 다르지 않으면 API는 같은 이름의 스팬 주석을 **덮어씁니다**.

    같은 스팬에서 같은 이름의 주석 여러 개를 추적하려면 각 주석에 서로 다른 "identifier" 값을 포함하세요.

## Phoenix로 주석 보내기

주석을 구성한 뒤 REST API로 Phoenix에 보낼 수 있습니다. 다음과 같이 애플리케이션에서 `/v1/span_annotations`로 주석을 POST하세요.

!!! warning

    이 예제는 **REST API**(`/v1/span_annotations`)를 사용하며, 여기서 `span_id`는 OpenTelemetry 16진수 ID(예: `"67f6740bbe1ddc3f"`)입니다.

    **GraphQL** `createSpanAnnotations` 뮤테이션을 직접 사용한다면 OpenTelemetry 16진수 `span_id`가 아니라 스팬의 GraphQL `id`(Global ID)를 전달하세요.

!!! note

    Phoenix를 셀프 호스팅한다면 아래 코드의 엔드포인트를 `<your phoenix endpoint>/v1/span_annotations?sync=false`로 바꾸세요

=== "Python"

    **현재 span\_id 가져오기**

    현재 계측된 코드에 대한 피드백을 수집하려면 `opentelemetry` SDK로 현재 스팬을 가져올 수 있습니다.

    ```python
    from opentelemetry.trace import format_span_id, get_current_span

    span = get_current_span()
    span_id = format_span_id(span.get_span_context().span_id)
    ```

    span\_id를 사용해 그 스팬과 연결된 주석을 보낼 수 있습니다.

    ```python
    from phoenix.client import Client

    client = Client()
    annotation = client.spans.add_span_annotation(
        annotation_name="user_feedback",
        annotator_kind="HUMAN",
        span_id=span_id,
        label="thumbs-up",
        score=1,
    )
    ```

=== "curl"

    ```powershell
    curl -X 'POST' \
      'http://localhost:6006/v1/span_annotations?sync=false' \
      -H 'accept: application/json' \
      -H 'Content-Type: application/json' \
      -H 'api_key: <your phoenix api key>' \
      -d '{
      "data": [
        {
          "span_id": "67f6740bbe1ddc3f",
          "name": "correctness",
          "annotator_kind": "HUMAN",
          "result": {
            "label": "correct",
            "score": 0.85,
            "explanation": "The response answered the question I asked"
          },
          "metadata": {
            "model": "gpt-4",
            "threshold_ms": 500,
            "confidence": "high"
          }
        }
      ]
    }'
    ```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 각 스팬에서 피드백을 주석으로 봅니다.
- [주석 개념](../../concepts-tracing/annotations-concepts.md): 주석자 종류, 출처, 주석 설정을 다룹니다.
