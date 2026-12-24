<!-- 원문: https://deepeval.com/docs/synthesizer-generate-from-scratch | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 처음부터 골든 생성하기

문서나 컨텍스트 없이 **처음부터 합성 골든**을 생성할 수도 있습니다.

  ![시나리오, 작업, 입력 형식 상자가 화살표를 따라 합성 골든 입력 세 개로 이어지며, 문서나 컨텍스트는 사용하지 않음](../../../deepeval/media/diagrams/in-house/datasets/goldens-from-scratch.svg)

!!! info "Info"
    이 접근 방식은 LLM 애플리케이션이 **RAG에 의존하지 않거나**, **기존 지식 베이스를 넘어서는 쿼리로 LLM을 테스트**하려는 경우에 특히 유용합니다.

## 골든 생성하기

근거로 삼을 컨텍스트가 없으므로, `deepeval`의 `Synthesizer`가 어떤 유형의 골든을 생성해야 하는지 알 수 있도록 `Synthesizer`의 인스턴스를 만들 때 `StylingConfig`를 제공해야 합니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer
    from deepeval.synthesizer.config import StylingConfig

    styling_config = StylingConfig(
      input_format="Questions in English that asks for data in database.",
      expected_output_format="SQL query based on the given input",
      task="Answering text-to-SQL-related queries by querying a database and returning the results to users",
      scenario="Non-technical users trying to query a database using plain English.",
    )

    synthesizer = Synthesizer(styling_config=styling_config)
    ```

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer
    from deepeval.synthesizer.config import ConversationalStylingConfig

    conversational_styling_config = ConversationalStylingConfig(
      conversational_task="Answering text-to-SQL-related queries by querying a database and returning the results to users",
      scenario_context="Non-technical users trying to query a database using plain English.",
      participant_roles="Non-technical users trying to query a database using plain English."
    )

    synthesizer = Synthesizer(conversational_styling_config=conversational_styling_config,)
    ```

<!-- -->

마지막으로, 제공된 컨텍스트 없이 합성 골든을 생성하려면 생성할 골든의 수를 제공하기만 하면 됩니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer
    ...

    goldens = synthesizer.generate_goldens_from_scratch(num_goldens=25)
    print(goldens)
    ```

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer
    ...

    conversational_goldens = synthesizer.generate_conversational_goldens_from_scratch(num_goldens=25)
    print(conversational_goldens)
    ```

<!-- -->

`generate_goldens_from_scratch` 메서드를 사용할 때 필수 매개변수는 **1개**입니다.

- `num_goldens`: 생성할 골든의 수.

## 자주 묻는 질문

??? question "언제 처음부터 골든을 생성해야 하나요?"
    애플리케이션이 RAG에 의존하지 않거나, 기존 지식 베이스를 넘어서는 쿼리를 테스트하고 싶을 때 사용하세요. `num_goldens`를 제공해 생성할 수를 설정합니다.

??? question "`generate_goldens_from_scratch`가 가장 근거가 약한 메서드인 이유는 무엇인가요?"
    문서나 컨텍스트를 제공하지 않으므로 골든이 지식 베이스에 근거하지 않습니다. 따라서 네 가지 생성 메서드 중 근거가 가장 약합니다. 근거 있는 골든이 필요하면 [generate_goldens_from_docs](synthesizer-generate-from-docs.md)를 사용하세요.

??? question "컨텍스트가 없으면 `Synthesizer`는 무엇을 생성할지 어떻게 아나요?"
    `task`, `scenario`, 출력 형식을 정의하는 `StylingConfig`(멀티턴은 `ConversationalStylingConfig`)를 제공해야 합니다. 이 설정이 근거 컨텍스트를 대신해 생성을 이끕니다.

??? question "언제 처음부터 생성한 골든에 의존하는 것을 멈춰야 하나요?"
    처음부터 생성하는 방식은 데이터가 전혀 없을 때 유용합니다. 운영 환경에 들어간 뒤에는 실패한 추적이 더 좋은 출처입니다. [Confident AI](https://www.confident-ai.com/products/llm-observability)는 누군가 평가를 작성하기도 전에 실패한 추적을 드러내고, 실패 모드로 묶고, 다음 평가에 쓸 골든으로 바꿉니다.
