<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/llama_stack/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Llama 4로 LlamaStack 웹 검색의 근거성 평가하기

이 튜토리얼에서는 LlamaStack의 웹 검색 에이전트가 생성한 응답의 근거성을 측정합니다. [LlamaStack](https://llama-stack.readthedocs.io/en/latest/)은 meta가 유지 관리하는 오픈 소스 프레임워크로, 대규모 언어 모델 기반 애플리케이션의 개발과 배포를 간소화합니다. 평가는 Ragas 지표를 사용하고 Meta Llama 4 Maverick을 심사자로 사용해 수행합니다.

## LlamaStack 서버 설정과 실행

이 명령은 together 추론 공급자를 사용하는 LlamaStack 서버에 필요한 모든 의존성을 설치합니다.

conda에서 사용하는 명령:
```shell
!pip install ragas langchain-together uv 
!uv run --with llama-stack llama stack build --template together --image-type conda
```

venv에서 사용하는 명령:
```shell
!pip install ragas langchain-together uv 
!uv run --with llama-stack llama stack build --template together --image-type venv
```


```python
import os
import subprocess


def run_llama_stack_server_background():
    log_file = open("llama_stack_server.log", "w")
    process = subprocess.Popen(
        "uv run --with llama-stack llama stack run together --image-type venv",
        shell=True,
        stdout=log_file,
        stderr=log_file,
        text=True,
    )

    print(f"Starting LlamaStack server with PID: {process.pid}")
    return process


def wait_for_server_to_start():
    import requests
    from requests.exceptions import ConnectionError
    import time

    url = "http://0.0.0.0:8321/v1/health"
    max_retries = 30
    retry_interval = 1

    print("Waiting for server to start", end="")
    for _ in range(max_retries):
        try:
            response = requests.get(url)
            if response.status_code == 200:
                print("\nServer is ready!")
                return True
        except ConnectionError:
            print(".", end="", flush=True)
            time.sleep(retry_interval)

    print("\nServer failed to start after", max_retries * retry_interval, "seconds")
    return False


# use this helper if needed to kill the server
def kill_llama_stack_server():
    # Kill any existing llama stack server processes
    os.system(
        "ps aux | grep -v grep | grep llama_stack.distribution.server.server | awk '{print $2}' | xargs kill -9"
    )
```

## LlamaStack 서버 시작하기


```python
server_process = run_llama_stack_server_background()
assert wait_for_server_to_start()
```

```
Starting LlamaStack server with PID: 95508
Waiting for server to start....
Server is ready!
```


## 검색 에이전트 만들기


```python
from llama_stack_client import LlamaStackClient, Agent, AgentEventLogger

client = LlamaStackClient(
    base_url="http://0.0.0.0:8321",
)

agent = Agent(
    client,
    model="meta-llama/Llama-3.1-8B-Instruct",
    instructions="You are a helpful assistant. Use web search tool to answer the questions.",
    tools=["builtin::websearch"],
)
user_prompts = [
    "In which major did Demis Hassabis complete his undergraduate degree? Search the web for the answer.",
    "Ilya Sutskever is one of the key figures in AI. From which institution did he earn his PhD in machine learning? Search the web for the answer.",
    "Sam Altman, widely known for his role at OpenAI, was born in which American city? Search the web for the answer.",
]

session_id = agent.create_session("test-session")


for prompt in user_prompts:
    response = agent.create_turn(
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
        session_id=session_id,
    )
    for log in AgentEventLogger().log(response):
        log.print()
```

이제 에이전트의 실행 단계를 더 깊이 살펴보고 에이전트가 얼마나 잘 동작하는지 확인해 보겠습니다.


```python
session_response = client.agents.session.retrieve(
    session_id=session_id,
    agent_id=agent.agent_id,
)
```

## 에이전트 응답 평가하기

LlamaStack 웹 검색 에이전트가 생성한 응답의 근거성을 측정하려고 합니다. 이를 위해서는 [EvaluationDataset](../../concepts/components/eval_dataset.md)과 근거 있는 응답을 평가할 지표가 필요합니다. Ragas는 검색과 생성의 다양한 측면을 측정하는 데 사용할 수 있는, 바로 쓸 수 있는 폭넓은 지표를 제공합니다.

응답의 근거성을 측정하기 위해 다음을 사용합니다.

1. [충실성(Faithfulness)](../../concepts/metrics/available_metrics/faithfulness.md)
2. [응답 근거성(Response Groundedness)](../../concepts/metrics/available_metrics/nvidia_metrics.md#response-groundedness)

### Ragas EvaluationDataset 구성하기

Ragas로 평가하기 위해 `EvaluationDataset`을 만듭니다


```python
import json


# This function extracts the search results for the trace of each query
def extract_retrieved_contexts(turn_object):
    results = []
    for step in turn_object.steps:
        if step.step_type == "tool_execution":
            tool_responses = step.tool_responses
            for response in tool_responses:
                content = response.content
                if content:
                    try:
                        parsed_result = json.loads(content)
                        results.append(parsed_result)
                    except json.JSONDecodeError:
                        print("Warning: Unable to parse tool response content as JSON.")
                        continue

    retrieved_context = []
    for result in results:
        top_content_list = [item["content"] for item in result["top_k"]]
        retrieved_context.extend(top_content_list)
    return retrieved_context
```


```python
from ragas.dataset_schema import EvaluationDataset

samples = []

references = [
    "Demis Hassabis completed his undergraduate degree in Computer Science.",
    "Ilya Sutskever earned his PhD from the University of Toronto.",
    "Sam Altman was born in Chicago, Illinois.",
]

for i, turn in enumerate(session_response.turns):
    samples.append(
        {
            "user_input": turn.input_messages[0].content,
            "response": turn.output_message.content,
            "reference": references[i],
            "retrieved_contexts": extract_retrieved_contexts(turn),
        }
    )

ragas_eval_dataset = EvaluationDataset.from_list(samples)
```


```python
ragas_eval_dataset.to_pandas()
```


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th></tr></thead><tbody><tr><th>0</th><td>In which major did Demis Hassabis complete his...</td><td>[Demis Hassabis holds a Bachelor's degree in C...</td><td>Demis Hassabis completed his undergraduate deg...</td><td>Demis Hassabis completed his undergraduate deg...</td></tr><tr><th>1</th><td>Ilya Sutskever is one of the key figures in AI...</td><td>[Jump to content Main menu Search Donate Creat...</td><td>Ilya Sutskever earned his PhD in machine learn...</td><td>Ilya Sutskever earned his PhD from the Univers...</td></tr><tr><th>2</th><td>Sam Altman, widely known for his role at OpenA...</td><td>[Sam Altman | Biography, OpenAI, Microsoft, &amp; ...</td><td>Sam Altman was born in Chicago, Illinois, USA.</td><td>Sam Altman was born in Chicago, Illinois.</td></tr></tbody></table></div>


### Ragas 지표 설정하기


```python
from ragas.metrics import AnswerAccuracy, Faithfulness, ResponseGroundedness
from langchain_together import ChatTogether
from ragas.llms import LangchainLLMWrapper

llm = ChatTogether(
    model="meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8",
)
evaluator_llm = LangchainLLMWrapper(llm)

ragas_metrics = [
    AnswerAccuracy(llm=evaluator_llm),
    Faithfulness(llm=evaluator_llm),
    ResponseGroundedness(llm=evaluator_llm),
]
```

## 평가

마지막으로 평가를 실행해 보겠습니다.


```python
from ragas import evaluate

results = evaluate(dataset=ragas_eval_dataset, metrics=ragas_metrics)
results.to_pandas()
```

```
Evaluating: 100%|██████████| 9/9 [00:04<00:00,  2.03it/s]
```


<!-- output --><div><table border="1"><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th><th>nv_accuracy</th><th>faithfulness</th><th>nv_response_groundedness</th></tr></thead><tbody><tr><th>0</th><td>In which major did Demis Hassabis complete his...</td><td>[Demis Hassabis holds a Bachelor's degree in C...</td><td>Demis Hassabis completed his undergraduate deg...</td><td>Demis Hassabis completed his undergraduate deg...</td><td>1.0</td><td>1.0</td><td>1.00</td></tr><tr><th>1</th><td>Ilya Sutskever is one of the key figures in AI...</td><td>[Jump to content Main menu Search Donate Creat...</td><td>Ilya Sutskever earned his PhD in machine learn...</td><td>Ilya Sutskever earned his PhD from the Univers...</td><td>1.0</td><td>0.5</td><td>0.75</td></tr><tr><th>2</th><td>Sam Altman, widely known for his role at OpenA...</td><td>[Sam Altman | Biography, OpenAI, Microsoft, &amp; ...</td><td>Sam Altman was born in Chicago, Illinois, USA.</td><td>Sam Altman was born in Chicago, Illinois.</td><td>1.0</td><td>1.0</td><td>1.00</td></tr></tbody></table></div>


```python
kill_llama_stack_server()
```
