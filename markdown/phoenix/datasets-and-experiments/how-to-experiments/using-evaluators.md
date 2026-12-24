<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/using-evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가자 사용하기

평가자는 AI 태스크가 예상대로 실행되는지 검증하는 방법입니다. 간단히 말해 AI 태스크에서 평가자는 결과에 대해 실행되는 함수입니다. 예: `(input, output, expected) -> score`.

!!! info

    모든 `arize-phoenix-evals` 평가자는 실험과 바로 호환됩니다.

## 설정

Phoenix는 특정 공급업체에 종속되지 않으므로 특정 평가 라이브러리를 사용하도록 요구하지 않습니다. 그래서 Phoenix용 평가 라이브러리는 별도의 패키지로 배포됩니다. Phoenix 평가 라이브러리는 매우 가벼우며 평가를 더 간단하게 만드는 유틸리티를 많이 제공합니다.

=== "Python"

    ```sh
    pip install arize-phoenix-evals arize-phoenix-client
    ```

Phoenix는 두 가지 주요 평가자 유형인 **LLM 평가자**(LLM을 심사자로 사용)와 **코드 평가자**(결정적 함수를 사용)를 지원합니다. 점수를 반환하는 간단한 함수로 평가자를 정의할 수도 있습니다. 전체 예제는 [실험에서 평가자 실행하기](#running-evaluators-in-experiments)를 참고하세요.

## LLM 평가자

LLM 평가자는 심사자 역할을 하는 LLM이 AI 태스크에 점수를 매기는 함수입니다. LLM 평가자는 채점을 단순한 코드 블록으로 표현할 수 없을 때(예: 답변이 질문과 관련 있는지) 유용합니다. Phoenix에서는 다음 중 하나를 할 수 있습니다.

- 미리 만들어진 평가자를 사용하고 확장하기
- evals 라이브러리로 사용자 지정 평가자 만들기
- 자체 도구로 직접 LLM 평가자 만들기

### 미리 만들어진 LLM 평가자

Phoenix는 바로 사용할 수 있는 LLM 평가자를 제공합니다. 이 평가자는 특정 공급업체에 종속되지 않으며 어떤 LLM 제공자로든 인스턴스화할 수 있습니다.

=== "Python"

    ```python
    from phoenix.evals.metrics.faithfulness import FaithfulnessEvaluator
    from phoenix.evals import LLM

    faithfulness_evaluator = FaithfulnessEvaluator(llm=LLM(provider="openai", model="gpt-4o-mini"))
    ```

미리 만들어진 평가자가 특정 AI 태스크에 그대로 잘 맞는 경우는 드물므로 출발점으로 사용해야 합니다. 주의해서 사용하세요.

### 사용자 지정 LLM 평가자

Phoenix 평가 라이브러리는 직접 LLM-as-a-judge 평가자를 만들 수 있는 구성 요소를 제공합니다. LLM으로 출력을 범주로 분류하고 선택적으로 점수를 매기는 사용자 지정 분류 평가자를 만들 수 있습니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator
    from phoenix.evals import LLM

    # Define a prompt template with mustache placeholders
    HELPFULNESS_TEMPLATE = """Rate how helpful the response is to the question.

    Question: {{input}}
    Response: {{output}}

    "helpful" means the response directly addresses the question.
    "not_helpful" means the response does not address the question."""

    # Define the classification choices (labels mapped to scores)
    choices = {"not_helpful": 0, "helpful": 1}

    # Create the custom evaluator
    helpfulness_evaluator = ClassificationEvaluator(
        name="helpfulness",
        prompt_template=HELPFULNESS_TEMPLATE,
        llm=LLM(provider="openai", model="gpt-4o-mini"),
        choices=choices
    )
    ```

## 코드 평가자

코드 평가자는 다른 LLM을 심사자로 사용하지 않고 LLM 태스크의 출력을 평가하는 함수입니다. 예를 들어 주어진 출력에 링크가 있는지 확인하는 평가자를 정규식 일치로 구현할 수 있습니다.

코드 평가자를 만드는 가장 간단한 방법은 함수를 작성하는 것입니다. 기본적으로 인수가 하나인 함수에는 실험 실행의 `output`이 전달됩니다. 이러한 평가자는 `boolean` 또는 수치 값을 반환할 수 있으며, 이 값이 평가 점수로 기록됩니다.

### 간단한 코드 평가자

=== "Python"

    1-100의 수치 값을 출력해야 하는 `task`를 테스트하는 실험이 있다고 가정해 보겠습니다. 출력이 허용 범위 안에 있는지 확인하는 간단한 평가자를 작성할 수 있습니다.

    ```python
    def in_bounds(x):
        return 1 <= x <= 100
    ```

    `in_bounds` 함수를 `run_experiment`에 전달하기만 하면, 출력이 허용 범위 안에 있는지에 대한 평가가 각 실험 실행마다 자동으로 생성됩니다.

### 매개변수가 여러 개인 코드 평가자

더 복잡한 평가는 추가 정보를 사용할 수 있습니다. 특수한 값에 바인딩되는 특정 매개변수 이름으로 함수를 정의하면 이 값에 접근할 수 있습니다.

| 매개변수 이름 | 설명 | 예제 |
| --- | --- | --- |
| `input` | 실험 실행 입력 | `def eval(input): ...` |
| `output` | 실험 실행 출력 | `def eval(output): ...` |
| `expected` | 예제 출력 | `def eval(expected): ...` |
| `reference` | `expected`의 별칭 | `def eval(reference): ...` |
| `metadata` | 실험 메타데이터 | `def eval(metadata): ...` |
| `trace_id` | 태스크 실행의 트레이스 ID(태스크가 추적되지 않았다면 `None`일 수 있음) | `def eval(trace_id): ...` |

이 매개변수들을 어떤 조합과 순서로든 사용해 복잡한 사용자 지정 평가자를 작성할 수 있습니다!

=== "Python"

    ```python
    import json
    import editdistance  # pip install editdistance

    def edit_distance(output, expected) -> int:
        return editdistance.eval(
            json.dumps(output, sort_keys=True), 
            json.dumps(expected, sort_keys=True)
        )
    ```

### `create_evaluator`로 코드 평가자 사용자 지정하기

Experiments UI와 더 잘 통합되도록 `create_evaluator` 함수(Python에서는 데코레이터)를 사용해 평가자 이름과 종류 같은 표시 속성을 설정하세요.

=== "Python"

    ```python
    from phoenix.evals import create_evaluator
    import re

    @create_evaluator(name="contains_link", kind="code")
    def contains_link(output):
        pattern = r"https?://[^\s]+"
        return bool(re.search(pattern, output))

    @create_evaluator(name="wordiness", kind="code")
    def wordiness(expected, output):
        return len(output.split()) < len(expected.split())
    ```

## 실험에서 평가자 실행하기

평가자는 `run_experiment`의 `evaluators` 매개변수에 리스트로 전달합니다. LLM 평가자, 코드 평가자, 간단한 함수를 어떻게든 조합해 사용할 수 있습니다.

=== "Python"

    ```python
    from phoenix.client.experiments import run_experiment
    from phoenix.evals import create_evaluator

    @create_evaluator(name="has_greeting", kind="code")
    def has_greeting(output):
        return any(word in output.lower() for word in ["hello", "hi", "hey"])

    def exact_match(output, expected):
        return output.strip() == expected.strip()

    experiment = run_experiment(
        dataset=my_dataset,
        task=my_task,
        evaluators=[has_greeting, exact_match]
    )
    ```

## 다음 단계

- [실험](../overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [SDK로 실험 실행하기](running-experiments.md): 실험의 태스크, 데이터셋, 옵션을 다룹니다.
