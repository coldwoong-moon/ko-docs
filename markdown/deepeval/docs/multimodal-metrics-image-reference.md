<!-- 원문: https://deepeval.com/docs/multimodal-metrics-image-reference | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 참조

`Single-turn` `Custom`

이미지 참조 지표는 함께 제시된 텍스트가 이미지를 얼마나 정확하게 **언급하거나 설명하는지** 평가합니다. `deepeval`의 이미지 참조 지표는 MLLM-Eval 안에서 스스로 설명합니다. 즉, 부여한 점수에 대한 근거를 제공합니다.

!!! info "Info"
    이미지 참조는 검색하거나 생성한 이미지가 텍스트와 함께 들어 있는 MLLM 응답을 평가합니다.

## 필수 인수

`ImageReference`를 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

!!! note "Note"
    `LLMTestCase`의 `actual_output`은 문자열과 `Image` 객체의 리스트라는 점을 기억하세요. 실제 출력에 이미지가 여러 개 제공되면 최종 점수는 각 이미지의 참조 점수의 평균입니다.

`input`과 `actual_output`은 지표 계산에 사용되지 않을 수도 있지만 `LLMTestCase`를 만드는 데 필요합니다(따라서 모든 지표에 필요합니다). 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MLLMImage
    from deepeval.metrics import ImageReferenceMetric
    from deepeval import evaluate

    metric = ImageReferenceMetric(
        threshold=0.7,
        include_reason=True,
    )
    m_test_case = LLMTestCase(
        input=f"Provide step-by-step instructions on how to fold a paper airplane.",
        # Replace with your MLLM app output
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
    import { ImageReferenceMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const metric = new ImageReferenceMetric({
      threshold: 0.7,
    });
    const mTestCase = new LLMTestCase({
      input: "Provide step-by-step instructions on how to fold a paper airplane.",
      // Replace with your MLLM app output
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

    `ImageReferenceMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

=== "TypeScript"

    `ImageReferenceMetric`을 만들 때 선택적 매개변수는 **5개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `max_context_size`: [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 각 컨텍스트의 최대 문자 수를 나타내는 숫자입니다. 기본값은 `None`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로

단일 테스트 케이스에 `ImageReferenceMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

`ImageReference` 점수는 다음과 같이 계산합니다.

1. **개별 이미지 참조**: 각 이미지의 참조 점수는 이미지 바로 위와 아래의 텍스트를 바탕으로 하며, 문자 수 단위의 `max_context_size`로 제한됩니다. `max_context_size`를 제공하지 않으면 사용 가능한 모든 텍스트를 사용합니다. 방정식은 다음과 같이 나타낼 수 있습니다.

$$R_i = f(\text{Context}_{\text{above}}, \text{Context}_{\text{below}}, \text{Image}_i)$$

2. **최종 점수**: 전체 `ImageReference` 점수는 각 이미지의 개별 이미지 참조 점수를 모두 평균한 값입니다.

$$O = \frac{\sum_{i=1}^n R_i}{n}$$

## 자주 묻는 질문

??? question "이미지 참조는 이미지 유용성 및 이미지 일관성과 어떻게 다른가요?"
    이미지 참조는 가까운 텍스트가 각 이미지를 *언급하거나 설명하는지* 확인하고, [`ImageHelpfulness`](multimodal-metrics-image-helpfulness.md)는 이해를 돕는 가치를, [`ImageCoherence`](multimodal-metrics-image-coherence.md)는 서술과의 부합을 확인합니다.

??? question "이 지표는 이미지가 여러 개인 출력을 어떻게 처리하나요?"
    각 `MLLMImage`는 바로 위와 아래의 텍스트로 점수를 매기며, 결과는 모든 이미지의 **평균** (`O = (ΣR_i) / n`)입니다. 잘 언급된 이미지 하나가 텍스트에서 전혀 설명하지 않는 다른 이미지를 가릴 수 없습니다.

??? question "최대 컨텍스트 크기는 무엇을 제어하나요?"
    각 이미지의 위와 아래에서 참조 점수에 들어가는 문자 수에 상한을 둡니다. 기본값은 `None`(주변 텍스트 전체)이며, 이미지가 서로 가까이 있으면 낮추세요.

??? question "이미지 참조 점수가 낮으면 보통 무엇을 나타내나요?"
    이미지를 가리키는 주변 텍스트 없이 이미지를 넣은 것입니다. 예를 들어 두 단계 사이에 도표가 있는데 어느 단계에서도 언급하지 않는 경우입니다. 어느 이미지에 근거 텍스트가 없었는지 보려면 `metric.reason`을 살펴보세요.
