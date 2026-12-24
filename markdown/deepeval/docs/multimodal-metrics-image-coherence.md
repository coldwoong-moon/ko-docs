<!-- 원문: https://deepeval.com/docs/multimodal-metrics-image-coherence | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 일관성

`Single-turn`

이미지 일관성 지표는 **이미지가 함께 제시된 텍스트와 일관되게 부합하는지** 평가하며, 시각적 콘텐츠가 텍스트의 서술을 얼마나 효과적으로 보완하고 향상시키는지 봅니다. `deepeval`의 이미지 일관성 지표는 스스로 설명하는 MLLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    이미지 일관성은 검색하거나 생성한 이미지가 텍스트와 함께 들어 있는 MLLM 응답을 평가합니다.

## 필수 인수

`ImageCoherence`를 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

`input`과 `actual_output`은 지표 계산에 사용되지 않을 수도 있지만 `LLMTestCase`를 만드는 데 필요합니다(따라서 모든 지표에 필요합니다). 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MLLMImage
    from deepeval.metrics import ImageCoherenceMetric
    from deepeval import evaluate

    metric = ImageCoherenceMetric(
        threshold=0.7,
        include_reason=True,
    )
    m_test_case = LLMTestCase(
        input=f"Provide step-by-step instructions on how to fold a paper airplane.",
        actual_output=f"""
            1. Take the sheet of paper and fold it lengthwise:
            {MLLMImage(url="./paper_plane_1", local=True)}
            2. Unfold the paper. Fold the top left and right corners towards the center.
            {MLLMImage(url="./paper_plane_2", local=True)}
            ...
        """
    )

    evaluate(test_cases=[m_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase, MLLMImage } from "deepeval/test-case";
    import { ImageCoherenceMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const metric = new ImageCoherenceMetric({
      threshold: 0.7,
    });
    const mTestCase = new LLMTestCase({
      input: "Provide step-by-step instructions on how to fold a paper airplane.",
      actualOutput: `
            1. Take the sheet of paper and fold it lengthwise:
            ${new MLLMImage({ url: "./paper_plane_1", local: true })}
            2. Unfold the paper. Fold the top left and right corners towards the center.
            ${new MLLMImage({ url: "./paper_plane_2", local: true })}
            ...
        `,
    });

    await evaluate([mTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ImageCoherence`를 만들 때 선택적 매개변수가 **6개** 있습니다.

=== "TypeScript"

    `ImageCoherence`를 만들 때 선택적 매개변수가 **5개** 있습니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `max_context_size`: [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 각 컨텍스트의 최대 문자 수를 나타내는 숫자입니다. 기본값은 `None`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로

단일 테스트 케이스에 `ImageCoherenceMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

`ImageCoherence` 점수는 다음과 같이 계산합니다.

1. **개별 이미지 일관성**: 각 이미지의 일관성 점수는 이미지 바로 위와 아래의 텍스트를 바탕으로 하며, 문자 수 단위의 `max_context_size`로 제한됩니다. `max_context_size`를 제공하지 않으면 사용 가능한 모든 텍스트를 사용합니다. 방정식은 다음과 같이 나타낼 수 있습니다.

$$C_i = f(\text{Context}_{\text{above}}, \text{Context}_{\text{below}}, \text{Image}_i)$$

2. **최종 점수**: 전체 `ImageCoherence` 점수는 각 이미지의 개별 이미지 일관성 점수를 모두 평균한 값입니다.

$$O = \frac{\sum_{i=1}^n C_i}{n}$$

## 자주 묻는 질문

??? question "이미지 일관성과 이미지 유용성의 차이는 무엇인가요?"
    `ImageCoherence`는 *부합* 정도, 즉 이미지가 주변 텍스트와 어울리고 자연스럽게 이어지는지를 측정하고, [`ImageHelpfulness`](multimodal-metrics-image-helpfulness.md)는 *유용성* 을 측정합니다. 이미지는 일관되면서도 별다른 가치를 더하지 않을 수 있으므로 둘을 함께 추적하세요.

??? question "일관성 검사에서 정확히 무엇이 부합하는지를 보나요?"
    이미지와 함께 제시된 텍스트입니다. 시각 자료가 일관된 대상, 스타일, 맥락으로 서술을 보완하는지 봅니다. 일관된 이미지는 놓인 자리에 원래 속한 것처럼 보입니다.

??? question "이미지가 여러 개일 때 점수는 어떻게 계산하나요?"
    각 `MLLMImage`는 바로 위와 아래의 텍스트로 점수를 매기며, 최종 점수는 **평균** (`O = (ΣC_i) / n`)입니다. 이미지마다 주변 텍스트에 상한을 두려면 `max_context_size`를 사용하세요.

??? question "이미지 일관성 점수가 낮은 일반적인 원인은 무엇인가요?"
    맥락과 충돌하는 이미지입니다. 단계마다 일관되지 않은 그림 스타일, 인접한 텍스트와 다른 것을 묘사하는 시각 자료, 어울리지 않는 곳에 놓인 이미지가 그 예입니다. 어느 이미지가 흐름을 깼는지 보려면 `metric.reason`을 확인하세요.
