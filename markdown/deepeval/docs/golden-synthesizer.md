<!-- 원문: https://deepeval.com/docs/golden-synthesizer | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 골든 합성기

`deepeval`의 `Synthesizer`는 코드 몇 줄만으로 평가 데이터셋에 쓸 고품질의 **단일 턴 및 멀티턴 골든**을 빠르고 쉽게 생성하는 방법을 제공합니다. 다음과 같은 경우에 특히 유용합니다.

- 처음 시작할 평가 데이터셋이 없는 경우
- 작은 데이터셋이 있고 기존 예시로 이를 보강하려는 경우
- 지식 베이스가 있고 이를 바탕으로 데이터셋을 만들려는 경우

!!! note "Note"
    단일 턴 생성에서 `deepeval`의 `Synthesizer`는 각 골든의 `actual_output`을 생성하지 **않는다**는 점에 유의하세요. `actual_output`은 `deepeval`의 합성기가 아니라 여러분의 LLM(애플리케이션)이 생성해야 하기 때문입니다.

    멀티턴 생성에서도 `deepeval`의 `Synthesizer`는 `turns`를 생성하지 않습니다. `turns`를 시뮬레이션하려면 대신 [`ConversationSimulator`](conversation-simulator.md)를 사용해야 합니다.

??? note "합성 데이터셋을 생성해야 할까요?"

    준비된 평가 데이터셋이 없다면 평가 데이터를 합성하는 것이 특히 유용합니다. 평가를 시작하는 데 **필요한 초기 테스트 데이터를 생성하는 데 도움이 되기** 때문입니다.

    그러나 가능하면 모든 합성 데이터를 직접 검사하고 편집하는 것을 목표로 해야 합니다.

## 빠른 요약

`Synthesizer`는 LLM을 사용해 먼저 일련의 입력/시나리오를 생성한 다음, 더 복잡하고 현실적으로 진화시킵니다. 이렇게 진화한 입력/시나리오는 합성 골든 목록을 만드는 데 사용됩니다. 합성 골든은 단일 턴 또는 멀티턴일 수 있으며 합성 `EvaluationDataset`을 구성합니다.

골든 생성을 시작하려면 다음 코드를 붙여 넣으세요.

<!-- -->

=== "Single-Turn"

    ```python title="main.py"
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_docs(
        document_paths=['example.txt'], # Replace with your file
        include_expected_output=True
    )
    print(goldens)
    ```

=== "Multi-Turn"

    ```python title="main.py"
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    conversational_goldens = synthesizer.generate_conversational_goldens_from_docs(
        document_paths=['example.txt'], # Replace with your file
        include_expected_outcome=True
    )
    print(conversational_goldens)
    ```

<!-- -->

```bash
python main.py
```

축하합니다 🎉🥳! 첫 번째 합성 골든 세트를 생성했습니다.

!!! info "Info"
    `deepeval`의 `Synthesizer`는 데이터 진화 방법을 사용해 다양한 복잡도 수준의 데이터를 대량으로 생성하고 합성 데이터를 더 현실적으로 만듭니다. 이 방법은 원래 [Evol-Instruct와 WizardML](https://arxiv.org/abs/2304.12244)의 개발자들이 소개했습니다.

## 첫 번째 합성기 만들기

`EvaluationDataset`에 쓸 골든 생성을 시작하려면 먼저 `Synthesizer` 객체를 만듭니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()
```

`Synthesizer`를 만들 때 선택적 매개변수는 **8개**입니다.

- [선택 사항] `async_mode`: `True`로 설정하면 **골든의 동시 생성**을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `model`: 생성에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `max_concurrent`: 어느 시점에서든 병렬로 생성할 수 있는 골든의 최대 수를 결정하는 정수입니다. 속도 제한 오류가 발생하면 이 값을 줄일 수 있습니다. 기본값은 `100`입니다.
- [선택 사항] `filtration_config`: 생성 중에 [골든을 걸러 내는 정도를 사용자 지정](#filtration-quality)할 수 있는 `FiltrationConfig` 타입의 인스턴스입니다. 기본값은 기본 `FiltrationConfig` 값입니다.
- [선택 사항] `evolution_config`: 생성 중에 [적용하는 진화의 복잡도를 사용자 지정](#evolution-complexity)할 수 있는 `EvolutionConfig` 타입의 인스턴스입니다. 기본값은 기본 `EvolutionConfig` 값입니다.
- [선택 사항] `styling_config`: **단일 턴** 생성의 [스타일과 형식을 사용자 지정](#styling-options)할 수 있는 `StylingConfig` 타입의 인스턴스입니다. 기본값은 기본 `StylingConfig` 값입니다.
- [선택 사항] `conversational_styling_config`: **멀티턴** 생성의 [스타일과 형식을 사용자 지정](#styling-options)할 수 있는 `ConversationalStylingConfig` 타입의 인스턴스입니다. 기본값은 기본 `ConversationalStylingConfig` 값입니다.
- [선택 사항] `cost_tracking`: `True`로 설정하면 골든을 합성하는 동안 LLM에서 발생한 비용을 출력하는 불리언입니다.

!!! note "Note"
    `filtration_config`, `evolution_config`, `styling_config`, `conversational_styling_config` 매개변수를 사용하면 `Synthesizer`가 생성하는 골든을 사용자 지정할 수 있습니다.

    또한 **해당하는 사용자 지정 설정 인스턴스를 제공하지 않으면** `Synthesizer`의 `model`이 [`FiltrationConfig`](#filtration-quality)와 [`ContextConstructionConfig`](synthesizer-generate-from-docs.md#customize-context-construction)의 `critic_model`로 자동으로 사용됩니다.

## 첫 번째 골든 생성하기

원하는 필터링 매개변수와 모델로 `Synthesizer` 객체를 만들었다면 골든 생성을 시작할 수 있습니다.

<!-- -->

=== "Single-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    goldens = synthesizer.generate_goldens_from_docs(
        document_paths=['example.txt', 'example.docx', 'example.pdf', 'example.md', 'example.markdown', 'example.mdx'],
        include_expected_output=True
    )
    print(goldens)
    ```

    이 예제에서는 `generate_goldens_from_docs`와 `generate_conversational_goldens_from_docs` 메서드를 사용했습니다. 이는 `deepeval`의 `Synthesizer`가 제공하는 네 가지 생성 메서드 중 두 가지입니다. 네 가지 메서드는 다음과 같습니다.

    - [`generate_goldens_from_docs()`](synthesizer-generate-from-docs.md): 문서 형태의 지식 기반에서 추출한 컨텍스트를 바탕으로 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_contexts()`](synthesizer-generate-from-contexts.md): 준비된 컨텍스트 리스트를 바탕으로 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_scratch()`](synthesizer-generate-from-scratch.md): 지식 기반의 컨텍스트에 의존하지 않고 LLM 애플리케이션을 평가할 골든을 생성하는 데 유용합니다.
    - [`generate_goldens_from_goldens()`](synthesizer-generate-from-goldens.md): 알려진 골든 집합을 증강해 골든을 생성하는 데 유용합니다.

    !!! tip "Tip"
        `generate_goldens_from_docs()`가 `generate_goldens_from_contexts()`의 상위 집합이고, `generate_goldens_from_contexts()`가 `generate_goldens_from_scratch()`의 상위 집합이라는 점을 눈치챘을 수도 있습니다.

        이는 컨텍스트 추출을 더 세밀하게 제어하려면 `generate_goldens_from_contexts()`를 사용하고, 컨텍스트 추출도 `deepeval`이 처리하게 하려면 `generate_goldens_from_docs()`를 사용해야 한다는 뜻입니다.

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer

    synthesizer = Synthesizer()
    conversational_goldens = synthesizer.generate_conversational_goldens_from_docs(
        document_paths=['example.txt', 'example.docx', 'example.pdf', 'example.md', 'example.markdown', 'example.mdx'],
        include_expected_outcome=True
    )
    print(conversational_goldens)
    ```

    이 예제에서는 `generate_goldens_from_docs`와 `generate_conversational_goldens_from_docs` 메서드를 사용했습니다. 이는 `deepeval`의 `Synthesizer`가 제공하는 네 가지 생성 메서드 중 두 가지입니다. 네 가지 메서드는 다음과 같습니다.

    - [`generate_conversational_goldens_from_docs()`](synthesizer-generate-from-docs.md): 지식 베이스에서 문서 형태로 추출한 컨텍스트를 바탕으로 LLM 애플리케이션을 평가할 골든을 생성할 때 유용합니다.
    - [`generate_conversational_goldens_from_contexts()`](synthesizer-generate-from-contexts.md): 준비된 컨텍스트 목록을 바탕으로 LLM 애플리케이션을 평가할 골든을 생성할 때 유용합니다.
    - [`generate_conversational_goldens_from_scratch()`](synthesizer-generate-from-scratch.md): 지식 베이스의 컨텍스트에 의존하지 않고 LLM 애플리케이션을 평가할 골든을 생성할 때 유용합니다.
    - [`generate_conversational_goldens_from_goldens()`](synthesizer-generate-from-goldens.md): 알려진 골든 세트를 보강해 골든을 생성할 때 유용합니다.

    !!! tip "Tip"
        `generate_conversational_goldens_from_docs()`가 `generate_conversational_goldens_from_contexts()`의 상위 집합이고, `generate_conversational_goldens_from_contexts()`가 `generate_conversational_goldens_from_scratch()`의 상위 집합이라는 점을 눈치챘을 수도 있습니다.

        이는 컨텍스트 추출을 더 세밀하게 제어하려면 `generate_conversational_goldens_from_contexts()`를 사용하고, 컨텍스트 추출도 `deepeval`이 처리하게 하려면 `generate_conversational_goldens_from_docs()`를 사용해야 한다는 뜻입니다.

<!-- -->

생성이 완료되면 합성으로 생성한 골든을 DataFrame으로 변환할 수도 있습니다.

```python
dataframe = synthesizer.to_pandas()
print(dataframe)
```

다음은 단일 턴 생성에서 결과 DataFrame이 어떤 모습일지 보여 주는 예입니다.

| input      | actual_output | expected_output | context                             | retrieval_context | n_chunks_per_context | context_length | context_quality | synthetic_input_quality | evolutions | source_file |
| ---------------------------------------------- | ------------- | --------------- | ----------------------------------------------------------------------- | ----------------- | -------------------- | -------------- | --------------- | ----------------------- | ---------- | ----------- |
| Who wrote the novel "1984"?                    | None          | George Orwell   | `["1984 is a dystopian novel published in 1949 by George Orwell."]`     | None              | 1                    | 60             | 0.5             | 0.6                     | None       | file1.txt   |
| What is the boiling point of water in Celsius? | None          | 100°C           | `["Water boils at 100°C (212°F) under standard atmospheric pressure."]` | None              | 1                    | 55             | 0.4             | 0.9                     | None       | file2.txt   |
| ...                                            | ...           | ...             | ...                                                                     | ...               | ...                  | ...            | ...             | ...                     | ...        | ...         |

이제 다 되었습니다! 지식 베이스의 정보를 사용해 생성한 합성 골든 목록에 접근할 수 있습니다.

## 합성 데이터셋 저장하기

<!-- -->

=== "Confident AI"

    생성된 `Goldens`를 보관하려면 Confident AI에 데이터셋으로 푸시할 수 있습니다.

    ```python
    from deepeval.dataset import EvaluationDataset
    ...

    dataset = EvaluationDataset(goldens=synthesizer.synthetic_goldens)
    dataset.push(alias="My Generated Dataset")
    ```

    생성한 골든으로 LLM 애플리케이션을 평가할 준비가 되면 별칭으로 데이터셋을 다시 가져옵니다.

    ```python
    from deepeval import evaluate
    from deepeval.dataset import EvaluationDataset
    from deepeval.metrics import AnswerRelevancyMetric
    ...

    dataset = EvaluationDataset()
    # Same alias as before
    dataset.pull(alias="My Generated Dataset")
    evaluate(dataset, metrics=[AnswerRelevancyMetric()])
    ```

=== "Locally"

    또는 `save_as()` 메서드를 사용해 합성 골든을 로컬에 저장할 수 있습니다.

    ```python
    synthesizer.save_as(
        # Type of file to save ('json' or 'csv')
        file_type='json',
        # Directory where the file will be saved
        directory="./synthetic_data"
    )
    ```

    `save_as()` 메서드는 다음 매개변수를 지원합니다.

    - `file_type`: 데이터를 저장할 형식을 지정합니다('json' 또는 'csv')
    - `directory`: 파일을 저장할 폴더 경로
    - `file_name`: 확장자가 없는 선택적 사용자 지정 파일 이름. 제공하면 파일이 `{file_name}.{file_type}`으로 저장됩니다
    - `quiet`: 저장 위치에 관한 출력 메시지를 숨기는 선택적 불리언

    기본적으로 이 메서드는 타임스탬프 기반 파일 이름을 생성합니다(예: "20240523_152045.json"). `file_name` 매개변수로 사용자 지정 파일 이름을 제공하면 그 이름을 기본 파일 이름으로 사용하고 `file_type` 매개변수에 따라 확장자를 추가합니다.

    예를 들어 `file_type='json'`과 `file_name='my_dataset'`을 지정하면 파일이 "my_dataset.json"으로 저장됩니다.

    ```python
    # Save as JSON with a custom filename my_dataset.json
    synthesizer.save_as(
        file_type='json',
        directory="./synthetic_data",
        file_name="my_dataset"
    )

    # Save as CSV with a custom filename my_dataset.csv
    synthesizer.save_as(
        file_type='csv',
        directory="./synthetic_data",
        file_name="my_dataset"
    )
    ```

    !!! caution "Caution"
        `file_name`에는 마침표나 파일 확장자가 들어가면 안 됩니다. `file_type` 매개변수에 따라 자동으로 추가되기 때문입니다.

<!-- -->

## 생성 사용자 지정하기

`deepeval`의 `Synthesizer` 생성 파이프라인은 여러 구성 요소로 이루어져 있으며, 이를 쉽게 사용자 지정해 생성되는 골든의 품질과 스타일을 정할 수 있습니다.

!!! tip "Tip"
    먼저 [`Synthesizer` 생성 파이프라인을 구성하는 여러 구성 요소와 단계를 모두 알아보는 것](#how-does-it-work)이 유용할 수 있습니다.

### 필터링 품질

`FiltrationConfig` 인스턴스로 `Synthesizer`의 인스턴스를 만들면, 합성 입력의 품질을 보장하기 위해 생성된 골든을 걸러 내는 정도를 사용자 지정할 수 있습니다.

```python
from deepeval.synthesizer import Synthesizer
from deepeval.synthesizer.config import FiltrationConfig

filtration_config = FiltrationConfig(
  critic_model="gpt-4.1",
  synthetic_input_quality_threshold=0.5
)

synthesizer = Synthesizer(filtration_config=filtration_config)
```

`FiltrationConfig`를 만들 때 선택적 매개변수는 **3개**입니다.

- [선택 사항] `critic_model`: 컨텍스트의 `quality_score`를 결정하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 **`Synthesizer`에서 사용하는 모델**이며, 독립 인스턴스로 초기화하면 `gpt-5.4`입니다.
- [선택 사항] `synthetic_input_quality_threshold`: 합성 입력 생성의 최소 품질 임곗값을 나타내는 부동소수점 수입니다. `quality_score`가 `synthetic_input_quality_threshold`보다 낮은 입력은 거부됩니다. 기본값은 `0.5`입니다.
- [선택 사항] `max_quality_retries`: 필요한 품질을 충족하지 못할 때 합성 입력 생성을 재시도할 횟수를 지정하는 정수입니다. 기본값은 `3`입니다.

`max_quality_retries`만큼 재시도한 뒤에도 `quality_score`가 `synthetic_input_quality_threshold`보다 낮으면 `quality_score`가 가장 높은 골든을 사용합니다.

### 진화 복잡도

`EvolutionConfig` 인스턴스로 `Synthesizer`의 인스턴스를 만들면 적용하는 진화 유형과 깊이를 사용자 지정할 수 있습니다. 생성되는 골든의 복잡도에 변화를 주려면 `EvolutionConfig`를 사용자 지정해야 합니다.

```python
from deepeval.synthesizer import synthesizer
from deepeval.synthesizer.config import EvolutionConfig

evolution_config = EvolutionConfig(
    evolutions={
        Evolution.REASONING: 1/4,
        Evolution.MULTICONTEXT: 1/4,
        Evolution.CONCRETIZING: 1/4,
        Evolution.CONSTRAINED: 1/4
    },
    num_evolutions=4
)

synthesizer = Synthesizer(evolution_config=evolution_config)
```

`EvolutionConfig`를 만들 때 선택적 매개변수는 **2개**입니다.

- [선택 사항] `evolutions`: `Evolution` 키와 샘플링 확률 값으로 이루어진 딕셔너리이며, 사용할 데이터 진화의 분포를 지정합니다. 기본값은 모든 `Evolution`에 같은 확률을 부여하는 것입니다.
- [선택 사항] `num_evolutions`: 생성된 각 입력에 적용할 진화 단계의 수입니다. 이 매개변수는 초기 입력을 반복해서 다듬고 진화시켜 생성되는 데이터셋의 복잡도와 다양성을 제어합니다. 기본값은 1입니다.

!!! info "Info"
    `Evolution`은 합성 `Golden`을 더 현실적으로 만드는 데 사용할 여러 데이터 진화 기법을 지정하는 `ENUM`입니다. `deepeval`의 `Synthesizer`는 7가지 유형의 진화를 지원하며, 정의한 분포에 따라 무작위로 샘플링합니다. 각 `Golden`에 여러 진화를 적용할 수 있고, 나중에 `Golden`의 추가 메타데이터 필드에서 진화 순서에 접근할 수 있습니다.

    RAG 평가에 사용하는 경우, 일부 진화 기법은 진화한 입력에 컨텍스트만으로 답할 수 있을 것을 반드시 요구하지는 않는다는 점에 유의하세요. 현재 컨텍스트를 벗어나지 않는 진화 유형은 `Evolution.MULTICONTEXT`, `Evolution.CONCRETIZING`, `Evolution.CONSTRAINED`, `Evolution.COMPARATIVE` 4가지뿐입니다.

    ```python
    from deepeval.synthesizer import Evolution

    available_evolutions = {
        Evolution.REASONING: 1/7,
        Evolution.MULTICONTEXT: 1/7, # sticks to the context
        Evolution.CONCRETIZING: 1/7, # sticks to the context
        Evolution.CONSTRAINED: 1/7, # sticks to the context
        Evolution.COMPARATIVE: 1/7, # sticks to the context
        Evolution.HYPOTHETICAL: 1/7,
        Evolution.IN_BREADTH: 1/7,
    }
    ```

### 스타일링 옵션

`StylingConfig` 인스턴스(단일 턴 생성용) 및/또는 `ConversationalStylingConfig` 인스턴스(멀티턴 생성용)로 `Synthesizer`의 인스턴스를 만들면 생성되는 모든 `input` 및/또는 `expected_output`의 출력 스타일과 형식을 사용자 지정할 수 있습니다.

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

    `StylingConfig`를 만들 때 선택적 매개변수는 **4개**입니다.

    - [선택 사항] `input_format`: 합성된 골든에서 생성되는 `input`의 원하는 형식을 지정하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `expected_output_format`: 합성된 골든에서 생성되는 `expected_output`의 원하는 형식을 지정하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `task`: 평가하려는 LLM 애플리케이션이 맡은 목적을 나타내는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `scenario`: 평가하려는 LLM 애플리케이션이 놓인 상황을 나타내는 문자열입니다. 기본값은 `None`입니다.

    `scenario`, `task`, `input_format`, `expected_output_format` 매개변수를 제공하면, 생성되는 모든 골든에 해당 스타일과 형식을 강제하는 데 사용됩니다.

=== "Multi-Turn"

    ```python
    from deepeval.synthesizer import Synthesizer
    from deepeval.synthesizer.config import ConversationalStylingConfig

    conversational_styling_config = ConversationalStylingConfig(
      scenario_format="Questions in English that asks for data in database.",
      expected_outcome_format="SQL query based on the given input",
      conversational_task="Answering text-to-SQL-related queries by querying a database and returning the results to users",
      scenario_context="Non-technical users trying to query a database using plain English.",
      participant_roles="A customer support agent and a non-technical end user.",
    )

    synthesizer = Synthesizer(conversational_styling_config=conversational_styling_config)
    ```

    `ConversationalStylingConfig`를 만들 때 선택적 매개변수는 **5개**입니다.

    - [선택 사항] `scenario_context`: 평가하려는 LLM 애플리케이션이 놓인 상황을 나타내는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `conversational_task`: 평가하려는 LLM 애플리케이션이 맡은 목적을 나타내는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `participant_roles`: 대화에 참여하는 참가자들의 역할을 설명하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `scenario_format`: 생성되는 대화 시나리오의 원하는 형식을 지정하는 문자열입니다. 기본값은 `None`입니다.
    - [선택 사항] `expected_outcome_format`: 합성된 `ConversationalGolden`에서 생성되는 `expected_outcome`의 원하는 형식을 지정하는 문자열입니다. 기본값은 `None`입니다.

    `scenario_context`, `conversational_task`, `participant_roles`, `scenario_format`, `expected_outcome_format` 매개변수를 제공하면, 생성되는 모든 대화형 골든에 해당 스타일과 형식을 강제하는 데 사용됩니다.

<!-- -->

## 어떻게 작동하나요?

`deepeval`의 `Synthesizer` 생성 파이프라인은 네 가지 주요 단계로 구성됩니다.

1. **입력 생성**: 제공된 컨텍스트를 사용하거나 사용하지 않고 합성 골든의 `input`을 생성합니다.
2. **필터링**: 지정한 생성 기준을 충족하지 않는 초기 합성 골든을 걸러 냅니다.
3. **진화**: 걸러진 합성 골든을 진화시켜 복잡도를 높이고 더 현실적으로 만듭니다.
4. **스타일링**: 진화한 합성 골든의 `input`과 `expected_output`의 출력 형식을 스타일링합니다.

이 생성 파이프라인은 `generate_goldens_from_docs()`, `generate_goldens_from_contexts()`, `generate_goldens_from_scratch()`에서 모두 같습니다.

!!! tip "Tip"
    언급하지 않은 단계가 두 가지 있습니다. 컨텍스트 구성 단계와 예상 출력 생성 단계입니다.

    **컨텍스트 구성 단계**[(작동 방식은 여기에서 알아볼 수 있습니다)](synthesizer-generate-from-docs.md#how-does-context-construction-work)는 초기 생성 단계 전에 이루어집니다. 이 단계를 언급하지 않은 이유는 `generate_goldens_from_docs()` 메서드를 사용할 때만 필요하기 때문입니다.

    **예상 출력 생성 단계**는 마지막 스타일링 단계 바로 전에 이루어지는 사소한 한 단계짜리 과정이므로 생략했습니다.

### 입력 생성

첫 번째 **입력 생성** 단계에서는 LLM을 사용해, 제공된 컨텍스트를 사용하거나 사용하지 않고 골든의 `input`을 생성합니다. 문자열 리스트나 문서 리스트 형태로 컨텍스트를 제공하면 생성되는 골든이 지식 베이스에 제시된 정보에 근거하게 됩니다.

### 필터링

!!! note "Note"
    이 단계의 위치에 놀라는 분이 많을 수 있습니다. 필터링 단계가 파이프라인에서 이렇게 일찍 이루어지는 이유는, 초기 필터링 단계를 통과한 골든은 이후 진화와 스타일링을 거쳐도 품질이 떨어지지 않는다고 `deepeval`이 가정하기 때문입니다.

**필터링** 단계에서는 생성된 골든의 `input`이 품질 필터링을 거칩니다. LLM이 다음을 기준으로 이 합성 `input`을 평가하고 품질 점수(0-1)를 부여합니다.

- **자기 완결성**: 외부 컨텍스트나 참조가 추가로 없어도 `input`을 이해할 수 있고 완전합니다.
- **명확성**: `input`이 요청하는 정보나 동작을 모호함 없이 명시해 의도를 분명하게 전달합니다.

  ![컨텍스트가 골든 입력을 생성하는 LLM에 전달되고, 품질 임곗값 0.5 미만인 입력은 진화 전에 최대 두 번 다시 생성됨](../../../deepeval/media/diagrams/in-house/datasets/synthetic-input-filtering.svg)

품질 점수가 `synthetic_input_quality_threshold`보다 낮은 골든은 다시 생성됩니다. 허용된 `max_quality_retries`만큼 재시도한 뒤에도 품질 점수가 필요한 `synthetic_input_quality_threshold`를 충족하지 못하면 점수가 가장 높은 생성 결과를 사용합니다. 따라서 최종 평가 데이터셋의 일부 생성된 `Goldens`는 최소 입력 품질 점수를 충족하지 못할 수 있지만, 품질과 관계없이 적어도 골든 하나는 보장됩니다.

`synthetic_input_quality_threshold`와 `max_quality_retries` 매개변수를 사용자 지정하는 방법을 알아보려면 [여기를 클릭하세요](#filtration-quality).

### 진화

**진화** 단계에서는 걸러진 골든의 `input`을 더 복잡하고 현실적으로 다시 작성하며, 사람이 선별한 골든과 구별할 수 없는 경우도 많습니다. 각 `input`은 `num_evolutions`번 다시 작성되며, 각 진화는 다시 작성된 `input`에 복잡도를 한 층 더하는 `evolution` 분포에서 샘플링됩니다.

`evolution`과 `num_evolutions` 매개변수를 사용자 지정하는 방법을 알아보려면 [여기를 클릭하세요](#evolution-types-and-depth).

!!! info "Info"
    예를 들어 `num_evolutions`가 2로 설정되고, `evolutions`가 샘플링 확률이 각각 0.4, 0.2, 0.4인 `Evolution.IN_BREADTH`, `Evolution.COMPARATIVE`, `Evolution.REASONING`을 담은 딕셔너리라면 골든은 다음과 같은 진화 경로를 거칠 수 있습니다.

      ![in-breadth, comparative, reasoning의 샘플링 가중치가 표시된 입력 진화 트리이며, reasoning에서 in-breadth로 이어지는 경로가 강조됨](../../../deepeval/media/diagrams/in-house/datasets/input-evolution-tree.svg)

### 스타일링

!!! tip "Tip"
    예를 들어 다른 언어로 골든을 생성하거나, text-sql 사용 사례를 위해 `expected_output`을 SQL 형식으로 만들고 싶을 때 유용할 수 있습니다.

마지막 **스타일링** 단계에서는 필요한 경우 각 골든의 `input`과 `expected_outputs`를 원하는 형식과 스타일로 다시 작성합니다. `scenario`, `task`, `input_format`, `expected_output_format` 매개변수를 설정해 구성할 수 있습니다. `deepeval`은 제공한 내용을 사용해 생성 파이프라인의 끝에서 사용 사례에 맞게 골든을 스타일링하므로, 모든 합성 데이터가 사용자에게 의미 있도록 보장합니다.

생성되는 합성 `input`과 `expected_output`의 형식과 스타일을 사용자 지정하는 방법을 알아보려면 [여기를 클릭하세요](#styling-options).

## 자주 묻는 질문

??? question "`Synthesizer`가 골든의 `actual_outputs`를 생성하나요?"
    아니요. `Synthesizer`는 `input`(및 선택적으로 `expected_output`)을 생성하지만, `actual_output`은 `deepeval`이 아니라 평가 시점에 여러분의 LLM 애플리케이션이 만들어 냅니다.

??? question "`Synthesizer`가 멀티턴의 턴을 생성할 수 있나요?"
    아니요. 멀티턴 생성은 `turns`가 없는 `ConversationalGolden`을 만들어 냅니다. 실제 `turns`를 시뮬레이션하려면 [ConversationSimulator](conversation-simulator.md)를 사용하세요.

??? question "어떤 `generate_goldens_from_*` 메서드를 사용해야 하나요?"
    `generate_goldens_from_docs`는 [generate_goldens_from_contexts](synthesizer-generate-from-contexts.md)의 상위 집합이고, 이는 다시 [generate_goldens_from_scratch](synthesizer-generate-from-scratch.md)의 상위 집합입니다. 컨텍스트 추출을 `deepeval`이 처리하게 하려면 [generate_goldens_from_docs](synthesizer-generate-from-docs.md)를, 더 세밀하게 제어하려면 더 낮은 수준의 메서드를 사용하세요.

??? question "골든의 품질, 복잡도, 스타일은 어떻게 제어하나요?"
    `Synthesizer`의 인스턴스를 만들 때 `FiltrationConfig`(입력 품질 임곗값), `EvolutionConfig`(진화를 통한 복잡도), `StylingConfig`(작업, 시나리오, 출력 형식)를 전달하세요.

??? question "앱을 출시한 뒤에는 새 골든을 어디에서 가져와야 하나요?"
    합성 골든은 출시 전에 초기 커버리지를 제공합니다. 운영 환경에 들어간 뒤에는 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 드러내고, 실패 모드로 묶고, 다음 평가에 쓸 골든으로 바꿉니다.
