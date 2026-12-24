<!-- 원문: https://deepeval.com/docs/multimodal-metrics-text-to-image | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 텍스트-이미지 변환

`Single-turn` `Custom`

텍스트-이미지 변환 지표는 의미적 일관성과 지각적 품질을 바탕으로 합성된 이미지의 품질을 평가하여 **이미지 생성 작업** 의 성능을 평가합니다. `deepeval`의 텍스트-이미지 변환 지표는 스스로 설명하는 MLLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! tip "Tip"
    텍스트-이미지 변환 지표는 평가 모델로 GPT-4v를 사용할 때 **사람의 평가에 필적하는** 점수를 달성합니다. 이 지표는 결함(artifact) 감지에 뛰어납니다.

## 필수 인수

`TextToImageMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

!!! note "Note"
    입력에는 이미지가 정확히 **0개**, 출력에는 이미지가 정확히 **1개** 있어야 합니다.

`input`과 `actual_output`은 지표 계산에 사용되지 않을 수도 있지만 `LLMTestCase`를 만드는 데 필요합니다(따라서 모든 지표에 필요합니다). 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MLLMImage
    from deepeval.metrics import TextToImageMetric
    from deepeval import evaluate

    metric = TextToImageMetric(
        threshold=0.7,
    )
    m_test_case = LLMTestCase(
        input=f"Generate an image of a blue pair of shoes.",
        # Replace with your MLLM app output
        actual_output=f"{MLLMImage(url='https://shoe-images.com/edited-shoes', local=False)}",
    )

    evaluate(test_cases=[m_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase, MLLMImage } from "deepeval/test-case";
    import { TextToImageMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const metric = new TextToImageMetric({
      threshold: 0.7,
    });
    const mTestCase = new LLMTestCase({
      input: "Generate an image of a blue pair of shoes.",
      // Replace with your MLLM app output
      actualOutput: `${new MLLMImage({ url: "https://shoe-images.com/edited-shoes", local: false })}`,
    });

    await evaluate([mTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TextToImageMetric`을 만들 때 선택적 매개변수는 **5개**입니다.

=== "TypeScript"

    `TextToImageMetric`을 만들 때 선택적 매개변수는 **4개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로

단일 테스트 케이스에 `TextToImageMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(m_test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    // ...

    await metric.measure(mTestCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

`TextToImageMetric` 점수는 다음 방정식에 따라 계산합니다.

$$O = \sqrt{\text{min}(\alpha_1, \ldots, \alpha_i) \cdot \text{min}(\beta_1, \ldots, \beta_i)}$$

`TextToImageMetric` 점수는 의미적 일관성(Semantic Consistency, SC)과 지각적 품질(Perceptual Quality, PQ) 하위 점수를 결합하여 합성된 이미지를 종합적으로 평가합니다. 최종 종합 점수는 최소 SC 점수와 최소 PQ 점수를 곱한 값의 제곱근으로 구합니다.

### SC 점수

이 점수는 프롬프트와의 부합 정도, 개념과의 유사성 같은 측면을 평가합니다. 이러한 하위 점수 중 최솟값이 SC 점수를 나타냅니다. SC 평가에서는 입력 조건과 합성된 이미지를 모두 사용합니다.

### PQ 점수

이 점수는 이미지의 자연스러움과 결함의 부재를 평가합니다. 이러한 하위 점수 중 최솟값이 PQ 점수를 나타냅니다. PQ 평가에서는 입력 조건으로 인한 혼동을 막기 위해 합성된 이미지만 사용합니다.

## 자주 묻는 질문

??? question "모델을 평가하는 데 텍스트-이미지 변환과 이미지 편집 중 무엇을 사용해야 하나요?"
    프롬프트만으로 생성할 때(원본 이미지 없음)는 `TextToImageMetric`입니다. 기존 이미지를 변형할 때는 [`ImageEditingMetric`](multimodal-metrics-image-editing.md)을 사용하세요.

??? question "이 지표에서 입력과 출력에는 이미지가 몇 개 있어야 하나요?"
    `input`에는 **이미지 0개**, `actual_output`에는 `MLLMImage`가 정확히 **1개** 입니다. 입력에 원본 이미지가 있다면 대신 이미지 편집이 필요한 것입니다.

??? question "텍스트-이미지 변환 점수가 낮습니다. 프롬프트 부합 문제인가요, 이미지 품질 문제인가요?"
    SC와 PQ 하위 점수를 따로 확인하세요. SC가 낮으면 이미지가 프롬프트와 맞지 않는 것이고, PQ가 낮으면 결함이 있거나 결과가 부자연스러운 것입니다. 어느 쪽이 점수를 끌어내렸는지 보려면 `metric.reason`을 읽어 보세요.

??? question "약한 하위 점수 하나가 종합 점수를 그렇게 크게 떨어뜨리는 이유는 무엇인가요?"
    점수는 `O = sqrt(min(SC) · min(PQ))`로, *최소* SC와 PQ 하위 점수를 곱합니다. 그래서 실패한 측면 하나(예: 잘못 렌더링된 객체 하나)가 의도적으로 전체 결과에 상한을 둡니다.
