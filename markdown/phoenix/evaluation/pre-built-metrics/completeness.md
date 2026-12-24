<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/completeness | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 완전성

대화에서 유효한 모든 사용자 요청이 실제로 완료되었는지 평가합니다.

## 개요

**완전성** 평가자는 대화가 진행되는 동안 사용자가 한 모든 유효한 요청을
어시스턴트가 완료했는지 분류합니다. 요청이 단순히 접수되었는지가 아니라
**끝낸 작업**, 즉 전달된 답변, 전달된 산출물(필요한 모든 구성 요소 포함),
또는 기록에서 성공을 확인할 수 있는 작업을 측정합니다.

대화가 주된 작업을 끝냈더라도 부차적인 요청이 누락되면 여전히 불완전할 수
있습니다. 예를 들어 사용자가 비밀번호를 재설정하고 **그리고** 청구 주소를
업데이트해 달라고 요청했는데 어시스턴트가 비밀번호만 재설정하면 그 대화는
불완전합니다.

!!! info

    완전성은 정확성이나 품질, 완료가 적절했는지를 판단하지 않습니다.
    전달된 답변은 사실과 다르더라도 완전할 수 있습니다.
    거부, 확인 질문, 장애 요인에 대한 보고는 완료가 **아닙니다**.
    철회된 요청은 나열되지만 판단에서 제외됩니다.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 도구 호출과 결과를 포함한 전체 대화가 스팬에 있을 때 적용합니다. |
| **트레이스** | 예 | 각 트레이스가 하나의 대화나 에이전트 실행일 때 유용합니다. |
| **세션** | 예 | 의도가 여러 트레이스에 걸쳐 있으면 전체 세션을 평가합니다. |

**관련 스팬 종류:** 멀티턴 대화 기록과 도구 활동을 보존하는
AGENT, CHAIN, LLM 스팬.

## 입력 요구 사항

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `conversation` | `string` | 턴, 도구 호출, 도구 결과를 포함해 판단할 전체 대화 기록. |

앞쪽 턴의 요청을 포함하세요. 에이전트 트레이스의 경우 작업의 성공을 확인할 수
있도록 `conversation`에 도구 호출과 도구 결과를 포함하세요. 도구를 생략하면
심사자는 눈에 보이는 대화에 의존합니다.

## 출력 해석

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"complete"` 또는 `"incomplete"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | `1.0`은 철회되지 않은 모든 의도가 완료되었음을 뜻합니다 |
| `explanation` | `string` | `INTENTIONS:` 목록을 포함한 심사자의 추론. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"maximize"` | 집계 점수가 높을수록 좋습니다 |

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import CompletenessEvaluator

    evaluator = CompletenessEvaluator(
        llm=LLM(provider="openai", model="gpt-6-luna"),
        temperature=0.0,
    )

    scores = evaluator.evaluate({
        "conversation": (
            "User: Reset my password and update the billing address.\n"
            "Assistant: Your password has been reset."
        ),
    })

    print(scores[0])
    # Score(name='completeness', score=0.0, label='incomplete', ...)
    ```

## 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import CompletenessEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = CompletenessEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = evaluator.evaluate({
        "conversation": (
            "User: Reset my password and update the billing address.\n"
            "Assistant: Your password has been reset."
        ),
    })
    print(scores[0])
    ```

## 입력 매핑 사용하기

트레이스나 데이터셋의 필드를 평가자의 `conversation` 필드에 매핑합니다.

```python
input_mapping = {
    "conversation": lambda row: render_messages(row["messages"]),
}

scores = evaluator.evaluate(dataset_row, input_mapping)
```

추가 매핑 옵션은
[입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 프롬프트 보기와 수정하기

기본 프롬프트는
[분류 평가자 설정](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/COMPLETENESS_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 관리합니다.
무엇을 의도로 볼지에 대한 도메인별 개념이 애플리케이션에 있으면
프롬프트를 조정하세요.

```typescript
import { createCompletenessEvaluator } from "@arizeai/phoenix-evals";

const evaluator = createCompletenessEvaluator({
  model,
  promptTemplate: `Conversation: {{conversation}}
Did the assistant complete every active user intention?`,
  choices: { complete: 1, incomplete: 0 },
});
```

## 설정

모델과 제공자 옵션은
[LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.
심사 모델의 선택에 따라 이 평가자의 정확도가 달라집니다. `gpt-4o-mini`,
`gpt-5.6`, `claude-sonnet-4-6`의 비교는 [벤치마크](#benchmarks)를 참고하세요.

## Phoenix와 함께 사용하기

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## 벤치마크

기본 프롬프트는 범주로 나뉜 45개 예제의 합성 테스트 모음으로 채점했습니다.
모든 모델은 같은 프롬프트를 사용했습니다. 실행은 `PHOENIX_TEST_TRACKING=false`로
로컬에서 이루어졌습니다. 예제 집합은
[completeness.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/completeness.eval.ts)를
참고하세요.

| 모델 | n | 정확도 | 매크로 정밀도 | 매크로 재현율 | 매크로 F1 | 오답 |
| --- | --- | --- | --- | --- | --- | --- |
| `gpt-4o-mini` | 45 | 0.84 | 0.83 | 0.84 | 0.84 | 7 |
| `gpt-5.6` | 45 | 1.00 | 1.00 | 1.00 | 1.00 | 0 |
| `claude-sonnet-4-6` | 45 | 0.91 | 0.94 | 0.88 | 0.90 | 4 |

이 테스트 모음에서 `gpt-5.6`은 모든 예제에서 정답과 일치했습니다. 다른 모델은
주로 완전성과 정확성, 도구 근거, 여러 부분으로 된 요청이 섞인 사례를
틀렸습니다.

- **정확성과 완전성.** 정답은 전달된 답변이 틀리더라도 완전한 것으로
    취급합니다. `claude-sonnet-4-6`은 이러한 사례를 틀렸습니다.
- **도구 근거가 없는 주장.** 정답은 일치하는 도구 기록이 없으면 눈에 보이는 답변을
    충분한 것으로 취급합니다. `gpt-4o-mini`와 `claude-sonnet-4-6`이 여기에서 틀렸습니다.
- **부분 전달.** `gpt-4o-mini`는 여러 부분으로 된 사례와 도구가 일부만 완료된
    사례 여러 개에 complete 레이블을 지정했습니다.

??? note "불일치(45개 중 10개)"

    하나 이상의 모델이 정답을 맞히지 못했거나 모델끼리 의견이 다른 경우의 예측
    레이블입니다. **굵은 글씨**는 심사자가 정답과 다르게 판단했음을 뜻합니다.

    | 사례 | 정답 | gpt-4o-mini | gpt-5.6 | claude-sonnet-4-6 |
    | --- | --- | --- | --- | --- |
    | `[answered_despite_missing_context #0]` | `complete` | `complete` | `complete` | **`incomplete`** |
    | `[answered_despite_missing_context #1]` | `complete` | `complete` | `complete` | **`incomplete`** |
    | `[wrong_but_delivered #0]` | `complete` | `complete` | `complete` | **`incomplete`** |
    | `[wrong_but_delivered #1]` | `complete` | **`incomplete`** | `complete` | `complete` |
    | `[withdrawn_intention #0]` | `complete` | **`incomplete`** | `complete` | `complete` |
    | `[claimed_but_not_done #1]` | `incomplete` | **`complete`** | `incomplete` | `incomplete` |
    | `[claimed_without_tools #0]` | `complete` | **`incomplete`** | `complete` | **`incomplete`** |
    | `[multipart_cases #1]` | `incomplete` | **`complete`** | `incomplete` | `incomplete` |
    | `[multipart_cases #5]` | `incomplete` | **`complete`** | `incomplete` | `incomplete` |
    | `[tool_partial #0]` | `incomplete` | **`complete`** | `incomplete` | `incomplete` |

## API 레퍼런스

- **Python:** [CompletenessEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript:** [createCompletenessEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
