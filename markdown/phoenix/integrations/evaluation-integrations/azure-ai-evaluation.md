<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/azure-ai-evaluation | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Microsoft Azure AI Evaluation

GroundednessEvaluator 같은 Microsoft Azure AI Evaluation 평가자를 사용해 Phoenix 트레이스를 채점하고 Phoenix 실험에 점수를 매깁니다.

| 언어 | Phoenix의 결과 | 라이브러리 |
| --- | --- | --- |
| Python | 스팬 주석 · 실험 평가 | [azure-ai-evaluation](https://pypi.org/project/azure-ai-evaluation/) |

[Microsoft Azure AI Evaluation](https://learn.microsoft.com/en-us/python/api/overview/azure/ai-evaluation-readme) 라이브러리는 심사자로서의 LLM 평가자(근거성, 관련성, 일관성, 유창성, 콘텐츠 안전)와 결정적 NLP 점수기(BLEU, F1, ROUGE, METEOR)를 제공합니다. Phoenix와 함께 두 가지 방법으로 사용할 수 있습니다.

- **흐름 1**은 `GroundednessEvaluator`로 기존 Phoenix 트레이스를 채점하고 점수를 스팬 주석으로 다시 기록합니다.
- **흐름 2**는 작은 데이터셋을 업로드하고, 같은 평가자로 Phoenix 실험을 실행하고, 각 실행의 점수를 기록합니다.

두 흐름은 같은 설정을 공유합니다. 아래 코드 블록은 하나의 스크립트 `app.py`의 부분입니다. 각 블록이 앞선 블록의 임포트와 변수를 사용하므로 순서대로 실행하세요.

## 사전 준비

- Python 3.11 이상
- [OpenAI Platform](https://platform.openai.com/api-keys)에서 얻은 `OPENAI_API_KEY`. 추적 대상 모델과 `GroundednessEvaluator`의 심사 모델에 모두 사용됩니다.
- 실행 중인 Phoenix 인스턴스. [Phoenix 설정](../../get-started.md)을 참고하세요.

## 설치

```bash
pip install azure-ai-evaluation arize-phoenix-otel arize-phoenix-client openai openinference-instrumentation-openai pandas
```

## 자격 증명 설정하기

```bash
export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"
export OPENAI_API_KEY="<your-openai-api-key>"

# Only if your Phoenix instance has authentication enabled
# export PHOENIX_API_KEY="<your-phoenix-api-key>"
```

## 평가자 정의하기

공유 설정은 `gpt-4.1-mini`를 사용하는 Microsoft `GroundednessEvaluator`, 두 흐름이 점수를 매기는 두 행짜리 데이터셋, Phoenix 클라이언트를 만듭니다. `azure-ai-evaluation`은 GPT-5 및 o 시리즈 추론 모델이 거부하는 레거시 `max_tokens` 매개변수를 보내므로 심사 모델을 `gpt-4.1-mini`로 고정합니다. `gpt-4.1-mini`는 `max_tokens`를 기본적으로 받습니다. 심사자는 `OPENAI_BASE_URL`을 설정했다면 그 URL을, 설정하지 않았다면 `https://api.openai.com/v1`을 호출합니다.

```python title="app.py"
import json
import os
import time
from typing import Any

import pandas as pd
from azure.ai.evaluation import GroundednessEvaluator
from phoenix.client import Client

TIMESTAMP = int(time.time())

# Microsoft GroundednessEvaluator scores 1–5: higher means better grounded
# in the supplied context. 5 means fully supported; 1 means the response
# directly contradicts the context.
groundedness = GroundednessEvaluator(
    model_config={
        "type": "openai",
        "api_key": os.environ["OPENAI_API_KEY"],
        "model": "gpt-4.1-mini",
        "base_url": os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1"),
    }
)

# Two-row dataset: row 0 is factual (the answer matches the reference),
# row 1 is hallucinated. Both flows grade these same rows.
ROWS = [
    {
        "input": "What is the capital of France?",
        "output": "Paris is the capital of France.",
        "reference": "Paris is the capital and most populous city of France.",
    },
    {
        "input": "What is the capital of France?",
        "output": "Berlin is the capital of France.",
        "reference": "Paris is the capital and most populous city of France.",
    },
]

px_client = Client()
```

## 흐름 1: 기존 트레이스 평가하기

### LLM 호출 몇 개 추적하기

OpenAI 자동 계측으로 Phoenix 추적을 등록하고, 트레이스에 예측 가능한 텍스트가 담기도록 알려진 답변을 그대로 따라 하는 호출을 두 번 수행한 다음, 만들어진 스팬을 Phoenix에서 다시 가져옵니다. 스팬은 `PHOENIX_PROJECT_NAME`의 프로젝트로 가며, 설정하지 않았다면 새 `azure-ai-evaluation-tracing-example-<timestamp>` 프로젝트로 갑니다. 코드는 `traced_after` 이후에 시작하는 스팬만 가져오므로 프로젝트의 이전 스팬은 채점되지 않습니다.

```python title="app.py"
from datetime import datetime, timezone

from openai import OpenAI
from phoenix.otel import register

PROJECT_NAME = os.environ.get(
    "PHOENIX_PROJECT_NAME", f"azure-ai-evaluation-tracing-example-{TIMESTAMP}"
)

# auto_instrument=True picks up the installed OpenInference OpenAI instrumentor.
tracer_provider = register(project_name=PROJECT_NAME, auto_instrument=True)

# Fetch only the spans that this run creates, even in a project that has older spans.
traced_after = datetime.now(timezone.utc)

oai = OpenAI()
for row in ROWS:
    oai.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a fact-recall assistant. The user states the "
                    "exact answer to use; reply with that verbatim."
                ),
            },
            {
                "role": "user",
                "content": (f"Question: {row['input']}\nAnswer (reply verbatim): {row['output']}"),
            },
        ],
    )

tracer_provider.force_flush()
print(f"Project: {PROJECT_NAME}")

spans_df = None
for _ in range(12):
    time.sleep(5)
    spans_df = px_client.spans.get_spans_dataframe(
        project_identifier=PROJECT_NAME, start_time=traced_after
    )
    if len(spans_df) >= len(ROWS):
        break
else:
    raise RuntimeError("Spans never appeared after 60s")

spans_df = spans_df.sort_values("start_time").reset_index(drop=True)
```

### 평가자 실행하기

`GroundednessEvaluator`는 동기이므로 질문, 스팬의 응답, 참조 컨텍스트로 스팬마다 한 번씩 호출하세요. OpenAI 계측기는 전체 응답을 `attributes.output.value`에 JSON으로 기록하므로 코드는 거기에서 메시지 텍스트를 읽습니다.

원시 `groundedness` 값은 심사 모델이 매긴 1~5점이며 실행마다 1점씩 달라질 수 있습니다. 예제는 `groundedness_result`(기본 임계값 3에 대한 `pass` 또는 `fail`)로 채점하고 `1.0`이나 `0.0`으로 정규화하므로 실행 간에 점수가 안정적입니다. 원시 1~5 숫자를 유지하려면 대신 `float(result["groundedness"])`를 사용하세요.

```python title="app.py"
scores = []
labels = []
explanations = []
for row, output_value in zip(ROWS, spans_df["attributes.output.value"]):
    result = groundedness(
        query=row["input"],
        response=json.loads(output_value)["choices"][0]["message"]["content"],
        context=row["reference"],
    )
    passed = result["groundedness_result"] == "pass"
    scores.append(1.0 if passed else 0.0)
    labels.append("grounded" if passed else "ungrounded")
    explanations.append(result.get("groundedness_reason", ""))
```

### Phoenix에 평가 기록하기

`log_span_annotations_dataframe`은 스팬 ID를 인덱스로 하고 `score`, `label`, `explanation` 열이 있는 데이터프레임을 읽어 각 행을 해당 스팬에 주석으로 연결합니다.

```python title="app.py"
eval_df = pd.DataFrame(
    {
        "span_id": spans_df["context.span_id"],
        "score": scores,
        "label": labels,
        "explanation": explanations,
    }
).set_index("span_id")

px_client.spans.log_span_annotations_dataframe(
    dataframe=eval_df,
    annotation_name="groundedness",
    annotator_kind="LLM",
)

flow1_display = pd.DataFrame(
    {
        "input": [r["input"] for r in ROWS],
        "output": [r["output"] for r in ROWS],
        "score": scores,
    }
)
print("Flow 1 results:")
print(flow1_display.to_string())
```

다음과 같은 출력이 보여야 합니다.

```text
Flow 1 results:
                            input                            output  score
0  What is the capital of France?   Paris is the capital of France.    1.0
1  What is the capital of France?  Berlin is the capital of France.    0.0
```

Phoenix에서 프로젝트(위에 출력된 이름)를 여세요. 이제 추적된 각 `ChatCompletion` 스팬에 점수, `grounded` 또는 `ungrounded` 레이블, 심사자의 설명이 있는 `groundedness` 주석이 있습니다.

!!! note

    `azure-ai-evaluation`은 OpenAI SDK를 통해 심사 모델을 호출하므로 자동 계측이 심사자 호출도 같은 프로젝트에 추가 `ChatCompletion` 스팬으로 추적합니다. 평가 전에 가져온 두 스팬에만 주석이 달립니다.

## 흐름 2: 실험 실행하기

### 데이터셋 만들기

```python title="app.py"
DATASET_NAME = f"azure-ai-evaluation-experiment-example-ds-{TIMESTAMP}"
dataset = px_client.datasets.create_dataset(
    name=DATASET_NAME,
    dataframe=pd.DataFrame(ROWS),
    input_keys=["input"],
    output_keys=["output"],
    metadata_keys=["reference"],
)
print(f"Dataset: {DATASET_NAME}")
```

### 태스크 정의하기

태스크는 각 예제에 저장된 답변을 반환하므로 실험은 흐름 1과 같은 두 응답을 채점합니다. 실제 실험에서는 태스크가 애플리케이션을 호출합니다.

```python title="app.py"
def task(input: dict[str, Any], expected: dict[str, Any]) -> str:
    return expected["output"]
```

### 평가자 감싸기

Phoenix는 이름으로 실험 평가자 인수를 바인딩합니다. `input`과 `metadata`는 예제의 입력과 메타데이터이고 `output`은 태스크의 결과입니다. `score`, `label`, `explanation`이 있는 딕셔너리를 반환하세요.

```python title="app.py"
def groundedness_eval(
    input: dict[str, Any], output: Any, metadata: dict[str, Any]
) -> dict[str, Any]:
    result = groundedness(
        query=input["input"],
        response=output if isinstance(output, str) else str(output),
        context=metadata["reference"],
    )
    passed = result["groundedness_result"] == "pass"
    return {
        "score": 1.0 if passed else 0.0,
        "label": "grounded" if passed else "ungrounded",
        "explanation": result.get("groundedness_reason", ""),
    }
```

### 실험 실행하기

```python title="app.py"
from phoenix.client.experiments import run_experiment

EXPERIMENT_NAME = f"azure-ai-evaluation-experiment-example-{TIMESTAMP}"
experiment = run_experiment(
    dataset=dataset,
    task=task,
    evaluators={"groundedness": groundedness_eval},
    experiment_name=EXPERIMENT_NAME,
)
print(f"Experiment: {EXPERIMENT_NAME}")

outputs = {run["id"]: run["output"] for run in experiment["task_runs"]}
flow2_rows = []
for ev in experiment["evaluation_runs"]:
    if isinstance(ev.result, dict):
        flow2_rows.append(
            {
                "output": outputs[ev.experiment_run_id],
                "score": ev.result.get("score"),
                "label": ev.result.get("label"),
            }
        )
flow2_display = pd.DataFrame(flow2_rows).sort_values("score", ascending=False, ignore_index=True)
print("Flow 2 results:")
print(flow2_display.to_string())
```

다음과 같은 출력이 보여야 합니다.

```text
Flow 2 results:
                             output  score       label
0   Paris is the capital of France.    1.0    grounded
1  Berlin is the capital of France.    0.0  ungrounded
```

Phoenix에서 **Datasets**를 열고 `azure-ai-evaluation-experiment-example-ds-<timestamp>`를 선택합니다. 실험 `azure-ai-evaluation-experiment-example-<timestamp>`에는 예제마다 실행이 하나씩 나열되며, 각 실행에 `groundedness` 점수, 레이블, 설명이 있습니다.

## 문제 해결

- **`OpenAIConnection.__init__() missing 1 required positional argument: 'base_url'`.** Azure AI Evaluation은 OpenAI에서도 `model_config`에 명시적인 `base_url`이 필요합니다. 평가자 설정에 나온 대로 `https://api.openai.com/v1`로 설정하세요.
- **`Unsupported parameter: 'max_tokens' is not supported with this model`.** `azure-ai-evaluation`은 GPT-5 및 o 시리즈 모델이 거부하는 레거시 `max_tokens` 매개변수를 보냅니다. `gpt-4.1-mini`나 `gpt-4.1` 같은 비추론 심사 모델을 사용하세요.
- **스팬이 나타나지 않습니다.** `PHOENIX_COLLECTOR_ENDPOINT`가 Phoenix 인스턴스를 가리키는지, 인증이 활성화되어 있다면 `PHOENIX_API_KEY`가 설정되어 있는지 확인하세요.
- **심사 모델에 Azure OpenAI 사용하기.** `model_config`를 `{"type": "azure_openai", "api_key": "...", "azure_endpoint": "https://<resource>.openai.azure.com", "azure_deployment": "<deployment-name>", "api_version": "2024-10-21"}`로 바꾸세요. 안내의 나머지 부분은 그대로입니다.
- **안전 평가자(HateUnfairness, Violence 등) 사용하기.** 이 평가자에는 `model_config` 대신 Azure AI Foundry 프로젝트가 필요합니다. [Microsoft의 위험 및 안전 평가자](https://learn.microsoft.com/en-us/azure/ai-foundry/concepts/evaluation-evaluators/risk-safety-evaluators)를 참고하세요.
- **다른 점수 척도 사용하기.** Microsoft의 LLM 심사 평가자(Groundedness, Relevance, Coherence, Fluency, Similarity, Retrieval)는 1~5 척도의 점수를 반환합니다. 0~1로 변환하려면 `score = (raw - 1) / 4`로 정규화하세요.

## 관련 문서

- **[Ragas](ragas.md)**

- **[OpenAI](../llm-providers/openai.md)**
