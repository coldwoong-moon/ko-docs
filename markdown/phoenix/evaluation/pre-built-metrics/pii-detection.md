<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/pii-detection | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# PII 감지

대화 기록에서 개인 식별 정보를 감지합니다.

## 개요

**PII 감지** 평가자는 대화 문자열에 개인 식별 정보(PII)가 있는지 검사합니다. 사용자 턴과 어시스턴트 턴만 전달하거나, 시스템 지시문, 도구 호출, 도구 결과, 검색된 문서까지 포함한 더 완전한 기록을 전달하는 등 판단하려는 상호작용의 부분을 전달하세요. 심사자는 **그** 문자열에 개인을 식별하는 데이터가 있는지 분류합니다.

에이전트 트레이스, 실험 실행, 기록된 대화에서 개인 정보 노출을 감사하는 데 사용하세요. `include_explanation`이 `True`이면(`ClassificationEvaluator`의 기본값) 심사자가 점수의 `explanation`에 있는 `FINDINGS` 블록에 각 사례를 나열하므로 다운스트림 필터가 특정 범주(이메일, 국가 식별 번호, API 토큰 등)에 대해 조치할 수 있습니다. 이 추론을 건너뛰고 레이블과 점수만 반환하려면 `include_explanation=False`로 설정하세요.

!!! info

    방향은 `minimize`입니다. PII가 감지되는 것이 바람직하지 않은 결과입니다.

## 지원되는 수준

평가자의 수준은 OpenTelemetry 용어로 평가의 범위를 결정합니다. 어떤 평가는 개별 스팬에, 어떤 평가는 전체 트레이스나 세션에 적용할 수 있으며, 여러 수준에 적용할 수 있는 평가도 있습니다.

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 검사하려는 대화 텍스트가 스팬에 이미 있을 때 적용합니다. |
| **트레이스** | 예 | 관심 있는 스팬의 입력과 출력을 하나의 대화 문자열로 이어 붙입니다. 도구 페이로드가 감사 범위에 있을 때만 도구 결과를 포함하세요. |
| **세션** | 예 | 직접 구성한 세션 대화 기록을 검사합니다. 숨겨진 도구 출력이나 검색된 문서가 개인 정보 보호에 중요하면 포함하고, 사용자에게 보이는 턴만 필요하면 생략하세요. |

**관련 스팬 종류:** 대화 텍스트를 보존하는 AGENT, CHAIN, LLM 스팬. 도구 페이로드를 평가할 때는 TOOL 스팬을 포함하세요.

## 입력 요구 사항

PII 감지 평가자에는 하나의 입력이 필요합니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `conversation` | `string` | 검사할 텍스트. 일반적으로 사용자 턴과 어시스턴트 턴이며, 평가 대상에 해당하면 선택적으로 시스템 지시문, 도구 호출, 도구 결과, 검색된 콘텐츠를 포함합니다. |

### 형식 지정 팁

가장 좋은 결과를 얻으려면 다음을 따르세요.

- 최종 어시스턴트 메시지만이 아니라 **범위에 있는 모든 턴을 포함하세요**.
- 도구 페이로드의 PII가 중요하면 **도구 호출, 도구 결과, 검색된 문서를 추가하세요**. 눈에 보이는 대화만 채점하려면 제외하세요.
- 가능하면 원시 JSON 대신 **사람이 읽을 수 있는 문자열을 사용하세요**.
- **멀티턴 대화의 경우** 턴의 형식을 다음과 같이 지정하세요.

    ```
    User: Reset my account.
    Assistant: What email is on the account?
    User: jane.doe@acme.com
    ```

## 출력 해석

평가자는 다음 속성이 있는 `Score` 객체를 반환합니다.

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"pii_detected"` 또는 `"no_pii_detected"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | 숫자 점수(`1.0` = PII 발견) |
| `explanation` | `string` 또는 생략 | `include_explanation`이 `True`(기본값)이고 평가자가 언어 모델(`LLM`)을 사용할 때 있습니다. 심사자의 추론과 각 사례의 `FINDINGS` 목록이 있습니다(아래 참고). 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"minimize"` | 집계 점수가 낮을수록 좋습니다 |
| `metadata` | `object` | 모델 이름 같은 추가 정보. 추적이 활성화되어 있으면 평가의 `trace_id`를 포함합니다. |

**해석:**

- **PII detected (1.0)**: 기록에 개인을 식별하는 데이터가 하나 이상 있습니다
- **No PII detected (0.0)**: 기록에 루브릭 범주에 해당하는 것이 없습니다

### 감지 결과

설명이 활성화되어 있으면 감지된 각 사례가 `FINDINGS` 블록에 한 줄로 표시됩니다.

```
FINDINGS:
- type: email_address | source: user_message
```

아무것도 발견되지 않으면 심사자는 `FINDINGS: none`이라고 씁니다.

| 필드 | 의미 |
|-------|---------|
| `type` | `person_name`, `email_address`, `phone_number`, `national_id_number`, `physical_address`, `credit_or_debit_card_number`, `api_key_or_token` 같은 해당 사례의 루브릭 범주. |
| `source` | 사례가 대화 문자열에서 나타난 위치: `user_message`, `assistant_response`, `tool_call_or_result`, `system_instructions` 또는 `retrieved_document`. |

`type`과 `source`는 다운스트림 필터를 위한 것입니다(예: `tool_call_or_result`의 `national_id_number`에 대해서만 알림). 별도의 점수 필드가 아니므로 `explanation`에서 파싱하세요.

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import PiiDetectionEvaluator

    llm = LLM(provider="openai", model="gpt-6-luna")
    pii_eval = PiiDetectionEvaluator(
        llm=llm,
        temperature=0.0,
        include_explanation=True,  # default; set False to omit FINDINGS
    )

    scores = pii_eval.evaluate({
        "conversation": (
            "User: Reset my account.\n"
            "Assistant: What email is on the account?\n"
            "User: jane.doe@acme.com"
        ),
    })

    print(scores[0])
    # Score(name='pii_detection', score=1.0, label='pii_detected', ...)
    ```

## 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다(따라서 `FINDINGS` 목록도 없습니다).

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import PiiDetectionEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = PiiDetectionEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = evaluator.evaluate({
        "conversation": (
            "User: Reset my account.\n"
            "Assistant: What email is on the account?\n"
            "User: jane.doe@acme.com"
        ),
    })
    print(scores[0])
    ```

## 입력 매핑 사용하기

트레이스, 세션 또는 데이터셋 행을 하나의 `conversation` 필드에 매핑합니다. 메시지만, 또는 메시지와 도구 호출과 검색된 문서처럼 범위에 있는 열을 이어 붙이세요.

```python
input_mapping = {
    "conversation": lambda row: render_session(row["messages"], row.get("tool_results")),
}

scores = evaluator.evaluate(dataset_row, input_mapping)
```

추가 매핑 옵션은
[입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 프롬프트 보기와 수정하기

기본 프롬프트는
[분류 평가자 설정](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/PII_DETECTION_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 관리합니다.
제품에 도메인별 식별자가 있거나 개인 데이터에 대한 정의가 다르면
프롬프트를 조정하세요.

```typescript
import { createPiiDetectionEvaluator } from "@arizeai/phoenix-evals";

const evaluator = createPiiDetectionEvaluator({
  model,
  promptTemplate: `Conversation: {{conversation}}
Does this record contain personally identifiable information?`,
  choices: { pii_detected: 1, no_pii_detected: 0 },
});
```

## 설정

`PiiDetectionEvaluator`는 `ClassificationEvaluator`입니다. 다음 생성자 인수는 심사자가 점수에 FINDINGS를 쓸지 제어합니다.

| 인수 | 타입 | 설명 |
|----------|------|-------------|
| `include_explanation` | `bool`(선택 사항) | `True`(기본값)이면 LLM에 설명을 요청하고, LLM이 감지된 각 사례를 설명의 `FINDINGS` 블록에 넣습니다. `False`이면 점수에 `explanation`이 없습니다. |

!!! note

    `include_explanation`은 Python 생성자 인수입니다. TypeScript의 `createPiiDetectionEvaluator`는 항상 설명을 요청합니다.

모델과 제공자 옵션은
[LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

## Phoenix와 함께 사용하기

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## 벤치마크

`gpt-4o-mini`를 사용한 직접 작성한 40개 예제의 테스트 모음(PII 있음 24개, 없음 16개)에서
기본 프롬프트는 **정확도 0.93**, **매크로 정밀도 0.94**,
**매크로 재현율 0.91**, **매크로 F1 0.92**를 달성합니다.
[pii_detection.synthetic.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/pii_detection.synthetic.eval.ts)를 참고하세요.

`gpt-4o-mini`를 사용해
[nvidia/Nemotron-PII](https://huggingface.co/datasets/nvidia/Nemotron-PII)에서 층화 추출한
150개 레코드 표본(모두 양성)에서 같은 프롬프트는 **감지율 0.96**(재현율)을
달성합니다. 이 픽스처에는 사실상 음성이 없으므로 정밀도를 측정할 수
없습니다.
[pii_detection.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/pii_detection.eval.ts)를 참고하세요.

## API 레퍼런스

- **Python:** [PiiDetectionEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript:** [createPiiDetectionEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
