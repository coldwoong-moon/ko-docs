<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/llamaindex_agents/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LlamaIndex 에이전트 평가하기

도구를 지능적으로 사용하고 결정을 내릴 수 있는 에이전트를 만드는 것은 여정의 절반일 뿐입니다. 에이전트가 정확하고, 신뢰할 수 있고, 성능이 좋도록 보장하는 것이야말로 진정으로 성공을 좌우합니다. [LlamaIndex](https://docs.llamaindex.ai/en/stable/understanding/agent/)는 [FunctionAgents](https://docs.llamaindex.ai/en/stable/module_guides/deploying/agents/), [CodeActAgents](https://docs.llamaindex.ai/en/stable/examples/agent/code_act_agent/), [ReActAgents](https://docs.llamaindex.ai/en/stable/examples/agent/react_agent/) 등 에이전트를 만드는 다양한 방법을 제공합니다. 이 튜토리얼에서는 미리 만들어진 Ragas 지표와 사용자 지정 평가 지표를 모두 사용해 이런 여러 에이전트 유형을 평가하는 방법을 살펴봅니다.

시작해 보겠습니다.

이 튜토리얼은 세 개의 포괄적인 섹션으로 나뉩니다.

1. **바로 쓸 수 있는 Ragas 지표로 평가하기**
   여기서는 두 가지 기본적인 평가 도구를 살펴봅니다. AgentGoalAccuracy는 에이전트가 사용자가 의도한 목표를 얼마나 효과적으로 식별하고 달성하는지 측정하고, 도구 호출 정확도(Tool Call Accuracy)는 작업을 완료하기 위해 적절한 도구를 올바른 순서로 선택하고 호출하는 에이전트의 능력을 평가합니다.

2. **CodeActAgent 평가를 위한 사용자 지정 지표**
   이 섹션은 LlamaIndex의 미리 만들어진 CodeActAgent에 초점을 맞춰, 코드를 생성하는 에이전트의 특정 요구 사항과 역량을 다루는 맞춤형 평가 지표를 개발하는 방법을 보여 줍니다.

3. **쿼리 엔진 도구 평가**
   마지막 섹션은 Ragas RAG 지표를 활용해 에이전트 안의 쿼리 엔진 기능을 평가하는 방법을 살펴보며, 에이전트가 정보 시스템에 접근할 때의 검색 효과와 응답 품질에 대한 통찰을 제공합니다.

## Ragas 에이전트 지표

Ragas 지표를 사용한 평가를 보여 주기 위해 단일 LlamaIndex Function Agent가 있는 간단한 워크플로를 만들고, 이를 사용해 기본 기능을 다룹니다.

??? note "클릭하여 Function Agent 설정 보기"

    ```python
    from llama_index.llms.openai import OpenAI


    async def send_message(to: str, content: str) -> str:
        """Dummy function to simulate sending an email."""
        return f"Successfully sent mail to {to}"


    llm = OpenAI(model="gpt-4o-mini")
    ```


    ```python
    from llama_index.core.agent.workflow import FunctionAgent

    agent = FunctionAgent(
        tools=[send_message],
        llm=llm,
        system_prompt="You are a helpful assistant of Jane",
    )
    ```

### 에이전트 목표 정확도(Agent Goal Accuracy)

AI 에이전트의 진정한 가치는 사용자가 원하는 것을 이해하고 이를 효과적으로 제공하는 능력에 있습니다. 에이전트 목표 정확도는 에이전트가 사용자가 의도한 것을 성공적으로 완수하는지 평가하는 기본 지표입니다. 이 측정은 에이전트가 사용자의 필요를 얼마나 잘 해석하고 이를 충족하기 위해 적절한 행동을 취하는지를 직접 반영하므로 매우 중요합니다.

Ragas는 이 지표의 두 가지 핵심 변형을 제공합니다.

- [AgentGoalAccuracyWithReference](../../concepts/metrics/available_metrics/agents.md#with-reference) - 에이전트의 최종 결과를 미리 정의된 기대 결과와 비교하는 이진 평가(1 또는 0)입니다.
- [AgentGoalAccuracyWithoutReference](../../concepts/metrics/available_metrics/agents.md#without-reference) - 미리 정의된 기대가 아니라 추론된 의도를 바탕으로 에이전트가 사용자의 목표를 달성했는지 평가하는 이진 평가(1 또는 0)입니다.

참조가 있는 방식은 통제된 테스트 환경이나 정답 데이터로 테스트할 때처럼 기대 결과가 잘 정의된 시나리오에 이상적입니다.


```python
from llama_index.core.agent.workflow import (
    AgentInput,
    AgentOutput,
    AgentStream,
    ToolCall as LlamaToolCall,
    ToolCallResult,
)

handler = agent.run(user_msg="Send a message to jhon asking for a meeting")

events = []

async for ev in handler.stream_events():
    if isinstance(ev, (AgentInput, AgentOutput, LlamaToolCall, ToolCallResult)):
        events.append(ev)
    elif isinstance(ev, AgentStream):
        print(f"{ev.delta}", end="", flush=True)
    elif isinstance(ev, ToolCallResult):
        print(
            f"\nCall {ev.tool_name} with {ev.tool_kwargs}\nReturned: {ev.tool_output}"
        )

response = await handler
```
출력:
```
I have successfully sent a message to Jhon asking for a meeting.
```

```python
from ragas.integrations.llama_index import convert_to_ragas_messages

ragas_messages = convert_to_ragas_messages(events)
```


```python
from ragas.metrics import AgentGoalAccuracyWithoutReference
from ragas.llms import LlamaIndexLLMWrapper
from ragas.dataset_schema import MultiTurnSample
from ragas.messages import ToolCall as RagasToolCall

evaluator_llm = LlamaIndexLLMWrapper(llm=llm)

sample = MultiTurnSample(
    user_input=ragas_messages,
)

agent_goal_accuracy_without_reference = AgentGoalAccuracyWithoutReference(
    llm=evaluator_llm
)
await agent_goal_accuracy_without_reference.multi_turn_ascore(sample)
```
출력:
```
1.0
```

```python
from ragas.metrics import AgentGoalAccuracyWithReference

sample = MultiTurnSample(
    user_input=ragas_messages,
    reference="Successfully sent a message to Jhon asking for a meeting",
)


agent_goal_accuracy_with_reference = AgentGoalAccuracyWithReference(llm=evaluator_llm)
await agent_goal_accuracy_with_reference.multi_turn_ascore(sample)
```
출력:
```
1.0
```

### 도구 호출 정확도(Tool Call Accuracy)

에이전트 워크플로에서 AI 에이전트의 효과는 적시에 올바른 도구를 선택하고 사용하는 능력에 크게 좌우됩니다. 도구 호출 정확도 지표는 에이전트가 사용자의 요청을 완료하기 위해 적절한 도구를 얼마나 정밀하게 식별하고 올바른 순서로 호출하는지 평가합니다. 이 측정은 에이전트가 어떤 도구를 사용할 수 있는지 이해할 뿐 아니라, 의도한 결과를 달성하기 위해 도구를 효과적으로 조율하는 방법도 이해하도록 보장합니다.

- [ToolCallAccuracy](../../concepts/metrics/available_metrics/agents.md#tool-call-accuracy)는 에이전트의 실제 도구 사용을 기대되는 도구 호출의 참조 시퀀스와 비교합니다. 에이전트의 도구 선택이나 순서가 참조와 다르면 지표는 0점을 반환하며, 이는 작업 완료에 이르는 최적의 경로를 따르지 못했음을 나타냅니다.


```python
from ragas.metrics import ToolCallAccuracy

sample = MultiTurnSample(
    user_input=ragas_messages,
    reference_tool_calls=[
        RagasToolCall(
            name="send_message",
            args={
                "to": "jhon",
                "content": "Hi Jhon,\n\nI hope this message finds you well. I would like to schedule a meeting to discuss some important matters. Please let me know your availability.\n\nBest regards,\nJane",
            },
        ),
    ],
)

tool_accuracy_scorer = ToolCallAccuracy()
await tool_accuracy_scorer.multi_turn_ascore(sample)
```
출력:
```
1.0
```


## LlamaIndex CodeAct 에이전트 평가하기

LlamaIndex는 원래의 CodeAct 논문에서 영감을 받아 코드를 작성하고 실행하는 데 사용할 수 있는 미리 만들어진 CodeAct 에이전트를 제공합니다. 아이디어는 단순한 JSON 객체를 출력하는 대신, 코드 에이전트가 보통 Python 같은 고수준 언어로 된 실행 가능한 코드 블록을 생성한다는 것입니다. JSON 같은 조각 대신 코드로 행동을 작성하면 다음과 같은 점이 더 좋습니다.

- 조합성: 코드는 함수의 중첩과 재사용을 자연스럽게 허용하지만, JSON 행동에는 이런 유연성이 없습니다.
- 객체 관리: 코드는 작업의 출력을 우아하게 처리하지만(image = generate_image()), JSON에는 이에 깔끔하게 대응하는 것이 없습니다.
- 일반성: 코드는 어떤 계산 작업이든 표현할 수 있지만, JSON은 불필요한 제약을 부과합니다.
- LLM 훈련 데이터에서의 표현: LLM은 훈련 데이터를 통해 이미 코드를 이해하므로, 코드가 특수한 JSON보다 더 자연스러운 인터페이스입니다.

??? note "클릭하여 CodeActAgent 설정 보기"

    ### 함수 정의하기

    ```python
    from llama_index.llms.openai import OpenAI

    # Configure the LLM
    llm = OpenAI(model="gpt-4o-mini")


    # Define a few helper functions
    def add(a: int, b: int) -> int:
        """Add two numbers together"""
        return a + b


    def subtract(a: int, b: int) -> int:
        """Subtract two numbers"""
        return a - b


    def multiply(a: int, b: int) -> int:
        """Multiply two numbers"""
        return a * b


    def divide(a: int, b: int) -> float:
        """Divide two numbers"""
        return a / b
    ```

    ### 코드 실행기 만들기

    CodeActAgent에는 에이전트가 생성한 코드를 실행하기 위한 특정 code_execute_fn이 필요합니다.


    ```python
    from typing import Any, Dict, Tuple
    import io
    import contextlib
    import ast
    import traceback


    class SimpleCodeExecutor:
        """
        A simple code executor that runs Python code with state persistence.

        This executor maintains a global and local state between executions,
        allowing for variables to persist across multiple code runs.

        NOTE: not safe for production use! Use with caution.
        """

        def __init__(self, locals: Dict[str, Any], globals: Dict[str, Any]):
            """
            Initialize the code executor.

            Args:
                locals: Local variables to use in the execution context
                globals: Global variables to use in the execution context
            """
            # State that persists between executions
            self.globals = globals
            self.locals = locals

        def execute(self, code: str) -> Tuple[bool, str, Any]:
            """
            Execute Python code and capture output and return values.

            Args:
                code: Python code to execute

            Returns:
                Dict with keys `success`, `output`, and `return_value`
            """
            # Capture stdout and stderr
            stdout = io.StringIO()
            stderr = io.StringIO()

            output = ""
            return_value = None
            try:
                # Execute with captured output
                with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
                    # Try to detect if there's a return value (last expression)
                    try:
                        tree = ast.parse(code)
                        last_node = tree.body[-1] if tree.body else None

                        # If the last statement is an expression, capture its value
                        if isinstance(last_node, ast.Expr):
                            # Split code to add a return value assignment
                            last_line = code.rstrip().split("\n")[-1]
                            exec_code = (
                                code[: -len(last_line)] + "\n__result__ = " + last_line
                            )

                            # Execute modified code
                            exec(exec_code, self.globals, self.locals)
                            return_value = self.locals.get("__result__")
                        else:
                            # Normal execution
                            exec(code, self.globals, self.locals)
                    except:
                        # If parsing fails, just execute the code as is
                        exec(code, self.globals, self.locals)

                # Get output
                output = stdout.getvalue()
                if stderr.getvalue():
                    output += "\n" + stderr.getvalue()

            except Exception as e:
                # Capture exception information
                output = f"Error: {type(e).__name__}: {str(e)}\n"
                output += traceback.format_exc()

            if return_value is not None:
                output += "\n\n" + str(return_value)

            return output
    ```


    ```python
    code_executor = SimpleCodeExecutor(
        # give access to our functions defined above
        locals={
            "add": add,
            "subtract": subtract,
            "multiply": multiply,
            "divide": divide,
        },
        globals={
            # give access to all builtins
            "__builtins__": __builtins__,
            # give access to numpy
            "np": __import__("numpy"),
        },
    )
    ```

    ### CodeAct 에이전트 설정하기


    ```python
    from llama_index.core.agent.workflow import CodeActAgent
    from llama_index.core.workflow import Context

    agent = CodeActAgent(
        code_execute_fn=code_executor.execute,
        llm=llm,
        tools=[add, subtract, multiply, divide],
    )

    # context to hold the agent's session/state/chat history
    ctx = Context(agent)
    ```

### CodeAct 에이전트를 실행하고 평가하기


```python
from llama_index.core.agent.workflow import (
    AgentInput,
    AgentOutput,
    AgentStream,
    ToolCall,
    ToolCallResult,
)

handler = agent.run("Calculate the sum of the first 10 fibonacci numbers", ctx=ctx)

events = []

async for event in handler.stream_events():
    if isinstance(event, (AgentInput, AgentOutput, ToolCall, ToolCallResult)):
        events.append(event)
    elif isinstance(event, AgentStream):
        print(f"{event.delta}", end="", flush=True)
```

```text
The first 10 Fibonacci numbers are 0, 1, 1, 2, 3, 5, 8, 13, 21, and 34. I will calculate their sum.

<execute>
def fibonacci(n):
    fib_sequence = [0, 1]
    for i in range(2, n):
        next_fib = fib_sequence[-1] + fib_sequence[-2]
        fib_sequence.append(next_fib)
    return fib_sequence

# Calculate the first 10 Fibonacci numbers
first_10_fib = fibonacci(10)

# Calculate the sum of the first 10 Fibonacci numbers
sum_fib = sum(first_10_fib)
print(sum_fib)
</execute>The sum of the first 10 Fibonacci numbers is 88.
```

### ToolCall 추출하기


```python
CodeAct_agent_tool_call = events[2]
agent_code = CodeAct_agent_tool_call.tool_kwargs["code"]

print(agent_code)
```
출력
```
    def fibonacci(n):
        fib_sequence = [0, 1]
        for i in range(2, n):
            next_fib = fib_sequence[-1] + fib_sequence[-2]
            fib_sequence.append(next_fib)
        return fib_sequence
    
    # Calculate the first 10 Fibonacci numbers
    first_10_fib = fibonacci(10)
    
    # Calculate the sum of the first 10 Fibonacci numbers
    sum_fib = sum(first_10_fib)
    print(sum_fib)
```

CodeAct 에이전트를 평가할 때는 코드의 컴파일 가능 여부나 적절한 인수 선택처럼 기본 기능을 살펴보는 기초 지표로 시작할 수 있습니다. 이런 단순한 평가는 더 정교한 평가 방식으로 나아가기 전에 탄탄한 토대를 제공합니다.

Ragas는 요구 사항이 발전함에 따라 점점 더 섬세한 평가를 가능하게 하는 강력한 사용자 지정 지표 기능을 제공합니다.

- [AspectCritic](../../concepts/metrics/available_metrics/aspect_critic.md) - LLM 기반 판정으로 명확한 성공 지표를 제공하며, 에이전트의 응답이 사용자가 정의한 특정 기준을 충족하는지 판단하는 이진 평가(pass/fail)를 제공합니다.
- [RubricScoreMetric](../../concepts/metrics/available_metrics/general_purpose.md#rubrics-based-criteria-scoring) - 이산적인 점수 수준이 있는 포괄적이고 미리 정의된 품질 루브릭에 따라 에이전트 응답을 평가해, 여러 차원에서 일관된 성능 평가를 가능하게 합니다.


```python
def is_compilable(code_str: str, mode="exec") -> bool:
    try:
        compile(code_str, "<string>", mode)
        return True
    except Exception:
        return False


is_compilable(agent_code)
```
출력
```
True
```


```python
from ragas.metrics import AspectCritic
from ragas.dataset_schema import SingleTurnSample
from ragas.llms import LlamaIndexLLMWrapper

llm = OpenAI(model="gpt-4o-mini")
evaluator_llm = LlamaIndexLLMWrapper(llm=llm)

correct_tool_args = AspectCritic(
    name="correct_tool_args",
    llm=evaluator_llm,
    definition="Score 1 if the tool arguements use in the tool call are correct and 0 otherwise",
)

sample = SingleTurnSample(
    user_input="Calculate the sum of the first 10 fibonacci numbers",
    response=agent_code,
)

await correct_tool_args.single_turn_ascore(sample)
```
출력:
```
1
```


## 쿼리 엔진 도구 평가하기

Ragas 지표로 평가할 때는 데이터가 평가에 적합한 형식인지 확인해야 합니다. 에이전트 시스템 안의 쿼리 엔진 도구를 다룰 때는 다른 검색 증강 생성(RAG) 시스템과 같은 방식으로 평가에 접근할 수 있습니다.

사용자 상호 작용 중에 쿼리 엔진 도구가 호출된 모든 인스턴스를 추출합니다. 이를 사용해 이벤트 스트림 데이터를 바탕으로 Ragas RAG 평가 데이터셋을 구성할 수 있습니다. 데이터셋이 준비되면 Ragas 평가 지표 전체를 적용할 수 있습니다. 이 섹션에서는 쿼리 엔진 도구가 있는 Functional Agent를 설정합니다. 에이전트는 두 개의 "도구"에 접근할 수 있습니다. 하나는 2021년 Lyft 10-K를, 다른 하나는 2021년 Uber 10-K를 쿼리합니다.

??? note "클릭하여 에이전트 설정 보기"

    ### LLM 설정하기

    ```python
    from llama_index.llms.openai import OpenAI
    from llama_index.embeddings.openai import OpenAIEmbedding
    from llama_index.core import Settings

    Settings.llm = OpenAI(model="gpt-4o-mini")
    Settings.embed_model = OpenAIEmbedding(model="text-embedding-3-small")
    ```

    ### 쿼리 엔진 도구 만들기


    ```python
    from llama_index.core import StorageContext, load_index_from_storage

    try:
        storage_context = StorageContext.from_defaults(persist_dir="./storage/lyft")
        lyft_index = load_index_from_storage(storage_context)

        storage_context = StorageContext.from_defaults(persist_dir="./storage/uber")
        uber_index = load_index_from_storage(storage_context)

        index_loaded = True
    except:
        index_loaded = False
    ```


    ```python
    !mkdir -p 'data/10k/'
    !wget 'https://raw.githubusercontent.com/run-llama/llama_index/main/docs/docs/examples/data/10k/uber_2021.pdf' -O 'data/10k/uber_2021.pdf'
    !wget 'https://raw.githubusercontent.com/run-llama/llama_index/main/docs/docs/examples/data/10k/lyft_2021.pdf' -O 'data/10k/lyft_2021.pdf'
    ```

    ```python
    from llama_index.core import SimpleDirectoryReader, VectorStoreIndex

    if not index_loaded:
        # load data
        lyft_docs = SimpleDirectoryReader(
            input_files=["./data/10k/lyft_2021.pdf"]
        ).load_data()
        uber_docs = SimpleDirectoryReader(
            input_files=["./data/10k/uber_2021.pdf"]
        ).load_data()

        # build index
        lyft_index = VectorStoreIndex.from_documents(lyft_docs)
        uber_index = VectorStoreIndex.from_documents(uber_docs)

        # persist index
        lyft_index.storage_context.persist(persist_dir="./storage/lyft")
        uber_index.storage_context.persist(persist_dir="./storage/uber")
    ```


    ```python
    lyft_engine = lyft_index.as_query_engine(similarity_top_k=3)
    uber_engine = uber_index.as_query_engine(similarity_top_k=3)
    ```


    ```python
    from llama_index.core.tools import QueryEngineTool

    query_engine_tools = [
        QueryEngineTool.from_defaults(
            query_engine=lyft_engine,
            name="lyft_10k",
            description=(
                "Provides information about Lyft financials for year 2021. "
                "Use a detailed plain text question as input to the tool."
            ),
        ),
        QueryEngineTool.from_defaults(
            query_engine=uber_engine,
            name="uber_10k",
            description=(
                "Provides information about Uber financials for year 2021. "
                "Use a detailed plain text question as input to the tool."
            ),
        ),
    ]
    ```


    ### 에이전트 설정


    ```python
    from llama_index.core.agent.workflow import FunctionAgent, ReActAgent
    from llama_index.core.workflow import Context

    agent = FunctionAgent(tools=query_engine_tools, llm=OpenAI(model="gpt-4o-mini"))

    # context to hold the session/state
    ctx = Context(agent)
    ```

### 에이전트를 실행하고 평가하기


```python
from llama_index.core.agent.workflow import (
    AgentInput,
    AgentOutput,
    ToolCall,
    ToolCallResult,
    AgentStream,
)

handler = agent.run("What's the revenue for Lyft in 2021 vs Uber?", ctx=ctx)

events = []

async for ev in handler.stream_events():
    if isinstance(ev, (AgentInput, AgentOutput, ToolCall, ToolCallResult)):
        events.append(ev)
    elif isinstance(ev, AgentStream):
        print(ev.delta, end="", flush=True)

response = await handler
```
출력:
```
In 2021, Lyft generated a total revenue of $3.21 billion, while Uber's total revenue was significantly higher at $17.455 billion.
```

사용자 상호 작용 중에 쿼리 엔진 도구가 호출된 `ToolCallResult`의 모든 인스턴스를 추출합니다. 이를 사용해 이벤트 스트림 데이터를 바탕으로 적절한 RAG 평가 데이터셋을 구성할 수 있습니다.


```python
from ragas.dataset_schema import SingleTurnSample

ragas_samples = []

for event in events:
    if isinstance(event, ToolCallResult):
        if event.tool_name in ["lyft_10k", "uber_10k"]:
            sample = SingleTurnSample(
                user_input=event.tool_kwargs["input"],
                response=event.tool_output.content,
                retrieved_contexts=[
                    node.text for node in event.tool_output.raw_output.source_nodes
                ],
            )
            ragas_samples.append(sample)
```


```python
from ragas.dataset_schema import EvaluationDataset

dataset = EvaluationDataset(samples=ragas_samples)
dataset.to_pandas()
```
출력:


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th></tr></thead><tbody><tr><th>0</th><td>What was the total revenue for Uber in the yea...</td><td>[Financial and Operational Highlights\nYear En...</td><td>The total revenue for Uber in the year 2021 wa...</td></tr><tr><th>1</th><td>What was the total revenue for Lyft in the yea...</td><td>[Significant items\n subject to estimates and ...</td><td>The total revenue for Lyft in the year 2021 wa...</td></tr></tbody></table></div>


결과 데이터셋에는 기본적으로 참조 답변이 포함되지 않으므로, 참조가 필요 없는 지표만 사용할 수 있습니다. 그러나 참조 기반 평가를 실행하고 싶다면 데이터셋에 참조 열을 추가한 다음 관련 Ragas 지표를 적용하면 됩니다.

### Ragas RAG 지표를 사용해 평가하기

특히 검색 품질과 환각 방지 측면에서 쿼리 엔진의 효과를 평가해 보겠습니다. 이 평가를 위해 두 가지 핵심 Ragas 지표인 충실성과 컨텍스트 관련성을 사용합니다. 자세한 내용은 [여기](../../concepts/metrics/available_metrics/index.md)를 방문하세요.

이 평가 방식을 사용하면 전반적인 시스템 성능에 영향을 줄 수 있는 검색 품질이나 응답 생성의 잠재적 문제를 식별할 수 있습니다.

- [충실성(Faithfulness)](../../concepts/metrics/available_metrics/faithfulness.md) - 생성된 응답이 검색된 컨텍스트에 제시된 사실을 얼마나 정확하게 따르는지 측정해, 시스템의 주장이 제공된 정보로 직접 뒷받침될 수 있도록 보장합니다.
- [컨텍스트 관련성(Context Relevance)](../../concepts/metrics/available_metrics/nvidia_metrics.md#context-relevance) - 이중 LLM 판정 메커니즘으로 관련성을 평가해, 검색된 정보가 사용자의 특정 쿼리를 얼마나 효과적으로 다루는지 평가합니다.


```python
from ragas import evaluate
from ragas.metrics import Faithfulness, ContextRelevance
from ragas.llms import LlamaIndexLLMWrapper
from llama_index.llms.openai import OpenAI

llm = OpenAI(model="gpt-4o")
evaluator_llm = LlamaIndexLLMWrapper(llm=llm)

faithfulness = Faithfulness(llm=evaluator_llm)
context_precision = ContextRelevance(llm=evaluator_llm)

result = evaluate(dataset, metrics=[faithfulness, context_precision])
```

```
Evaluating: 100%|██████████| 4/4 [00:03<00:00,  1.19it/s]
```


```python
result.to_pandas()
```
출력:


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>faithfulness</th><th>nv_context_relevance</th></tr></thead><tbody><tr><th>0</th><td>What was the total revenue for Uber in the yea...</td><td>[Financial and Operational Highlights\nYear En...</td><td>The total revenue for Uber in the year 2021 wa...</td><td>1.0</td><td>1.0</td></tr><tr><th>1</th><td>What was the total revenue for Lyft in the yea...</td><td>[Significant items\n subject to estimates and ...</td><td>The total revenue for Lyft in the year 2021 wa...</td><td>1.0</td><td>1.0</td></tr></tbody></table></div>
