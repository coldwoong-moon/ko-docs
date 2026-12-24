<!-- 원문: https://docs.langchain.com/langsmith/trace-with-api | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# API로 추적하기

LangSmith REST API를 직접 사용해 LLM 애플리케이션을 추적하는 방법을 알아봅니다.

이 안내는 [REST API](smith-api-ref.md)로 추적하는 두 가지 방법을 다룹니다. `POST /runs`와 `PATCH /runs` 엔드포인트를 사용하는 기본 추적과, 더 높은 처리량을 위해 `POST /runs/multipart`를 사용하는 배치 수집입니다.

엔드포인트와 요청/응답 스키마의 전체 목록은 [API 레퍼런스](smith-api-ref.md)를 참고하세요.

!!! warning

    LangSmith로 트레이스를 보낼 때는 REST API를 직접 사용하기보다 [Python](https://docs.langchain.com/langsmith/smith-python-sdk)이나 [TypeScript](https://docs.langchain.com/langsmith/smith-js-ts-sdk) SDK를 사용하는 것을 강력히 권장합니다. SDK에는 추적이 애플리케이션 성능에 영향을 주지 않도록 하는 배치 처리와 백그라운드 전송 최적화가 포함되어 있습니다.

    SDK를 사용할 수 없다면 트레이스를 동기적으로 보내는 것이 애플리케이션 성능에 영향을 줄 수 있다는 점에 유의하세요.

!!! note

    실행 ID에는 **UUID v7**을 사용하는 것이 좋습니다. UUIDv7에는 타임스탬프가 포함되어 트레이스에서 실행의 올바른 시간 순서가 유지됩니다. LangSmith SDK의 `uuid7()`을 사용해 생성하거나, 자세한 내용은 [사용자 지정 실행 ID 지정하기](annotate-code.md#specify-a-custom-run-id)를 참고하세요.

## 기본 추적

실행을 기록하는 가장 간단한 방법은 `POST /runs`와 `PATCH /runs` 엔드포인트를 사용하는 것입니다. 이 방법은 트레이스 계층 구조를 만드는 데 최소한의 정보만 필요합니다.

!!! note

    LangSmith REST API를 사용할 때는 요청 헤더에 [API 키](create-account-api-key.md)를 `"x-api-key"`로 제공합니다.

    API 키가 여러 워크스페이스에 연결되어 있다면 헤더에 `"x-tenant-id"`로 워크스페이스를 지정합니다.

    이 방법에서는 시스템이 자동으로 생성하므로 `dotted_order`나 `trace_id` 필드를 설정할 필요가 없습니다. 더 간단하지만 배치 수집보다 느리고 속도 제한이 더 낮습니다.

다음 예제는 부모 체인 실행과 자식 LLM 실행이 있는 채팅 완성을 추적합니다. 자식 실행을 부모에 연결하려면 자식 실행에 [`parent_run_id`](run-data-format.md)를 설정하세요.

```python
import openai
import os
import requests
from datetime import datetime, timezone
from langsmith import uuid7

# Send your API Key in the request headers
headers = {
    "x-api-key": os.environ["LANGSMITH_API_KEY"],
    "x-tenant-id": os.environ["LANGSMITH_WORKSPACE_ID"]
}

def post_run(run_id, name, run_type, inputs, parent_id=None):
    """Function to post a new run to the API."""
    data = {
        "id": run_id.hex,
        "name": name,
        "run_type": run_type,
        "inputs": inputs,
        "start_time": datetime.utcnow().isoformat(),
        # "session_name": "project-name",  # the name of the project to trace to
        # "session_id": "project-id",  # the ID of the project to trace to. specify one of session_name or session_id
    }
    if parent_id:
        data["parent_run_id"] = parent_id.hex

    requests.post(
        "https://api.smith.langchain.com/runs",  # Update for self-hosted, GCP EU (`eu.api...`), GCP APAC (`apac.api...`), or AWS US (`aws.api...`)
        json=data,
        headers=headers
    )

def patch_run(run_id, outputs):
    """Function to patch a run with outputs."""
    requests.patch(
        f"https://api.smith.langchain.com/runs/{run_id}",
        json={
            "outputs": outputs,
            "end_time": datetime.now(timezone.utc).isoformat(),
        },
        headers=headers,
    )

# This can be a user input to your app
question = "Can you summarize this morning's meetings?"

# This can be retrieved in a retrieval step
context = "During this morning's meeting, we solved all world conflict."

messages = [
    {"role": "system", "content": "You are a helpful assistant. Please respond to the user's request only based on the given context."},
    {"role": "user", "content": f"Question: {question}\nContext: {context}"}
]

# Create parent run
parent_run_id = uuid7()
post_run(parent_run_id, "Chat Pipeline", "chain", {"question": question})

# Create child run
child_run_id = uuid7()
post_run(child_run_id, "OpenAI Call", "llm", {"messages": messages}, parent_run_id)

# Generate a completion
client = openai.Client()
chat_completion = client.chat.completions.create(
    model="gpt-6-luna",
    messages=messages
)

# End runs
patch_run(child_run_id, chat_completion.dict())
patch_run(parent_run_id, {"answer": chat_completion.choices[0].message.content})
```

자세한 내용은 [실행(스팬) 데이터 형식](run-data-format.md)을 참고하세요.

## 배치 수집

더 빠른 수집과 더 높은 속도 제한이 필요하면 [`POST /runs/multipart`](https://docs.langchain.com/langsmith/smith-api/runs/ingest-runs-multipart) 엔드포인트를 사용하세요. [`requests-toolbelt`](https://pypi.org/project/requests-toolbelt/)와 [`uuid-utils`](https://pypi.org/project/uuid-utils/) 패키지가 필요합니다.

기본 추적과 달리 이 엔드포인트에서는 [`dotted_order`](run-data-format.md#what-is-dotted_order)와 [`trace_id`](run-data-format.md)를 직접 계산해 설정해야 합니다. `dotted_order`는 각 실행의 타임스탬프와 UUID를 인코딩하고 부모와 자식 항목을 점으로 연결해(예: `20240101T000000Z<parent-uuid>.20240101T000001Z<child-uuid>`) 실행들이 어떻게 관련되어 있고 어떤 순서로 발생했는지 LangSmith에 알려 줍니다. `trace_id`는 루트 실행의 UUID입니다.

다음 예제는 부모 실행과 자식 실행을 만들어 하나의 배치 요청으로 보낸 다음, 두 실행에 출력을 패치합니다.

```python
import json
import os
import uuid
from datetime import datetime, timezone
from typing import Dict, List
import requests
from requests_toolbelt import MultipartEncoder
from uuid_utils.compat import uuid7

def create_dotted_order(
    start_time: datetime | None = None,
    run_id: uuid.UUID | None = None
) -> str:
    """Create a dotted order string for run ordering and hierarchy.

    The dotted order is used to establish the sequence and relationships between runs.
    It combines a timestamp with a unique identifier to ensure proper ordering and tracing.
    """
    st = start_time or datetime.now(timezone.utc)
    id_ = run_id or uuid7()
    return f"{st.strftime('%Y%m%dT%H%M%S%fZ')}{id_}"

def create_run_base(
    name: str,
    run_type: str,
    inputs: dict,
    start_time: datetime
) -> dict:
    """Create the base structure for a run."""
    run_id = uuid7()
    return {
        "id": str(run_id),
        "trace_id": str(run_id),
        "name": name,
        "start_time": start_time.isoformat(),
        "inputs": inputs,
        "run_type": run_type,
    }

def construct_run(
    name: str,
    run_type: str,
    inputs: dict,
    parent_dotted_order: str | None = None,
) -> dict:
    """Construct a run dictionary with the given parameters.

    This function creates a run with a unique ID and dotted order, establishing its place
    in the trace hierarchy if it's a child run.
    """
    start_time = datetime.now(timezone.utc)
    run = create_run_base(name, run_type, inputs, start_time)
    current_dotted_order = create_dotted_order(start_time, uuid.UUID(run["id"]))

    if parent_dotted_order:
        current_dotted_order = f"{parent_dotted_order}.{current_dotted_order}"
        run["trace_id"] = parent_dotted_order.split(".")[0].split("Z")[1]
        run["parent_run_id"] = parent_dotted_order.split(".")[-1].split("Z")[1]

    run["dotted_order"] = current_dotted_order
    return run

def serialize_run(operation: str, run_data: dict) -> List[tuple]:
    """Serialize a run for the multipart request.

    This function separates the run data into parts for efficient transmission and storage.
    The main run data and optional fields (inputs, outputs, events) are serialized separately.
    """
    run_id = run_data.get("id", str(uuid7()))

    # Separate optional fields
    inputs = run_data.pop("inputs", None)
    outputs = run_data.pop("outputs", None)
    events = run_data.pop("events", None)

    parts = []

    # Serialize main run data
    run_data_json = json.dumps(run_data).encode("utf-8")
    parts.append(
        (
            f"{operation}.{run_id}",
            (
                None,
                run_data_json,
                "application/json",
                {"Content-Length": str(len(run_data_json))},
            ),
        )
    )

    # Serialize optional fields
    for key, value in [("inputs", inputs), ("outputs", outputs), ("events", events)]:
        if value:
            serialized_value = json.dumps(value).encode("utf-8")
            parts.append(
                (
                    f"{operation}.{run_id}.{key}",
                    (
                        None,
                        serialized_value,
                        "application/json",
                        {"Content-Length": str(len(serialized_value))},
                    ),
                )
            )

    return parts

def batch_ingest_runs(
    api_url: str,
    api_key: str,
    posts: list[dict] | None = None,
    patches: list[dict] | None = None,
) -> None:
    """Ingest multiple runs in a single batch request.

    This function handles both creating new runs (posts) and updating existing runs (patches).
    It's more efficient for ingesting multiple runs compared to individual API calls.
    """
    boundary = uuid.uuid4().hex
    all_parts = []

    for operation, runs in zip(("post", "patch"), (posts, patches)):
        if runs:
            all_parts.extend(
                [part for run in runs for part in serialize_run(operation, run)]
            )

    encoder = MultipartEncoder(fields=all_parts, boundary=boundary)
    headers = {"Content-Type": encoder.content_type, "x-api-key": api_key}

    try:
        response = requests.post(
            f"{api_url}/runs/multipart",
            data=encoder,
            headers=headers
        )
        response.raise_for_status()
        print("Successfully ingested runs.")
    except requests.RequestException as e:
        print(f"Error ingesting runs: {e}")
        # In a production environment, you might want to log this error or handle it more robustly

# Configure API URL and key
# For production use, consider using a configuration file or environment variables
api_url = "https://api.smith.langchain.com"  # GCP EU: eu.api...; GCP APAC: apac.api...; AWS US: aws.api... for regional SaaS
api_key = os.environ.get("LANGSMITH_API_KEY")

if not api_key:
    raise ValueError("LANGSMITH_API_KEY environment variable is not set")

# Create a parent run
parent_run = construct_run(
    name="Parent Run",
    run_type="chain",
    inputs={"main_question": "Tell me about France"},
)

# Create a child run, linked to the parent
child_run = construct_run(
    name="Child Run",
    run_type="llm",
    inputs={"question": "What is the capital of France?"},
    parent_dotted_order=parent_run["dotted_order"],
)

# First, post the runs to create them
posts = [parent_run, child_run]
batch_ingest_runs(api_url, api_key, posts=posts)

# Then, update the runs with their end times and any outputs
child_run_update = {
    **child_run,
    "end_time": datetime.now(timezone.utc).isoformat(),
    "outputs": {"answer": "Paris is the capital of France."},
}

parent_run_update = {
    **parent_run,
    "end_time": datetime.now(timezone.utc).isoformat(),
    "outputs": {"summary": "Discussion about France, including its capital."},
}

patches = [parent_run_update, child_run_update]
batch_ingest_runs(api_url, api_key, patches=patches)

# Note: This example requires the `requests` and `requests_toolbelt` libraries.
# You can install them using pip:
# pip install requests requests_toolbelt
```

## 관련 문서

- [실행(스팬) 데이터 형식](run-data-format.md)
- [사용자 지정 실행 ID 지정하기](annotate-code.md#specify-a-custom-run-id)
- [사용자 지정 계측](annotate-code.md)
