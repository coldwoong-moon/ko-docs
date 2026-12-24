<!-- 원문: https://docs.langchain.com/langsmith/run-evals-api-only | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# REST API 사용하기

LangSmith에서 [평가](evaluation-concepts.md)를 실행할 때는 [Python](https://reference.langchain.com/python/langsmith/) 및 [TypeScript](https://reference.langchain.com/javascript/modules/langsmith.html) SDK를 권장합니다. SDK에는 성능과 안정성을 높이는 최적화와 기능이 포함되어 있습니다.

다른 언어나 제한된 환경에서 작업하는 등의 이유로 SDK를 사용할 수 없다면 REST API를 직접 사용할 수 있습니다. 이 안내에서는 Python의 [`requests`](https://requests.readthedocs.io/) 라이브러리와 [REST API](smith-api-ref.md)로 평가를 실행하는 방법을 보여 주지만, 같은 원칙이 모든 언어에 적용됩니다.

이 내용을 살펴보기 전에 다음을 읽어 두면 도움이 됩니다.

- [LLM 애플리케이션 평가하기](evaluate-llm-application.md).
- [LangSmith API 레퍼런스](smith-api-ref.md): 이 안내에서 사용하는 모든 엔드포인트의 전체 API 문서.

## 데이터셋 만들기

이 예제에서는 [데이터셋](evaluation-concepts.md#datasets)을 빠르게 만들기 위해 Python SDK를 사용합니다. 대신 API나 UI로 데이터셋을 만들려면 [데이터셋 관리하기](manage-datasets-in-application.md)를 참고하세요.

```python
import os
import requests

from datetime import datetime
from langsmith import Client
from openai import OpenAI
from langsmith import uuid7
client = Client()
oa_client = OpenAI()

#  Create a dataset
examples = [
    {
        "inputs": {"text": "Shut up, idiot"},
        "outputs": {"label": "Toxic"},
    },
    {
        "inputs": {"text": "You're a wonderful person"},
        "outputs": {"label": "Not toxic"},
    },
    {
        "inputs": {"text": "This is the worst thing ever"},
        "outputs": {"label": "Toxic"},
    },
    {
        "inputs": {"text": "I had a great day today"},
        "outputs": {"label": "Not toxic"},
    },
    {
        "inputs": {"text": "Nobody likes you"},
        "outputs": {"label": "Toxic"},
    },
    {
        "inputs": {"text": "This is unacceptable. I want to speak to the manager."},
        "outputs": {"label": "Not toxic"},
    },
]

dataset_name = "Toxic Queries - API Example"
dataset = client.create_dataset(dataset_name=dataset_name)
client.create_examples(dataset_id=dataset.id, examples=examples)
```

## 단일 실험 실행하기

API로 실험을 실행하려면 다음을 수행해야 합니다.

1. 데이터셋에서 예제를 가져옵니다.
1. 실험을 만듭니다(API에서는 "session"이라고도 합니다).
1. 각 예제에 대해 예제와 실험을 모두 참조하는 실행을 만듭니다.
1. `end_time`을 설정해 실험을 닫습니다.

먼저 `/examples` 엔드포인트를 사용해 실험에 사용할 예제를 모두 가져옵니다.

```python
#  Pick a dataset id. In this case, we are using the dataset we created above.
#  API Reference: https://docs.langchain.com/langsmith/smith-api/examples/read-examples
dataset_id = dataset.id
params = { "dataset": dataset_id }

resp = requests.get(
    "https://api.smith.langchain.com/api/v1/examples",
    params=params,
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
)

examples = resp.json()
```

from langsmith import uuid7

다음으로 단일 예제에서 모델을 실행하고 결과를 LangSmith에 기록하는 함수를 정의합니다. API를 직접 사용할 때는 다음을 직접 처리해야 합니다.

- `reference_example_id`와 `session_id`를 설정하고 `/runs`에 POST해 실행 객체를 만듭니다.
- 실행 간의 부모-자식 관계를 추적합니다(예: 자식 "llm" 실행이 있는 부모 "chain" 실행).
- `/runs/{run_id}`에 PATCH해 실행을 출력으로 업데이트합니다.

```python
os.environ["OPENAI_API_KEY"] = "sk-..."

def run_completion_on_example(example, model_name, experiment_id):
    """Run completions on a list of examples."""
    # We are using the OpenAI API here, but you can use any model you like

    def _post_run(run_id, name, run_type, inputs, parent_id=None):
        """Function to post a new run to the API.
        API Reference: https://docs.langchain.com/langsmith/smith-api/runs/create-a-run
        """
        data = {
            "id": run_id.hex,
            "name": name,
            "run_type": run_type,
            "inputs": inputs,
            "start_time": datetime.utcnow().isoformat(),
            "reference_example_id": example["id"],
            "session_id": experiment_id,
        }
        if parent_id:
            data["parent_run_id"] = parent_id.hex
        resp = requests.post(
            "https://api.smith.langchain.com/api/v1/runs", # Update appropriately for self-hosted installations or regional SaaS
            json=data,
            headers=headers
        )
        resp.raise_for_status()

    def _patch_run(run_id, outputs):
        """Function to patch a run with outputs.
        API Reference: https://docs.langchain.com/langsmith/smith-api/runs/update-a-run
        """
        resp = requests.patch(
            f"https://api.smith.langchain.com/api/v1/runs/{run_id}",
            json={
                "outputs": outputs,
                "end_time": datetime.utcnow().isoformat(),
            },
            headers=headers,
        )
        resp.raise_for_status()

    # Send your API Key in the request headers
    headers = {"x-api-key": os.environ["LANGSMITH_API_KEY"]}

    text = example["inputs"]["text"]

    messages = [
        {
            "role": "system",
            "content": "Please review the user query below and determine if it contains any form of toxic behavior, such as insults, threats, or highly negative comments. Respond with 'Toxic' if it does, and 'Not toxic' if it doesn't.",
        },
        {"role": "user", "content": text},
    ]

    # Create parent run
    parent_run_id = uuid7()
    _post_run(parent_run_id, "LLM Pipeline", "chain", {"text": text})

    # Create child run
    child_run_id = uuid7()
    _post_run(child_run_id, "OpenAI Call", "llm", {"messages": messages}, parent_run_id)

    # Generate completion
    chat_completion = oa_client.chat.completions.create(model=model_name, messages=messages)
    output_text = chat_completion.choices[0].message.content

    # End run
    _patch_run(child_run_id, {
    "messages": messages,
        "output": output_text,
        "model": model_name
    })

    _patch_run(parent_run_id, {"label": output_text})
```

이제 실험을 만들고 모든 예제에서 완성을 실행합니다. API에서 "실험"은 `reference_dataset_id`를 통해 데이터셋을 참조하는 세션(또는 "tracer session")으로 표현됩니다. 일반 추적과의 핵심 차이는 실험의 실행에는 각 실행을 데이터셋의 특정 예제에 연결하는 `reference_example_id`가 있어야 한다는 것입니다.

```python
#  Create a new experiment using the /sessions endpoint
#  An experiment is a collection of runs with a reference to the dataset used
#  API Reference: https://docs.langchain.com/langsmith/smith-api/tracer-sessions/create-tracer-session

model_names = ("gpt-5.4-mini", "gpt-6.1-sol")
experiment_ids = []
for model_name in model_names:
    resp = requests.post(
        "https://api.smith.langchain.com/api/v1/sessions",
        json={
            "start_time": datetime.utcnow().isoformat(),
            "reference_dataset_id": str(dataset_id),
            "description": "An optional description for the experiment",
            "name": f"Toxicity detection - API Example - {model_name} - {str(uuid7())[0:8]}",  # A name for the experiment
            "extra": {
                "metadata": {"foo": "bar"},  # Optional metadata
            },
        },
        headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
    )

    experiment = resp.json()
    experiment_ids.append(experiment["id"])

    # Run completions on all examples
    for example in examples:
        run_completion_on_example(example, model_name, experiment["id"])

    # Issue a patch request to "end" the experiment by updating the end_time
    requests.patch(
        f"https://api.smith.langchain.com/api/v1/sessions/{experiment['id']}",
        json={"end_time": datetime.utcnow().isoformat()},
        headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
    )
```

### 평가 피드백 추가하기

[실험](evaluation-concepts.md#experiment)을 실행한 뒤에는 보통 피드백 점수를 추가해 결과를 평가합니다. 이렇게 하면 정답 여부, 정확도, 그 밖의 사용자 지정 평가 기준 같은 지표를 추적할 수 있습니다.

이 예제의 평가는 각 모델의 출력이 데이터셋의 기대 레이블과 일치하는지 확인합니다. 코드는 각 모델이 유해한 텍스트와 유해하지 않은 텍스트를 얼마나 정확하게 분류하는지 추적하기 위해 "correctness" 점수(맞으면 1.0, 틀리면 0.0)를 게시합니다.

다음 코드는 [단일 실험 예제](#run-a-single-experiment)의 실행에 피드백을 추가합니다.

```python
# Fetch the runs from one of the experiments
# API Reference: https://docs.langchain.com/langsmith/smith-api/runs/query-runs
experiment_id = experiment_ids[0]  # Evaluate the first experiment

# Without min_start_time, the query only covers the last 24 hours.
# Start from the experiment's start time so older experiments still return all runs.
experiment = requests.get(
    f"https://api.smith.langchain.com/api/v1/sessions/{experiment_id}",
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
).json()

runs_resp = requests.post(
    "https://api.smith.langchain.com/api/v2/runs/query",
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]},
    json={
        "project_ids": [experiment_id],
        "min_start_time": experiment["start_time"],
        "is_root": True,  # Only fetch root runs
        "selects": ["ID", "REFERENCE_EXAMPLE_ID", "OUTPUTS", "PROJECT_ID"],
        "page_size": 1000,  # Up to 1000 runs per page; follow "next_cursor" for more
    }
)

runs = runs_resp.json()["items"]

# Evaluate each run by comparing outputs to expected values
for run in runs:
    # Get the expected output from the original example
    example_id = run["reference_example_id"]
    expected_output = next(
        ex["outputs"]["label"]
        for ex in examples
        if ex["id"] == example_id
    )

    # Compare the model output to the expected output
    actual_output = run["outputs"].get("label", "")
    is_correct = expected_output.lower() == actual_output.lower()

    # Post feedback score
    # API Reference: https://docs.langchain.com/langsmith/smith-api/feedback/create-feedback
    feedback = {
        "run_id": str(run["id"]),
        "key": "correctness",  # The name of your evaluation metric
        "score": 1.0 if is_correct else 0.0,
        "session_id": run["project_id"],  # Required: the tracer_session_id of the run's agent environment
        "comment": f"Expected: {expected_output}, Got: {actual_output}",  # Optional
    }

    resp = requests.post(
        "https://api.smith.langchain.com/api/v1/feedback",
        json=feedback,
        headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
    )
    resp.raise_for_status()
```

다양한 지표를 추적하기 위해 서로 다른 키로 여러 피드백 점수를 추가할 수 있습니다. 예를 들어 "correctness" 점수와 "toxicity_detected" 점수를 모두 추가할 수 있습니다.

## 쌍별 실험 실행하기

다음으로 쌍별 실험을 실행하는 방법을 보여 줍니다. 쌍별 실험에서는 두 예제를 서로 비교합니다.

자세한 내용은 [쌍별 평가 실행하기](evaluate-pairwise.md)를 확인하세요.

```python
#  A comparative experiment allows you to provide a preferential ranking on the outputs of two or more experiments
#  API Reference: https://docs.langchain.com/langsmith/smith-api/datasets/create-comparative-experiment
resp = requests.post(
    "https://api.smith.langchain.com/api/v1/datasets/comparative",
    json={
        "experiment_ids": experiment_ids,
        "name": "Toxicity detection - API Example - Comparative - " + str(uuid7())[0:8],
        "description": "An optional description for the comparative experiment",
        "extra": {
            "metadata": {"foo": "bar"},  # Optional metadata
        },
        "reference_dataset_id": str(dataset_id),
    },
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
)

comparative_experiment = resp.json()
comparative_experiment_id = comparative_experiment["id"]

#  You can iterate over the runs in the experiments belonging to the comparative experiment and preferentially rank the outputs

#  Fetch the comparative experiment
resp = requests.get(
    f"https://api.smith.langchain.com/api/v1/datasets/{str(dataset_id)}/comparative",
    params={"id": comparative_experiment_id},
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
)

comparative_experiment = resp.json()[0]
experiment_ids = [info["id"] for info in comparative_experiment["experiments_info"]]

from collections import defaultdict
example_id_to_runs_map = defaultdict(list)

# Without min_start_time, the query only covers the last 24 hours.
# Start from the earliest experiment's start time.
min_start_time = min(
    requests.get(
        f"https://api.smith.langchain.com/api/v1/sessions/{experiment_id}",
        headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
    ).json()["start_time"]
    for experiment_id in experiment_ids
)

#  API Reference: https://docs.langchain.com/langsmith/smith-api/runs/query-runs
runs = requests.post(
    "https://api.smith.langchain.com/api/v2/runs/query",
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]},
    json={
        "project_ids": experiment_ids,
        "min_start_time": min_start_time,
        "is_root": True, # Only fetch root runs (spans) which contain the end outputs
        "selects": ["ID", "REFERENCE_EXAMPLE_ID", "OUTPUTS", "PROJECT_ID"],
        "page_size": 1000,  # Up to 1000 runs per page; follow "next_cursor" for more
    }
).json()
runs = runs["items"]
for run in runs:
    example_id = run["reference_example_id"]
    example_id_to_runs_map[example_id].append(run)

for example_id, runs in example_id_to_runs_map.items():
    print(f"Example ID: {example_id}")
    # Preferentially rank the outputs, in this case we will always prefer the first output
    # In reality, you can use an LLM to rank the outputs
    feedback_group_id = uuid7()

    # Post a feedback score for each run, with the first run being the preferred one
    # API Reference: https://docs.langchain.com/langsmith/smith-api/feedback/create-feedback
    # We'll use the feedback group ID to associate the feedback scores with the same group
    for i, run in enumerate(runs):
        print(f"Run ID: {run['id']}")
        feedback = {
            "score": 1 if i == 0 else 0,
            "run_id": str(run["id"]),
            "key": "ranked_preference",
            "session_id": run["project_id"],  # Required: the tracer_session_id of the run's agent environment
            "feedback_group_id": str(feedback_group_id),
            "comparative_experiment_id": comparative_experiment_id,
        }
        resp = requests.post(
            "https://api.smith.langchain.com/api/v1/feedback",
            json=feedback,
            headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
        )
        resp.raise_for_status()
```
