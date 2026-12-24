<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/running-experiments | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# SDK로 실험 실행하기

Python이나 TypeScript에서 Phoenix 클라이언트를 사용해 코드로 데이터셋에 대해 태스크와 평가자를 실행합니다.

코드로 실험을 실행하려면 데이터셋을 불러오고, 태스크와 평가자를 정의하고, 모든 예제에 대해 태스크를 실행합니다. Phoenix는 출력과 점수를 데이터셋의 실험으로 기록합니다.

CI에서 평가를 테스트로 실행하려면 [pytest](../../evaluation/integrations/pytest.md) 또는 [Vitest와 Jest](../../evaluation/integrations/vitest-jest.md)를 사용하세요. 작업마다 k번 시도하며 샌드박스 작업에서 에이전트의 작업을 테스트하려면 [Harbor](../../evaluation/integrations/harbor-ci.md)를 사용하세요. 여러 방법을 비교하려면 [CI에서 평가하기](../../evaluation/integrations/overview.md)를 참고하세요.

## 설정

실험 설정에 필요한 Phoenix 클라이언트와 계측기가 있는지 확인하세요. 예제에서는 OpenAI 계측기로 LLM 호출을 추적합니다.

=== "Python"

    ```sh
    pip install arize-phoenix-client arize-phoenix-otel openinference-instrumentation-openai openai datasets duckdb pandas
    ```

실험을 실행하는 주요 단계는 다음과 같습니다.

1. **데이터셋(예: 데이터프레임) 정의/업로드하기**

    * 데이터셋의 각 레코드를 `Example`이라고 합니다

2. **태스크 정의하기**

    * 태스크는 각 `Example`을 받아 출력을 반환하는 함수입니다

3. **평가자 정의하기**

    * `Evaluator`는 각 `Example`의 출력을 평가하는 함수입니다

4. **실험 실행하기**

    먼저 배포된 Phoenix 인스턴스에 연결하도록 Phoenix 클라이언트를 초기화합니다.

    ```python
    from phoenix.client import Client

    # Initialize client - automatically reads from environment variables:
    # PHOENIX_ENDPOINT, and PHOENIX_API_KEY if authentication is enabled
    client = Client()

    # Or explicitly configure for your Phoenix instance:
    # client = Client(base_url="https://your-phoenix-instance.com", api_key="your-api-key")
    ```

## 데이터셋 불러오기

데이터셋은 데이터프레임 안의 문자열 리스트처럼 단순할 수 있습니다. 실제 프로덕션 데이터를 바탕으로 한 트레이스에서 더 정교한 데이터셋을 추출할 수도 있습니다. 여기서는 LLM에 NBA 경기에 대해 물어볼 작은 질문 목록만 사용합니다.

**pandas 데이터프레임 만들기**

```python
import pandas as pd

df = pd.DataFrame(
    {
        "question": [
            "Which team won the most games?",
            "Which team won the most games in 2015?",
            "Who led the league in 3 point shots?",
        ]
    }
)
```

데이터프레임은 `Client`를 통해 `Phoenix`로 보낼 수 있습니다. `input_keys`와 `output_keys`는 해당 태스크의 입력/출력을 나타내는 데이터프레임의 열 이름입니다. 여기서는 질문만 있으므로 출력은 비워 두었습니다.

**Phoenix에 데이터셋 업로드하기**

```python
dataset = client.datasets.create_dataset(
    name="nba-questions",
    dataframe=df,
    input_keys=["question"],
    output_keys=[],
)
```

데이터셋의 각 행을 `Example`이라고 합니다.

## 태스크 만들기

태스크는 JSON으로 직렬화할 수 있는 출력을 반환하는 모든 함수나 프로세스입니다. 태스크는 `async` 함수일 수도 있지만 여기서는 단순하게 동기 함수를 사용합니다. 태스크가 인수 하나를 받는 함수라면 그 인수는 데이터셋 예제의 `input` 필드에 바인딩됩니다.

```python
def task(x):
    return ...
```

예제 태스크는 LLM에 질문으로 SQL 쿼리를 만들도록 요청한 다음 데이터베이스에서 쿼리를 실행해 결과 집합을 가져옵니다.

**데이터베이스 설정하기**

```python
import duckdb
from datasets import load_dataset

data = load_dataset("suzyanil/nba-data")["train"]
conn = duckdb.connect(database=":memory:", read_only=False)
conn.register("nba", data.to_pandas())
```

**프롬프트와 LLM 설정하기**

```python
from textwrap import dedent

import openai

# Create OpenAI client (separate from Phoenix client)
openai_client = openai.Client()
columns = conn.query("DESCRIBE nba").to_df().to_dict(orient="records")

LLM_MODEL = "gpt-4o"

columns_str = ",".join(column["column_name"] + ": " + column["column_type"] for column in columns)
system_prompt = dedent(f"""
You are a SQL expert, and you are given a single table named nba with the following columns:
{columns_str}\n
Write a SQL query corresponding to the user's
request. Return just the query text, with no formatting (backticks, markdown, etc.).""")

def generate_query(question):
    response = openai_client.chat.completions.create(
        model=LLM_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": question},
        ],
    )
    return response.choices[0].message.content

def execute_query(query):
    return conn.query(query).fetchdf().to_dict(orient="records")

def text2sql(question):
    results = error = None
    query = None
    try:
        query = generate_query(question)
        results = execute_query(query)
    except duckdb.Error as e:
        error = str(e)
    return {"query": query, "results": results, "error": error}
```

**`task`를 함수로 정의하기**

데이터셋의 각 행은 `Example` 객체로 캡슐화됩니다. 입력 키는 데이터셋을 업로드할 때 정의했습니다.

```python
def task(x):
    return text2sql(x["question"])
```

**더 복잡한 `task` 입력**

더 복잡한 태스크는 추가 정보를 사용할 수 있습니다. 데이터셋 예제와 연결된 특수한 값에 바인딩되는 특정 매개변수 이름으로 태스크 함수를 정의하면 이 값에 접근할 수 있습니다.

| 매개변수 이름 | 설명          | 예제                    |
| :-------------- | :-------------------- | :-------------------------- |
| `input`        | 예제 입력        | `def task(input): ...`     |
| `expected`     | 예제 출력       | `def task(expected): ...`  |
| `reference`    | `expected`의 별칭 | `def task(reference): ...` |
| `metadata`     | 예제 메타데이터     | `def task(metadata): ...`  |
| `example`      | `Example` 객체     | `def task(example): ...`   |

`task`는 위의 인수 이름을 개수와 순서에 상관없이 받는 동기 또는 비동기 함수로 정의할 수 있습니다!

## 평가자 정의하기

평가자는 태스크 출력을 받아 평가를 반환하는 모든 함수입니다. 여기서는 쿼리가 데이터베이스에서 결과를 가져오는 데 성공했는지만 확인합니다.

```python
def no_error(output) -> bool:
    return not bool(output.get("error"))

def has_results(output) -> bool:
    return bool(output.get("results"))
```

## 실험 실행하기

**OpenAI 계측하기**

LLM을 계측하면 실험에 연결되는 스팬과 트레이스도 얻을 수 있으며, Phoenix UI에서 살펴볼 수 있습니다.

```python
from openinference.instrumentation.openai import OpenAIInstrumentor

from phoenix.otel import register

tracer_provider = register()
OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
```

**태스크와 평가자 실행하기**

위에서 정의한 구성 요소로 `run_experiment`를 호출하기만 하면 실험이 실행됩니다. 실험 결과는 Phoenix에 나타납니다.

=== "Python"

    ```python
    experiment = client.experiments.run_experiment(
        dataset=dataset,
        task=task,
        evaluators=[no_error, has_results]
    )
    ```

## 평가 더 추가하기

실험이 실행된 뒤 평가를 더 붙이려면 `evaluate_experiment`를 사용하세요.

```python
evaluators = [
    # add evaluators here
]
experiment = client.experiments.evaluate_experiment(
    experiment=experiment,
    evaluators=evaluators
)
```

원래의 `experiment` 객체에 더 이상 접근할 수 없다면 클라이언트 메서드 `get_experiment`로 Phoenix에서 가져올 수 있습니다.

```python
experiment_id = "experiment-id" # set your experiment ID here
experiment = client.experiments.get_experiment(experiment_id=experiment_id)
evaluators = [
    # add evaluators here
]
experiment = client.experiments.evaluate_experiment(
    experiment=experiment,
    evaluators=evaluators
)
```

### 드라이 런

전체 데이터셋에 적용하기 전에 태스크 함수나 평가자를 빠르게 점검하고 싶을 때가 있습니다. 이를 위해 `run_experiment()`와 `evaluate_experiment()`에는 모두 `dry_run=` 매개변수가 있습니다. 이 매개변수를 사용하면 Phoenix 서버로 데이터를 보내지 않고 작은 부분집합에 대해 태스크와 평가자를 실행합니다. `dry_run=True`로 설정하면 데이터셋에서 샘플 하나를 선택하고, `dry_run=3`처럼 숫자로 설정하면 여러 개를 선택합니다. 샘플링은 결정적이므로 디버깅을 위해 계속 다시 실행할 수 있습니다.

## 실험 재개하기

긴 실험이 항상 한 번에 끝나지는 않습니다. 노트북이 중단되거나, 제공자에 장애가 생기거나, 도중에 Ctrl+C를 누르면 일부 실행이 누락되거나 오류가 난 실험이 남습니다. 처음부터 다시 시작하는 대신 `resume_experiment`를 호출하세요. 이 메서드는 성공한 실행이 없는 (예제, 반복) 쌍을 찾아 그것에 대해서만 태스크를 실행한 다음, 전달한 평가자를 아직 해당 평가가 없는 실행에 적용합니다. 이미 성공한 실행은 그대로 둡니다.

=== "Python"

    ```python
    client.experiments.resume_experiment(
        experiment_id="experiment-id",  # set your experiment ID here
        task=task,
        evaluators=[
            # same evaluators you used in run_experiment
        ],
    )
    ```

재개가 오류가 난 실행을 대체하면 실행의 ID는 유지되지만, 그 실행에 붙은 LLM 평가나 코드 평가는 실패한 출력에 대해 매긴 점수이므로 삭제되고 평가자가 새 출력에 대해 다시 점수를 매깁니다. 실행에 달린 사람의 주석은 유지됩니다. 이 동작에는 Phoenix 서버 20.21.3 이상이 필요합니다.

모든 태스크가 끝났지만 일부 평가가 누락되거나 실패했다면 대신 `resume_evaluation`을 사용하세요. 이 메서드는 각 평가자를 이름으로 기존 평가와 대응시키고 아직 성공한 평가가 없는 실행에 대해서만 평가자를 실행하므로, 끝난 실험에 새 평가자를 추가하거나 평가자 장애 후 재시도하는 가장 저렴한 방법입니다. `resume_evaluation`은 태스크 오류가 있는 실행을 건너뜁니다. 실패한 태스크를 다시 실행하려면 `resume_experiment`를 사용하세요. 반면 `evaluate_experiment`는 태스크 오류가 있는 실행을 포함해 모든 실행에 다시 점수를 매기고 같은 이름의 평가를 덮어씁니다. 태스크는 실행하지 않으므로 누락된 실행은 그대로 누락됩니다.

[다이어그램: resume_experiment, resume_evaluation, evaluate_experiment가 다루는 실행과 평가](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/experiment-resume.html?theme=light&layout=wide&v=b043b409e8a7ef81)

=== "Python"

    ```python
    client.experiments.resume_evaluation(
        experiment_id="experiment-id",
        evaluators={"no_error": no_error},  # runs only where "no_error" is missing
    )
    ```

!!! note

    `resume_experiment`와 `resume_evaluation`은 결과의 리스트를 반환하는 평가자를 지원하지 않습니다. 재개 기능은 이러한 평가자가 이미 실행되었는지 알 수 없으므로 호출할 때마다 다시 실행하게 됩니다. 각 평가자는 이름이 자신의 키와 일치하는 결과 하나를 반환해야 합니다.

## 결과 검토하기

SDK로 실행한 실험은 Phoenix의 데이터셋 페이지에 나타납니다. 그곳에서 필터링하고 비교하고 검토하는 방법은 [UI에서 실험 실행하기](running-experiments-in-the-ui.md#filter-experiments)를 참고하세요. 두 프롬프트를 비교하는 전체 코드 예제는 [코드로 프롬프트 변경 평가하기](evaluate-a-prompt-change.md)를 참고하세요.

## 다음 단계

- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전 관리하고, 테스트하고, 개선합니다.
- [실험에서 평가자 사용하기](using-evaluators.md): 각 실행을 평가하는 평가자를 작성합니다.
