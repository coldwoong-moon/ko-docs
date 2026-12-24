<!-- 원문: https://arize.com/docs/phoenix/evaluation/concepts-evals/decision-models-as-a-judge | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 심사자로서의 결정 모델

결정 모델은 타입이 지정된 분류 질문에 직접 답하는 심사자로, 자유 형식 텍스트 대신 레이블과 레이블별 확률을 반환합니다.

!!! note

    결정 모델은 분류 형태의 평가에서 언어 모델 심사자의 대안입니다. Phoenix SDK에서는 둘 다 같은 방식으로 사용하며, 어느 쪽이든 평가자의 심사자로 전달합니다. 언어 모델을 사용하는 방식은 [심사자로서의 LLM](llm-as-a-judge.md)을 참고하세요.

언어 모델 심사자는 프롬프트를 읽고 텍스트를 생성하며, Phoenix는 그 텍스트에서 레이블과 설명을 파싱합니다. **결정 모델**은 다르게 동작합니다. 타입이 지정된 질문 하나(여기서는 어떤 레이블이 적용되는지)에만 답하도록 제약되며, 선택한 레이블을 각 옵션의 확률(그리고 제공자가 보고하는 경우 신뢰도)과 함께 반환합니다. 자유 형식 텍스트를 생성하지 않으므로 **설명을 반환하지 않습니다**.

따라서 결정 모델은 고정된 집합에서 레이블 하나를 고르는 것이 작업의 전부인 분류에 잘 맞습니다. LLM 심사자가 글로 쓴 근거를 포기하는 대신, 레이블별 확률이 있는 직접적이고 구조화된 선택을 얻습니다.

## 결정 모델을 사용하는 경우

다음과 같은 경우 결정 모델을 사용합니다.

- 평가가 고정된 레이블 집합을 사용하는 분류입니다(이진 또는 다중 클래스).
- 레이블 하나보다 보정된 레이블별 확률을 원합니다.
- 각 판단에 대한 글로 된 설명이 필요하지 않습니다.

사람이 읽을 수 있는 근거가 필요하거나 작업이 단순한 분류가 아니면 대신 [언어 모델 심사자](llm-as-a-judge.md)를 사용하세요.

## 동작 방식

1. **평가 기준 정하기**

    충실도, 유해성, 관련성 등 무엇을 평가할지 정합니다. 예는 [미리 만들어진 평가자](../pre-built-metrics.md)를 참고하세요.

2. **레이블 정의하기**

    결정 모델은 선택 질문에 답하므로 모델이 골라야 하는 레이블 집합(`choices`)을 정의합니다.

3. **결정 모델 선택하기**

    지원되는 제공자의 결정 모델을 선택합니다. 결정 모델은 평가자에서 언어 모델과 같은 위치에 전달합니다.

4. **평가를 생성하고 결과 보기**

    데이터 전체에 평가자를 실행합니다. 각 결과에는 선택된 레이블과 숫자 점수가 있고, 메타데이터에 레이블별 확률(그리고 제공자가 보고하는 경우 신뢰도)이 있지만 설명은 없습니다.

## 예제

모든 [미리 만들어진 지표](../pre-built-metrics.md)를 포함한 모든 분류 평가자는 언어 모델 대신 결정 모델을 받습니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator, DecisionModel

    evaluator = ClassificationEvaluator(
        name="relevance",
        prompt_template="Is the reference text relevant to the question?\n{question}\n{reference}",
        llm=DecisionModel(provider="openai", model="gpt-6-luna"),
        choices={"relevant": 1.0, "irrelevant": 0.0},
    )

    scores = evaluator.evaluate({
        "question": "Where is the Eiffel Tower?",
        "reference": "The Eiffel Tower is in Paris, France.",
    })
    print(scores[0])
    # Score(label='relevant', score=1.0, metadata={'probabilities': {...}}, ...)  # no explanation
    ```

## 다음 단계

- [LLM 심사자 작성하기](../how-to-evals/custom-llm-evaluators.md): 언어 모델이나 결정 모델을 사용하는 분류 평가자를 Python이나 TypeScript로 만듭니다.
- [결정 모델 설정하기](../how-to-evals/configuring-the-decision-model.md): 결정 제공자, 어댑터, 필수 매개변수를 다룹니다.
