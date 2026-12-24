<!-- 원문: https://deepeval.com/docs/multimodal-metrics-image-helpfulness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 유용성

`Single-turn` `Custom`

이미지 유용성 지표는 이미지가 추가 통찰을 제공하거나, 복잡한 아이디어를 명확히 하거나, 텍스트의 세부 내용을 뒷받침하는 등 **사용자가 텍스트를 이해하는 데** 얼마나 효과적으로 기여하는지 평가합니다. `deepeval`의 이미지 유용성 지표는 스스로 설명하는 MLLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    이미지 유용성은 검색하거나 생성한 이미지가 텍스트와 함께 들어 있는 MLLM 응답을 평가합니다.

## 필수 인수

`ImageHelpfulness`를 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`

!!! note "Note"
    `LLMTestCase`의 `actual_output`은 문자열과 `Image` 객체의 리스트라는 점을 기억하세요. 실제 출력에 이미지가 여러 개 제공되면 최종 점수는 각 이미지의 유용성 점수의 평균입니다.

`input`과 `actual_output`은 지표 계산에 사용되지 않을 수도 있지만 `LLMTestCase`를 만드는 데 필요합니다(따라서 모든 지표에 필요합니다). 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MLLMImage
    from deepeval.metrics import ImageHelpfulnessMetric
    from deepeval import evaluate

    metric = ImageHelpfulnessMetric(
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
    import { ImageHelpfulnessMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const metric = new ImageHelpfulnessMetric({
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

    `ImageHelpfulnessMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

=== "TypeScript"

    `ImageHelpfulnessMetric`을 만들 때 선택적 매개변수는 **5개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `max_context_size`: [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 각 컨텍스트의 최대 문자 수를 나타내는 숫자입니다. 기본값은 `None`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로

단일 테스트 케이스에 `ImageHelpfulnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

`ImageHelpfulness` 점수는 다음과 같이 계산합니다.

1. **개별 이미지 유용성**: 각 이미지의 유용성 점수는 이미지 바로 위와 아래의 텍스트를 바탕으로 하며, 문자 수 단위의 `max_context_size`로 제한됩니다. `max_context_size`를 제공하지 않으면 사용 가능한 모든 텍스트를 사용합니다. 방정식은 다음과 같이 나타낼 수 있습니다.

$$H_i = f(\text{Context}_{\text{above}}, \text{Context}_{\text{below}}, \text{Image}_i)$$

2. **최종 점수**: 전체 `ImageHelpfulness` 점수는 각 이미지의 개별 이미지 유용성 점수를 모두 평균한 값입니다.

$$O = \frac{\sum_{i=1}^n H_i}{n}$$

## 자주 묻는 질문

??? question "생성한 이미지가 실제로 답변에 가치를 더하고 있나요?"
    그것이 바로 `ImageHelpfulness`가 측정하는 것입니다. 각 이미지가 장식적이거나 중복되는지, 아니면 이해를 돕는지(통찰을 더하거나, 명확히 하거나, 텍스트를 뒷받침하는지) 봅니다. 이미지별 판정은 `metric.reason`을 읽어 보세요.

??? question "이미지 유용성은 이미지 일관성 및 이미지 참조와 어떻게 다른가요?"
    유용성은 *쓸모* (이미지가 이해를 높이는가?), [`ImageCoherence`](multimodal-metrics-image-coherence.md)는 *부합* (서술과 어울리는가?), [`ImageReference`](multimodal-metrics-image-reference.md)는 *근거* (텍스트가 이미지를 언급하는가?)입니다. 이미지는 일관되면서도 가치를 더하지 않을 수 있습니다.

??? question "응답에 여러 이미지가 섞여 있으면 점수를 어떻게 매기나요?"
    각 `MLLMImage`는 바로 위와 아래의 텍스트로 점수를 매기며, 최종 점수는 **평균** (`O = (ΣH_i) / n`)입니다. 각 판정에 들어가는 주변 텍스트의 양을 제한하려면 `max_context_size`를 사용하세요.

??? question "이미지 유용성 점수가 낮으면 무엇을 알 수 있나요?"
    모델이 이해를 돕지 않는 이미지를 넣고 있다는 뜻입니다. 흔한 스톡 이미지 같은 시각 자료, 텍스트의 반복, 단계와 느슨하게만 관련된 이미지가 그 예입니다. 일관되고 언급되었을 수는 있지만 *유용하지* 않을 뿐입니다.
