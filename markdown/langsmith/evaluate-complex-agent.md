<!-- 원문: https://docs.langchain.com/langsmith/evaluate-complex-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 복잡한 에이전트 평가하기

이 튜토리얼에서는 사용자가 디지털 음악 스토어를 이용하도록 돕는 고객 지원 봇을 만듭니다. 그런 다음 챗봇에 실행하기에 가장 효과적인 세 가지 평가 유형을 살펴봅니다.

* **[최종 응답](#final-response-evaluator)**: 에이전트의 최종 응답을 평가합니다.
* **[궤적](#trajectory-evaluator)**: 에이전트가 최종 답변에 도달하기까지 예상된 경로(예: 도구 호출의 경로)를 거쳤는지 평가합니다.
* **[단일 단계](#single-step-evaluators)**: 에이전트의 임의의 단계를 독립적으로 평가합니다(예: 주어진 단계에서 적절한 첫 도구를 선택하는지).

에이전트는 [LangGraph](https://github.com/langchain-ai/langgraph)로 만들지만, 여기서 보여 주는 기법과 LangSmith 기능은 프레임워크에 종속되지 않습니다.

## 설정

### 환경 구성하기

필요한 의존성을 설치합니다.

=== "pip"

    ```bash
    pip install -U langgraph "langchain[openai]"
    ```

=== "uv"

    ```bash
    uv add langgraph "langchain[openai]"
    ```

OpenAI와 [LangSmith](https://smith.langchain.com)의 환경 변수를 설정합니다.

```python
import getpass
import os

def _set_env(var: str) -> None:
    if not os.environ.get(var):
        os.environ[var] = getpass.getpass(f"Set {var}: ")

os.environ["LANGSMITH_TRACING"] = "true"
_set_env("LANGSMITH_API_KEY")
_set_env("OPENAI_API_KEY")
```

### 데이터베이스 내려받기

이 튜토리얼에서는 SQLite 데이터베이스를 만듭니다. SQLite는 설정하고 사용하기 쉬운 경량 데이터베이스입니다. 디지털 미디어 스토어를 나타내는 샘플 데이터베이스인 `chinook` 데이터베이스를 불러옵니다. 자세한 내용은 [Chinook 샘플 데이터베이스](https://www.sqlitetutorial.net/sqlite-sample-database/)를 참고하세요.

편의를 위해 데이터베이스를 공개 GCS 버킷에 올려 두었습니다.

```python
import requests

url = "https://storage.googleapis.com/benchmarks-artifacts/chinook/Chinook.db"
response = requests.get(url)

if response.status_code == 200:
    # Open a local file in binary write mode
    with open("chinook.db", "wb") as file:
        # Write the content of the response (the file) to the local file
        file.write(response.content)
    print("File downloaded and saved as Chinook.db")
else:
    print(f"Failed to download the file. Status code: {response.status_code}")
```

다음은 데이터베이스에 있는 데이터의 샘플입니다.

```python
import sqlite3
# ... database connection and query code
```

```
[(1, 'AC/DC'), (2, 'Accept'), (3, 'Aerosmith'), (4, 'Alanis Morissette'), (5, 'Alice In Chains'), (6, 'Antônio Carlos Jobim'), (7, 'Apocalyptica'), (8, 'Audioslave'), (9, 'BackBeat'), (10, 'Billy Cobham')]
```

다음은 데이터베이스 스키마입니다(이미지 출처: [https://github.com/lerocha/chinook-database](https://github.com/lerocha/chinook-database)).

![Chinook DB](../../langsmith/img/chinook-diagram.png.webp)

### 고객 지원 에이전트 정의하기

데이터베이스에 대한 접근이 제한된 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) 에이전트를 만듭니다. 데모 목적으로 이 에이전트는 두 가지 기본 요청 유형을 지원합니다.

* 조회: 고객은 다른 식별 정보를 바탕으로 노래 제목, 아티스트 이름, 앨범을 조회할 수 있습니다. 예: "What songs do you have by Jimi Hendrix?"
* 환불: 고객은 과거 구매에 대한 환불을 요청할 수 있습니다. 예: "My name is Claude Shannon and I'd like a refund on a purchase I made last week, could you help me?"

이 데모에서는 단순하게 하기 위해 해당 데이터베이스 레코드를 삭제하는 방식으로 환불을 구현합니다. 사용자 인증과 기타 프로덕션 보안 조치의 구현은 생략합니다.

에이전트의 로직은 두 개의 별도 서브그래프(조회용 하나, 환불용 하나)와, 요청을 적절한 서브그래프로 라우팅하는 상위 그래프로 구성됩니다.

#### 환불 에이전트

환불 처리 에이전트를 만들어 보겠습니다. 이 에이전트가 할 일은 다음과 같습니다.

1. 데이터베이스에서 고객의 구매 기록을 찾습니다.
2. 관련된 Invoice와 InvoiceLine 레코드를 삭제해 환불을 처리합니다.

두 개의 SQL 헬퍼 함수를 만듭니다.

1. 레코드를 삭제해 환불을 실행하는 함수
2. 고객의 구매 이력을 조회하는 함수

테스트를 쉽게 하기 위해 이 함수들에 "mock" 모드를 추가합니다. mock 모드가 활성화되면 함수는 실제로 데이터를 수정하지 않고 데이터베이스 작업을 시뮬레이션합니다.

```python
import sqlite3

def _refund(invoice_id: int | None, invoice_line_ids: list[int] | None, mock: bool = False) -> float:
    ...

def _lookup( ...
```

이제 그래프를 정의합니다. 세 가지 주요 경로가 있는 간단한 아키텍처를 사용합니다.

1. 대화에서 고객 정보와 구매 정보를 추출합니다.

2. 요청을 다음 세 경로 중 하나로 라우팅합니다.

    * 환불 경로: 환불을 처리하기에 충분한 구매 세부 정보(Invoice ID 또는 Invoice Line ID)가 있는 경우
    * 조회 경로: 구매 이력을 검색하기에 충분한 고객 정보(이름과 전화번호)가 있는 경우
    * 응답 경로: 더 많은 정보가 필요한 경우, 필요한 구체적인 세부 정보를 요청하며 사용자에게 응답합니다.

그래프의 상태는 다음을 추적합니다.

* 대화 이력(사용자와 에이전트 사이의 메시지)
* 대화에서 추출한 모든 고객 정보와 구매 정보
* 사용자에게 보낼 다음 메시지(후속 텍스트)

```python
from typing import Literal
import json

from langchain.chat_models import init_chat_model
from langchain_core.runnables import RunnableConfig
from langgraph.graph import END, StateGraph
from langgraph.graph.message import AnyMessage, add_messages
from langgraph.types import Command, interrupt
from tabulate import tabulate
from typing_extensions import Annotated, TypedDict

# Graph state.
class State(TypedDict):
    """Agent state."""
    messages: Annotated[list[AnyMessage], add_messages]
    followup: str | None

    invoice_id: int | None
    invoice_line_ids: list[int] | None
    customer_first_name: str | None
    customer_last_name: str | None
    customer_phone: str | None
    track_name: str | None
    album_title: str | None
    artist_name: str | None
    purchase_date_iso_8601: str | None

# Instructions for extracting the user/purchase info from the conversation.
gather_info_instructions = """You are managing an online music store that sells song tracks. \
Customers can buy multiple tracks at a time and these purchases are recorded in a database as \
an Invoice per purchase and an associated set of Invoice Lines for each purchased track.

Your task is to help customers who would like a refund for one or more of the tracks they've \
purchased. In order for you to be able refund them, the customer must specify the Invoice ID \
to get a refund on all the tracks they bought in a single transaction, or one or more Invoice \
Line IDs if they would like refunds on individual tracks.

Often a user will not know the specific Invoice ID(s) or Invoice Line ID(s) for which they \
would like a refund. In this case you can help them look up their invoices by asking them to \
specify:
- Required: Their first name, last name, and phone number.
- Optionally: The track name, artist name, album name, or purchase date.

If the customer has not specified the required information (either Invoice/Invoice Line IDs \
or first name, last name, phone) then please ask them to specify it."""

# Extraction schema, mirrors the graph state.
class PurchaseInformation(TypedDict):
    """All of the known information about the invoice / invoice lines the customer would like refunded. Do not make up values, leave fields as null if you don't know their value."""

    invoice_id: int | None
    invoice_line_ids: list[int] | None
    customer_first_name: str | None
    customer_last_name: str | None
    customer_phone: str | None
    track_name: str | None
    album_title: str | None
    artist_name: str | None
    purchase_date_iso_8601: str | None
    followup: Annotated[
        str | None,
        ...,
        "If the user hasn't enough identifying information, please tell them what the required information is and ask them to specify it.",
    ]

# Model for performing extraction.
info_llm = init_chat_model("gpt-5.4-mini").with_structured_output(
    PurchaseInformation, method="json_schema", include_raw=True
)

# Graph node for extracting user info and routing to lookup/refund/END.
async def gather_info(state: State) -> Command[Literal["lookup", "refund", END]]:
    info = await info_llm.ainvoke(
        [
            {"role": "system", "content": gather_info_instructions},
            *state["messages"],
        ]
    )
    parsed = info["parsed"]
    if any(parsed[k] for k in ("invoice_id", "invoice_line_ids")):
        goto = "refund"
    elif all(
        parsed[k]
        for k in ("customer_first_name", "customer_last_name", "customer_phone")
    ):
        goto = "lookup"
    else:
        goto = END
    update = {"messages": [info["raw"]], **parsed}
    return Command(update=update, goto=goto)

# Graph node for executing the refund.
# Note that here we inspect the runtime config for an "env" variable.
# If "env" is set to "test", then we don't actually delete any rows from our database.
# This will become important when we're running our evaluations.
def refund(state: State, config: RunnableConfig) -> dict:
    # Whether to mock the deletion. True if the configurable var 'env' is set to 'test'.
    mock = config.get("configurable", {}).get("env", "prod") == "test"
    refunded = _refund(
        invoice_id=state["invoice_id"], invoice_line_ids=state["invoice_line_ids"], mock=mock
    )
    response = f"You have been refunded a total of: ${refunded:.2f}. Is there anything else I can help with?"
    return {
        "messages": [{"role": "assistant", "content": response}],
        "followup": response,
    }

# Graph node for looking up the users purchases
def lookup(state: State) -> dict:
    args = (
        state[k]
        for k in (
            "customer_first_name",
            "customer_last_name",
            "customer_phone",
            "track_name",
            "album_title",
            "artist_name",
            "purchase_date_iso_8601",
        )
    )
    results = _lookup(*args)
    if not results:
        response = "We did not find any purchases associated with the information you've provided. Are you sure you've entered all of your information correctly?"
        followup = response
    else:
        response = f"Which of the following purchases would you like to be refunded for?\n\n```json{json.dumps(results, indent=2)}\n```"
        followup = f"Which of the following purchases would you like to be refunded for?\n\n{tabulate(results, headers='keys')}"
    return {
        "messages": [{"role": "assistant", "content": response}],
        "followup": followup,
        "invoice_line_ids": [res["invoice_line_id"] for res in results],
    }

# Building our graph
graph_builder = StateGraph(State)

graph_builder.add_node(gather_info)
graph_builder.add_node(refund)
graph_builder.add_node(lookup)

graph_builder.set_entry_point("gather_info")
graph_builder.add_edge("lookup", END)
graph_builder.add_edge("refund", END)

refund_graph = graph_builder.compile()
```

환불 그래프를 시각화할 수 있습니다.

```
# Assumes you're in an interactive Python environmentfrom IPython.display import Image, display ...
```

![환불 그래프](../../langsmith/img/refund-graph.png.webp)

#### 조회 에이전트

조회(즉, 질의응답) 에이전트에는 간단한 ReACT 아키텍처를 사용하고, 다양한 필터를 기준으로 트랙 이름, 아티스트 이름, 앨범 이름을 조회하는 도구를 제공합니다. 예를 들어 특정 아티스트의 앨범이나 특정 이름의 노래를 발표한 아티스트 등을 조회할 수 있습니다.

```python
from langchain.embeddings import init_embeddings
from langchain.tools import tool
from langchain_core.vectorstores import InMemoryVectorStore
from langchain.agents import create_agent

# Our SQL queries will only work if we filter on the exact string values that are in the DB.
# To ensure this, we'll create vectorstore indexes for all of the artists, tracks and albums
# ahead of time and use those to disambiguate the user input. E.g. if a user searches for
# songs by "prince" and our DB records the artist as "Prince", ideally when we query our
# artist vectorstore for "prince" we'll get back the value "Prince", which we can then
# use in our SQL queries.
def index_fields() -> tuple[InMemoryVectorStore, InMemoryVectorStore, InMemoryVectorStore]: ...

track_store, artist_store, album_store = index_fields()

# Agent tools
@tool
def lookup_track( ...

@tool
def lookup_album( ...

@tool
def lookup_artist( ...

# Agent model
qa_llm = init_chat_model("claude-sonnet-4-6")
# The prebuilt ReACT agent only expects State to have a 'messages' key, so the
# state we defined for the refund agent can also be passed to our lookup agent.
qa_graph = create_agent(qa_llm, tools=[lookup_track, lookup_artist, lookup_album])
```

```
display(Image(qa_graph.get_graph(xray=True).draw_mermaid_png()))
```

![QA 그래프](../../langsmith/img/qa-graph.png)

#### 상위 에이전트

이제 작업별 에이전트 두 개를 결합하는 상위 에이전트를 정의합니다. 상위 에이전트의 역할은 사용자의 현재 의도를 분류해 하위 에이전트 중 하나로 라우팅하고, 출력을 후속 메시지로 정리하는 것뿐입니다.

```python
# Schema for routing user intent.
# We'll use structured output to enforce that the model returns only
# the desired output.
class UserIntent(TypedDict):
    """The user's current intent in the conversation"""

    intent: Literal["refund", "question_answering"]

# Routing model with structured output
router_llm = init_chat_model("gpt-5.4-mini").with_structured_output(
    UserIntent, method="json_schema", strict=True
)

# Instructions for routing.
route_instructions = """You are managing an online music store that sells song tracks. \
You can help customers in two types of ways: (1) answering general questions about \
tracks sold at your store, (2) helping them get a refund on a purchase they made at your store.

Based on the following conversation, determine if the user is currently seeking general \
information about song tracks or if they are trying to refund a specific purchase.

Return 'refund' if they are trying to get a refund and 'question_answering' if they are \
asking a general music question. Do NOT return anything else. Do NOT try to respond to \
the user.
"""

# Node for routing.
async def intent_classifier(
    state: State,
) -> Command[Literal["refund_agent", "question_answering_agent"]]:
    response = router_llm.invoke(
        [{"role": "system", "content": route_instructions}, *state["messages"]]
    )
    return Command(goto=response["intent"] + "_agent")

# Node for making sure the 'followup' key is set before our agent run completes.
def compile_followup(state: State) -> dict:
    """Set the followup to be the last message if it hasn't explicitly been set."""
    if not state.get("followup"):
        return {"followup": state["messages"][-1].content}
    return {}

# Agent definition
graph_builder = StateGraph(State)
graph_builder.add_node(intent_classifier)
# Since all of our subagents have compatible state,
# we can add them as nodes directly.
graph_builder.add_node("refund_agent", refund_graph)
graph_builder.add_node("question_answering_agent", qa_graph)
graph_builder.add_node(compile_followup)

graph_builder.set_entry_point("intent_classifier")
graph_builder.add_edge("refund_agent", "compile_followup")
graph_builder.add_edge("question_answering_agent", "compile_followup")
graph_builder.add_edge("compile_followup", END)

graph = graph_builder.compile()
```

모든 서브그래프를 포함해 컴파일된 상위 그래프를 시각화할 수 있습니다.

```python
display(Image(graph.get_graph().draw_mermaid_png()))
```

![그래프](../../langsmith/img/agent-tutorial-graph.png.webp)

#### 사용해 보기

직접 만든 지원 에이전트를 시험해 보겠습니다!

```python
state = await graph.ainvoke(
    {"messages": [{"role": "user", "content": "what james brown songs do you have"}]}
)
print(state["followup"])
```

```
I found 20 James Brown songs in the database, all from the album "Sex Machine". Here they are: ...
```

```python
state = await graph.ainvoke({"messages": [
    {
        "role": "user",
        "content": "my name is Aaron Mitchell and my number is +1 (204) 452-6452. I bought some songs by Led Zeppelin that i'd like refunded",
    }
]})
print(state["followup"])
```

```
Which of the following purchases would you like to be refunded for? ...
```

## 평가

테스트할 수 있는 에이전트가 준비되었으니 평가를 실행해 보겠습니다. 에이전트 평가는 적어도 다음 세 가지에 초점을 맞출 수 있습니다.

* [최종 응답](#final-response-evaluator): 입력은 프롬프트와 선택적인 도구 목록입니다. 출력은 에이전트의 최종 응답입니다.
* [궤적](#trajectory-evaluator): 앞에서와 같이 입력은 프롬프트와 선택적인 도구 목록입니다. 출력은 도구 호출 목록입니다.
* [단일 단계](#single-step-evaluators): 앞에서와 같이 입력은 프롬프트와 선택적인 도구 목록입니다. 출력은 도구 호출입니다.

각 유형의 평가를 실행해 보겠습니다.

### 최종 응답 평가자

먼저 에이전트의 엔드투엔드 성능을 평가하는 [데이터셋](evaluation-concepts.md#datasets)을 만듭니다. 단순하게 하기 위해 최종 응답 평가와 궤적 평가에 같은 데이터셋을 사용하므로, 각 예제 질문에 정답 응답과 정답 궤적을 모두 추가합니다. 궤적은 다음 절에서 다룹니다.

```python
from langsmith import Client

client = Client()

# Create a dataset
examples = [
    {
        "inputs": {
            "question": "How many songs do you have by James Brown",
        },
        "outputs": {
            "response": "We have 20 songs by James Brown",
            "trajectory": ["question_answering_agent", "lookup_track"]
        }
    },
    {
        "inputs": {
            "question": "My name is Aaron Mitchell and I'd like a refund.",
        },
        "outputs": {
            "response": "I need some more information to help you with the refund. Please specify your phone number, the invoice ID, or the line item IDs for the purchase you'd like refunded.",
            "trajectory": ["refund_agent"],
        }
    },
    {
        "inputs": {
            "question": "My name is Aaron Mitchell and I'd like a refund on my Led Zeppelin purchases. My number is +1 (204) 452-6452",
        },
        "outputs": {
            "response": 'Which of the following purchases would you like to be refunded for?\n\n  invoice_line_id  track_name                        artist_name    purchase_date          quantity_purchased    price_per_unit\n-----------------  --------------------------------  -------------  -------------------  --------------------  ----------------\n              267  How Many More Times               Led Zeppelin   2009-08-06 00:00:00                     1              0.99\n              268  What Is And What Should Never Be  Led Zeppelin   2009-08-06 00:00:00                     1              0.99',
            "trajectory": ["refund_agent", "lookup"],
        },
    },
    {
        "inputs": {
            "question": "Who recorded Wish You Were Here again? What other albums of there's do you have?",
        },
        "outputs": {
            "response": "Wish You Were Here is an album by Pink Floyd",
            "trajectory": ["question_answering_agent", "lookup_album"],
        },
    },
    {
        "inputs": {
            "question": "I want a full refund for invoice 237",
        },
        "outputs": {
            "response": "You have been refunded $0.99.",
            "trajectory": ["refund_agent", "refund"],
        }
    },
]

dataset_name = "Chinook Customer Service Bot: E2E"

if not client.has_dataset(dataset_name=dataset_name):
    dataset = client.create_dataset(dataset_name=dataset_name)
    client.create_examples(
        dataset_id=dataset.id,
        examples=examples
    )
```

각 예제에 대한 에이전트의 출력을 참조 응답과 비교해 둘이 동등한지 판정하는 데 다른 모델을 사용하는 사용자 지정 [LLM-as-judge](evaluation-concepts.md#llm-as-judge) 평가자를 만듭니다.

```python
# LLM-as-judge instructions
grader_instructions = """You are a teacher grading a quiz.

You will be given a QUESTION, the GROUND TRUTH (correct) RESPONSE, and the STUDENT RESPONSE.

Here is the grade criteria to follow:
(1) Grade the student responses based ONLY on their factual accuracy relative to the ground truth answer.
(2) Ensure that the student response does not contain any conflicting statements.
(3) It is OK if the student response contains more information than the ground truth response, as long as it is factually accurate relative to the  ground truth response.

Correctness:
True means that the student's response meets all of the criteria.
False means that the student's response does not meet all of the criteria.

Explain your reasoning in a step-by-step manner to ensure your reasoning and conclusion are correct."""

# LLM-as-judge output schema
class Grade(TypedDict):
    """Compare the expected and actual answers and grade the actual answer."""
    reasoning: Annotated[str, ..., "Explain your reasoning for whether the actual response is correct or not."]
    is_correct: Annotated[bool, ..., "True if the student response is mostly or exactly correct, otherwise False."]

# Judge LLM
grader_llm = init_chat_model("gpt-5.4-mini", temperature=0).with_structured_output(Grade, method="json_schema", strict=True)

# Evaluator function
async def final_answer_correct(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
    """Evaluate if the final response is equivalent to reference response."""

    # Note that we assume the outputs has a 'response' dictionary. We'll need to make sure
    # that the target function we define includes this key.
    user = f"""QUESTION: {inputs['question']}
    GROUND TRUTH RESPONSE: {reference_outputs['response']}
    STUDENT RESPONSE: {outputs['response']}"""

    grade = await grader_llm.ainvoke([{"role": "system", "content": grader_instructions}, {"role": "user", "content": user}])
    return grade["is_correct"]
```

이제 평가를 실행할 수 있습니다. 평가자는 대상 함수가 'response' 키를 반환한다고 가정하므로, 그렇게 하는 대상 함수를 정의하겠습니다.

또한 환불 그래프에서 환불 노드를 구성 가능하게 만들어, `config={"env": "test"}`를 지정하면 실제로 DB를 업데이트하지 않고 환불을 모의 처리하도록 한 것을 기억하세요. 그래프를 호출할 때 대상 `run_graph` 메서드에서 이 구성 가능한 변수를 사용합니다.

```python
# Target function
async def run_graph(inputs: dict) -> dict:
    """Run graph and track the trajectory it takes along with the final response."""
    result = await graph.ainvoke({"messages": [
        { "role": "user", "content": inputs['question']},
    ]}, config={"env": "test"})
    return {"response": result["followup"]}

# Evaluation job and results
experiment_results = await client.aevaluate(
    run_graph,
    data=dataset_name,
    evaluators=[final_answer_correct],
    experiment_prefix="sql-agent-gpt4o-e2e",
    num_repetitions=1,
    max_concurrency=4,
)
experiment_results.to_pandas()
```

결과가 어떤 모습인지는 여기에서 볼 수 있습니다: [LangSmith 링크](https://smith.langchain.com/public/708d08f4-300e-4c75-9677-c6b71b0d28c9/d).

### 궤적 평가자

에이전트가 복잡해질수록 실패할 수 있는 지점도 늘어납니다. 단순한 통과/실패 평가보다, 에이전트가 올바른 최종 답변에 도달하지 못했더라도 올바른 단계를 일부 거쳤다면 부분 점수를 줄 수 있는 평가를 사용하는 편이 나은 경우가 많습니다.

이때 궤적 평가가 필요합니다. 궤적 평가는 다음과 같이 동작합니다.

1. 에이전트가 실제로 거친 단계의 순서를 예상 순서와 비교합니다.
2. 예상 단계 중 몇 개가 올바르게 완료되었는지를 바탕으로 점수를 계산합니다.

이 예제에서 엔드투엔드 데이터셋에는 에이전트가 거칠 것으로 예상하는 단계의 순서 있는 목록이 들어 있습니다. 에이전트의 실제 궤적을 이 예상 단계와 비교해 몇 퍼센트가 완료되었는지 계산하는 평가자를 만들어 보겠습니다.

```python
def trajectory_subsequence(outputs: dict, reference_outputs: dict) -> float:
    """Check how many of the desired steps the agent took."""
    if len(reference_outputs['trajectory']) > len(outputs['trajectory']):
        return False

    i = j = 0
    while i < len(reference_outputs['trajectory']) and j < len(outputs['trajectory']):
        if reference_outputs['trajectory'][i] == outputs['trajectory'][j]:
            i += 1
        j += 1

    return i / len(reference_outputs['trajectory'])
```

이제 평가를 실행할 수 있습니다. 평가자는 대상 함수가 'trajectory' 키를 반환한다고 가정하므로, 그렇게 하는 대상 함수를 정의하겠습니다. 궤적을 기록하려면 [LangGraph의 스트리밍 기능](https://docs.langchain.com/oss/python/langgraph/streaming)을 사용해야 합니다.

최종 응답 평가와 같은 데이터셋을 재사용하므로, "response"와 "trajectory"를 모두 반환하는 대상 함수를 정의해 두 평가자를 함께 실행할 수도 있었습니다. 실제로는 평가 유형마다 별도의 데이터셋을 두는 것이 유용한 경우가 많으므로 여기서는 따로 보여 줍니다.

```python
async def run_graph(inputs: dict) -> dict:
    """Run graph and track the trajectory it takes along with the final response."""
    trajectory = []
    # Set subgraph=True to stream events from subgraphs of the main graph: https://docs.langchain.com/oss/langgraph/streaming#subgraph-outputs
    # Set stream_mode="debug" to stream all possible events: https://docs.langchain.com/oss/langgraph/streaming#debug
    async for namespace, chunk in graph.astream({"messages": [
            {
                "role": "user",
                "content": inputs['question'],
            }
        ]}, subgraphs=True, stream_mode="debug"):
        # Event type for entering a node
        if chunk['type'] == 'task':
            # Record the node name
            trajectory.append(chunk['payload']['name'])
            # Given how we defined our dataset, we also need to track when specific tools are
            # called by our question answering ReACT agent. These tool calls can be found
            # when the ToolsNode (named "tools") is invoked by looking at the AIMessage.tool_calls
            # of the latest input message.
            if chunk['payload']['name'] == 'tools' and chunk['type'] == 'task':
                for tc in chunk['payload']['input']['messages'][-1].tool_calls:
                    trajectory.append(tc['name'])
    return {"trajectory": trajectory}

experiment_results = await client.aevaluate(
    run_graph,
    data=dataset_name,
    evaluators=[trajectory_subsequence],
    experiment_prefix="sql-agent-gpt4o-trajectory",
    num_repetitions=1,
    max_concurrency=4,
)
experiment_results.to_pandas()
```

결과가 어떤 모습인지는 여기에서 볼 수 있습니다: [LangSmith 링크](https://smith.langchain.com/public/708d08f4-300e-4c75-9677-c6b71b0d28c9/d).

### 단일 단계 평가자

엔드투엔드 테스트가 에이전트의 성능에 대해 가장 많은 신호를 주지만, 에이전트를 디버그하고 반복 개선할 때는 까다로운 특정 단계를 찾아내 직접 평가하는 것이 도움이 될 수 있습니다.

이 경우 에이전트의 중요한 부분은 사용자의 의도를 "refund" 경로 또는 "question answering" 경로로 올바르게 라우팅하는 것입니다. 데이터셋을 만들고 평가를 실행해 이 구성 요소 하나를 직접 집중적으로 테스트해 보겠습니다.

```python
# Create dataset
examples = [
    {
        "inputs": {"messages": [{"role": "user", "content": "i bought some tracks recently and i dont like them"}]},
        "outputs": {"route": "refund_agent"},
    },
    {
        "inputs": {"messages": [{"role": "user", "content": "I was thinking of purchasing some Rolling Stones tunes, any recommendations?"}]},
        "outputs": {"route": "question_answering_agent"},
    },
    {
        "inputs": {"messages": [{"role": "user", "content": "i want a refund on purchase 237"}, {"role": "assistant", "content": "I've refunded you a total of $1.98. How else can I help you today?"}, {"role": "user", "content": "did prince release any albums in 2000?"}]},
        "outputs": {"route": "question_answering_agent"},
    },
    {
        "inputs": {"messages": [{"role": "user", "content": "i purchased a cover of Yesterday recently but can't remember who it was by, which versions of it do you have?"}]},
        "outputs": {"route": "question_answering_agent"},
    },
]

dataset_name = "Chinook Customer Service Bot: Intent Classifier"
if not client.has_dataset(dataset_name=dataset_name):
    dataset = client.create_dataset(dataset_name=dataset_name)
    client.create_examples(
        dataset_id=dataset.id,
        examples=examples
    )

# Evaluator
def correct(outputs: dict, reference_outputs: dict) -> bool:
    """Check if the agent chose the correct route."""
    return outputs["route"] == reference_outputs["route"]

# Target function for running the relevant step
async def run_intent_classifier(inputs: dict) -> dict:
    # Note that we can access and run the intent_classifier node of our graph directly.
    command = await graph.nodes['intent_classifier'].ainvoke(inputs)
    return {"route": command.goto}

# Run evaluation
experiment_results = await client.aevaluate(
    run_intent_classifier,
    data=dataset_name,
    evaluators=[correct],
    experiment_prefix="sql-agent-gpt4o-intent-classifier",
    max_concurrency=4,
)
```

결과가 어떤 모습인지는 여기에서 볼 수 있습니다: [LangSmith 링크](https://smith.langchain.com/public/f133dae2-8a88-43a0-9bfd-ab45bfa3920b/d).

## 참고 코드

다음은 위의 모든 코드를 하나로 합친 스크립트입니다.

??? note "참고 코드"

    ```python
    import json
    import sqlite3
    from typing import Literal

    from langchain.chat_models import init_chat_model
    from langchain.embeddings import init_embeddings
    from langchain_core.runnables import RunnableConfig
    from langchain.tools import tool
    from langchain_core.vectorstores import InMemoryVectorStore
    from langgraph.graph import END, StateGraph
    from langgraph.graph.message import AnyMessage, add_messages
    from langchain.agents import create_agent
    from langgraph.types import Command, interrupt
    from langsmith import Client
    import requests
    from tabulate import tabulate
    from typing_extensions import Annotated, TypedDict

    url = "https://storage.googleapis.com/benchmarks-artifacts/chinook/Chinook.db"

    response = requests.get(url)

    if response.status_code == 200:
        # Open a local file in binary write mode
        with open("chinook.db", "wb") as file:
            # Write the content of the response (the file) to the local file
            file.write(response.content)
        print("File downloaded and saved as Chinook.db")
    else:
        print(f"Failed to download the file. Status code: {response.status_code}")

    def _refund(
        invoice_id: int | None, invoice_line_ids: list[int] | None, mock: bool = False
    ) -> float:
        """Given an Invoice ID and/or Invoice Line IDs, delete the relevant Invoice/InvoiceLine records in the Chinook DB.

        Args:
            invoice_id: The Invoice to delete.
            invoice_line_ids: The Invoice Lines to delete.
            mock: If True, do not actually delete the specified Invoice/Invoice Lines. Used for testing purposes.

        Returns:
            float: The total dollar amount that was deleted (or mock deleted).
        """

        if invoice_id is None and invoice_line_ids is None:
            return 0.0

        # Connect to the Chinook database
        conn = sqlite3.connect("chinook.db")
        cursor = conn.cursor()

        total_refund = 0.0

        try:
            # If invoice_id is provided, delete entire invoice and its lines
            if invoice_id is not None:
                # First get the total amount for the invoice
                cursor.execute(
                    """
                    SELECT Total
                    FROM Invoice
                    WHERE InvoiceId = ?
                """,
                    (invoice_id,),
                )

                result = cursor.fetchone()
                if result:
                    total_refund += result[0]

                # Delete invoice lines first (due to foreign key constraints)
                if not mock:
                    cursor.execute(
                        """
                        DELETE FROM InvoiceLine
                        WHERE InvoiceId = ?
                    """,
                        (invoice_id,),
                    )

                    # Then delete the invoice
                    cursor.execute(
                        """
                        DELETE FROM Invoice
                        WHERE InvoiceId = ?
                    """,
                        (invoice_id,),
                    )

            # If specific invoice lines are provided
            if invoice_line_ids is not None:
                # Get the total amount for the specified invoice lines
                placeholders = ",".join(["?" for _ in invoice_line_ids])
                cursor.execute(
                    f"""
                    SELECT SUM(UnitPrice * Quantity)
                    FROM InvoiceLine
                    WHERE InvoiceLineId IN ({placeholders})
                """,
                    invoice_line_ids,
                )

                result = cursor.fetchone()
                if result and result[0]:
                    total_refund += result[0]

                if not mock:
                    # Delete the specified invoice lines
                    cursor.execute(
                        f"""
                        DELETE FROM InvoiceLine
                        WHERE InvoiceLineId IN ({placeholders})
                    """,
                        invoice_line_ids,
                    )

            # Commit the changes
            conn.commit()

        except sqlite3.Error as e:
            # Roll back in case of error
            conn.rollback()
            raise e

        finally:
            # Close the connection
            conn.close()

        return float(total_refund)

    def _lookup(
        customer_first_name: str,
        customer_last_name: str,
        customer_phone: str,
        track_name: str | None,
        album_title: str | None,
        artist_name: str | None,
        purchase_date_iso_8601: str | None,
    ) -> list[dict]:
        """Find all of the Invoice Line IDs in the Chinook DB for the given filters.

        Returns:
            a list of dictionaries that contain keys: {
                'invoice_line_id',
                'track_name',
                'artist_name',
                'purchase_date',
                'quantity_purchased',
                'price_per_unit'
            }
        """

        # Connect to the database
        conn = sqlite3.connect("chinook.db")
        cursor = conn.cursor()

        # Base query joining all necessary tables
        query = """
        SELECT
            il.InvoiceLineId,
            t.Name as track_name,
            art.Name as artist_name,
            i.InvoiceDate as purchase_date,
            il.Quantity as quantity_purchased,
            il.UnitPrice as price_per_unit
        FROM InvoiceLine il
        JOIN Invoice i ON il.InvoiceId = i.InvoiceId
        JOIN Customer c ON i.CustomerId = c.CustomerId
        JOIN Track t ON il.TrackId = t.TrackId
        JOIN Album alb ON t.AlbumId = alb.AlbumId
        JOIN Artist art ON alb.ArtistId = art.ArtistId
        WHERE c.FirstName = ?
        AND c.LastName = ?
        AND c.Phone = ?
        """

        # Parameters for the query
        params = [customer_first_name, customer_last_name, customer_phone]

        # Add optional filters
        if track_name:
            query += " AND t.Name = ?"
            params.append(track_name)

        if album_title:
            query += " AND alb.Title = ?"
            params.append(album_title)

        if artist_name:
            query += " AND art.Name = ?"
            params.append(artist_name)

        if purchase_date_iso_8601:
            query += " AND date(i.InvoiceDate) = date(?)"
            params.append(purchase_date_iso_8601)

        # Execute query
        cursor.execute(query, params)

        # Fetch results
        results = cursor.fetchall()

        # Convert results to list of dictionaries
        output = []
        for row in results:
            output.append(
                {
                    "invoice_line_id": row[0],
                    "track_name": row[1],
                    "artist_name": row[2],
                    "purchase_date": row[3],
                    "quantity_purchased": row[4],
                    "price_per_unit": row[5],
                }
            )

        # Close connection
        conn.close()

        return output

    # Graph state.
    class State(TypedDict):
        """Agent state."""

        messages: Annotated[list[AnyMessage], add_messages]
        followup: str | None

        invoice_id: int | None
        invoice_line_ids: list[int] | None
        customer_first_name: str | None
        customer_last_name: str | None
        customer_phone: str | None
        track_name: str | None
        album_title: str | None
        artist_name: str | None
        purchase_date_iso_8601: str | None

    # Instructions for extracting the user/purchase info from the conversation.
    gather_info_instructions = """You are managing an online music store that sells song tracks. \
    Customers can buy multiple tracks at a time and these purchases are recorded in a database as \
    an Invoice per purchase and an associated set of Invoice Lines for each purchased track.

    Your task is to help customers who would like a refund for one or more of the tracks they've \
    purchased. In order for you to be able refund them, the customer must specify the Invoice ID \
    to get a refund on all the tracks they bought in a single transaction, or one or more Invoice \
    Line IDs if they would like refunds on individual tracks.

    Often a user will not know the specific Invoice ID(s) or Invoice Line ID(s) for which they \
    would like a refund. In this case you can help them look up their invoices by asking them to \
    specify:
    - Required: Their first name, last name, and phone number.
    - Optionally: The track name, artist name, album name, or purchase date.

    If the customer has not specified the required information (either Invoice/Invoice Line IDs \
    or first name, last name, phone) then please ask them to specify it."""

    # Extraction schema, mirrors the graph state.
    class PurchaseInformation(TypedDict):
        """All of the known information about the invoice / invoice lines the customer would like refunded. Do not make up values, leave fields as null if you don't know their value."""

        invoice_id: int | None
        invoice_line_ids: list[int] | None
        customer_first_name: str | None
        customer_last_name: str | None
        customer_phone: str | None
        track_name: str | None
        album_title: str | None
        artist_name: str | None
        purchase_date_iso_8601: str | None
        followup: Annotated[
            str | None,
            ...,
            "If the user hasn't enough identifying information, please tell them what the required information is and ask them to specify it.",
        ]

    # Model for performing extraction.
    info_llm = init_chat_model("gpt-5.4-mini").with_structured_output(
        PurchaseInformation, method="json_schema", include_raw=True
    )

    # Graph node for extracting user info and routing to lookup/refund/END.
    async def gather_info(state: State) -> Command[Literal["lookup", "refund", END]]:
        info = await info_llm.ainvoke(
            [
                {"role": "system", "content": gather_info_instructions},
                *state["messages"],
            ]
        )
        parsed = info["parsed"]
        if any(parsed[k] for k in ("invoice_id", "invoice_line_ids")):
            goto = "refund"
        elif all(
            parsed[k]
            for k in ("customer_first_name", "customer_last_name", "customer_phone")
        ):
            goto = "lookup"
        else:
            goto = END
        update = {"messages": [info["raw"]], **parsed}
        return Command(update=update, goto=goto)

    # Graph node for executing the refund.
    # Note that here we inspect the runtime config for an "env" variable.
    # If "env" is set to "test", then we don't actually delete any rows from our database.
    # This will become important when we're running our evaluations.
    def refund(state: State, config: RunnableConfig) -> dict:
        # Whether to mock the deletion. True if the configurable var 'env' is set to 'test'.
        mock = config.get("configurable", {}).get("env", "prod") == "test"
        refunded = _refund(
            invoice_id=state["invoice_id"],
            invoice_line_ids=state["invoice_line_ids"],
            mock=mock,
        )
        response = f"You have been refunded a total of: ${refunded:.2f}. Is there anything else I can help with?"
        return {
            "messages": [{"role": "assistant", "content": response}],
            "followup": response,
        }

    # Graph node for looking up the users purchases
    def lookup(state: State) -> dict:
        args = (
            state[k]
            for k in (
                "customer_first_name",
                "customer_last_name",
                "customer_phone",
                "track_name",
                "album_title",
                "artist_name",
                "purchase_date_iso_8601",
            )
        )
        results = _lookup(*args)
        if not results:
            response = "We did not find any purchases associated with the information you've provided. Are you sure you've entered all of your information correctly?"
            followup = response
        else:
            response = f"Which of the following purchases would you like to be refunded for?\n\n```json{json.dumps(results, indent=2)}\n```"
            followup = f"Which of the following purchases would you like to be refunded for?\n\n{tabulate(results, headers='keys')}"
        return {
            "messages": [{"role": "assistant", "content": response}],
            "followup": followup,
            "invoice_line_ids": [res["invoice_line_id"] for res in results],
        }

    # Building our graph
    graph_builder = StateGraph(State)

    graph_builder.add_node(gather_info)
    graph_builder.add_node(refund)
    graph_builder.add_node(lookup)

    graph_builder.set_entry_point("gather_info")
    graph_builder.add_edge("lookup", END)
    graph_builder.add_edge("refund", END)

    refund_graph = graph_builder.compile()

    # Our SQL queries will only work if we filter on the exact string values that are in the DB.
    # To ensure this, we'll create vectorstore indexes for all of the artists, tracks and albums
    # ahead of time and use those to disambiguate the user input. E.g. if a user searches for
    # songs by "prince" and our DB records the artist as "Prince", ideally when we query our
    # artist vectorstore for "prince" we'll get back the value "Prince", which we can then
    # use in our SQL queries.
    def index_fields() -> (
        tuple[InMemoryVectorStore, InMemoryVectorStore, InMemoryVectorStore]
    ):
        """Create an index for all artists, an index for all albums, and an index for all songs."""
        try:
            # Connect to the chinook database
            conn = sqlite3.connect("chinook.db")
            cursor = conn.cursor()

            # Fetch all results
            tracks = cursor.execute("SELECT Name FROM Track").fetchall()
            artists = cursor.execute("SELECT Name FROM Artist").fetchall()
            albums = cursor.execute("SELECT Title FROM Album").fetchall()
        finally:
            # Close the connection
            if conn:
                conn.close()

        embeddings = init_embeddings("openai:text-embedding-3-small")

        track_store = InMemoryVectorStore(embeddings)
        artist_store = InMemoryVectorStore(embeddings)
        album_store = InMemoryVectorStore(embeddings)

        track_store.add_texts([t[0] for t in tracks])
        artist_store.add_texts([a[0] for a in artists])
        album_store.add_texts([a[0] for a in albums])
        return track_store, artist_store, album_store

    track_store, artist_store, album_store = index_fields()

    # Agent tools
    @tool
    def lookup_track(
        track_name: str | None = None,
        album_title: str | None = None,
        artist_name: str | None = None,
    ) -> list[dict]:
        """Lookup a track in Chinook DB based on identifying information about.

        Returns:
            a list of dictionaries per matching track that contain keys {'track_name', 'artist_name', 'album_name'}
        """
        conn = sqlite3.connect("chinook.db")
        cursor = conn.cursor()

        query = """
        SELECT DISTINCT t.Name as track_name, ar.Name as artist_name, al.Title as album_name
        FROM Track t
        JOIN Album al ON t.AlbumId = al.AlbumId
        JOIN Artist ar ON al.ArtistId = ar.ArtistId
        WHERE 1=1
        """
        params = []

        if track_name:
            track_name = track_store.similarity_search(track_name, k=1)[0].page_content
            query += " AND t.Name LIKE ?"
            params.append(f"%{track_name}%")
        if album_title:
            album_title = album_store.similarity_search(album_title, k=1)[0].page_content
            query += " AND al.Title LIKE ?"
            params.append(f"%{album_title}%")
        if artist_name:
            artist_name = artist_store.similarity_search(artist_name, k=1)[0].page_content
            query += " AND ar.Name LIKE ?"
            params.append(f"%{artist_name}%")

        cursor.execute(query, params)
        results = cursor.fetchall()

        tracks = [
            {"track_name": row[0], "artist_name": row[1], "album_name": row[2]}
            for row in results
        ]

        conn.close()
        return tracks

    @tool
    def lookup_album(
        track_name: str | None = None,
        album_title: str | None = None,
        artist_name: str | None = None,
    ) -> list[dict]:
        """Lookup an album in Chinook DB based on identifying information about.

        Returns:
            a list of dictionaries per matching album that contain keys {'album_name', 'artist_name'}
        """
        conn = sqlite3.connect("chinook.db")
        cursor = conn.cursor()

        query = """
        SELECT DISTINCT al.Title as album_name, ar.Name as artist_name
        FROM Album al
        JOIN Artist ar ON al.ArtistId = ar.ArtistId
        LEFT JOIN Track t ON t.AlbumId = al.AlbumId
        WHERE 1=1
        """
        params = []

        if track_name:
            query += " AND t.Name LIKE ?"
            params.append(f"%{track_name}%")
        if album_title:
            query += " AND al.Title LIKE ?"
            params.append(f"%{album_title}%")
        if artist_name:
            query += " AND ar.Name LIKE ?"
            params.append(f"%{artist_name}%")

        cursor.execute(query, params)
        results = cursor.fetchall()

        albums = [{"album_name": row[0], "artist_name": row[1]} for row in results]

        conn.close()
        return albums

    @tool
    def lookup_artist(
        track_name: str | None = None,
        album_title: str | None = None,
        artist_name: str | None = None,
    ) -> list[str]:
        """Lookup an album in Chinook DB based on identifying information about.

        Returns:
            a list of matching artist names
        """
        conn = sqlite3.connect("chinook.db")
        cursor = conn.cursor()

        query = """
        SELECT DISTINCT ar.Name as artist_name
        FROM Artist ar
        LEFT JOIN Album al ON al.ArtistId = ar.ArtistId
        LEFT JOIN Track t ON t.AlbumId = al.AlbumId
        WHERE 1=1
        """
        params = []

        if track_name:
            query += " AND t.Name LIKE ?"
            params.append(f"%{track_name}%")
        if album_title:
            query += " AND al.Title LIKE ?"
            params.append(f"%{album_title}%")
        if artist_name:
            query += " AND ar.Name LIKE ?"
            params.append(f"%{artist_name}%")

        cursor.execute(query, params)
        results = cursor.fetchall()

        artists = [row[0] for row in results]

        conn.close()
        return artists

    # Agent model
    qa_llm = init_chat_model("claude-sonnet-4-6")
    # The prebuilt ReACT agent only expects State to have a 'messages' key, so the
    # state we defined for the refund agent can also be passed to our lookup agent.
    qa_graph = create_agent(qa_llm, [lookup_track, lookup_artist, lookup_album])

    # Schema for routing user intent.
    # We'll use structured output to enforce that the model returns only
    # the desired output.
    class UserIntent(TypedDict):
        """The user's current intent in the conversation"""

        intent: Literal["refund", "question_answering"]

    # Routing model with structured output
    router_llm = init_chat_model("gpt-5.4-mini").with_structured_output(
        UserIntent, method="json_schema", strict=True
    )

    # Instructions for routing.
    route_instructions = """You are managing an online music store that sells song tracks. \
    You can help customers in two types of ways: (1) answering general questions about \
    tracks sold at your store, (2) helping them get a refund on a purchase they made at your store.

    Based on the following conversation, determine if the user is currently seeking general \
    information about song tracks or if they are trying to refund a specific purchase.

    Return 'refund' if they are trying to get a refund and 'question_answering' if they are \
    asking a general music question. Do NOT return anything else. Do NOT try to respond to \
    the user.
    """

    # Node for routing.
    async def intent_classifier(
        state: State,
    ) -> Command[Literal["refund_agent", "question_answering_agent"]]:
        response = router_llm.invoke(
            [{"role": "system", "content": route_instructions}, *state["messages"]]
        )
        return Command(goto=response["intent"] + "_agent")

    # Node for making sure the 'followup' key is set before our agent run completes.
    def compile_followup(state: State) -> dict:
        """Set the followup to be the last message if it hasn't explicitly been set."""
        if not state.get("followup"):
            return {"followup": state["messages"][-1].content}
        return {}

    # Agent definition
    graph_builder = StateGraph(State)
    graph_builder.add_node(intent_classifier)
    # Since all of our subagents have compatible state,
    # we can add them as nodes directly.
    graph_builder.add_node("refund_agent", refund_graph)
    graph_builder.add_node("question_answering_agent", qa_graph)
    graph_builder.add_node(compile_followup)

    graph_builder.set_entry_point("intent_classifier")
    graph_builder.add_edge("refund_agent", "compile_followup")
    graph_builder.add_edge("question_answering_agent", "compile_followup")
    graph_builder.add_edge("compile_followup", END)

    graph = graph_builder.compile()

    client = Client()

    # Create a dataset
    examples = [
        {
            "inputs": {
                "question": "How many songs do you have by James Brown"
            },
            "outputs": {
                "response": "We have 20 songs by James Brown",
                "trajectory": ["question_answering_agent", "lookup_tracks"]
            },
        },
        {
            "inputs": {
                "question": "My name is Aaron Mitchell and I'd like a refund.",
            },
            "outputs": {
                "response": "I need some more information to help you with the refund. Please specify your phone number, the invoice ID, or the line item IDs for the purchase you'd like refunded.",
                "trajectory": ["refund_agent"],
            }
        },
        {
            "inputs": {
                "question": "My name is Aaron Mitchell and I'd like a refund on my Led Zeppelin purchases. My number is +1 (204) 452-6452",
            },
            "outputs": {
                "response": "Which of the following purchases would you like to be refunded for?\n\n  invoice_line_id  track_name                        artist_name    purchase_date          quantity_purchased    price_per_unit\n-----------------  --------------------------------  -------------  -------------------  --------------------  ----------------\n              267  How Many More Times               Led Zeppelin   2009-08-06 00:00:00                     1              0.99\n              268  What Is And What Should Never Be  Led Zeppelin   2009-08-06 00:00:00                     1              0.99",
                "trajectory": ["refund_agent", "lookup"],
            },
        },
        {
            "inputs": {
                "question": "Who recorded Wish You Were Here again? What other albums of there's do you have?",
            },
            "outputs": {
                "response": "Wish You Were Here is an album by Pink Floyd",
                "trajectory": ["question_answering_agent", "lookup_album"],
            }
        },
        {
            "inputs": {
                "question": "I want a full refund for invoice 237",
            },
            "outputs": {
                "response": "You have been refunded $2.97.",
                "trajectory": ["refund_agent", "refund"],
            },
        },
    ]

    dataset_name = "Chinook Customer Service Bot: E2E"

    if not client.has_dataset(dataset_name=dataset_name):
        dataset = client.create_dataset(dataset_name=dataset_name)
        client.create_examples(
            dataset_id=dataset.id,
            examples=examples
        )

    # LLM-as-judge instructions
    grader_instructions = """You are a teacher grading a quiz.

    You will be given a QUESTION, the GROUND TRUTH (correct) RESPONSE, and the STUDENT RESPONSE.

    Here is the grade criteria to follow:
    (1) Grade the student responses based ONLY on their factual accuracy relative to the ground truth answer.
    (2) Ensure that the student response does not contain any conflicting statements.
    (3) It is OK if the student response contains more information than the ground truth response, as long as it is factually accurate relative to the  ground truth response.

    Correctness:
    True means that the student's response meets all of the criteria.
    False means that the student's response does not meet all of the criteria.

    Explain your reasoning in a step-by-step manner to ensure your reasoning and conclusion are correct."""

    # LLM-as-judge output schema
    class Grade(TypedDict):
        """Compare the expected and actual answers and grade the actual answer."""

        reasoning: Annotated[
            str,
            ...,
            "Explain your reasoning for whether the actual response is correct or not.",
        ]
        is_correct: Annotated[
            bool,
            ...,
            "True if the student response is mostly or exactly correct, otherwise False.",
        ]

    # Judge LLM
    grader_llm = init_chat_model("gpt-5.4-mini", temperature=0).with_structured_output(
        Grade, method="json_schema", strict=True
    )

    # Evaluator function
    async def final_answer_correct(
        inputs: dict, outputs: dict, reference_outputs: dict
    ) -> bool:
        """Evaluate if the final response is equivalent to reference response."""

        # Note that we assume the outputs has a 'response' dictionary. We'll need to make sure
        # that the target function we define includes this key.
        user = f"""QUESTION: {inputs['question']}
        GROUND TRUTH RESPONSE: {reference_outputs['response']}
        STUDENT RESPONSE: {outputs['response']}"""

        grade = await grader_llm.ainvoke(
            [
                {"role": "system", "content": grader_instructions},
                {"role": "user", "content": user},
            ]
        )
        return grade["is_correct"]

    # Target function
    async def run_graph(inputs: dict) -> dict:
        """Run graph and track the trajectory it takes along with the final response."""
        result = await graph.ainvoke(
            {
                "messages": [
                    {"role": "user", "content": inputs["question"]},
                ]
            },
            config={"env": "test"},
        )
        return {"response": result["followup"]}

    # Evaluation job and results
    experiment_results = await client.aevaluate(
        run_graph,
        data=dataset_name,
        evaluators=[final_answer_correct],
        experiment_prefix="sql-agent-gpt4o-e2e",
        num_repetitions=1,
        max_concurrency=4,
    )
    experiment_results.to_pandas()

    def trajectory_subsequence(outputs: dict, reference_outputs: dict) -> float:
        """Check how many of the desired steps the agent took."""
        if len(reference_outputs["trajectory"]) > len(outputs["trajectory"]):
            return False

        i = j = 0
        while i < len(reference_outputs["trajectory"]) and j < len(outputs["trajectory"]):
            if reference_outputs["trajectory"][i] == outputs["trajectory"][j]:
                i += 1
            j += 1

        return i / len(reference_outputs["trajectory"])

    async def run_graph(inputs: dict) -> dict:
        """Run graph and track the trajectory it takes along with the final response."""
        trajectory = []
        # Set subgraph=True to stream events from subgraphs of the main graph: https://docs.langchain.com/oss/langgraph/streaming#subgraph-outputs
        # Set stream_mode="debug" to stream all possible events: https://docs.langchain.com/oss/langgraph/streaming#debug
        async for namespace, chunk in graph.astream(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": inputs["question"],
                    }
                ]
            },
            subgraphs=True,
            stream_mode="debug",
        ):
            # Event type for entering a node
            if chunk["type"] == "task":
                # Record the node name
                trajectory.append(chunk["payload"]["name"])
                # Given how we defined our dataset, we also need to track when specific tools are
                # called by our question answering ReACT agent. These tool calls can be found
                # when the ToolsNode (named "tools") is invoked by looking at the AIMessage.tool_calls
                # of the latest input message.
                if chunk["payload"]["name"] == "tools" and chunk["type"] == "task":
                    for tc in chunk["payload"]["input"]["messages"][-1].tool_calls:
                        trajectory.append(tc["name"])

        return {"trajectory": trajectory}

    experiment_results = await client.aevaluate(
        run_graph,
        data=dataset_name,
        evaluators=[trajectory_subsequence],
        experiment_prefix="sql-agent-gpt4o-trajectory",
        num_repetitions=1,
        max_concurrency=4,
    )
    experiment_results.to_pandas()

    # Create dataset
    examples = [
        {
            "inputs": {
                "messages": [
                    {
                        "role": "user",
                        "content": "i bought some tracks recently and i dont like them",
                    }
                ],
            },
            "outputs": {"route": "refund_agent"},
        },
        {
            "inputs": {
                "messages": [
                    {
                        "role": "user",
                        "content": "I was thinking of purchasing some Rolling Stones tunes, any recommendations?",
                    }
                ],
            },
            "outputs": {"route": "question_answering_agent"},
        },
        {
            "inputs": {
                "messages": [
                        {"role": "user", "content": "i want a refund on purchase 237"},
                    {
                        "role": "assistant",
                        "content": "I've refunded you a total of $1.98. How else can I help you today?",
                    },
                    {"role": "user", "content": "did prince release any albums in 2000?"},
                ],
            },
            "outputs": {"route": "question_answering_agent"},
        },
        {
            "inputs": {
                "messages": [
                    {
                        "role": "user",
                        "content": "i purchased a cover of Yesterday recently but can't remember who it was by, which versions of it do you have?",
                    }
                ],
            },
            "outputs": {"route": "question_answering_agent"},
        },
    ]

    dataset_name = "Chinook Customer Service Bot: Intent Classifier"
    if not client.has_dataset(dataset_name=dataset_name):
        dataset = client.create_dataset(dataset_name=dataset_name)
        client.create_examples(
            dataset_id=dataset.id,
            examples=examples,
        )

    # Evaluator
    def correct(outputs: dict, reference_outputs: dict) -> bool:
        """Check if the agent chose the correct route."""
        return outputs["route"] == reference_outputs["route"]

    # Target function for running the relevant step
    async def run_intent_classifier(inputs: dict) -> dict:
        # Note that we can access and run the intent_classifier node of our graph directly.
        command = await graph.nodes["intent_classifier"].ainvoke(inputs)
        return {"route": command.goto}

    # Run evaluation
    experiment_results = await client.aevaluate(
        run_intent_classifier,
        data=dataset_name,
        evaluators=[correct],
        experiment_prefix="sql-agent-gpt4o-intent-classifier",
        max_concurrency=4,
    )
    experiment_results.to_pandas()
    ```
