<!-- 원문: https://deepeval.com/docs/synthesizer-generate-from-goldens | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 골든에서 골든 생성하기

`deepeval`을 사용하면 문서나 컨텍스트 없이도 **기존 골든 세트에서 합성 골든을 생성**할 수 있습니다. 평가 데이터셋을 빠르게 확장하거나 복잡도를 더하는 데 이상적입니다.

  ![입력과 예상 출력이 있는 기존 골든이 컨텍스트로 축소되고, 이 컨텍스트가 같은 형태의 새 합성 골든을 생성함](../../../deepeval/media/diagrams/in-house/datasets/goldens-from-goldens.svg)

!!! tip "Tip"
    기본적으로 `generate_goldens_from_goldens`는 기존 골든에서 `StylingConfig`를 추출하지만, 정확도와 일관성을 높이려면 [`StylingConfig`를 명시적으로 제공](golden-synthesizer.md#styling-options)하는 것이 좋습니다.

## 골든 생성하기

시작하려면 `Synthesizer` 객체를 정의하고 기존 골든 목록을 전달하기만 하면 됩니다. 단일 턴 골든은 기존 단일 턴 골든에서만 생성할 수 있고, 멀티턴도 마찬가지입니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_goldens(
      goldens=goldens,
      max_goldens_per_golden=2,
      include_expected_output=True,
    )
    ```

    `generate_goldens_from_goldens` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **2개**입니다.

    - `goldens`: 새 골든을 생성하는 바탕이 되는 기존 골든의 리스트입니다.
    - [선택 사항] `max_goldens_per_golden`: 골든마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `include_expected_output`: `True`로 설정하면 각 합성 `Golden`에 대해 `expected_output`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.

    !!! caution "경고"
        기존 골든에 `context`가 있는 경우에**만** 생성된 골든에 `expected_output`이 포함됩니다. 이는 `expected_output`이 사실에 근거하고 환각이 아님을 보장하기 위해서입니다.

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    conversational_goldens = synthesizer.generate_conversational_goldens_from_goldens(
      goldens=goldens,
      max_goldens_per_golden=2,
      include_expected_outcome=True,
    )
    ```

    `generate_conversational_goldens_from_goldens` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **2개**입니다.

    - `goldens`: 새 골든을 생성하는 바탕이 되는 기존 골든의 리스트입니다.
    - [선택 사항] `max_goldens_per_golden`: 골든마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `include_expected_outcome`: `True`로 설정하면 각 합성 `ConversationalGolden`에 대해 `expected_outcome`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.

<!-- -->

!!! info "Info"
    기존 골든에 `context`가 있으면 합성기는 이 컨텍스트를 활용해 합성 골든을 생성하므로 골든이 사실에 근거하게 됩니다. 컨텍스트가 없으면 합성기는 `generate_from_scratch` 메서드를 사용해 제공된 입력을 바탕으로 추가 입력을 만듭니다.

## 자주 묻는 질문

??? question "언제 `generate_goldens_from_goldens`를 사용해야 하나요?"
    이미 시드 골든 세트가 있고 데이터셋을 빠르게 확장하거나 복잡도를 더하고 싶을 때 사용하세요. 문서나 컨텍스트는 필요하지 않습니다. 양은 `max_goldens_per_golden`으로 제어합니다.

??? question "작동하려면 컨텍스트가 필요한가요?"
    아니요. 기존 골든에 `context`가 있으면 그 컨텍스트에 근거해 생성하고, 없으면 기존 `input`을 사용하는 [generate_goldens_from_scratch](synthesizer-generate-from-scratch.md)로 대체합니다. `expected_output`은 시드 골든에 `context`가 있을 때만 생성된다는 점에 유의하세요.

??? question "단일 턴 골든과 멀티턴 골든을 섞을 수 있나요?"
    아니요. 단일 턴 골든은 단일 턴 골든에서만, 멀티턴 `ConversationalGolden`은 멀티턴 골든에서만 생성할 수 있습니다.

??? question "확장의 바탕이 되는 골든은 어디에서 가져와야 하나요?"
    어떤 골든이든 사용할 수 있지만, 가장 좋은 시드는 앱이 실제로 실패한 사례입니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내 골든으로 바꾸고, 이를 `generate_goldens_from_goldens()`로 여러 변형으로 확장할 수 있습니다.
