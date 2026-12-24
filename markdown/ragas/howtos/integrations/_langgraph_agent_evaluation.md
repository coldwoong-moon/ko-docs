<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_langgraph_agent_evaluation/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 금속 가격을 가져오는 ReAct 에이전트를 만들고 평가하기

AI 에이전트는 금융, 전자 상거래, 고객 지원 같은 분야에서 점점 더 가치가 커지고 있습니다. 이런 에이전트는 자율적으로 API와 상호 작용하고, 실시간 데이터를 조회하고, 사용자의 목표에 맞는 작업을 수행할 수 있습니다. 에이전트가 효과적이고 정확하며 다양한 입력에 잘 반응하도록 하려면 평가가 매우 중요합니다.

이 튜토리얼에서는 다음을 수행합니다.

1. 금속 가격을 가져오는 [ReAct 에이전트](https://arxiv.org/abs/2210.03629)를 만듭니다.
2. 핵심 성능 지표를 추적하는 평가 파이프라인을 설정합니다.
3. 여러 쿼리로 에이전트를 실행하고 그 효과를 평가합니다.

Google Colab에서 노트북을 열려면 [링크](https://colab.research.google.com/github/vibrantlabsai/ragas/blob/main/docs/howtos/integrations/langgraph_agent_evaluation.ipynb)를 클릭하세요.

## 사전 요구 사항
- Python 3.8 이상
- LangGraph, LangChain, LLM에 대한 기본적인 이해

## Ragas와 기타 의존성 설치하기
pip로 Ragas와 LangGraph를 설치합니다.


```python
%pip install langgraph==0.2.44
%pip install ragas
%pip install nltk
```

## ReAct 에이전트 만들기

### 외부 구성 요소 초기화하기
시작할 때 외부 구성 요소를 설정하는 방법은 두 가지입니다.

1. 실제 API 키 사용하기:

    - [metals.dev](https://metals.dev/)에서 계정에 가입해 API 키를 받습니다.

2. API 응답 시뮬레이션하기:

    - 또는 미리 정의된 JSON 객체를 사용해 API 응답을 시뮬레이션할 수 있습니다. 실제 API 키 없이 더 빠르게 시작할 수 있습니다.


자신의 필요에 가장 잘 맞는 방법을 선택해 설정을 진행하세요.

### API 응답을 시뮬레이션하는 미리 정의된 JSON 객체
계정을 만들지 않고 빠르게 시작하려면 설정 과정을 건너뛰고, API 응답을 시뮬레이션하는 아래의 미리 정의된 JSON 객체를 사용하면 됩니다.


```python
metal_price = {
    "gold": 88.1553,
    "silver": 1.0523,
    "platinum": 32.169,
    "palladium": 35.8252,
    "lbma_gold_am": 88.3294,
    "lbma_gold_pm": 88.2313,
    "lbma_silver": 1.0545,
    "lbma_platinum_am": 31.99,
    "lbma_platinum_pm": 32.2793,
    "lbma_palladium_am": 36.0088,
    "lbma_palladium_pm": 36.2017,
    "mcx_gold": 93.2689,
    "mcx_gold_am": 94.281,
    "mcx_gold_pm": 94.1764,
    "mcx_silver": 1.125,
    "mcx_silver_am": 1.1501,
    "mcx_silver_pm": 1.1483,
    "ibja_gold": 93.2713,
    "copper": 0.0098,
    "aluminum": 0.0026,
    "lead": 0.0021,
    "nickel": 0.0159,
    "zinc": 0.0031,
    "lme_copper": 0.0096,
    "lme_aluminum": 0.0026,
    "lme_lead": 0.002,
    "lme_nickel": 0.0158,
    "lme_zinc": 0.0031,
}
```

### get_metal_price 도구 정의하기

에이전트는 get_metal_price 도구를 사용해 지정된 금속의 가격을 가져옵니다. LangChain의 @tool 데코레이터를 사용해 이 도구를 만듭니다.

metals.dev API의 실시간 데이터를 사용하려면 API에 실제 요청을 보내도록 함수를 수정하면 됩니다.


```python
from langchain_core.tools import tool


# Define the tools for the agent to use
@tool
def get_metal_price(metal_name: str) -> float:
    """Fetches the current per gram price of the specified metal.

    Args:
        metal_name : The name of the metal (e.g., 'gold', 'silver', 'platinum').

    Returns:
        float: The current price of the metal in dollars per gram.

    Raises:
        KeyError: If the specified metal is not found in the data source.
    """
    try:
        metal_name = metal_name.lower().strip()
        if metal_name not in metal_price:
            raise KeyError(
                f"Metal '{metal_name}' not found. Available metals: {', '.join(metal_price['metals'].keys())}"
            )
        return metal_price[metal_name]
    except Exception as e:
        raise Exception(f"Error fetching metal price: {str(e)}")
```

### 도구를 LLM에 바인딩하기
get_metal_price 도구를 정의했으면 다음 단계는 이를 ChatOpenAI 모델에 바인딩하는 것입니다. 그러면 에이전트가 실행 중에 사용자의 요청에 따라 도구를 호출할 수 있어, 외부 데이터와 상호 작용하고 기본 역량을 넘어서는 작업을 수행할 수 있습니다.


```python
from langchain_openai import ChatOpenAI

tools = [get_metal_price]
llm = ChatOpenAI(model="gpt-4o-mini")
llm_with_tools = llm.bind_tools(tools)
```

LangGraph에서 상태는 그래프가 실행되는 동안 정보를 추적하고 업데이트하는 데 매우 중요한 역할을 합니다. 그래프의 여러 부분이 실행됨에 따라 상태는 변경을 반영하며 발전하고, 노드 사이에서 전달되는 정보를 담습니다.

예를 들어 이와 같은 대화형 시스템에서 상태는 주고받은 메시지를 추적하는 데 사용됩니다. 새 메시지가 생성될 때마다 상태에 추가되고, 업데이트된 상태가 노드를 거쳐 전달되므로 대화가 논리적으로 진행됩니다.

### 상태 정의하기
LangGraph에서 이를 구현하기 위해 메시지 리스트를 유지하는 상태 클래스를 정의합니다. 새 메시지가 만들어질 때마다 이 리스트에 추가되므로 대화 기록이 계속 업데이트됩니다.


```python
from langgraph.graph import END
from langchain_core.messages import AnyMessage
from langgraph.graph.message import add_messages
from typing import Annotated
from typing_extensions import TypedDict


class GraphState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
```

### should_continue 함수 정의하기
`should_continue` 함수는 대화를 추가 도구 상호 작용으로 이어 갈지 끝낼지 결정합니다. 구체적으로는 마지막 메시지에 도구 호출(예: 금속 가격 요청)이 들어 있는지 확인합니다.

- 마지막 메시지에 도구 호출이 포함되어 있으면, 즉 에이전트가 외부 도구를 호출했으면 대화가 계속되어 "tools" 노드로 이동합니다.
- 도구 호출이 없으면 대화가 끝나며, 이는 END 상태로 나타냅니다.


```python
# Define the function that determines whether to continue or not
def should_continue(state: GraphState):
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "tools"
    return END
```

### 모델 호출하기
`call_model` 함수는 언어 모델(LLM)과 상호 작용해 대화의 현재 상태를 바탕으로 응답을 생성합니다. 업데이트된 상태를 입력으로 받아 처리하고 모델이 생성한 응답을 반환합니다.


```python
# Define the function that calls the model
def call_model(state: GraphState):
    messages = state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}
```

### 어시스턴트 노드 만들기
`assistant` 노드는 대화의 현재 상태를 처리하고 언어 모델(LLM)을 사용해 관련 응답을 생성하는 핵심 구성 요소입니다. 상태를 평가하고, 적절한 행동 방침을 결정하고, LLM을 호출해 진행 중인 대화에 맞는 응답을 만들어 냅니다.


```python
# Node
def assistant(state: GraphState):
    response = llm_with_tools.invoke(state["messages"])
    return {"messages": [response]}
```

### 도구 노드 만들기
`tool_node`는 금속 가격을 가져오거나 LLM의 기본 역량을 넘어서는 다른 작업을 수행하는 등 외부 도구와의 상호 작용을 관리하는 역할을 합니다. 도구 자체는 코드의 앞부분에서 정의되며, tool_node는 현재 상태와 대화의 필요에 따라 이 도구들을 호출합니다.


```python
from langgraph.prebuilt import ToolNode

# Node
tools = [get_metal_price]
tool_node = ToolNode(tools)
```

### 그래프 만들기
그래프 구조는 에이전트 워크플로의 중추이며, 서로 연결된 노드와 엣지로 이루어집니다. 이 그래프를 구성하기 위해 다양한 노드를 정의하고 연결할 수 있게 해 주는 StateGraph 빌더를 사용합니다. 각 노드는 과정의 한 단계(예: 어시스턴트 노드, 도구 노드)를 나타내고, 엣지는 이 단계들 사이의 실행 흐름을 결정합니다.


```python
from langgraph.graph import START, StateGraph
from IPython.display import Image, display

# Define a new graph for the agent
builder = StateGraph(GraphState)

# Define the two nodes we will cycle between
builder.add_node("assistant", assistant)
builder.add_node("tools", tool_node)

# Set the entrypoint as `agent`
builder.add_edge(START, "assistant")

# Making a conditional edge
# should_continue will determine which node is called next.
builder.add_conditional_edges("assistant", should_continue, ["tools", END])

# Making a normal edge from `tools` to `agent`.
# The `agent` node will be called after the `tool`.
builder.add_edge("tools", "assistant")

# Compile and display the graph for a visual overview
react_graph = builder.compile()
display(Image(react_graph.get_graph(xray=True).draw_mermaid_png()))
```


![jpeg](../../../../ragas/howtos/integrations/_langgraph_agent_evaluation_files/_langgraph_agent_evaluation_23_0.jpg)


설정을 테스트하기 위해 쿼리로 에이전트를 실행합니다. 에이전트는 metals.dev API를 사용해 구리의 가격을 가져옵니다.


```python
from langchain_core.messages import HumanMessage

messages = [HumanMessage(content="What is the price of copper?")]
result = react_graph.invoke({"messages": messages})
```


```python
result["messages"]
```


```text
[HumanMessage(content='What is the price of copper?', id='4122f5d4-e298-49e8-a0e0-c98adda78c6c'),
 AIMessage(content='', additional_kwargs={'tool_calls': [{'id': 'call_DkVQBK4UMgiXrpguUS2qC4mA', 'function': {'arguments': '{"metal_name":"copper"}', 'name': 'get_metal_price'}, 'type': 'function'}]}, response_metadata={'token_usage': {'completion_tokens': 18, 'prompt_tokens': 116, 'total_tokens': 134, 'prompt_tokens_details': {'cached_tokens': 0, 'audio_tokens': 0}, 'completion_tokens_details': {'reasoning_tokens': 0, 'audio_tokens': 0, 'accepted_prediction_tokens': 0, 'rejected_prediction_tokens': 0}}, 'model_name': 'gpt-4o-mini-2024-07-18', 'system_fingerprint': 'fp_0ba0d124f1', 'finish_reason': 'tool_calls', 'logprobs': None}, id='run-0f77b156-e43e-4c1e-bd3a-307333eefb68-0', tool_calls=[{'name': 'get_metal_price', 'args': {'metal_name': 'copper'}, 'id': 'call_DkVQBK4UMgiXrpguUS2qC4mA', 'type': 'tool_call'}], usage_metadata={'input_tokens': 116, 'output_tokens': 18, 'total_tokens': 134}),
 ToolMessage(content='0.0098', name='get_metal_price', id='422c089a-6b76-4e48-952f-8925c3700ae3', tool_call_id='call_DkVQBK4UMgiXrpguUS2qC4mA'),
 AIMessage(content='The price of copper is $0.0098 per gram.', response_metadata={'token_usage': {'completion_tokens': 14, 'prompt_tokens': 148, 'total_tokens': 162, 'prompt_tokens_details': {'cached_tokens': 0, 'audio_tokens': 0}, 'completion_tokens_details': {'reasoning_tokens': 0, 'audio_tokens': 0, 'accepted_prediction_tokens': 0, 'rejected_prediction_tokens': 0}}, 'model_name': 'gpt-4o-mini-2024-07-18', 'system_fingerprint': 'fp_0ba0d124f1', 'finish_reason': 'stop', 'logprobs': None}, id='run-67cbf98b-4fa6-431e-9ce4-58697a76c36e-0', usage_metadata={'input_tokens': 148, 'output_tokens': 14, 'total_tokens': 162})]
```


### 메시지를 Ragas 평가 형식으로 변환하기

현재 구현에서 GraphState는 사람 사용자, AI(LLM의 응답), 외부 도구(AI가 사용하는 API나 서비스) 사이에서 주고받은 메시지를 리스트에 저장합니다. 각 메시지는 LangChain 형식의 객체입니다

```python
# Implementation of Graph State
class GraphState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
```

에이전트가 실행되는 동안 메시지를 주고받을 때마다 GraphState의 메시지 리스트에 추가됩니다. 그러나 Ragas가 상호 작용을 평가하려면 특정 메시지 형식이 필요합니다.

Ragas는 자체 형식을 사용해 에이전트 상호 작용을 평가합니다. 따라서 LangGraph를 사용한다면 LangChain 메시지 객체를 Ragas 메시지 객체로 변환해야 합니다. 그러면 Ragas의 내장 평가 도구로 AI 에이전트를 평가할 수 있습니다.

**목표:** LangChain 메시지의 리스트(예: HumanMessage, AIMessage, ToolMessage)를 Ragas가 기대하는 형식으로 변환해, 평가 프레임워크가 이를 이해하고 제대로 처리할 수 있게 합니다.

LangChain 메시지의 리스트를 Ragas 평가에 적합한 형식으로 변환하기 위해, Ragas는 LangChain 메시지를 Ragas가 기대하는 형식으로 바꾸는 데 사용할 수 있는 [convert_to_ragas_messages](https://docs.ragas.io/en/stable/references/integrations/#ragas.integrations.langgraph.convert_to_ragas_messages) 함수를 제공합니다.

이 함수를 사용하는 방법은 다음과 같습니다.


```python
from ragas.integrations.langgraph import convert_to_ragas_messages

# Assuming 'result["messages"]' contains the list of LangChain messages
ragas_trace = convert_to_ragas_messages(result["messages"])
```


```python
ragas_trace  # List of Ragas messages
```


```text
[HumanMessage(content='What is the price of copper?', metadata=None, type='human'),
 AIMessage(content='', metadata=None, type='ai', tool_calls=[ToolCall(name='get_metal_price', args={'metal_name': 'copper'})]),
 ToolMessage(content='0.0098', metadata=None, type='tool'),
 AIMessage(content='The price of copper is $0.0098 per gram.', metadata=None, type='ai', tool_calls=None)]
```


## 에이전트의 성능 평가하기

이 튜토리얼에서는 다음 지표로 에이전트를 평가해 보겠습니다.

- [도구 호출 정확도(Tool call Accuracy)](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/agents/#tool-call-accuracy): ToolCallAccuracy는 주어진 작업을 완료하는 데 필요한 도구를 식별하고 호출하는 LLM의 성능을 평가하는 데 사용할 수 있는 지표입니다.

- [에이전트 목표 정확도(Agent Goal accuracy)](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/agents/#agent-goal-accuracy): 에이전트 목표 정확도는 사용자의 목표를 식별하고 달성하는 LLM의 성능을 평가하는 데 사용할 수 있는 지표입니다. 이진 지표이며, 1은 AI가 목표를 달성했음을, 0은 달성하지 못했음을 나타냅니다.


먼저 몇 가지 쿼리로 에이전트를 실제로 실행하고, 이 쿼리들에 대한 정답 레이블이 있는지 확인하겠습니다.

### 도구 호출 정확도


```python
from ragas.metrics import ToolCallAccuracy
from ragas.dataset_schema import MultiTurnSample
from ragas.integrations.langgraph import convert_to_ragas_messages
import ragas.messages as r


ragas_trace = convert_to_ragas_messages(
    messages=result["messages"]
)  # List of Ragas messages converted using the Ragas function

sample = MultiTurnSample(
    user_input=ragas_trace,
    reference_tool_calls=[
        r.ToolCall(name="get_metal_price", args={"metal_name": "copper"})
    ],
)

tool_accuracy_scorer = ToolCallAccuracy()
await tool_accuracy_scorer.multi_turn_ascore(sample)
```


```text
1.0
```


도구 호출 정확도: 1. LLM이 올바른 매개변수(즉, 금속 이름 "copper")로 필요한 도구(get_metal_price)를 올바르게 식별하고 사용했기 때문입니다.

### 에이전트 목표 정확도


```python
messages = [HumanMessage(content="What is the price of 10 grams of silver?")]

result = react_graph.invoke({"messages": messages})
```


```python
result["messages"]  # List of LangChain messages
```


```text
[HumanMessage(content='What is the price of 10 grams of silver?', id='51a469de-5b7c-4d01-ab71-f8db64c8da49'),
 AIMessage(content='', additional_kwargs={'tool_calls': [{'id': 'call_rdplOo95CRwo3mZcPu4dmNxG', 'function': {'arguments': '{"metal_name":"silver"}', 'name': 'get_metal_price'}, 'type': 'function'}]}, response_metadata={'token_usage': {'completion_tokens': 17, 'prompt_tokens': 120, 'total_tokens': 137, 'prompt_tokens_details': {'cached_tokens': 0, 'audio_tokens': 0}, 'completion_tokens_details': {'reasoning_tokens': 0, 'audio_tokens': 0, 'accepted_prediction_tokens': 0, 'rejected_prediction_tokens': 0}}, 'model_name': 'gpt-4o-mini-2024-07-18', 'system_fingerprint': 'fp_0ba0d124f1', 'finish_reason': 'tool_calls', 'logprobs': None}, id='run-3bb60e27-1275-41f1-a46e-03f77984c9d8-0', tool_calls=[{'name': 'get_metal_price', 'args': {'metal_name': 'silver'}, 'id': 'call_rdplOo95CRwo3mZcPu4dmNxG', 'type': 'tool_call'}], usage_metadata={'input_tokens': 120, 'output_tokens': 17, 'total_tokens': 137}),
 ToolMessage(content='1.0523', name='get_metal_price', id='0b5f9260-df26-4164-b042-6df2e869adfb', tool_call_id='call_rdplOo95CRwo3mZcPu4dmNxG'),
 AIMessage(content='The current price of silver is approximately $1.0523 per gram. Therefore, the price of 10 grams of silver would be about $10.52.', response_metadata={'token_usage': {'completion_tokens': 34, 'prompt_tokens': 151, 'total_tokens': 185, 'prompt_tokens_details': {'cached_tokens': 0, 'audio_tokens': 0}, 'completion_tokens_details': {'reasoning_tokens': 0, 'audio_tokens': 0, 'accepted_prediction_tokens': 0, 'rejected_prediction_tokens': 0}}, 'model_name': 'gpt-4o-mini-2024-07-18', 'system_fingerprint': 'fp_0ba0d124f1', 'finish_reason': 'stop', 'logprobs': None}, id='run-93e38f71-cc9d-41d6-812a-bfad9f9231b2-0', usage_metadata={'input_tokens': 151, 'output_tokens': 34, 'total_tokens': 185})]
```


```python
from ragas.integrations.langgraph import convert_to_ragas_messages

ragas_trace = convert_to_ragas_messages(
    result["messages"]
)  # List of Ragas messages converted using the Ragas function
ragas_trace
```


```text
[HumanMessage(content='What is the price of 10 grams of silver?', metadata=None, type='human'),
 AIMessage(content='', metadata=None, type='ai', tool_calls=[ToolCall(name='get_metal_price', args={'metal_name': 'silver'})]),
 ToolMessage(content='1.0523', metadata=None, type='tool'),
 AIMessage(content='The current price of silver is approximately $1.0523 per gram. Therefore, the price of 10 grams of silver would be about $10.52.', metadata=None, type='ai', tool_calls=None)]
```


```python
from ragas.dataset_schema import MultiTurnSample
from ragas.metrics import AgentGoalAccuracyWithReference
from ragas.llms import LangchainLLMWrapper


sample = MultiTurnSample(
    user_input=ragas_trace,
    reference="Price of 10 grams of silver",
)

scorer = AgentGoalAccuracyWithReference()

evaluator_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o-mini"))
scorer.llm = evaluator_llm
await scorer.multi_turn_ascore(sample)
```


```text
1.0
```


에이전트 목표 정확도: 1. LLM이 은 10그램의 가격을 조회하려는 사용자의 목표를 올바르게 달성했기 때문입니다.

## 다음 내용
🎉 축하합니다! Ragas 평가 프레임워크를 사용해 에이전트를 평가하는 방법을 배웠습니다.
