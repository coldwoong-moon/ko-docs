<!-- 원문: https://docs.langchain.com/langsmith/pytest | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest로 평가 실행하기

LangSmith pytest 플러그인을 사용하면 Python 개발자가 데이터셋과 평가를 pytest 테스트 케이스로 정의할 수 있습니다.

표준 평가 흐름과 비교하면 다음과 같은 경우에 유용합니다.

* **예제마다 다른 평가 로직이 필요한 경우**: 표준 평가 흐름은 데이터셋의 모든 예제에서 애플리케이션과 평가자가 일관되게 실행된다고 가정합니다. 더 복잡한 시스템이나 포괄적인 평가에서는 시스템의 특정 부분을 특정 입력 유형과 지표로 평가해야 할 수 있습니다. 이런 이질적인 평가는 함께 추적되는 별개의 테스트 케이스 모음으로 작성하는 편이 더 간단합니다.
* **이진 기대 조건을 검증하려는 경우**: LangSmith에서 어서션을 추적하고 로컬에서(예: CI 파이프라인) 어서션 오류를 발생시킵니다. 테스트 도구는 시스템 출력을 평가하면서 그 기본 속성도 함께 검증할 때 도움이 됩니다.
* **pytest와 같은 터미널 출력을 원하는 경우**: 익숙한 pytest 출력 형식을 얻습니다.
* **이미 pytest로 앱을 테스트하는 경우**: 기존 pytest 워크플로에 LangSmith 추적을 추가합니다.

!!! info

    JS/TS SDK에는 이와 비슷한 [Vitest/Jest 통합](vitest-jest.md)이 있습니다.

## 설치

이 기능을 사용하려면 Python SDK 버전 `langsmith>=0.3.4`가 필요합니다.

[풍부한 터미널 출력](#rich-outputs)과 [테스트 캐싱](#caching) 같은 추가 기능을 사용하려면 다음을 설치합니다.

=== "pip"

    ```bash
    pip install -U "langsmith[pytest]"
    ```

=== "uv"

    ```bash
    uv add "langsmith[pytest]"
    ```

## 테스트 정의하고 실행하기

pytest 통합을 사용하면 데이터셋과 평가자를 테스트 케이스로 정의할 수 있습니다.

LangSmith에서 테스트를 추적하려면 `@pytest.mark.langsmith` 데코레이터를 추가합니다. 데코레이터를 적용한 모든 테스트 케이스는 데이터셋 예제에 동기화됩니다. 테스트 스위트를 실행하면 데이터셋이 업데이트되고, 테스트 케이스마다 결과가 하나씩 있는 새 실험이 만들어집니다.

=== "Python"

    ```python
    ###################### my_app/main.py ######################
    import openai
    from langsmith import traceable, wrappers

    oai_client = wrappers.wrap_openai(openai.OpenAI())

    @traceable
    def generate_sql(user_query: str) -> str:
        result = oai_client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": "Convert the user query to a SQL query."},
                {"role": "user", "content": user_query},
            ],
        )
        return result.choices[0].message.content

    ###################### tests/test_my_app.py ######################
    import pytest
    from langsmith import testing as t

    def is_valid_sql(query: str) -> bool:
        """Return True if the query is valid SQL."""
        return True  # Dummy implementation

    @pytest.mark.langsmith  # <-- Mark as a LangSmith test case
    def test_sql_generation_select_all() -> None:
        user_query = "Get all users from the customers table"
        t.log_inputs({"user_query": user_query})  # <-- Log example inputs, optional
        expected = "SELECT * FROM customers;"
        t.log_reference_outputs({"sql": expected})  # <-- Log example reference outputs, optional

        sql = generate_sql(user_query)
        t.log_outputs({"sql": sql})  # <-- Log run outputs, optional

        t.log_feedback(key="valid_sql", score=is_valid_sql(sql))  # <-- Log feedback, optional
        assert sql == expected  # <-- Test pass/fail status automatically logged to LangSmith under 'pass' feedback key
    ```

이 테스트를 실행하면 테스트 케이스의 통과/실패에 따라 기본 `pass` 불리언 피드백 키가 생깁니다. 기록한 입력, 출력, 참조(기대) 출력도 모두 추적합니다.

평소처럼 `pytest`를 사용해 테스트를 실행합니다.

```bash
pytest tests/
```

대부분의 경우 테스트 스위트 이름을 설정하는 것이 좋습니다.

```bash
LANGSMITH_TEST_SUITE='SQL app tests' pytest tests/
```

이 테스트 스위트를 실행할 때마다 LangSmith는 다음을 수행합니다.

* 테스트 파일마다 [데이터셋](evaluation-concepts.md#datasets)을 만듭니다. 이 테스트 파일의 데이터셋이 이미 있으면 업데이트합니다.
* 만들거나 업데이트한 각 데이터셋에 [실험](evaluation-concepts.md#experiment)을 만듭니다.
* 테스트 케이스마다 기록한 입력, 출력, 참조 출력, 피드백이 있는 실험 행을 만듭니다.
* 각 테스트 케이스의 통과/실패율을 `pass` 피드백 키 아래에 수집합니다.

테스트 스위트 데이터셋은 다음과 같습니다.

![데이터셋](../../langsmith/img/simple-pytest-dataset.png.webp)

해당 테스트 스위트에 대한 실험은 다음과 같습니다.

![실험](../../langsmith/img/simple-pytest.png.webp)

## 입력, 출력, 참조 출력 기록하기

테스트를 실행할 때마다 테스트를 데이터셋 예제에 동기화하고 실행(run)으로 추적합니다. 예제 입력과 참조 출력, 실행 출력을 추적하는 방법은 몇 가지가 있습니다. 가장 간단한 방법은 `log_inputs`, `log_outputs`, `log_reference_outputs` 메서드를 사용하는 것입니다. 테스트 안에서 언제든지 이 메서드를 실행해 해당 테스트의 예제와 실행을 업데이트할 수 있습니다.

```python
import pytest
from langsmith import testing as t

@pytest.mark.langsmith
def test_foo() -> None:
    t.log_inputs({"a": 1, "b": 2})
    t.log_reference_outputs({"foo": "bar"})
    t.log_outputs({"foo": "baz"})
    assert True
```

이 테스트를 실행하면 이름이 "test_foo", 입력이 `{"a": 1, "b": 2}`, 참조 출력이 `{"foo": "bar"}`인 예제를 만들거나 업데이트하고, 출력이 `{"foo": "baz"}`인 실행을 추적합니다.

**참고**: `log_inputs`, `log_outputs`, `log_reference_outputs`를 두 번 실행하면 이전 값을 덮어씁니다.

예제 입력과 참조 출력을 정의하는 또 다른 방법은 pytest 픽스처나 매개변수화를 사용하는 것입니다. 기본적으로 테스트 함수의 모든 인수는 해당 예제의 입력으로 기록됩니다. 특정 인수가 참조 출력을 나타내야 한다면 `@pytest.mark.langsmith(output_keys=["name_of_ref_output_arg"])`를 사용해 참조 출력으로 기록하도록 지정할 수 있습니다.

```python
import pytest

@pytest.fixture
def c() -> int:
    return 5

@pytest.fixture
def d() -> int:
    return 6

@pytest.mark.langsmith(output_keys=["d"])
def test_cd(c: int, d: int) -> None:
    result = 2 * c
    t.log_outputs({"d": result})  # Log run outputs
    assert result == d
```

이렇게 하면 이름이 "test_cd", 입력이 `{"c": 5}`, 참조 출력이 `{"d": 6}`, 실행 출력이 `{"d": 10}`인 예제를 만들거나 동기화합니다.

## 피드백 기록하기

기본적으로 LangSmith는 각 테스트 케이스의 통과/실패율을 `pass` 피드백 키 아래에 수집합니다. `log_feedback`으로 피드백을 더 추가할 수 있습니다.

```python
import openai
import pytest
from langsmith import wrappers
from langsmith import testing as t

oai_client = wrappers.wrap_openai(openai.OpenAI())

@pytest.mark.langsmith
def test_offtopic_input() -> None:
    user_query = "what's up"
    t.log_inputs({"user_query": user_query})

    sql = generate_sql(user_query)
    t.log_outputs({"sql": sql})

    expected = "Sorry that is not a valid query."
    t.log_reference_outputs({"sql": expected})

    # Use this context manager to trace any steps used for generating evaluation
    # feedback separately from the main application logic
    with t.trace_feedback():
        instructions = (
            "Return 1 if the ACTUAL and EXPECTED answers are semantically equivalent, "
            "otherwise return 0. Return only 0 or 1 and nothing else."
        )

        grade = oai_client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
                {"role": "system", "content": instructions},
                {"role": "user", "content": f"ACTUAL: {sql}\nEXPECTED: {expected}"},
            ],
        )
        score = float(grade.choices[0].message.content)
        t.log_feedback(key="correct", score=score)

    assert score
```

`trace_feedback()` 컨텍스트 관리자를 사용한 점에 주목하세요. 이렇게 하면 LLM-as-judge 호출이 테스트 케이스의 나머지 부분과 별도로 추적됩니다. 이 호출은 기본 테스트 케이스 실행에 나타나는 대신 `correct` 피드백 키의 트레이스에 나타납니다.

**참고**: 피드백 트레이스와 연결된 `log_feedback` 호출은 반드시 `trace_feedback` 컨텍스트 안에서 이루어져야 합니다. 그래야 피드백을 트레이스에 연결할 수 있고, UI에서 피드백을 볼 때 클릭해 그 피드백을 생성한 트레이스를 확인할 수 있습니다.

## 중간 호출 추적하기

LangSmith는 테스트 케이스를 실행하는 과정에서 일어나는 추적 가능한 모든 중간 호출을 자동으로 추적합니다.

## 테스트를 테스트 스위트로 묶기

기본적으로 한 파일 안의 모든 테스트는 해당하는 데이터셋이 있는 하나의 "테스트 스위트"로 묶입니다. `@pytest.mark.langsmith`에 `test_suite_name` 매개변수를 전달해 케이스별로 테스트가 속할 테스트 스위트를 설정하거나, `LANGSMITH_TEST_SUITE` 환경 변수를 설정해 한 번의 실행에 포함된 모든 테스트를 하나의 테스트 스위트로 묶을 수 있습니다.

```bash
LANGSMITH_TEST_SUITE="SQL app tests" pytest tests/
```

모든 결과를 한곳에서 볼 수 있도록 일반적으로 `LANGSMITH_TEST_SUITE`를 설정하는 것이 좋습니다.

## 실험 이름 지정하기

`LANGSMITH_EXPERIMENT` 환경 변수를 사용해 실험 이름을 지정할 수 있습니다.

```bash
LANGSMITH_TEST_SUITE="SQL app tests" LANGSMITH_EXPERIMENT="baseline" pytest tests/
```

## 실험 메타데이터

각 테스트 실행이 만드는 실험(프로젝트)에 사용자 지정 메타데이터를 첨부할 수 있습니다. 특정 실험에 어떤 모델, 프롬프트 버전, 환경을 사용했는지 추적할 때 유용합니다.

**방법 1: 픽스처(권장)**

`conftest.py`에 세션 범위 픽스처를 정의합니다.

```python
# conftest.py
import os
import pytest

@pytest.fixture(scope="session")
def langsmith_experiment_metadata():
    return {
        "model": "gpt-6.1-sol",
        "prompt_version": "v2.3",
        "environment": os.environ.get("ENV", "local"),
    }
```

픽스처는 동적이며(환경 변수 읽기, 함수 호출 등이 가능) pytest의 `conftest.py` 계층 구조를 따르므로 디렉터리별로 범위를 지정할 수 있습니다.

**방법 2: 환경 변수**

`LANGSMITH_EXPERIMENT_METADATA`를 JSON 문자열로 설정합니다. 코드를 수정하고 싶지 않은 CI/CD 파이프라인에서 유용합니다.

```bash
LANGSMITH_EXPERIMENT_METADATA='{"model":"gpt-6.1-sol","env":"staging"}' pytest tests/
```

픽스처와 환경 변수를 모두 설정하면 픽스처가 우선합니다. 시스템이 관리하는 메타데이터 키(`revision_id`와 git 정보 등)는 항상 사용자가 제공한 키보다 우선합니다.

!!! note

    이 기능을 사용하려면 `langsmith>=0.7.13`이 필요합니다.

## 캐싱

CI에서 커밋마다 LLM을 호출하면 비용이 많이 들 수 있습니다. 시간과 자원을 절약하기 위해 LangSmith에서는 HTTP 요청을 디스크에 캐시할 수 있습니다. 캐싱을 활성화하려면 `langsmith[pytest]`로 설치하고 환경 변수 `LANGSMITH_TEST_CACHE=/my/cache/path`를 설정합니다.

=== "pip"

    ```bash
    pip install -U "langsmith[pytest]"
    LANGSMITH_TEST_CACHE=tests/cassettes pytest tests/my_llm_tests
    ```

=== "uv"

    ```bash
    uv add "langsmith[pytest]"
    LANGSMITH_TEST_CACHE=tests/cassettes pytest tests/my_llm_tests
    ```

모든 요청은 `tests/cassettes`에 캐시되고 이후 실행에서는 그곳에서 불러옵니다. 이 파일을 저장소에 체크인하면 CI에서도 캐시를 사용할 수 있습니다.

`langsmith>=0.4.10`에서는 다음과 같이 개별 URL이나 호스트 이름에 대한 요청에만 선택적으로 캐싱을 활성화할 수 있습니다.

```python
@pytest.mark.langsmith(cached_hosts=["api.openai.com", "https://api.anthropic.com"])
def my_test():
    ...
```

## pytest 기능

`@pytest.mark.langsmith`는 작업에 방해가 되지 않도록 설계되었으며 익숙한 `pytest` 기능과 잘 동작합니다.

### `pytest.mark.parametrize`로 매개변수화하기

`parametrize` 데코레이터를 이전과 같이 사용할 수 있습니다. 매개변수화된 테스트 인스턴스마다 새 테스트 케이스가 만들어집니다.

```python
@pytest.mark.langsmith(output_keys=["expected_sql"])
@pytest.mark.parametrize(
    "user_query, expected_sql",
    [
        ("Get all users from the customers table", "SELECT * FROM customers"),
        ("Get all users from the orders table", "SELECT * FROM orders"),
    ],
)
def test_sql_generation_parametrized(user_query, expected_sql):
    sql = generate_sql(user_query)
    assert sql == expected_sql
```

**참고:** 매개변수화한 목록이 커지면 대신 `evaluate()`를 사용하는 것을 고려해 보세요. 평가를 병렬로 실행하며 개별 실험과 해당 데이터셋을 더 쉽게 제어할 수 있습니다.

### `pytest-xdist`로 병렬 실행하기

평소처럼 [pytest-xdist](https://pytest-xdist.readthedocs.io/en/stable/)를 사용해 테스트 실행을 병렬화할 수 있습니다.

=== "pip"

    ```bash
    pip install -U pytest-xdist
    pytest -n auto tests
    ```

=== "uv"

    ```bash
    uv add pytest-xdist
    pytest -n auto tests
    ```

### `pytest-asyncio`로 비동기 테스트하기

`@pytest.mark.langsmith`는 동기 테스트와 비동기 테스트 모두에서 동작하므로 비동기 테스트를 이전과 똑같이 실행할 수 있습니다.

### `pytest-watch`로 감시 모드 사용하기

감시 모드를 사용하면 테스트를 빠르게 반복할 수 있습니다. 불필요한 LLM 호출을 피하기 위해 테스트 캐싱(아래 참고)을 활성화한 상태에서만 사용할 것을 *적극* 권장합니다.

=== "pip"

    ```bash
    pip install pytest-watch
    LANGSMITH_TEST_CACHE=tests/cassettes ptw tests/my_llm_tests
    ```

=== "uv"

    ```bash
    uv add pytest-watch
    LANGSMITH_TEST_CACHE=tests/cassettes ptw tests/my_llm_tests
    ```

## 풍부한 출력

테스트 실행의 LangSmith 결과를 풍부한 형식으로 표시하려면 `--langsmith-output`을 지정합니다.

```bash
pytest --langsmith-output tests
```

**참고:** 이 플래그는 `langsmith<=0.3.3`에서는 `--output=langsmith`였지만 다른 pytest 플러그인과의 충돌을 피하기 위해 변경되었습니다.

결과가 LangSmith에 업로드되는 동안 실시간으로 업데이트되는 보기 좋은 테이블이 테스트 스위트마다 표시됩니다.

![풍부한 pytest 출력](../../langsmith/img/rich-pytest-outputs.png.webp)

이 기능을 사용할 때 알아 두어야 할 중요한 사항은 다음과 같습니다.

* `pip install -U "langsmith[pytest]"`를 설치했는지 확인하세요.
* 풍부한 출력은 현재 `pytest-xdist`와 함께 동작하지 않습니다.

!!! note

    이 사용자 지정 출력은 표준 pytest 출력을 모두 제거합니다. 예상치 못한 동작을 디버그하려는 경우에는 전체 오류 트레이스를 얻을 수 있도록 일반 pytest 출력을 표시하는 편이 나을 때가 많습니다.

## 드라이런 모드

결과를 LangSmith에 동기화하지 않고 테스트를 실행하려면 환경에서 `LANGSMITH_TEST_TRACKING=false`를 설정합니다.

```bash
LANGSMITH_TEST_TRACKING=false pytest tests/
```

테스트는 정상적으로 실행되지만 실험 로그는 LangSmith로 전송되지 않습니다.

## 기대 조건(Expectations)

LangSmith는 LLM 출력에 대한 기대 조건을 정의하는 데 도움이 되는 [expect](https://reference.langchain.com/python/langsmith/observability/sdk/expect/) 유틸리티를 제공합니다. 예를 들면 다음과 같습니다.

```python
from langsmith import expect

@pytest.mark.langsmith
def test_sql_generation_select_all():
    user_query = "Get all users from the customers table"
    sql = generate_sql(user_query)
    expect(sql).to_contain("customers")
```

이 코드는 이진 "expectation" 점수를 실험 결과에 기록하고, 추가로 기대 조건이 충족되는지 `assert`로 검증하므로 테스트가 실패할 수 있습니다.

`expect`는 "퍼지 매치" 메서드도 제공합니다. 예를 들면 다음과 같습니다.

```python
@pytest.mark.langsmith(output_keys=["expectation"])
@pytest.mark.parametrize(
    "query, expectation",
    [
       ("what's the capital of France?", "Paris"),
    ],
)
def test_embedding_similarity(query, expectation):
    prediction = my_chatbot(query)
    expect.embedding_distance(
        # This step logs the distance as feedback for this run
        prediction=prediction, expectation=expectation
        # Adding a matcher (in this case, 'to_be_*"), logs 'expectation' feedback
    ).to_be_less_than(0.5) # Optional predicate to assert against

    expect.edit_distance(
        # This computes the normalized Damerau-Levenshtein distance between the two strings
        prediction=prediction, expectation=expectation
        # If no predicate is provided below, 'assert' isn't called, but the score is still logged
    )
```

이 테스트 케이스에는 4개의 점수가 할당됩니다.

1. 예측과 기대값 사이의 `embedding_distance`
2. 이진 `expectation` 점수(코사인 거리가 0.5보다 작으면 1, 아니면 0)
3. 예측과 기대값 사이의 `edit_distance`
4. 전체 테스트 통과/실패 점수(이진)

`expect` 유틸리티는 [Jest](https://jestjs.io/docs/expect)의 expect API를 본떠 만들었으며, LLM을 더 쉽게 채점할 수 있도록 바로 사용할 수 있는 기능을 일부 갖추고 있습니다.

## 레거시

#### `@test` / `@unit` 데코레이터

테스트 케이스를 표시하는 레거시 방법은 `@test` 또는 `@unit` 데코레이터를 사용하는 것입니다.

```python
from langsmith import test

@test
def test_foo() -> None:
    pass
```
