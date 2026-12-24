<!-- 원문: https://docs.langchain.com/langsmith/manage-datasets-programmatically | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프로그램으로 데이터셋을 만들고 관리하는 방법

Python과 TypeScript SDK를 사용해 프로그램으로 데이터셋을 관리할 수 있습니다. 데이터셋을 만들고, 수정하고, 삭제하고, 예제를 추가하는 작업이 포함됩니다.

## 데이터셋 만들기

### 값의 리스트로 데이터셋 만들기

클라이언트로 데이터셋을 만드는 가장 유연한 방법은 입력과 선택적 출력의 리스트로 예제를 만드는 것입니다. 다음은 예제입니다.

각 예제에 메모나 출처 같은 임의의 메타데이터를 추가할 수 있습니다. 메타데이터는 딕셔너리로 저장됩니다.

!!! note

    만들 예제가 많다면 `create_examples`/`createExamples` 메서드를 사용해 한 번의 요청으로 여러 예제를 만드는 것을 고려하세요. 예제를 하나만 만든다면 `create_example`/`createExample` 메서드를 사용할 수 있습니다.

=== "Python"

    ```python
    from langsmith import Client

    examples = [
      {
        "inputs": {"question": "What is the largest mammal?"},
        "outputs": {"answer": "The blue whale"},
        "metadata": {"source": "Wikipedia"},
      },
      {
        "inputs": {"question": "What do mammals and birds have in common?"},
        "outputs": {"answer": "They are both warm-blooded"},
        "metadata": {"source": "Wikipedia"},
      },
      {
        "inputs": {"question": "What are reptiles known for?"},
        "outputs": {"answer": "Having scales"},
        "metadata": {"source": "Wikipedia"},
      },
      {
        "inputs": {"question": "What's the main characteristic of amphibians?"},
        "outputs": {"answer": "They live both in water and on land"},
        "metadata": {"source": "Wikipedia"},
      },
    ]

    client = Client()
    dataset_name = "Elementary Animal Questions"

    # Storing inputs in a dataset lets us
    # run chains and LLMs over a shared set of examples.
    dataset = client.create_dataset(
      dataset_name=dataset_name, description="Questions and answers about animal phylogenetics.",
    )

    # Prepare inputs, outputs, and metadata for bulk creation
    client.create_examples(
      dataset_id=dataset.id,
      examples=examples
    )
    ```

### 트레이스로 데이터셋 만들기

트레이스의 실행(스팬)으로 데이터셋을 만들 때도 같은 방법을 사용할 수 있습니다. 실행을 가져오고 필터링하는 **더 많은** 예제는 [트레이스 내보내기](export-traces.md) 안내를 참고하세요. 다음은 예제입니다.

!!! note

    에이전트 환경을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요건과 BYOC용 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

=== "Python"

    ```python
    import asyncio
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        dataset_name = "Example Dataset"
        # Replace with your agent ID and environment
        project_id = (await client.sessions.resolve(**agent_address("support-agent", "production"))).session_id

        # Filter runs to add to the dataset
        runs = [
            run
            async for run in client.runs.query(
                project_ids=[project_id],
                min_start_time=datetime.now(timezone.utc) - timedelta(days=7),
                is_root=True,
                has_error=False,
                selects=["INPUTS", "OUTPUTS"],
            )
        ]

        dataset = client.create_dataset(dataset_name, description="An example dataset")

        # Prepare inputs and outputs for bulk creation
        examples = [{"inputs": run.inputs, "outputs": run.outputs} for run in runs]

        # Use the bulk create_examples method
        client.create_examples(dataset_id=dataset.id, examples=examples)

    asyncio.run(main())
    ```

### CSV 파일로 데이터셋 만들기

이 절에서는 CSV 파일을 업로드해 데이터셋을 만드는 방법을 보여 줍니다.

먼저 CSV 파일에 입력 키와 출력 키를 나타내는 열이 올바르게 갖춰져 있는지 확인하세요. 업로드할 때 이 키를 사용해 데이터를 올바르게 매핑합니다. 데이터셋의 이름과 설명을 선택적으로 지정할 수 있습니다. 지정하지 않으면 파일 이름이 데이터셋 이름으로 사용되고 설명은 제공되지 않습니다.

=== "Python"

    ```python
    from langsmith import Client
    import os

    client = Client()
    csv_file = 'path/to/your/csvfile.csv'
    input_keys = ['column1', 'column2'] # replace with your input column names
    output_keys = ['output1', 'output2'] # replace with your output column names

    dataset = client.upload_csv(
      csv_file=csv_file,
      input_keys=input_keys,
      output_keys=output_keys,
      name="My CSV Dataset",
      description="Dataset created from a CSV file",
      data_type="kv"
    )
    ```

### pandas DataFrame으로 데이터셋 만들기(Python 전용)

Python 클라이언트는 pandas 데이터프레임에서 데이터셋을 업로드하는 편의 메서드를 추가로 제공합니다.

```python
from langsmith import Client
import os
import pandas as pd

client = Client()
df = pd.read_parquet('path/to/your/myfile.parquet')
input_keys = ['column1', 'column2'] # replace with your input column names
output_keys = ['output1', 'output2'] # replace with your output column names

dataset = client.upload_dataframe(
    df=df,
    input_keys=input_keys,
    output_keys=output_keys,
    name="My Parquet Dataset",
    description="Dataset created from a parquet file",
    data_type="kv" # The default
)
```

## 데이터셋 가져오기

Python과 TypeScript SDK의 `list_datasets`/`listDatasets` 메서드를 사용해 프로그램으로 LangSmith에서 데이터셋을 가져올 수 있습니다. 다음은 자주 쓰이는 호출입니다.

!!! info

    아래 코드 조각을 실행하기 전에 클라이언트를 초기화하세요.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()
    ```

### 모든 데이터셋 쿼리하기

=== "Python"

    ```python
    datasets = client.list_datasets()
    ```

### 이름으로 데이터셋 나열하기

정확한 이름으로 검색하려면 다음과 같이 합니다.

=== "Python"

    ```python
    datasets = client.list_datasets(dataset_name="My Test Dataset 1")
    ```

대소문자를 구분하지 않는 부분 문자열로 검색하려면 다음과 같이 합니다.

=== "Python"

    ```python
    datasets = client.list_datasets(dataset_name_contains="some substring")
    ```

### 타입으로 데이터셋 나열하기

타입으로 데이터셋을 필터링할 수 있습니다.

=== "Python"

    ```python
    datasets = client.list_datasets(data_type="kv")
    ```

## 예제 가져오기

Python과 TypeScript SDK의 `list_examples`/`listExamples` 메서드를 사용해 프로그램으로 LangSmith에서 예제를 가져올 수 있습니다. 다음은 자주 쓰이는 호출입니다.

!!! info

    아래 코드 조각을 실행하기 전에 클라이언트를 초기화하세요.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()
    ```

### 데이터셋의 모든 예제 나열하기

데이터셋 ID로 필터링할 수 있습니다.

=== "Python"

    ```python
    examples = client.list_examples(dataset_id="c9ace0d8-a82c-4b6c-13d2-83401d68e9ab")
    ```

또는 데이터셋 이름으로 필터링할 수 있습니다(쿼리하려는 데이터셋 이름과 정확히 일치해야 합니다).

=== "Python"

    ```python
    examples = client.list_examples(dataset_name="My Test Dataset")
    ```

### ID로 예제 나열하기

ID로 여러 예제를 한꺼번에 나열할 수도 있습니다.

=== "Python"

    ```python
    example_ids = [
      '734fc6a0-c187-4266-9721-90b7a025751a',
      'd6b4c1b9-6160-4d63-9b61-b034c585074f',
      '4d31df4e-f9c3-4a6e-8b6c-65701c2fed13',
    ]

    examples = client.list_examples(example_ids=example_ids)
    ```

### 메타데이터로 예제 나열하기

메타데이터로 예제를 필터링할 수도 있습니다. 다음은 특정 메타데이터 키-값 쌍을 가진 예제를 쿼리하는 예입니다. 내부적으로는 예제의 메타데이터에 지정한 키-값 쌍이 들어 있는지 확인합니다.

예를 들어 메타데이터가 `{"foo": "bar", "baz": "qux"}`인 예제가 있다면 `{foo: bar}`와 `{baz: qux}`가 모두 일치하며, `{foo: bar, baz: qux}`도 일치합니다.

=== "Python"

    ```python
    examples = client.list_examples(dataset_name=dataset_name, metadata={"foo": "bar"})
    ```

### 구조화된 필터로 예제 나열하기

함수 형태의 필터 구문을 사용해 데이터셋 예제를 선택합니다.

!!! note

    이 기능은 현재 Python SDK v0.1.83 이상과 TypeScript SDK v0.1.35 이상에서만 사용할 수 있습니다.

    또한 구조화된 필터 쿼리 언어는 `metadata` 필드에 대해서만 지원됩니다.

`has` 연산자로 특정 키/값 쌍이 담긴 메타데이터 필드를 가진 예제를, `exists` 연산자로 특정 키가 담긴 메타데이터 필드를 가진 예제를 가져올 수 있습니다. 또한 `and` 연산자로 여러 필터를 연결하고 `not` 연산자로 필터를 부정할 수 있습니다.

=== "Python"

    ```python
    examples = client.list_examples(
      dataset_name=dataset_name,
      filter='and(not(has(metadata, \'{"foo": "bar"}\')), exists(metadata, "tenant_id"))'
    )
    ```

## 예제 수정하기

### 예제 하나 수정하기

Python과 TypeScript SDK의 `update_example`/`updateExample` 메서드를 사용해 프로그램으로 LangSmith의 예제를 수정할 수 있습니다. 다음은 예제입니다.

=== "Python"

    ```python
    client.update_example(
      example_id=example.id,
      inputs={"input": "updated input"},
      outputs={"output": "updated output"},
      metadata={"foo": "bar"},
      split="train"
    )
    ```

### 예제 일괄 수정하기

Python과 TypeScript SDK의 `update_examples`/`updateExamples` 메서드를 사용해 한 번의 요청으로 여러 예제를 프로그램으로 수정할 수도 있습니다. 다음은 예제입니다.

=== "Python"

    ```python
    client.update_examples(
      example_ids=[example.id, example_2.id],
      inputs=[{"input": "updated input 1"}, {"input": "updated input 2"}],
      outputs=[
          {"output": "updated output 1"},
          {"output": "updated output 2"},
      ],
      metadata=[{"foo": "baz"}, {"foo": "qux"}],
      splits=[["training", "foo"], "training"] # Splits can be arrays or standalone strings
    )
    ```
