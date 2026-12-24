<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-client | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# arize-phoenix-client

Phoenix Client는 Phoenix와 상호작용하기 위한 종합적인 SDK입니다

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-client)](https://pypi.org/project/arize-phoenix-client/)

!!! info

    전체 API 레퍼런스와 자세한 안내는 [전체 문서](https://arize-phoenix.readthedocs.io/projects/client/index.html)를 참고하세요.

Phoenix Client는 REST API를 통해 Phoenix 플랫폼과 상호작용하는 인터페이스를 제공하며, 프로그래밍 방식으로 데이터셋을 관리하고, 실험을 실행하고, 트레이스를 분석하고, 피드백을 수집할 수 있게 합니다

## 기능

- **REST API 인터페이스** - Phoenix의 OpenAPI REST 인터페이스와 상호작용합니다
- **프롬프트** - 프롬프트 템플릿을 만들고, 버전을 관리하고, 호출합니다
- **데이터셋** - DataFrame, CSV 파일, 딕셔너리로 데이터셋을 만들고 추가합니다
- **실험** - 평가를 실행하고 실험 결과를 추적합니다
- **스팬** - 필터로 트레이스를 쿼리하고 분석합니다
- **주석** - 사람의 피드백과 자동 평가를 추가합니다
- **세션** - 멀티턴 대화 세션을 가져오고 나열합니다
- **평가자** - 평가자를 만들어 프로젝트와 데이터셋에 추가합니다

## 설치

pip으로 Phoenix Client를 설치하세요.

```bash
pip install arize-phoenix-client
```

# 시작하기

## 환경 변수

같은 코드가 각 환경에서 동작하도록 환경 변수로 Phoenix Client를 구성하세요.

```bash
# For local Phoenix server (default)
export PHOENIX_ENDPOINT="http://localhost:6006"

# A hosted or self-hosted instance with authentication
export PHOENIX_ENDPOINT="https://phoenix.example.com"
export PHOENIX_API_KEY="<your-api-key>"

# Customize headers
export PHOENIX_CLIENT_HEADERS="Authorization=Bearer <your-api-key>,custom-header=value"
```

`PHOENIX_ENDPOINT`는 기본 URL이며 클라이언트의 표준 설정입니다. 앱이 트레이스도 내보낸다면 OTel SDK용으로 `PHOENIX_COLLECTOR_ENDPOINT`를 설정하세요. 대개 같은 값입니다. `PHOENIX_COLLECTOR_ENDPOINT`만 설정되어 있으면 클라이언트가 여기에서 기본 URL을 추론합니다. [환경 변수](../../sdk-api-reference.md#environment-variables)를 참고하세요.

## 클라이언트 초기화

클라이언트는 환경 변수를 자동으로 읽으며, 재정의할 수도 있습니다.

```python
from phoenix.client import Client, AsyncClient

# Automatic configuration from environment variables
client = Client()

client = Client(base_url="http://localhost:6006")  # Local Phoenix server

# Cloud instance with API key
client = Client(
    base_url="https://phoenix.example.com",
    api_key="<your-api-key>"
)

# Custom authentication headers
client = Client(
    base_url="https://phoenix.example.com",
    headers={"Authorization": "Bearer <your-api-key>"}
)

# Asynchronous client (same configuration options)
async_client = AsyncClient()
async_client = AsyncClient(base_url="http://localhost:6006")
async_client = AsyncClient(
    base_url="https://phoenix.example.com",
    api_key="<your-api-key>"
)
```

# 리소스

Phoenix Client는 기능을 Phoenix 플랫폼의 주요 기능에 대응하는 리소스로 구성합니다. 각 리소스는 서로 다른 타입의 데이터를 관리하는 전용 메서드를 제공합니다.

### 프롬프트

프롬프트 템플릿과 버전을 관리합니다.

```python
from phoenix.client import Client
from phoenix.client.types import PromptVersion

content = """
You are the documentation assistant for our developer platform.
Answer only from the documentation excerpts below.

Documentation excerpts:
{{ context }}

Question: {{ question }}
"""

prompt = client.prompts.create(
    name="docs-assistant",
    version=PromptVersion(
        [{"role": "user", "content": content}],
        model_name="gpt-4o-mini",
    ),
    prompt_description="Answer questions about the platform from retrieved docs"
)

# Retrieve and use prompts
prompt = client.prompts.get(prompt_identifier="docs-assistant")

# Format the prompt with variables
prompt_vars = {
    "question": "What's the API rate limit on the Team plan?",
    "context": "[Rate limits › Limits by plan]\nFree: 60 requests per minute. Team: 600 requests per minute. Limits apply per workspace, not per key."
}
formatted_prompt = prompt.format(variables=prompt_vars)

# Make a request with your Prompt using OpenAI
from openai import OpenAI
oai_client = OpenAI()
resp = oai_client.chat.completions.create(**formatted_prompt)
print(resp.choices[0].message.content)
```

Phoenix에 구성된 사용자 지정 모델 제공자로 버전을 보내려면 `custom_provider_id`를 전달하세요. `model_provider`는 여전히 호출 매개변수 형식을 선택하므로 제공자의 SDK가 이를 처리할 수 있어야 합니다. Phoenix는 호환되지 않는 제공자를 422로, 알 수 없는 제공자를 404로 거부합니다.

```python
prompt = client.prompts.create(
    name="docs-assistant",
    version=PromptVersion(
        [{"role": "user", "content": content}],
        model_name="gpt-4o-mini",
        model_provider="OPENAI",
        custom_provider_id="<custom-provider-id>",
    ),
)
print(prompt.custom_provider_id)
```

!!! note

    `custom_provider_id`로 버전을 만들려면 Phoenix 서버 23.0.0 이상이 필요합니다. 클라이언트는 먼저 서버 버전을 확인하고, 서버가 더 오래된 버전이면 예외를 발생시킵니다. 그런 서버는 이 필드를 무시하고 내장 제공자로 버전을 조용히 저장하기 때문입니다. 이 필드가 없는 버전은 확인하지 않습니다.

## 데이터셋

실험과 평가를 위한 평가 데이터셋과 예제를 관리합니다.

```python
import pandas as pd

# List all available datasets
datasets = client.datasets.list()
for dataset in datasets:
    print(f"Dataset: {dataset['name']} ({dataset['example_count']} examples)")

# Get a specific dataset with all examples
dataset = client.datasets.get_dataset(dataset="docs-assistant-qa")
print(f"Dataset {dataset.name} has {len(dataset)} examples")

# Convert dataset to pandas DataFrame for analysis
df = dataset.to_dataframe()
print(df.columns)  # Index(['input', 'output', 'metadata'], dtype='object')

# Create a new dataset from dictionaries
dataset = client.datasets.create_dataset(
    name="support-agent-regression",
    dataset_description="Customer questions with the reply the support agent should give",
    inputs=[
        {"question": "My order 48213 was due Tuesday and still says processing. Where is it?"},
        {"question": "The blender arrived with a cracked jug. Can I get a refund?"},
        {"question": "Why was I charged twice for my November subscription?"}
    ],
    outputs=[
        {"answer": "Order 48213 left our warehouse on Wednesday and is due Friday. It's more than 3 days late, so I've refunded your $6.95 shipping fee."},
        {"answer": "Sorry about that. Damaged items get a full refund within 30 days. Send a photo of the jug and I'll email you a prepaid return label."},
        {"answer": "You were charged $14.99 twice on 1 November. I've refunded the duplicate; it reaches your card within 5 business days."}
    ],
    metadata=[
        {"category": "orders", "difficulty": "easy"},
        {"category": "refunds", "difficulty": "medium"},
        {"category": "billing", "difficulty": "hard"}
    ]
)

# Create dataset from pandas DataFrame
df = pd.DataFrame({
    "message": [
        "I want to cancel my order before it ships.",
        "This is the third time I'm asking about my refund.",
        "Do you ship to Canada?",
    ],
    "expected_action": ["cancel_order", "escalate", "answer"],
    "channel": ["chat", "email", "chat"],
    "turns": [1, 4, 1]
})

dataset = client.datasets.create_dataset(
    name="support-agent-escalations",
    dataframe=df,
    input_keys=["message"],          # Columns to use as input
    output_keys=["expected_action"], # Columns to use as expected output
    metadata_keys=["channel", "turns"]  # Additional metadata columns
)
```

## 스팬

사용자 지정 평가 및 주석 워크플로를 위해 프로젝트의 스팬과 주석을 쿼리합니다.

```python
from datetime import datetime, timedelta

from phoenix.client.types.spans import SpanQuery

# Get spans as pandas DataFrame for analysis
spans_df = client.spans.get_spans_dataframe(
    project_identifier="coding-agent",
    limit=1000,
    query=SpanQuery().where("parent_id is None"),  # Only top-level spans
    start_time=datetime.now() - timedelta(hours=24)
)

# Get span annotations as DataFrame
annotations_df = client.spans.get_span_annotations_dataframe(
    spans_dataframe=spans_df,  # Use spans from previous query
    project_identifier="coding-agent",
    include_annotation_names=["tests-pass", "wasted-tool-calls"],  # Only specific annotations
    exclude_annotation_names=["note"]  # Exclude UI notes
)
```

## 주석

평가, 사용자 피드백, 사용자 지정 주석 워크플로를 위해 스팬에 주석을 추가합니다.

```python
# Add a single annotation with human feedback
client.spans.add_span_annotation(
    span_id="<span-id>",
    annotation_name="tests-pass",
    annotator_kind="HUMAN",
    label="pass",
    score=1,
    explanation="Fixed the rounding mode; all 14 pricing tests pass"
)

# Bulk annotation logging for multiple spans
annotations = [
    {
        "name": "wasted-tool-calls",
        "span_id": "<span-id>",
        "annotator_kind": "LLM",
        "result": {"label": "yes", "score": 2}
    },
    {
        "name": "tests-pass",
        "span_id": "<other-span-id>",
        "annotator_kind": "CODE",
        "result": {"label": "fail", "score": 0}
    },
]
client.spans.log_span_annotations(span_annotations=annotations)
```

## 프로젝트

AI 애플리케이션 데이터를 정리하는 Phoenix 프로젝트를 관리합니다.

```python
# List all projects
projects = client.projects.list()
for project in projects:
    print(f"Project: {project['name']} (ID: {project['id']})")

# Filter server-side by a case-insensitive substring of the project name
support_projects = client.projects.list(name_contains="support")

# Create a new project
new_project = client.projects.create(
    name="support-agent",
    description="Traces from the customer support agent: orders, billing, and refunds"
)
print(f"Created project with ID: {new_project['id']}")
```

## 평가자

`client.evaluators`는 평가자를 만듭니다. 평가자는 프롬프트나 코드를 담습니다. `client.evaluators.project_evaluators`는 프로젝트의 새 스팬, 트레이스, 세션에서 평가자를 [프로젝트 평가자](../../evaluation/project-evaluators/overview.md)로 실행합니다. `client.evaluators.dataset_evaluators`는 플레이그라운드에서 실행하는 실험에서 평가자를 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)로 실행합니다. 평가자를 변경하면 이를 사용하는 모든 프로젝트 평가자와 데이터셋 평가자에 적용됩니다.

!!! note

    이 메서드에는 Phoenix 서버 23.0.0 이상이 필요합니다. 각 메서드는 먼저 서버 버전을 확인하고, 서버가 더 오래된 버전이면 예외를 발생시킵니다.

| 타입 | 만드는 방법 | 데이터셋 평가자 | 프로젝트 평가자 | 편집과 삭제 |
|------|-------------|-------------------|-------------------|-----------------|
| `llm` | 기존 프롬프트 버전으로 `create_llm` | 예 | 예 | `update_llm`, `delete` |
| `code` | 첫 버전과 함께 `create_code` | 예 | 예 | `update_code`, `create_code_version`, `delete` |
| `decision` | Phoenix UI | 예 | 예 | Phoenix UI |
| `builtin` | Phoenix에 포함됨 | 예 | 아니요 | 불가능 |

먼저 평가자를 만든 다음 `id`로 프로젝트나 데이터셋에 추가하세요. LLM 평가자라면 평가자보다 먼저 프롬프트를 만드세요. 삭제는 반대 순서로 합니다. 프로젝트 평가자나 데이터셋 평가자, 평가자, 프롬프트 순입니다.

### LLM 프로젝트 평가자 추가하기

LLM 평가자는 프롬프트의 한 버전을 실행합니다. 프롬프트에는 출력마다 도구가 있어야 합니다. 이 도구는 출력의 이름을 가지며, 레이블을 나열하는 `label` 매개변수가 있는 함수입니다. 모델은 도구를 호출하여 답합니다. `explanation` 매개변수는 선택 사항입니다. 모델이 반드시 도구를 호출하도록 `tool_choice`를 설정하세요.

```python
from phoenix.client import Client
from phoenix.client.types import PromptVersion

client = Client()

judge_prompt = client.prompts.create(
    name="cites-policy-judge",
    version=PromptVersion.from_openai(
        {
            "model": "gpt-4o-mini",
            "messages": [
                {
                    "role": "user",
                    "content": "Does this support reply cite the policy it relies on?\n\n{{output}}",
                }
            ],
            "tools": [
                {
                    "type": "function",
                    "function": {
                        "name": "cites-policy",
                        "parameters": {
                            "type": "object",
                            "properties": {
                                "label": {"type": "string", "enum": ["yes", "no"]},
                                "explanation": {"type": "string"},
                            },
                            "required": ["label"],
                        },
                    },
                }
            ],
            "tool_choice": "required",
        }
    ),
)

# Adds the "evaluator" label to the prompt and a tag that pins the version
judge = client.evaluators.create_llm(
    name="cites-policy",
    prompt_version_id=judge_prompt.id,
    output_configs=[
        {
            "type": "CATEGORICAL",
            "name": "cites-policy",
            "optimization_direction": "MAXIMIZE",
            "values": [{"label": "yes", "score": 1}, {"label": "no", "score": 0}],
        }
    ],
)

# Evaluate a quarter of the agent's replies as they arrive
project_evaluator = client.evaluators.project_evaluators.create(
    project="support-agent",
    name="cites-policy",
    evaluation_target="SPAN",
    sampling_rate=0.25,
    evaluator_id=judge["id"],
    filter_condition="span_kind == 'AGENT'",
)

# Turn it off, then delete in the reverse order
client.evaluators.project_evaluators.update(
    project_evaluator_id=project_evaluator["id"], enabled=False
)
client.evaluators.project_evaluators.delete(project_evaluator_id=project_evaluator["id"])
client.evaluators.delete(evaluator_id=judge["id"])
client.prompts.delete(prompt_identifier="cites-policy-judge")
```

### 데이터셋과 프로젝트에 코드 평가자 추가하기

```python
# Create a code evaluator in a usable sandbox
sandbox = next(
    config
    for config in client.evaluators.list_sandbox_configs(language="PYTHON")
    if config["is_usable"]
)
code_evaluator = client.evaluators.create_code(
    name="response-length",
    source_code=open("evaluator.py").read(),
    language="PYTHON",
    sandbox_config_id=sandbox["id"],
    input_mapping={"literal_mapping": {}, "path_mapping": {"output": "output"}},
    output_configs=[{"type": "CONTINUOUS", "name": "score", "optimization_direction": "MAXIMIZE"}],
)

# Deploy new code; the server refuses with 409 if another version was added first
[current] = client.evaluators.list_code_versions(evaluator_id=code_evaluator["id"], limit=1)
version = client.evaluators.create_code_version(
    evaluator_id=code_evaluator["id"],
    source_code=open("evaluator.py").read(),
    expected_current_version_id=current["id"],
)
print(version["id"], version["was_created"])

# Add it to a dataset
dataset_evaluator = client.evaluators.dataset_evaluators.create(
    dataset="support-agent-regression",
    name="response-length",
    evaluator_id=code_evaluator["id"],
    input_mapping={"literal_mapping": {}, "path_mapping": {"output": "output"}},
)

# Override the outputs for this dataset only, then use the outputs of the evaluator again
client.evaluators.dataset_evaluators.update(
    dataset_evaluator_id=dataset_evaluator["id"],
    output_configs=[{"type": "CONTINUOUS", "name": "score", "optimization_direction": "MAXIMIZE"}],
)
client.evaluators.dataset_evaluators.update(
    dataset_evaluator_id=dataset_evaluator["id"], output_configs=None
)

# Evaluate each trace of a project 10 minutes after its last span
client.evaluators.project_evaluators.create(
    project="support-agent",
    name="response-length",
    evaluation_target="TRACE",
    sampling_rate=1.0,
    evaluator_id=code_evaluator["id"],
    evaluation_delay_seconds=600,
)
```

### 프로젝트 평가자 설정

| 매개변수 | 값 | 기본값 |
|-----------|-------|---------|
| `project` | 프로젝트 이름 또는 ID. | 필수 |
| `name` | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝나며 프로젝트에서 고유합니다. 주석의 이름이기도 합니다. | 필수 |
| `evaluator_id` | LLM, 코드, 결정 평가자. | 필수 |
| `evaluation_target` | `SPAN`, `TRACE`, `SESSION`. 나중에 변경할 수 없습니다. | 필수 |
| `sampling_rate` | 0에서 1. | 필수 |
| `filter_condition` | 대상에 대한 [필터 표현식](../../tracing/how-to-tracing/filter-expressions.md). `update`는 `None`이 아니라 `""`로 이를 지웁니다. | 비어 있음(모든 데이터를 선택) |
| `evaluation_delay_seconds` | `TRACE`와 `SESSION` 전용. 10 이상. `SPAN` 대상은 422로 거부합니다. `update`는 `None`으로 기본값을 복원합니다. | 300 |
| `input_mapping` | 평가자의 각 입력에 대한 경로 또는 고정 값. `update`는 `None`으로 이를 제거합니다. | 평가자의 매핑 |
| `enabled` | `update(enabled=False)`는 프로젝트 평가자를 끄고 대기 중인 평가를 제거합니다. | `True` |
| `tracing_enabled` | `False`는 주석만 저장합니다. 그러면 Phoenix가 비용이나 평가 시간을 측정하지 않습니다. | `True` |

- UI에서 새 스팬 평가자는 `parent_id is None` 필터로 시작합니다. 여기서는 설정하지 않으면 필터가 비어 있으므로 스팬 평가자가 모든 스팬을 평가합니다.
- UI에서 각 설정의 이름은 [설정](../../evaluation/project-evaluators/reference.md#settings)을 참고하세요.
- 클라이언트는 프로젝트 평가자의 상태나 대기열을 반환하지 않습니다. 프로젝트의 **Evaluators** 탭에서 확인하세요. [프로젝트 평가자 모니터링](../../evaluation/project-evaluators/monitor.md)을 참고하세요.
- `delete`는 프로젝트 평가자와 그 트레이스를 삭제합니다. 평가자, 프롬프트, 주석은 남습니다. `delete_many(project=..., project_evaluator_ids=...)`는 한 트랜잭션에서 한 프로젝트의 프로젝트 평가자를 최대 1,000개까지 삭제합니다.

### 평가자와 데이터셋 평가자

- LLM 평가자의 각 출력은 범주형이어야 하며 고유한 이름을 가져야 합니다. 출력이 프롬프트와 맞는지는 아무것도 확인하지 않습니다. 모델이 어떤 출력의 도구를 호출하지 않으면 그 출력은 실패합니다.
- LLM 평가자의 프롬프트를 변경하려면 `client.prompts`로 버전을 만든 다음 그 ID를 `update_llm(prompt_version_id=...)`에 전달하세요.
- 코드가 같으면 `create_code_version`은 `was_created=False`와 함께 현재 버전을 반환합니다.
- `delete`는 어떤 프로젝트 평가자나 데이터셋 평가자도 사용하지 않는 LLM 또는 코드 평가자를 삭제하며, 사용 중인 평가자에는 409를 발생시킵니다. LLM 평가자의 프롬프트는 남습니다. 내장 평가자는 삭제할 수 없습니다.
- 데이터셋 평가자는 플레이그라운드에서 해당 데이터셋으로 실행하는 실험에서 실행됩니다. `evaluator_id`는 LLM, 코드, 내장, 결정 평가자이며 `input_mapping`은 필수입니다.
- 데이터셋 평가자의 `description`과 `output_configs`는 평가자의 값을 재정의합니다. 평가자의 값을 사용하려면 `create`에서 생략하거나 `update`에 `None`을 전달하세요. `output_configs` 재정의에는 출력이 하나 이상 필요합니다. LLM 평가자라면 범주형이어야 합니다.
- 데이터셋 평가자를 삭제하면 그 트레이스도 삭제됩니다. 평가자와 프롬프트는 남습니다. `delete_many(dataset=..., dataset_evaluator_ids=...)`는 한 트랜잭션에서 한 데이터셋의 데이터셋 평가자를 최대 1,000개까지 삭제합니다.

### 오류

실패한 요청은 `httpx.HTTPStatusError`의 서브클래스인 `PhoenixAPIError`를 발생시킵니다. `error.response.status_code`는 HTTP 상태입니다. 서버가 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) 문제 세부 정보로 실패를 설명하면 `error.problem`에 그 내용이 담기고, `error.code`, `error.reason`, `error.existing_id`가 그중 세 필드를 읽습니다. 그렇지 않으면 `error.problem`은 `None`입니다. 예를 들어 401이거나 프록시에서 온 본문이 JSON이 아닌 경우입니다.

```python
from phoenix.client.exceptions import PhoenixAPIError

try:
    client.evaluators.create_code(name="response-length", ...)
except PhoenixAPIError as error:
    if error.code != "already_exists":
        raise
    code_evaluator = client.evaluators.get(evaluator_id=error.existing_id)
```

| 필드 | 값 |
|-------|-------|
| `code` | `validation_error`, `invalid_argument`, `not_found`, `already_exists`, `conflict`, `forbidden`, `insufficient_storage`, `error` 중 하나. `problem["type"]`은 `urn:phoenix:problem:<code>`입니다. 새 코드가 추가될 수 있으므로 알 수 없는 코드는 `error.response.status_code`로 처리하세요. |
| `reason` | 일부 `conflict` 오류의 세부 정보. 알 수 없는 이유는 `code`로 처리하세요. |
| `existing_id` | `already_exists`일 때: 그 이름을 가진 객체의 ID. |
| `current_version_id` | `version_mismatch`일 때: 현재 버전의 ID, 평가자에 버전이 없으면 `None`. |
| `binding_counts` | `still_bound`일 때: 평가자를 사용하는 프로젝트 평가자와 데이터셋 평가자의 수인 `{"project": int, "dataset": int}`. |
| `detail` | 사람을 위한 메시지. `detail`이 아니라 `code`와 `reason`으로 분기하세요. |

| 이유 | 원인 | 조치 |
|--------|-------|--------|
| `still_bound` | 프로젝트 평가자나 데이터셋 평가자가 사용하는 평가자를 삭제합니다. | 먼저 이들을 삭제하세요. |
| `version_mismatch` | `expected_current_version_id`가 현재 버전이 아닙니다. | 재시도하기 전에 평가자를 다시 가져와 비교하세요. 다른 배포가 먼저 이루어질 수 있으므로 오류에 있는 버전으로 재시도하지 마세요. |
| `concurrent_change` | 다른 요청이 같은 객체를 동시에 변경했습니다. | 같은 요청을 다시 보내세요. |

## 세션

멀티턴 대화의 세션 데이터를 가져옵니다. 세션은 한 대화의 관련 트레이스를 하나의 타임라인으로 묶습니다.

```python
# Get a specific session by ID
session = client.sessions.get(session_id="<session-id>")
print(f"Session: {session['session_id']}, Traces: {len(session['traces'])}")

# List sessions for a project
sessions = client.sessions.list(project_name="coding-agent")
for s in sessions:
    print(f"{s['session_id']}: {len(s['traces'])} traces")

# List with a limit
recent = client.sessions.list(project_name="coding-agent", limit=10)

# Get sessions as a pandas DataFrame
df = client.sessions.get_sessions_dataframe(project_name="coding-agent")
print(df[["session_id", "start_time", "end_time", "num_traces"]])
```

### 비동기 사용법

```python
from phoenix.client import AsyncClient

async_client = AsyncClient()

session = await async_client.sessions.get(session_id="<session-id>")
sessions = await async_client.sessions.list(project_name="coding-agent", limit=10)
df = await async_client.sessions.get_sessions_dataframe(project_name="coding-agent")
```

## 비밀

Phoenix가 플레이그라운드와 사용자 지정 AI 제공자를 위해 저장하는 암호화된 제공자 자격 증명(LLM API 키 등)을 만들고, 교체하고, 삭제합니다. 각 호출은 하나의 원자적 `PUT /v1/secrets` 요청입니다. 비밀을 관리하려면 인증이 켜져 있을 때 관리자 API 키가 필요하며, Phoenix 서버 13.21.0 이상이 필요합니다.

```python
import os

from phoenix.client import Client

client = Client()

# Create secrets: a string value creates the key, or replaces its value if it exists
result = client.secrets.upsert_or_delete(
    secrets={
        "OPENAI_API_KEY": os.environ["OPENAI_API_KEY"],
        "ANTHROPIC_API_KEY": os.environ["ANTHROPIC_API_KEY"],
    }
)
print(result["upserted_keys"])  # ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY']

# Rotate a secret: upsert the existing key with its new value
client.secrets.upsert_or_delete(secrets={"OPENAI_API_KEY": os.environ["NEW_OPENAI_API_KEY"]})

# Delete a secret: map the key to None (deleting a missing key succeeds)
result = client.secrets.upsert_or_delete(secrets={"ANTHROPIC_API_KEY": None})
print(result["deleted_keys"])  # ['ANTHROPIC_API_KEY']

# Rotate one key and retire another in the same atomic request
client.secrets.upsert_or_delete(
    secrets={
        "OPENAI_API_KEY": os.environ["NEW_OPENAI_API_KEY"],
        "OLD_PROVIDER_API_KEY": None,
    }
)
```

결과에는 업서트되거나 삭제된 키만 나열됩니다. 비밀 값은 절대 반환되지 않으며 메서드의 오류 메시지에서도 제외됩니다. 거부된 배치에 대해 발생하는 `httpx.HTTPStatusError`에는 상태 코드와 유효성 검사 메시지가 담기지만 요청 본문이나 서버의 응답 본문은 담기지 않습니다. 빈 배치는 요청을 보내기 전에 `ValueError`를 발생시킵니다. `AsyncClient`는 같은 메서드를 코루틴으로 제공합니다.

```python
from phoenix.client import AsyncClient

async_client = AsyncClient()
await async_client.secrets.upsert_or_delete(secrets={"OPENAI_API_KEY": None})
```

저장된 비밀이 암호화되고 사용되는 방식은 [비밀](../../settings/secrets.md)을 참고하세요.

---

## 레퍼런스 문서

- **[전체 API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/client/)**

    데이터셋, 실험, 프롬프트, 스팬, 세션, 주석에 대한 전체 API 문서
