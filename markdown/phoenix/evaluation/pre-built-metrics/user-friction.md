<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/user-friction | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 사용자 마찰

사용자가 어시스턴트의 이전 동작에 대해 마찰을 표현하는 경우를 감지합니다.

## 개요

**사용자 마찰** 평가자는 최신 사용자 메시지가 어시스턴트의 이전 동작에 대한
마찰을 표현하는지 분류합니다. 정정, 실패한 응답 이후의 재시도, 불만,
요청하지 않았거나 설명되지 않은 작업에 대한 이의 제기를
감지합니다.

대화형 어시스턴트를 모니터링하고, 검토할 가치가 있는 턴을 식별하고,
제품 변경으로 표현된 사용자 마찰이 줄어드는지 측정하는 데 사용하세요.

!!! info

    `no_friction`은 마찰이 표현되지 않았음을 뜻합니다. 사용자가 만족했다는 증거는
    아닙니다. 사용자는 이유를 말하지 않고 대화를 그만두는 경우가 많습니다.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 스팬에 이전 대화와 최신 사용자 메시지가 있을 때 적용합니다. |
| **트레이스** | 예 | 각 트레이스가 하나의 대화 턴을 나타낼 때 유용합니다. |
| **세션** | 예 | 이전 세션 기록을 사용해 첫 번째 이후의 각 사용자 턴을 평가합니다. |

**관련 스팬 종류:** 멀티턴 대화 기록을 보존하는
AGENT, CHAIN, LLM 스팬.

## 입력 요구 사항

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `conversation` | `string` | 대상 사용자 메시지 이전의 사람이 읽을 수 있는 대화. |
| `user_message` / `userMessage` | `string` | 분류할 최신 사용자 메시지. |

대상 메시지를 `conversation`과 분리하세요. 재시도와 정정을 일반적인 후속 질문과
구분할 수 있을 만큼 충분한 이전 기록을 포함하세요. 평가하기 전에 도구 활동은
간결하게 렌더링하고 사람이 작성하지 않은 페이로드는 제거하세요.

## 출력 해석

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"friction"` 또는 `"no_friction"` | 분류 결과 |
| `score` | `1.0` 또는 `0.0` | `1.0`은 마찰이 표현되었음을 뜻합니다 |
| `explanation` | `string` | 심사자의 추론. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"minimize"` | 집계 점수가 낮을수록 좋습니다 |

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import UserFrictionEvaluator

    evaluator = UserFrictionEvaluator(
        llm=LLM(provider="openai", model="gpt-6-luna"),
        temperature=0.0,
    )

    scores = evaluator.evaluate({
        "conversation": (
            "User: Show orders from this week.\n"
            "Assistant: Here are last month's orders."
        ),
        "user_message": "No, I asked for this week.",
    })

    print(scores[0])
    # Score(name='user_friction', score=1.0, label='friction', ...)
    ```

## 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import UserFrictionEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = UserFrictionEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = evaluator.evaluate({
        "conversation": (
            "User: Show orders from this week.\n"
            "Assistant: Here are last month's orders."
        ),
        "user_message": "No, I asked for this week.",
    })
    print(scores[0])
    ```

## 입력 매핑 사용하기

트레이스나 데이터셋의 필드를 평가자의 두 필드 규약에 매핑합니다.
대화는 대상 사용자 메시지 바로 앞에서 끝나야 합니다.

```python
input_mapping = {
    "conversation": lambda row: render_messages(row["messages"][:-1]),
    "user_message": lambda row: row["messages"][-1]["content"],
}

scores = evaluator.evaluate(dataset_row, input_mapping)
```

추가 매핑 옵션은
[입력 매핑](https://arize.com/docs/phoenix/evaluation/concepts-evals/input-mapping)을 참고하세요.

## 프롬프트 보기와 수정하기

기본 프롬프트는
[분류 평가자 설정](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/USER_FRICTION_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 관리합니다.
애플리케이션에 도메인별 대화 관례가 있으면 프롬프트를 조정하세요.

```typescript
import {
  createUserFrictionEvaluator,
} from "@arizeai/phoenix-evals";

const evaluator = createUserFrictionEvaluator({
  model,
  promptTemplate: `Conversation: {{conversation}}
Latest user message: {{userMessage}}
Does the latest message express friction?`,
  choices: { friction: 1, no_friction: 0 },
});
```

## 설정

모델과 제공자 옵션은
[LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

## Phoenix와 함께 사용하기

- [Phoenix 트레이스 평가하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)
- [LLM 평가 기록하기](../../tracing/how-to-tracing/feedback-and-annotations/llm-evaluations.md)
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md)

## 벤치마크

`gpt-4o-mini`를 사용한 40개 예제의 공개 합성 벤치마크에서 기본 프롬프트는
정확도 0.97, 매크로 정밀도 0.98, 매크로 재현율 0.97, 매크로 F1 0.97을
달성합니다. 범주로 나뉜 예제 집합은
[user_friction.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/user_friction.eval.ts)를
참고하세요.

## API 레퍼런스

- **Python:** [UserFrictionEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript:** [createUserFrictionEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
