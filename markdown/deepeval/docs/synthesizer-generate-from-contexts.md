<!-- 원문: https://deepeval.com/docs/synthesizer-generate-from-contexts | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨텍스트에서 골든 생성하기

이미 준비된 컨텍스트가 있다면 문서 처리를 건너뛸 수 있습니다. 이 컨텍스트를 `deepeval`의 `Synthesizer`에 제공하기만 하면 문서를 처리하지 않고 바로 골든을 생성합니다.

  ![왼쪽의 색으로 구분된 세 컨텍스트가 각각 오른쪽에 입력과 예상 출력이 있는 합성 골든을 생성함](../../../deepeval/media/diagrams/in-house/datasets/goldens-from-contexts.svg)

!!! tip "Tip"
    **이미 임베딩된 지식 베이스가 있는 경우** 특히 유용합니다. 예를 들어 문서를 파싱해 벡터 데이터베이스에 저장해 두었다면 텍스트 청크 검색을 직접 처리할 수 있습니다.

## 골든 생성하기

문서에서 단일 턴 또는 멀티턴 합성 골든을 생성하려면 컨텍스트 목록을 제공하기만 하면 됩니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_contexts(
        # Provide a list of context for synthetic data generation
        contexts=[
            ["The Earth revolves around the Sun.", "Planets are celestial bodies."],
            ["Water freezes at 0 degrees Celsius.", "The chemical formula for water is H2O."],
        ]
    )
    ```

    `generate_goldens_from_contexts` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

    - `contexts`: 컨텍스트의 리스트입니다. 각 컨텍스트는 그 자체가 문자열의 리스트이며, 공통된 주제나 분야를 공유하는 것이 이상적입니다.
    - [선택 사항] `include_expected_output`: `True`로 설정하면 각 합성 `Golden`에 대해 `expected_output`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `max_goldens_per_context`: 컨텍스트마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `source_files`: 컨텍스트의 출처를 지정하는 문자열 리스트입니다. `source_files`의 길이는 `contexts`의 길이와 **반드시** 같아야 합니다.

    !!! info "알고 계셨나요?"
        `generate_goldens_from_docs()` 메서드는 내부적으로 `generate_goldens_from_contexts()` 메서드를 호출합니다. 둘의 유일한 차이는 `generate_goldens_from_contexts()` 메서드에는 [컨텍스트 구성 단계](synthesizer-generate-from-docs.md#how-does-context-construction-work)가 없고, 대신 제공된 컨텍스트를 생성에 직접 사용한다는 점입니다.

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    conversational_goldens = synthesizer.generate_conversational_goldens_from_contexts(
        # Provide a list of context for synthetic data generation
        contexts=[
            ["The Earth revolves around the Sun.", "Planets are celestial bodies."],
            ["Water freezes at 0 degrees Celsius.", "The chemical formula for water is H2O."],
        ]
    )
    ```

    `generate_conversational_goldens_from_contexts` 메서드를 사용할 때 필수 매개변수는 **1개**, 선택적 매개변수는 **3개**입니다.

    - `contexts`: 컨텍스트의 리스트입니다. 각 컨텍스트는 그 자체가 문자열의 리스트이며, 공통된 주제나 분야를 공유하는 것이 이상적입니다.
    - [선택 사항] `include_expected_outcome`: `True`로 설정하면 각 합성 `ConversationalGolden`에 대해 `expected_outcome`을 추가로 생성하는 불리언입니다. 기본값은 `True`입니다.
    - [선택 사항] `max_goldens_per_context`: 컨텍스트마다 생성할 골든의 최대 수입니다. 기본값은 2입니다.
    - [선택 사항] `source_files`: 컨텍스트의 출처를 지정하는 문자열 리스트입니다. `source_files`의 길이는 `contexts`의 길이와 **반드시** 같아야 합니다.

    !!! info "알고 계셨나요?"
        `generate_conversational_goldens_from_docs()` 메서드는 내부적으로 `generate_conversational_goldens_from_contexts()` 메서드를 호출합니다. 둘의 유일한 차이는 `generate_conversational_goldens_from_contexts()` 메서드에는 [컨텍스트 구성 단계](synthesizer-generate-from-docs.md#how-does-context-construction-work)가 없고, 대신 제공된 컨텍스트를 생성에 직접 사용한다는 점입니다.

<!-- -->

단일 턴 생성은 단일 턴 `Golden`을, 멀티턴 생성은 멀티턴 `ConversationalGolden`을 만들어 낸다는 점을 기억하세요. 골든에 대해 더 알아보려면 [여기를 클릭하세요.](evaluation-datasets.md#what-are-goldens)

## 자주 묻는 질문

??? question "컨텍스트는 어떤 형식이어야 하나요?"
    `contexts`는 컨텍스트의 리스트이며, 각 컨텍스트는 그 자체가 공통된 주제를 공유하는 것이 이상적인 문자열 리스트입니다. 각 컨텍스트는 최대 `max_goldens_per_context`개의 골든을 만들어 냅니다.

??? question "언제 `generate_goldens_from_docs` 대신 이것을 사용해야 하나요?"
    이미 준비된 컨텍스트(예: 임베딩된 지식 베이스)가 있고 청킹을 직접 제어하려면 `generate_goldens_from_contexts`를 사용하세요. [generate_goldens_from_docs](synthesizer-generate-from-docs.md)는 추가 컨텍스트 구성 단계를 거친 뒤 내부적으로 이 메서드를 호출합니다.

??? question "생성된 골든은 제공한 컨텍스트에 근거하나요?"
    네. 제공된 `contexts`는 각 골든을 생성하고 근거를 부여하는 데 직접 사용되며, `include_expected_output`이 활성화되어 있으면 `expected_output`을 만드는 데도 사용됩니다.

??? question "앱을 출시한 뒤에도 컨텍스트에서 생성한 골든이면 충분한가요?"
    첫 평가를 실행하게 해 주지만, 컨텍스트가 예상하는 내용만 다룹니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 누군가 평가를 작성하기도 전에 실패한 운영 추적을 드러내고, 실패 모드로 묶고, 다음 평가에 쓸 골든으로 바꿉니다.
