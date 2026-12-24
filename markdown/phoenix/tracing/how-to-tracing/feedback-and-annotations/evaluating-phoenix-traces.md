<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 트레이스에 평가 실행하기

LLM 심사자로 애플리케이션에 레이블을 붙이고 점수를 매기는 방법

Phoenix에 캡처된 트레이스를 평가하고 결과를 Phoenix UI에 다시 기록할 수 있습니다.

이 과정은 [실험 빠른 시작](../../../get-started/get-started-experiments.md)과 비슷하지만, 자체 데이터셋을 만들거나 기존 외부 데이터셋을 사용하는 대신 Phoenix에서 트레이스 데이터셋을 내보내고 평가 결과를 Phoenix에 기록합니다.

### 의존성 설치 및 환경 변수 설정

```bash
pip install -q arize-phoenix
pip install -q openai
```

```py
import os
from getpass import getpass

import dotenv

dotenv.load_dotenv()

if not (openai_api_key := os.getenv("OPENAI_API_KEY")):
    openai_api_key = getpass("🔑 Enter your OpenAI API key: ")

os.environ["OPENAI_API_KEY"] = openai_api_key
```

### Phoenix에 연결하기

시작한 Phoenix 인스턴스를 코드에서 지정하세요. 아래 엔드포인트는 로컬 `phoenix serve`의 기본값입니다. 다른 곳에서 실행되는 배포라면 대신 그 호스트 이름을 사용하세요.

```python
import os

os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "http://localhost:6006"

# Only if the deployment has authentication enabled
# os.environ["PHOENIX_API_KEY"] = "your-api-key"
```

Phoenix를 설정했으므로 이제 그 인스턴스를 OpenTelemetry에 등록할 수 있습니다. 그러면 여기에서 애플리케이션의 트레이스를 수집할 수 있습니다.

```python
from phoenix.otel import register

tracer_provider = register(project_name="evaluating_traces_quickstart")
```

### 트레이스 데이터셋 준비하기

예제를 완전히 실행할 수 있도록 먼저 트레이스를 생성해 Phoenix에서 추적합니다. 보통은 이미 Phoenix에 트레이스가 캡처되어 있으므로 "Phoenix에서 트레이스 데이터셋 내려받기"로 건너뛰면 됩니다

```bash
%%bash
pip install -q openinference-instrumentation-openai
```

```python
from openinference.instrumentation.openai import OpenAIInstrumentor

OpenAIInstrumentor().instrument(tracer_provider=tracer_provider)
```

```python
from openai import OpenAI

# Initialize OpenAI client
client = OpenAI()

# Function to generate a joke
def generate_joke():
    response = client.chat.completions.create(
        model="gpt-5.6-terra",
        messages=[
            {"role": "system", "content": "You are a helpful assistant that generates jokes."},
            {"role": "user", "content": "Tell me a joke."},
        ],
    )
    joke = response.choices[0].message.content
    return joke

# Generate 5 different jokes
jokes = []
for _ in range(5):
    joke = generate_joke()
    jokes.append(joke)
    print(f"Joke {len(jokes)}:\n{joke}\n")

print(f"Generated {len(jokes)} jokes and tracked them in Phoenix.")
```

### Phoenix에서 트레이스 데이터셋 내려받기

```py
from phoenix.client import Client

spans_df = Client().spans.get_spans_dataframe(project_name="evaluating_traces_quickstart")
spans_df.head()
```

### 평가 생성하기

트레이스 데이터셋이 준비되었으므로 각 트레이스에 대한 평가를 생성할 수 있습니다. 평가는 여러 가지 방법으로 생성할 수 있습니다. 최종 목표는 트레이스에 대한 레이블이나 점수의 집합을 얻는 것입니다.

다음을 사용해 평가를 생성할 수 있습니다.

* 일반 코드

* 내장 평가자와 사용자 지정 평가자를 모두 지원하는 [Phoenix evals](../../../evaluation/llm-evals.md) 라이브러리.

* 다른 평가 패키지

평가 결과의 형식만 올바르다면 Phoenix에 업로드해 UI에서 시각화할 수 있습니다.

### 코드 평가 예제

일반 코드로 평가를 생성하는 간단한 예제부터 시작하겠습니다. OpenAI는 농담을 반복하는 습관이 있으므로, 농담이 이전 농담의 반복인지 레이블을 붙이는 평가를 생성합니다.

```python
# Create a new DataFrame with selected columns
eval_df = spans_df[["context.span_id", "attributes.llm.output_messages"]].copy()
eval_df.set_index("context.span_id", inplace=True)

# Create a list to store unique jokes
unique_jokes = set()

# Function to check if a joke is a duplicate
def is_duplicate(joke_data):
    joke = joke_data[0]["message.content"]
    if joke in unique_jokes:
        return True
    else:
        unique_jokes.add(joke)
        return False

# Apply the is_duplicate function to create the new column
eval_df["label"] = eval_df["attributes.llm.output_messages"].apply(is_duplicate)

# Convert boolean to integer (0 for False, 1 for True)
eval_df["label"] = eval_df["label"]
eval_df["score"] = eval_df["label"].astype(int)
eval_df["label"] = eval_df["label"].astype(str)

# Reset unique_jokes list to ensure correct results if the cell is run multiple times
unique_jokes.clear()
```

이제 각 농담이 이전 농담의 반복인지 나타내는 열이 있는 DataFrame이 생겼습니다. 이를 Phoenix에 업로드하겠습니다.

### Phoenix에 평가 업로드하기

evals\_df에는 span\_id 열과 평가 결과 열이 있습니다. span\_id를 통해 Phoenix에서 평가를 올바른 트레이스와 연결할 수 있습니다. Phoenix는 UI에 표시할 "label"과 "score"라는 이름의 열도 자동으로 찾습니다.

```python
from phoenix.client import Client

Client().spans.log_span_annotations_dataframe(dataframe=eval_df, annotation_name="duplicate", annotator_kind="CODE")
```

이제 Phoenix UI에서 평가를 볼 수 있습니다!

### LLM 평가 예제

[Phoenix Evals](https://arize.com/docs/phoenix/evaluation/evals) 라이브러리를 사용해 농담을
"nerdy" 또는 "not nerdy"로 분류하는 LLM-as-a-judge 평가자를 정의해 보겠습니다.

```python
from phoenix.evals import ClassificationEvaluator
from phoenix.evals.llm import LLM

prompt_template = """
Determine whether the following joke can be classified as "nerdy" or "not nerdy".
A nerdy joke is defined as a joke that is related to science, math, or technology.

Joke: {joke}
"""

nerdy_evaluator = ClassificationEvaluator(
    name="nerdiness",
    llm=LLM(provider="openai", model="gpt-4o-mini"),
    prompt_template=prompt_template,
    choices=["nerdy", "not nerdy"], # you could map these labels to scores, but we refrain from judgement here
)
```

이 평가자를 트레이스 데이터셋에 실행해 보겠습니다.

```python
from phoenix.evals import async_evaluate_dataframe

# isolate the joke content in its own column
eval_df["joke"] = eval_df["attributes.llm.output_messages"].apply(lambda x: x[0]["message.content"])

results_df = await async_evaluate_dataframe(eval_df, evaluators=[nerdy_evaluator])
```

그런 다음 결과를 주석으로 Phoenix에 업로드합니다.

```python
from phoenix.client import Client
from phoenix.evals.utils import to_annotation_dataframe

annotation_df = to_annotation_dataframe(results_df)
Client().spans.log_span_annotations_dataframe(dataframe=annotation_df)
```

## 다음 단계

- [실험](../../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [SDK로 실험 실행하기](../../../datasets-and-experiments/how-to-experiments/running-experiments.md): 코드로 데이터셋에서 애플리케이션을 테스트합니다.
- [LLM as a judge](../../../evaluation/concepts-evals/llm-as-a-judge.md): 모델이 애플리케이션의 출력을 판단하는 방식입니다.
