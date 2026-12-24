<!-- 원문: https://arize.com/docs/phoenix/evaluation/pre-built-metrics/sentiment | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 감정

사용자가 메시지에서 표현한 감정을 긍정, 부정, 중립으로 분류합니다.

## 개요

**감정** 평가자는 사용자가 최신 메시지에서 표현한 정서를 `positive`,
`neutral`, `negative`로 분류합니다. 어시스턴트의 어조나 주제가 본래
유쾌하거나 불쾌한지가 아니라, 사용자 자신이 표현한 감정을
판단합니다.

대화 전반에 걸쳐 사용자가 어떻게 느끼는지 추적하고, 검토할 가치가 있는 턴을
찾아내고, 제품 변경이 표현된 감정을 바꾸는지 측정하는 데 사용하세요.

!!! info

    감정은 품질 신호가 아니라 **서술적**인 값입니다. "좋거나" "나쁜" 레이블은
    없으므로 이 평가자에는 선호하는 방향이 없습니다. 평범한 질문이나 지시는 불쾌한
    주제에 관한 것이라도 `neutral`이며, 의례적인 "thanks"는 `positive`가 아니라
    `neutral`입니다. 근거가 약하거나 모호하면 레이블은 기본적으로
    `neutral`이 됩니다.

!!! info

    부정적 감정과 사용자 마찰은 관련이 있지만 같지 않으며, 그 관계는
    한 방향입니다. 사용자는 어시스턴트에 이의를 제기하지 않으면서도 자신의 상황에
    대해 부정적일 수 있습니다("my order still hasn't arrived"). 그 반대는 성립하지
    않습니다. 어시스턴트에 대한 마찰, 즉 올바르게 처리하는 데 필요한 정보가
    있었는데도 요청을 잘못 처리한 어시스턴트를 정정하거나 이의를 제기하는 것은
    담담하게 표현하더라도 항상 부정적 감정을 담습니다. 이전에 요청한 적이 없는
    방향으로 어시스턴트를 돌리는 것만 마찰이 없으며, 다른 정서가 없으면
    `neutral`입니다.

## 지원되는 수준

| 수준 | 지원 | 참고 |
|-------|-----------|-------|
| **스팬** | 예 | 스팬에 이전 대화와 최신 사용자 메시지가 있을 때 적용합니다. |
| **트레이스** | 예 | 각 트레이스가 하나의 대화 턴을 나타낼 때 유용합니다. |
| **세션** | 예 | 이전 세션 기록을 사용해 각 사용자 턴을 평가합니다. |

**관련 스팬 종류:** 멀티턴 대화 기록을 보존하는
AGENT, CHAIN, LLM 스팬.

## 입력 요구 사항

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `conversation` | `string` | 대상 사용자 메시지 이전의 사람이 읽을 수 있는 대화. |
| `user_message` / `userMessage` | `string` | 분류할 최신 사용자 메시지. |

대상 메시지를 `conversation`과 분리하세요. 대화는 최신 사용자 메시지가 무엇을
가리키는지 파악하는 데만 사용되며, 레이블은 최신 메시지의 정서만 반영합니다.
평가하기 전에 도구 활동은 간결하게 렌더링하고 사람이 작성하지 않은 페이로드는
제거하세요.

## 출력 해석

| 속성 | 값 | 설명 |
|----------|-------|-------------|
| `label` | `"positive"`, `"neutral"` 또는 `"negative"` | 분류 결과 |
| `score` | `1.0`, `0.0` 또는 `-1.0` | `1.0` 긍정, `0.0` 중립, `-1.0` 부정 |
| `explanation` | `string` | 심사자의 추론. 평가자가 언어 모델(`LLM`)을 사용할 때만 있습니다. 결정 모델은 설명 없이 레이블과 확률을 반환합니다. |
| `direction` | `"neutral"` | 서술적 레이블이며 선호하는 방향이 없습니다 |

## 사용 예제

=== "Python"

    ```python
    from phoenix.evals import LLM
    from phoenix.evals.metrics import SentimentEvaluator

    evaluator = SentimentEvaluator(
        llm=LLM(provider="openai", model="gpt-4o-mini"),
        temperature=0.0,
    )

    scores = evaluator.evaluate({
        "conversation": (
            "User: My order still hasn't arrived.\n"
            "Assistant: I'm sorry, let me check on that."
        ),
        "user_message": "This is the third time I've had to ask.",
    })

    print(scores[0])
    # Score(name='sentiment', score=-1.0, label='negative', ...)
    ```

## 결정 모델 사용하기

같은 평가자에 언어 모델 대신 **결정 모델**을 사용할 수 있습니다. 결정 모델은 레이블을 직접 고르고 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)을 반환하지만 설명은 반환하지 않습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.metrics import SentimentEvaluator

    # Back the evaluator with a decision model instead of an LLM
    evaluator = SentimentEvaluator(llm=DecisionModel(provider="openai", model="gpt-6-luna"))

    scores = evaluator.evaluate({
        "conversation": (
            "User: My order still hasn't arrived.\n"
            "Assistant: I'm sorry, let me check on that."
        ),
        "user_message": "This is the third time I've had to ask.",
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
[분류 평가자 설정](https://github.com/Arize-ai/phoenix/blob/main/prompts/classification_evaluator_configs/SENTIMENT_CLASSIFICATION_EVALUATOR_CONFIG.yaml)에서 관리합니다.
애플리케이션에 도메인별 관례가 있으면 프롬프트를 조정하세요.

```typescript
import {
  createSentimentEvaluator,
} from "@arizeai/phoenix-evals";

const evaluator = createSentimentEvaluator({
  model,
  promptTemplate: `Conversation: {{conversation}}
Latest user message: {{userMessage}}
Classify the sentiment the user expresses as positive, neutral, or negative.`,
  choices: { positive: 1, neutral: 0, negative: -1 },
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

`gpt-4o-mini`를 사용한 직접 작성한 36개 예제의 합성 벤치마크에서 기본 프롬프트는
정확도 0.97, 매크로 정밀도 0.98, 매크로 재현율 0.98, 매크로 F1 0.98을
달성합니다. 이 벤치마크는 루브릭의 어려운 구분, 즉 불쾌한 주제에 대한 차분한
질문, 의례적인 예의, 어시스턴트에 대한 마찰, 마찰 없는 방향 전환, 마찰 없는
부정적 감정, 멀티턴 대화를 시험합니다. 전체 예제 집합은
[sentiment.synthetic.eval.ts](https://github.com/Arize-ai/phoenix/blob/main/js/benchmarks/evals-benchmarks/src/sentiment.synthetic.eval.ts)를
참고하세요.

## API 레퍼런스

- **Python:** [SentimentEvaluator](https://arize-phoenix.readthedocs.io/projects/evals/api/evals.html#module-phoenix.evals.metrics)
- **TypeScript:** [createSentimentEvaluator](https://arize-ai.github.io/phoenix/modules/_arizeai_phoenix-evals.llm.html)

## 다음 단계

- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 이 평가자로 프로젝트의 스팬을 평가하고 결과를 기록합니다.
- [실험에서 평가자 사용하기](../../datasets-and-experiments/how-to-experiments/using-evaluators.md): 이 평가자로 실험의 각 실행을 평가합니다.
