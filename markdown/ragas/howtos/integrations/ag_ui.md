<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/ag_ui/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AG-UI

[AG-UI](https://docs.ag-ui.com/)는 에이전트의 업데이트를 사용자 인터페이스로 스트리밍하기 위한 이벤트 기반 프로토콜입니다. 이 프로토콜은 메시지, 도구 호출, 상태 이벤트를 표준화하므로 여러 에이전트 런타임을 시각적 프런트엔드에 쉽게 연결할 수 있습니다. `ragas.integrations.ag_ui` 모듈은 이런 이벤트 스트림을 Ragas 메시지 객체로 변환하고, 최신 `@experiment` 데코레이터 패턴을 사용해 실제 AG-UI 엔드포인트에 대한 실험을 실행하도록 도와줍니다.

이 안내서는 (예를 들어 Google ADK, PydanticAI, CrewAI로 만든) AG-UI 호환 에이전트가 이미 실행 중이고 Ragas에서 데이터셋을 만드는 데 익숙하다고 가정합니다.

## 통합 설치하기

AG-UI 도우미는 선택적 extra에 들어 있습니다. 평가자 LLM에 필요한 의존성과 함께 설치하세요. Jupyter나 IPython 안에서 실행할 때는 노트북의 이벤트 루프를 재사용할 수 있도록 `nest_asyncio`를 포함하세요.

```bash
pip install "ragas[ag-ui]" python-dotenv nest_asyncio
```

평가자 LLM 자격 증명을 구성합니다. 예를 들어 OpenAI 모델을 사용한다면 다음과 같이 합니다.

```bash
# .env
OPENAI_API_KEY=sk-...
```

예제를 실행하기 전에 Python 안에서 환경 변수를 불러옵니다.

```python
from dotenv import load_dotenv
import nest_asyncio

load_dotenv()

# If you're inside Jupyter/IPython, patch the running event loop once.
nest_asyncio.apply()
```

## 실험 데이터셋 만들기

`Dataset`에는 단일 턴 또는 멀티턴 샘플을 담을 수 있습니다. AG-UI에서는 자유 형식 응답이 있는 단일 질문과 도구 호출이 포함된 더 긴 대화, 두 패턴을 모두 테스트할 수 있습니다.

### 단일 턴 샘플

최종 답변 텍스트만 채점하면 될 때는 `user_input`과 `reference` 열로 `Dataset.from_pandas()`를 사용하세요.

```python
import pandas as pd
from ragas.dataset import Dataset

scientist_questions = Dataset.from_pandas(
    pd.DataFrame(
        [
            {
                "user_input": "Who originated the theory of relativity?",
                "reference": "Albert Einstein originated the theory of relativity.",
            },
            {
                "user_input": "Who discovered penicillin and when?",
                "reference": "Alexander Fleming discovered penicillin in 1928.",
            },
        ]
    ),
    name="scientist_questions",
    backend="inmemory",
)
```

### 도구 기대값이 있는 멀티턴 샘플

에이전트가 도구를 올바르게 호출하고 사용자의 목표를 달성하는지처럼 에이전트의 중간 동작을 채점하려면, 대화 리스트를 `user_input`으로 사용하세요. 기대되는 도구 호출을 JSON으로 제공하고, 목표 정확도 평가를 위해 선택적으로 참조 결과를 제공하세요.

```python
import json
import pandas as pd
from ragas.dataset import Dataset
from ragas.messages import HumanMessage

weather_queries = Dataset.from_pandas(
    pd.DataFrame(
        [
            {
                "user_input": [HumanMessage(content="What's the weather in Paris?")],
                "reference_tool_calls": json.dumps(
                    [{"name": "get_weather", "args": {"location": "Paris"}}]
                ),
                # Expected outcome for AgentGoalAccuracyWithReference
                "reference": "The user received the current weather conditions for Paris.",
            },
            {
                "user_input": [
                    HumanMessage(content="Is it raining in London right now?")
                ],
                "reference_tool_calls": json.dumps(
                    [{"name": "get_weather", "args": {"location": "London"}}]
                ),
                "reference": "The user received the current weather conditions for London.",
            },
        ]
    ),
    name="weather_queries",
    backend="inmemory",
)
```

### CSV에서 불러오기

더 큰 데이터셋의 경우 테스트 케이스를 CSV 파일에 저장하고 Dataset API로 불러오세요.

```python
from ragas.dataset import Dataset

dataset = Dataset.load(
    name="scientist_biographies",
    backend="local/csv",
    root_dir="./test_data",
)
```

## 지표와 평가자 모델 선택하기

이 통합은 어떤 Ragas 지표와도 동작합니다. 최신 컬렉션 지표 전체를 활용하려면(그리고 사용자 지정 검사를 섞으려면) 평가자 프롬프트용으로 Instructor 호환 LLM을 만들고 임베딩에는 동기 OpenAI 클라이언트를 사용하세요.

```python
from openai import AsyncOpenAI, OpenAI
from ragas.llms import llm_factory
from ragas.embeddings import embedding_factory
from ragas.metrics import DiscreteMetric
from ragas.metrics.collections import (
    AgentGoalAccuracyWithReference,
    AnswerRelevancy,
    FactualCorrectness,
    ToolCallF1,
)

async_llm_client = AsyncOpenAI()
evaluator_llm = llm_factory("gpt-4o-mini", client=async_llm_client)

# AnswerRelevancy's embeddings still run synchronously, so pair it with a sync client.
embedding_client = OpenAI()
evaluator_embeddings = embedding_factory(
    "openai",
    model="text-embedding-3-small",
    client=embedding_client,
    interface="modern",
)

conciseness_metric = DiscreteMetric(
    name="conciseness",
    allowed_values=["verbose", "concise"],
    prompt=(
        "Is the response concise and efficiently conveys information?\n\n"
        "Response: {response}\n\n"
        "Answer with only 'verbose' or 'concise'."
    ),
)

# Metrics for single-turn Q&A evaluation
qa_metrics = [
    FactualCorrectness(llm=evaluator_llm, mode="f1", atomicity="high", coverage="high"),
    AnswerRelevancy(llm=evaluator_llm, embeddings=evaluator_embeddings, strictness=2),
    conciseness_metric,
]

# Metrics for multi-turn agent evaluation
# - ToolCallF1: Rule-based metric for tool call accuracy
# - AgentGoalAccuracyWithReference: LLM-based metric for goal achievement
tool_metrics = [
    ToolCallF1(),
    AgentGoalAccuracyWithReference(llm=evaluator_llm),
]
```

## @experiment로 실험 실행하기

AG-UI 통합은 엔드포인트를 호출하고 각 행을 에이전트의 응답으로 보강하는 `run_ag_ui_row()`를 제공합니다. 이를 `@experiment` 데코레이터와 결합해 평가 파이프라인을 만드세요.

> ⚠️ 엔드포인트는 AG-UI SSE 스트림을 노출해야 합니다. 흔히 쓰는 경로로는 `/chat`, `/agent`, `/agentic_chat`이 있습니다.

### 기본 단일 턴 평가

Jupyter나 IPython에서는 "event loop is already running" 오류를 피하기 위해 `asyncio.run` 대신 (`nest_asyncio.apply()` 이후에) 최상위 `await`를 사용하세요. 스크립트에서는 `asyncio.run`을 그대로 사용해도 됩니다.

```python
from ragas import experiment
from ragas.integrations.ag_ui import run_ag_ui_row
from ragas.metrics.collections import FactualCorrectness


@experiment()
async def factual_experiment(row):
    # Call AG-UI endpoint and get enriched row
    enriched = await run_ag_ui_row(row, "http://localhost:8000/chat")

    # Score with metrics
    score = await FactualCorrectness(llm=evaluator_llm).ascore(
        response=enriched["response"],
        reference=row["reference"],
    )

    return {**enriched, "factual_correctness": score.value}


# Run the experiment against the dataset
# In Jupyter/IPython (after calling nest_asyncio.apply())
factual_result = await factual_experiment.arun(
    scientist_questions, name="scientist_qa_eval"
)

# In a standalone script, use:
# factual_result = asyncio.run(factual_experiment.arun(scientist_questions, name="scientist_qa_eval"))

factual_result.to_pandas()
```

결과 데이터프레임에는 샘플별 점수, 에이전트의 원시 응답, 검색된 컨텍스트(도구 결과)가 포함됩니다. 결과는 실험 프레임워크가 자동으로 저장하며, pandas를 통해 CSV로 내보낼 수 있습니다.

### 멀티턴 도구 평가

멀티턴 데이터셋과 도구 평가에서는 메시지와 참조 도구 호출을 지표에 직접 전달합니다.

```python
import json
from ragas import experiment
from ragas.integrations.ag_ui import run_ag_ui_row
from ragas.messages import ToolCall
from ragas.metrics.collections import AgentGoalAccuracyWithReference, ToolCallF1


@experiment()
async def tool_experiment(row):
    # Call AG-UI endpoint and get enriched row
    enriched = await run_ag_ui_row(row, "http://localhost:8000/chat")

    # Parse reference_tool_calls from JSON string (e.g., from CSV)
    ref_tool_calls_raw = row.get("reference_tool_calls")
    if isinstance(ref_tool_calls_raw, str):
        ref_tool_calls = [ToolCall(**tc) for tc in json.loads(ref_tool_calls_raw)]
    else:
        ref_tool_calls = ref_tool_calls_raw or []

    # Score with tool metrics using the modern collections API
    f1_result = await ToolCallF1().ascore(
        user_input=enriched["messages"],
        reference_tool_calls=ref_tool_calls,
    )
    goal_result = await AgentGoalAccuracyWithReference(llm=evaluator_llm).ascore(
        user_input=enriched["messages"],
        reference=row.get("reference", ""),
    )

    return {
        **enriched,
        "tool_call_f1": f1_result.value,
        "agent_goal_accuracy": goal_result.value,
    }


# Run the experiment
# In Jupyter/IPython
tool_result = await tool_experiment.arun(weather_queries, name="weather_tool_eval")

# Or in a script
# tool_result = asyncio.run(tool_experiment.arun(weather_queries, name="weather_tool_eval"))

tool_result.to_pandas()
```

요청이 실패하면 실험은 오류를 기록하고 해당 샘플에 대해 자리 표시자 값을 반환하므로, 나머지 샘플로 실험을 계속할 수 있습니다.

## AG-UI 이벤트 직접 다루기

때로는 기록된 실행이나 스테이징 환경 등에서 이벤트 로그를 따로 수집해 오프라인으로 평가하고 싶을 수 있습니다. 변환 도우미는 `run_ag_ui_row()`가 사용하는 것과 같은 파싱 로직을 제공합니다.

```python
from ragas.integrations.ag_ui import convert_to_ragas_messages
from ag_ui.core import TextMessageChunkEvent

events = [
    TextMessageChunkEvent(
        message_id="assistant-1",
        role="assistant",
        delta="Hello from AG-UI!",
        timestamp="2024-12-01T00:00:00Z",
    )
]

ragas_messages = convert_to_ragas_messages(events, metadata=True)
```

이미 `MessagesSnapshotEvent`가 있다면 스트리밍 재구성을 건너뛰고 `convert_messages_snapshot`을 호출할 수 있습니다.

```python
from ragas.integrations.ag_ui import convert_messages_snapshot
from ag_ui.core import MessagesSnapshotEvent, UserMessage, AssistantMessage

snapshot = MessagesSnapshotEvent(
    messages=[
        UserMessage(id="msg-1", content="Hello?"),
        AssistantMessage(id="msg-2", content="Hi! How can I help you today?"),
    ]
)

ragas_messages = convert_messages_snapshot(snapshot)
```

변환된 메시지는 사용자 지정 평가 워크플로를 만드는 데 사용하거나 지표 채점 함수에 직접 전달할 수 있습니다.

## 추출 도우미

이 통합은 메시지에서 특정 데이터를 추출하는 도우미 함수를 제공합니다.

```python
from ragas.integrations.ag_ui import (
    extract_response,  # Get concatenated AI response text
    extract_tool_calls,  # Get all tool calls from AI messages
    extract_contexts,  # Get tool results/contexts
)

messages = convert_to_ragas_messages(events)

response = extract_response(messages)  # "Hello! The weather is sunny."
tool_calls = extract_tool_calls(
    messages
)  # [ToolCall(name="get_weather", args={"location": "SF"})]
contexts = extract_contexts(messages)  # ["Sunny, 72F in San Francisco"]
```

## 운영 환경 실험을 위한 팁

- **사용자 지정 헤더**: `run_ag_ui_row()`의 `extra_headers` 매개변수로 인증 토큰이나 테넌트 ID를 전달하세요.
- **타임아웃**: 에이전트가 오래 걸리는 도구 호출을 수행한다면 `timeout` 매개변수를 조정하세요.
- **메타데이터 디버깅**: 더 쉽게 추적할 수 있도록 `metadata=True`를 설정해 모든 메시지에 AG-UI 실행, 스레드, 메시지 ID를 유지하세요.
- **실험 이름 지정**: 결과를 쉽게 식별할 수 있도록 `.arun()`에 설명적인 `name` 인수를 사용하세요.

운영 환경의 전체 예제는 `examples/ragas_examples/ag_ui_agent_experiments/experiments.py`를 참고하세요. 다음을 제공합니다.

- 엔드포인트 구성을 위한 CLI 인수
- CSV 기반 테스트 데이터셋
- 적절한 로깅과 오류 처리
- 타임스탬프가 붙은 결과 출력

대화형으로 따라 할 수 있는 노트북도 `howtos/integrations/ag_ui.ipynb`에 있습니다.

## API 레퍼런스

### 기본 API

- **`run_ag_ui_row(row, endpoint_url, ...)`** - AG-UI 엔드포인트에 단일 행을 실행하고, 응답, 메시지, tool_calls, 컨텍스트로 보강된 데이터를 반환합니다.

### 변환 함수

- **`convert_to_ragas_messages(events, metadata=False)`** - AG-UI 이벤트 시퀀스를 Ragas 메시지로 변환합니다
- **`convert_messages_snapshot(snapshot, metadata=False)`** - AG-UI 메시지 스냅샷을 Ragas 메시지로 변환합니다
- **`convert_messages_to_ag_ui(messages)`** - Ragas 메시지를 AG-UI 형식으로 변환합니다

### 추출 도우미

- **`extract_response(messages)`** - 이어 붙인 AI 응답 텍스트를 추출합니다
- **`extract_tool_calls(messages)`** - AI 메시지에서 모든 도구 호출을 추출합니다
- **`extract_contexts(messages)`** - 메시지에서 도구 결과/컨텍스트를 추출합니다

### 저수준

- **`call_ag_ui_endpoint(endpoint_url, user_input, ...)`** - AG-UI 엔드포인트를 호출하고 스트리밍 이벤트를 수집합니다
- **`AGUIEventCollector`** - 스트리밍 이벤트에서 메시지를 수집하고 재구성합니다
