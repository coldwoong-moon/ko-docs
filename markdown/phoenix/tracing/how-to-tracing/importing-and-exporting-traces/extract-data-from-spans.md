<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/importing-and-exporting-traces/extract-data-from-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터 내보내기와 스팬 쿼리하기

Phoenix에서 데이터를 가져오는 데 도움이 되는 다양한 옵션

## Phoenix에서 데이터를 내보내는 옵션

| 방법 | 설명 | 유용한 경우 |
| :--- | :--- | :--- |
| [모든 스팬을 데이터프레임으로 다운로드](#downloading-all-spans-as-a-dataframe) | 프로젝트의 모든 스팬을 데이터프레임으로 내보냅니다 | **평가** - Phoenix DSL 대신 pandas를 사용해 로컬에서 스팬을 필터링합니다. |
| [스팬 쿼리](#running-span-queries) | 필터를 기준으로 특정 스팬이나 트레이스를 내보냅니다 | **평가** - Phoenix에서 스팬을 쿼리합니다 |

## Phoenix에 연결하기

시작한 Phoenix 인스턴스를 코드에서 지정하세요. 아래 엔드포인트는 로컬 `phoenix serve`의 기본값입니다. 다른 곳에서 실행되는 배포라면 대신 그 호스트 이름을 사용하세요.

```python
import os

os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "http://localhost:6006"

# Only if the deployment has authentication enabled
# os.environ["PHOENIX_API_KEY"] = "your-api-key"
```

```python
from phoenix.client import Client

client = Client()
```

## 모든 스팬을 데이터프레임으로 다운로드하기

로컬에서 필터링하는 편이 좋다면 `get_spans_dataframe()` 메서드로 모든 스팬을 데이터프레임으로 다운로드할 수도 있습니다.

```python
from phoenix.client import Client

client = Client()

# Download all spans from your default project
client.spans.get_spans_dataframe()

# Download all spans from a specific project
client.spans.get_spans_dataframe(project_name='your project name')
```

## 스팬 쿼리 실행하기

**쿼리 DSL**(도메인 특화 언어)을 사용해 데이터를 쿼리할 수 있습니다.

!!! note

    `.where()` 필터 표현식은 대시보드의 필터 표시줄에서 사용하는 것과 같은 언어입니다. 전체 언어는 [필터 표현식](../filter-expressions.md) 레퍼런스를 참고하세요. 코드로 옮기기 전에 더 즉각적인 피드백을 얻을 수 있도록 Phoenix 대시보드에서 필터를 만들어 보면 도움이 됩니다.

다음은 모든 검색기 스팬을 가져와 입력 값을 선택하는 예제입니다. 이 쿼리의 출력은 모든 검색기 스팬의 입력 값이 담긴 DataFrame입니다.

```python
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

query = SpanQuery().where(
    # Filter for the `RETRIEVER` span kind.
    # The filter condition is a string of valid Python boolean expression.
    "span_kind == 'RETRIEVER'",
).select(
    # Extract the span attribute `input.value` which contains the query for the
    # retriever. Rename it as the `input` column in the output dataframe.
    input="input.value",
)

# The Phoenix Client can take this query and return the dataframe.
client.spans.get_spans_dataframe(query=query)
```

!!! info

    **DataFrame 인덱스** 기본적으로 결과 DataFrame은 `span_id`로 색인되며, `.explode()`를 사용하면 펼친 목록의 인덱스가 추가되어 결과 DataFrame에 멀티 인덱스가 만들어집니다. 특별한 `retrieval.documents` 스팬 어트리뷰트의 경우 추가된 인덱스의 이름은 `document_position`으로 바뀝니다.

### 시간 범위 지정하기

기본적으로 모든 쿼리는 Phoenix 인스턴스에 있는 모든 스팬을 수집합니다. 가장 최근 스팬에 집중하려면 `start_time`과 `end_time`을 사용해 시간 범위를 기준으로 스팬을 가져올 수 있습니다.

```python
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery
from datetime import datetime, timedelta

client = Client()

# Get spans from the last 7 days only
start = datetime.now() - timedelta(days=7)

# Get spans to exclude the last 24 hours
end = datetime.now() - timedelta(days=1)

phoenix_df = client.spans.get_spans_dataframe(start_time=start, end_time=end)
```

### 프로젝트 지정하기

기본적으로 모든 쿼리는 기본 프로젝트나 `PHOENIX_PROJECT_NAME` 환경 변수로 설정한 프로젝트에 대해 실행됩니다. 다른 프로젝트에서 가져오려면 [클라이언트](https://arize.com/docs/phoenix/sdk-api-reference)의 모든 메서드에 있는 `project_name`이라는 선택적 매개변수를 사용하세요

```python
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

# Get spans from a project
client.spans.get_spans_dataframe(project_name="<my-project>")

# Using the query DSL
query = SpanQuery().where("span_kind == 'CHAIN'").select(input="input.value")
client.spans.get_spans_dataframe(query=query, project_name="<my-project>")
```

### 검색된 문서 쿼리하기

검색된 문서를 아래 표와 비슷한 DataFrame으로 추출하려 한다고 가정해 보겠습니다. 여기서 `input`은 검색기에 대한 쿼리, `context`는 각 문서의 내용, `document_position`은 각 스팬의 검색된 문서 목록에서의 (0부터 시작하는) 인덱스를 나타냅니다.

이 DataFrame은 [미리 만들어진 평가](../../../evaluation/pre-built-metrics.md)의 입력으로 바로 사용할 수 있습니다.

| context.span\_id | document\_position | input                                            | context                                                |
| :---------------- | :------------------ | :------------------------------------------------ | :-------------------------------------------------------- |
| 5B8EF798A381     | 0                  | What was the author's motivation for writing ... | In fact, I decided to write a book about ...             |
| 5B8EF798A381     | 1                  | What was the author's motivation for writing ... | I started writing essays again, and wrote a bunch of ... |
| ...              | ...                | ...                                              | ...                                                      |
| E19B7EC3GG02     | 0                  | What did the author learn about ...              | The good part was that I got paid huge amounts of ...    |

다음과 같은 간단한 쿼리로 이 작업을 할 수 있습니다.

```python
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

query = SpanQuery().where(
    # Filter for the `RETRIEVER` span kind.
    # The filter condition is a string of valid Python boolean expression.
    "span_kind == 'RETRIEVER'",
).select(
    # Extract the span attribute `input.value` which contains the query for the
    # retriever. Rename it as the `input` column in the output dataframe.
    input="input.value",
).explode(
    # Specify the span attribute `retrieval.documents` which contains a list of
    # objects and explode the list. Extract the `document.content` attribute from
    # each object and rename it as the `context` column in the output dataframe.
    "retrieval.documents",
    context="document.content",
)

# The Phoenix Client can take this query and return the dataframe.
client.spans.get_spans_dataframe(query=query)
```

### 어트리뷰트 펼치기

문서 내용 외에 문서 점수도 펼치려면 다음과 같이 `.explode()` 메서드에 `document.content`와 함께 `document.score` 어트리뷰트를 추가하면 됩니다. 출력 열의 이름을 지정하려면 키워드 인수가 필요하며, 이 예제에서는 출력 열의 이름을 `context`와 `score`로 지정합니다. (공백이나 기호가 포함된 임의의 출력 이름을 지정하려면 Python의 이중 별표 언패킹 관용구를 사용할 수 있습니다. 예제는 [임의의 출력 열 이름](#arbitrary-output-column-names)을 참고하세요.)

```python
query = SpanQuery().explode(
    "retrieval.documents",
    context="document.content",
    score="document.score",
)
```

### 필터 적용하기

`.where()` 메서드는 유효한 Python 불리언 표현식 문자열인 **필터 표현식**을 받아 일치하는 스팬만 반환합니다. 같은 표현식을 Phoenix UI의 스팬/트레이스 필터 표시줄에서도 사용할 수 있습니다.

```python
query = SpanQuery().where(
    "span_kind == 'RETRIEVER' and 'programming' in input.value"
)
```

어트리뷰트와 주석 접근, 부분 문자열 검색, `is None`, 전체 연산자 집합을 포함한 필터 표현식 언어는 스팬과 세션 모두에 대해 한 곳에 문서화되어 있습니다.

- **[필터 표현식](../filter-expressions.md)**

    스팬 및 세션 필터 언어: 필드, 어트리뷰트, 주석/평가, 부분 문자열 검색, `is None` 등을 다룹니다.

### 어트리뷰트 추출하기

`.select()` 메서드 안에 나열하기만 하면 스팬 어트리뷰트를 선택할 수 있습니다.

```python
query = SpanQuery().select(
    "input.value",
    "output.value",
)
```

#### 출력 열 이름 바꾸기

키워드 인수 방식을 사용해 데이터프레임의 열 이름을 바꿀 수 있습니다. 아래 예제는 어트리뷰트의 원래 이름 대신 `input`과 `output`이라는 두 열을 반환합니다.

```python
query = SpanQuery().select(
    input="input.value",
    output="output.value",
)
```

#### 임의의 출력 열 이름

공백과 기호가 있는 이름처럼 임의의 출력 이름을 원하면 아래와 같이 딕셔너리를 언패킹하는 Python의 이중 별표 관용구를 활용할 수 있습니다.

```python
query = SpanQuery().select(**{
    "Value (Input)": "input.value",
    "Value (Output)": "output.value",
})
```

### 고급 사용법

#### 이어 붙이기

문서 내용을 이어 붙일 수도 있습니다. 아래 쿼리는 기본 구분자인 (이중 줄바꿈)으로 `document.content` 목록을 이어 붙입니다. 출력 열의 이름을 지정하려면 키워드 인수가 필요하며, 이 예제에서는 출력 열의 이름을 `context`로 지정합니다. (공백이나 기호가 포함된 임의의 출력 이름을 지정하려면 Python의 이중 별표 언패킹 관용구를 사용할 수 있습니다. 예제는 [임의의 출력 열 이름](#arbitrary-output-column-names)을 참고하세요.)

```python
query = SpanQuery().concat(
    "retrieval.documents",
    context="document.content",
)
```

#### 특수 구분자

`\n************` 같은 다른 구분자를 원하면 다음과 같이 지정할 수 있습니다.

```python
query = SpanQuery().concat(
    "retrieval.documents",
    context="document.content",
).with_concat_separator(
    separator="\n************\n",
)
```

#### 상위 ID를 인덱스로 사용하기

스팬을 상위 스팬에 조인할 때 유용합니다. 이렇게 하려면 먼저 하위 스팬의 상위 ID를 선택하고 이름을 `span_id`로 바꿔 하위 스팬을 색인합니다. `span_id`가 특별한 열 이름이기 때문에 가능한 방법입니다. 이 이름을 가진 열이 출력 DataFrame의 인덱스가 됩니다.

```python
query = SpanQuery().select(
    span_id="parent_id",
    output="output.value",
)
```

#### 스팬을 상위 스팬에 조인하기

이렇게 하려면 Phoenix에 두 개의 쿼리를 제공하고 결과 데이터프레임을 pandas로 조인하세요.

```python
import pandas as pd
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

parent_df = client.spans.get_spans_dataframe(query=query_for_parent_spans)
child_df = client.spans.get_spans_dataframe(query=query_for_child_spans)

pd.concat(
    [parent_df, child_df],
    axis=1,        # joining on the row indices
    join="inner",  # inner-join by the indices of the dataframes
)
```

### 데이터를 평가에 사용하기

#### LLM 스팬에서 입력과 출력 추출하기

스팬 어트리뷰트 추출에 대한 자세한 내용은 [어트리뷰트 추출하기](#how-to-extract-attributes)를 참고하세요.

```python
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

query = SpanQuery().where(
    "span_kind == 'LLM'",
).select(
    input="input.value",
    output="output.value",
)

# The Phoenix Client can take this query and return a dataframe.
client.spans.get_spans_dataframe(query=query)
```

### 정확성 평가

[정확성 평가](../../../evaluation/pre-built-metrics/correctness.md)의 데이터프레임 입력을 추출하려면 [고급 사용법](#advanced-usage) 섹션에서 설명한 기법을 적용한 다음 쿼리를 사용하세요.

```python
import pandas as pd
from phoenix.client import Client
from phoenix.trace.dsl import SpanQuery

client = Client()

query_for_root_span = SpanQuery().where(
    "parent_id is None",   # Filter for root spans
).select(
    input="input.value",   # Input contains the user's question
    output="output.value", # Output contains the LLM's answer
)

query_for_retrieved_documents = SpanQuery().where(
    "span_kind == 'RETRIEVER'",  # Filter for RETRIEVER span
).select(
    # Rename parent_id as span_id. This turns the parent_id
    # values into the index of the output dataframe.
    span_id="parent_id",
).concat(
    "retrieval.documents",
    context="document.content",
)

root_df = client.spans.get_spans_dataframe(query=query_for_root_span)
docs_df = client.spans.get_spans_dataframe(query=query_for_retrieved_documents)

# Perform an inner join on the two sets of spans.
pd.concat(
    [root_df, docs_df],
    axis=1,
    join="inner",
)
```

출력 DataFrame은 아래와 비슷합니다. `input`에는 질문이, `output` 열에는 답변이, `context` 열에는 검색된 모든 문서를 이어 붙인 내용이 담깁니다.

| context.span\_id | input                               | output                     | context                                            |
| :---------------- | :----------------------------------- | :-------------------------- | :---------------------------------------------------- |
| CDBC4CE34        | What was the author's trick for ... | The author's trick for ... | Even then it took me several years to understand ... |
| ...              | ...                                 | ...                        | ...                                                  |

## 다음 단계

- [프로젝트 평가자](../../../evaluation/project-evaluators/overview.md): 프로젝트에 새 스팬, 트레이스, 세션이 도착할 때 평가합니다.
- [트레이스에 평가 실행하기](../feedback-and-annotations/evaluating-phoenix-traces.md): 쿼리한 스팬을 평가하고 결과를 기록합니다.
