<!-- 원문: https://docs.langchain.com/langsmith/feedback-data-format | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 피드백 데이터 형식

!!! note

    이 내용을 살펴보기 전에 다음을 읽어 두면 도움이 됩니다.

    * [추적과 피드백에 대한 개념 안내](observability-concepts.md)

**피드백**은 특정 트레이스나 중간 실행(스팬)에 대한 평가의 기준과 점수를 LangSmith가 저장하는 방식입니다. 피드백은 다음과 같이 다양한 방법으로 만들어질 수 있습니다.

1. LLM 애플리케이션에서 [트레이스와 함께 전송](attach-user-feedback.md)
2. 사용자가 앱에서 [인라인](annotate-traces-inline.md)으로 또는 [주석 대기열](annotation-queues.md)에서 생성
3. [오프라인 평가](evaluate-llm-application.md) 중에 자동 평가자가 생성
4. [온라인 평가자](online-evaluations-llm-as-judge.md)가 생성

피드백은 다음 필드를 가진 단순한 형식으로 저장됩니다.

| 필드 이름 | 타입 | 설명 |
| --- | --- | --- |
| `id` | UUID | 레코드 자체의 고유 식별자 |
| `created_at` | datetime | 레코드가 만들어진 타임스탬프 |
| `modified_at` | datetime | 레코드가 마지막으로 수정된 타임스탬프 |
| `session_id` | UUID | 실행의 에이전트 환경의 `tracer_session_id` 또는 실험 ID. 실행에 대한 피드백을 만들 때 필수입니다. |
| `run_id` | UUID | 세션 안에서 특정 실행의 고유 식별자 |
| `start_time` | datetime | 피드백 대상 실행의 시작 시각. 선택 사항이지만 제공하면 LangSmith가 피드백을 더 빨리 처리할 수 있습니다. |
| `key` | string | 피드백의 기준을 설명하는 키. 예: `'correctness'` |
| `score` | number | 피드백 키와 연결된 수치 점수 |
| `value` | string | 점수와 연결된 값을 저장하기 위해 예약됨. 범주형 피드백에 유용합니다. |
| `comment` | string | 레코드와 연결된 의견이나 주석. 부여한 점수의 근거가 될 수 있습니다. |
| `correction` | object | 수정 세부 사항이 있으면 저장하기 위해 예약됨 |
| `feedback_source` | object | 피드백 출처에 대한 정보를 담은 객체 |
| `feedback_source.type` | string | 피드백이 나온 출처의 유형. 예: `'api'`, `'app'`, `'evaluator'` |
| `feedback_source.metadata` | object | 현재는 추가 메타데이터를 위해 예약됨 |
| `feedback_source.user_id` | UUID | 피드백을 제공한 사용자의 고유 식별자

다음은 위 형식의 피드백 레코드를 JSON으로 표현한 예입니다.

```json
{
  "created_at": "2024-05-05T23:23:11.077838",
  "modified_at": "2024-05-05T23:23:11.232962",
  "session_id": "c919298b-0af2-4517-97a2-0f98ed4a48f8",
  "run_id": "e26174e5-2190-4566-b970-7c3d9a621baa",
  "key": "correctness",
  "score": 1.0,
  "value": null,
  "comment": "I gave this score because the answer was correct.",
  "correction": null,
  "id": "62104630-c7f5-41dc-8ee2-0acee5c14224",
  "feedback_source": {
    "type": "app",
    "metadata": null,
    "user_id": "ad52b092-1346-42f4-a934-6e5521562fab"
  }
}
```
