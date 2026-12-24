<!-- 원문: https://docs.langchain.com/langsmith/run-data-format | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행(스팬) 데이터 형식

LangSmith는 각 [실행](observability-concepts.md)을 구조화된 레코드로 저장합니다. 이 형식을 이해하면 트레이스를 내보내거나, API를 쿼리하거나, 통합을 만들 때 유용합니다.

| 필드 이름 | 타입 | 설명 |
| ----------------------------- | ---------------- | ------------------------------ |
| **`id`** | UUID | 스팬의 고유 식별자. |
| **`name`** | string | 실행과 연결된 이름. |
| **`inputs`** | object | 실행에 제공된 입력의 맵. `run_type='llm'`인 실행에서는 일반적으로 모델로 보낸 메시지 객체의 `messages` 배열이 들어 있습니다. |
| **`run_type`** | string | [실행의 유형](#run-types). 예: `'llm'`, `'chain'`, `'tool'`. |
| **`start_time`** | datetime | 실행의 시작 시각. |
| **`end_time`** | datetime | 실행의 종료 시각. |
| **`extra`** | object | 실행의 추가 정보. |
| **`error`** | string | 실행에 오류가 발생한 경우의 오류 메시지. |
| **`outputs`** | object | 실행이 생성한 출력의 맵. `run_type='llm'`인 실행에서는 일반적으로 모델이 반환한 메시지 객체의 `messages` 배열이 들어 있습니다. |
| **`events`** | 객체의 배열 | 실행과 연결된 이벤트 객체의 리스트. 스트리밍으로 실행된 경우에 해당합니다. |
| **`tags`** | 문자열의 배열 | 실행과 연결된 태그나 레이블. |
| **`trace_id`** | UUID | 실행이 속한 트레이스의 고유 식별자. 트레이스 루트 실행의 `id` 필드이기도 합니다 |
| **`dotted_order`** | string | 계층적 [정렬 문자열](#what-is-dotted_order). 형식: `<run_start_time>Z<run_uuid>`.`<child_run_start_time>Z<child_run_uuid>`... |
| **`status`** | string | 실행의 현재 상태. 예: `'error'`, `'pending'`, `'success'`, `'cancelled'`, `'interrupted'`. [실행 상태](ls-metadata-parameters.md#run-status-cancelled-and-interrupted)를 참고하세요 |
| **`child_run_ids`** | UUID의 배열 | 모든 자식 실행의 ID 리스트. |
| **`direct_child_run_ids`** | UUID의 배열 | 이 실행의 직계 자식 ID 리스트. |
| **`parent_run_ids`** | UUID의 배열 | 모든 부모 실행의 ID 리스트. |
| **`feedback_stats`** | object | 이 실행의 피드백 통계 집계 |
| **`reference_example_id`** | UUID | 실행과 연결된 참조 예제의 ID. 보통 평가 실행에만 있습니다. |
| **`total_tokens`** | integer | 실행이 처리한 총 토큰 수. |
| **`prompt_tokens`** | integer | 실행의 프롬프트에 있는 토큰 수. |
| **`completion_tokens`** | integer | 실행의 완성에 있는 토큰 수. |
| **`total_cost`** | decimal | 실행 처리와 관련된 총비용. |
| **`prompt_cost`** | decimal | 실행의 프롬프트 부분과 관련된 비용. |
| **`completion_cost`** | decimal | 실행의 완성과 관련된 비용. |
| **`first_token_time`** | datetime | 모델 출력의 첫 토큰이 생성된 시각. `run_type="llm"`이고 스트리밍이 활성화된 실행에만 적용됩니다. |
| **`session_id`** | string | 실행의 세션 식별자. 에이전트 환경의 `tracer_session_id` 또는 실험 ID입니다. |
| **`in_dataset`** | boolean | 실행이 데이터셋에 포함되어 있는지 나타냅니다. |
| **`parent_run_id`** | UUID | 부모 실행의 고유 식별자. |
| `execution_order`(사용 중단) | integer | 트레이스 안에서 이 실행이 실행된 순서. |
| `serialized` | object | 해당하는 경우, 실행을 수행하는 객체의 직렬화된 상태. |
| `manifest_id`(사용 중단) | UUID | 스팬과 연결된 매니페스트의 식별자. |
| `manifest_s3_id` | UUID | 매니페스트의 S3 식별자. |
| `inputs_s3_urls` | object | 입력의 S3 URL. |
| `outputs_s3_urls` | object | 출력의 S3 URL. |
| `price_model_id` | UUID | 실행에 적용된 가격 모델의 식별자. |
| `app_path` | string | 이 실행의 애플리케이션(UI) 경로. |
| `last_queued_at` | datetime | 스팬이 마지막으로 대기열에 들어간 시각. |
| `share_token` | string | 실행 데이터에 대한 접근을 공유하기 위한 토큰. |

다음은 위 형식을 따르는 실행의 JSON 표현 예입니다.

```json
{
  "id": "497f6eca-6276-4993-bfeb-53cbbbba6f08",
  "name": "string",
  "inputs": {},
  "run_type": "llm",
  "start_time": "2024-04-29T00:49:12.090000",
  "end_time": "2024-04-29T00:49:12.459000",
  "extra": {},
  "error": "string",
  "execution_order": 1,
  "serialized": {},
  "outputs": {},
  "parent_run_id": "f8faf8c1-9778-49a4-9004-628cdb0047e5",
  "manifest_id": "82825e8e-31fc-47d5-83ce-cd926068341e",
  "manifest_s3_id": "0454f93b-7eb6-4b9d-a203-f1261e686840",
  "events": [{}],
  "tags": ["foo"],
  "inputs_s3_urls": {},
  "outputs_s3_urls": {},
  "trace_id": "df570c03-5a03-4cea-8df0-c162d05127ac",
  "dotted_order": "20240429T004912090000Z497f6eca-6276-4993-bfeb-53cbbbba6f08",
  "status": "string",
  "child_run_ids": ["497f6eca-6276-4993-bfeb-53cbbbba6f08"],
  "direct_child_run_ids": ["497f6eca-6276-4993-bfeb-53cbbbba6f08"],
  "parent_run_ids": ["f8faf8c1-9778-49a4-9004-628cdb0047e5"],
  "feedback_stats": {
    "correctness": {
      "n": 1,
      "avg": 1.0
    }
  },
  "reference_example_id": "9fb06aaa-105f-4c87-845f-47d62ffd7ee6",
  "total_tokens": 0,
  "prompt_tokens": 0,
  "completion_tokens": 0,
  "total_cost": 0.0,
  "prompt_cost": 0.0,
  "completion_cost": 0.0,
  "price_model_id": "0b5d9575-bec3-4256-b43a-05893b8b8440",
  "first_token_time": null,
  "session_id": "1ffd059c-17ea-40a8-8aef-70fd0307db82",
  "app_path": "string",
  "last_queued_at": null,
  "in_dataset": true,
  "share_token": "d0430ac3-04a1-4e32-a7ea-57776ad22c1c"
}
```

## 실행 유형

`run_type` 필드는 스팬이 나타내는 작업의 종류를 식별합니다. LangSmith는 이를 사용해 트레이스 UI에서 알맞게 렌더링하고 타입별 기능을 활성화합니다.

| 실행 유형 | 설명 |
|----------|-------------|
| `chain` | 단계의 순서 또는 조합. |
| `llm` | 언어 모델 호출. |
| `embedding` | 임베딩 API 호출. (UI에서 `chain` 아이콘으로 표시됩니다.) |
| `prompt` | 모델에 전달하기 전에 입력의 형식을 맞추는 [프롬프트 템플릿](prompt-template-format.md). |
| `tool` | 모델이 호출한 함수나 외부 동작. |
| `retriever` | 관련 문서나 컨텍스트를 가져오는 조회. |
| `parser` | 모델의 원시 출력을 구조화된 형식으로 변환하는 출력 파서. |

[`@traceable`](annotate-code.md#use-traceable-traceable)이나 [`RunTree`](annotate-code.md#use-the-runtree-api)로 계측할 때 [`run_type`](https://reference.langchain.com/python/langsmith/schemas/RunBase/run_type)을 설정합니다.

=== "Python"

    ```python
    from langsmith import traceable

    @traceable(run_type="tool")
    def my_tool(query: str) -> str:
        ...
    ```

일부 실행 유형에는 LangSmith UI에 전용 트레이스 보기가 있습니다.

- [LLM 호출 기록하기](log-llm-trace.md)
- [검색기 트레이스 기록하기](log-retriever-trace.md)

## `dotted_order`란?

실행의 점 표기 순서(dotted order)는 추적 계층 안에서의 위치를 완전히 명시하는, 정렬 가능한 키입니다.

다음 예를 보세요.

```python
import langsmith as ls

@ls.traceable
def grandchild():
    p("grandchild")

@ls.traceable
def child():
    grandchild()

@ls.traceable
def parent():
    child()
```

각 단계에서 ID를 출력하면 다음과 같은 결과를 얻을 수 있습니다.

```python
parent	run_id=0e01bf50-474d-4536-810f-67d3ee7ea3e7	trace_id=0e01bf50-474d-4536-810f-67d3ee7ea3e7  parent_run_id=null	dotted_order=20240919T171648521691Z0e01bf50-474d-4536-810f-67d3ee7ea3e7
child	run_id=a8024e23-5b82-47fd-970e-f6a5ba3f5097	trace_id=0e01bf50-474d-4536-810f-67d3ee7ea3e7  parent_run_id=0e01bf50-474d-4536-810f-67d3ee7ea3e7	dotted_order=20240919T171648521691Z0e01bf50-474d-4536-810f-67d3ee7ea3e7.20240919T171648523407Za8024e23-5b82-47fd-970e-f6a5ba3f5097
grandchild	run_id=0ec6b845-18b9-4aa1-8f1b-6ba3f9fdefd6	trace_id=0e01bf50-474d-4536-810f-67d3ee7ea3e7  parent_run_id=a8024e23-5b82-47fd-970e-f6a5ba3f5097	dotted_order=20240919T171648521691Z0e01bf50-474d-4536-810f-67d3ee7ea3e7.20240919T171648523407Za8024e23-5b82-47fd-970e-f6a5ba3f5097.20240919T171648523563Z0ec6b845-18b9-4aa1-8f1b-6ba3f9fdefd6
```

몇 가지 불변 조건에 주목하세요.

* `id`는 dotted order의 마지막 36자(마지막 `'Z'` 뒤의 접미사)와 같습니다. 예를 들어 손자 실행의 `0ec6b845-18b9-4aa1-8f1b-6ba3f9fdefd6`을 보세요.
* `trace_id`는 dotted order의 첫 번째 UUID와 같습니다(즉, `dotted_order.split('.')[0].split('Z')[1]`)
* `parent_run_id`가 있으면 dotted order의 끝에서 두 번째 UUID입니다. 예를 들어 손자 실행의 `a8024e23-5b82-47fd-970e-f6a5ba3f5097`을 보세요.
* `dotted_order`를 점으로 나누면 각 세그먼트의 형식은 (`<run_start_time>Z<run_id>`)입니다
