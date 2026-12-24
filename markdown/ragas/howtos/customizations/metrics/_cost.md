<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/metrics/_cost/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 작업의 비용과 사용량 이해하기

평가와 테스트셋 생성에 LLM을 사용할 때 비용은 중요한 요소입니다. Ragas는 이를 돕는 몇 가지 도구를 제공합니다.

## `TokenUsageParser` 이해하기

기본적으로 Ragas는 `evaluate()`의 토큰 사용량을 계산하지 않습니다. LangChain의 LLM이 토큰 사용량 정보를 항상 균일한 방식으로 반환하지는 않기 때문입니다. 따라서 사용량 데이터를 얻으려면 `TokenUsageParser`를 구현해야 합니다.

`TokenUsageParser`는 LangChain 모델의 `generate_prompt()` 함수에서 나온 `LLMResult` 또는 `ChatResult`를 파싱해 Ragas가 기대하는 `TokenUsage`를 출력하는 함수입니다.

예를 들어 다음은 저희가 정의한 파서를 사용해 OpenAI를 파싱하는 파서입니다.


```python
import os

os.environ["OPENAI_API_KEY"] = "your-api-key"
```


```python
from langchain_openai.chat_models import ChatOpenAI
from langchain_core.prompt_values import StringPromptValue

gpt4o = ChatOpenAI(model="gpt-4o")
p = StringPromptValue(text="hai there")
llm_result = gpt4o.generate_prompt([p])

# lets import a parser for OpenAI
from ragas.cost import get_token_usage_for_openai

get_token_usage_for_openai(llm_result)
```

```text
/opt/homebrew/Caskroom/miniforge/base/envs/ragas/lib/python3.9/site-packages/tqdm/auto.py:21: TqdmWarning: IProgress not found. Please update jupyter and ipywidgets. See https://ipywidgets.readthedocs.io/en/stable/user_install.html
  from .autonotebook import tqdm as notebook_tqdm


TokenUsage(input_tokens=9, output_tokens=9, model='')
```


직접 정의하거나, 이미 정의된 파서가 있으면 임포트할 수 있습니다. LLM 공급자용 파서를 제안하거나 직접 만든 파서로 기여하고 싶다면 이 [이슈](https://github.com/vibrantlabsai/ragas/issues/1151)를 확인하세요 🙂.

평가에는 다음과 같이 사용할 수 있습니다. 여기서는 [시작하기](https://docs.ragas.io/en/stable/howtos/customizations/metrics/get-started-evaluation/)의 예제를 사용합니다.


```python
from datasets import load_dataset
from ragas import EvaluationDataset
from ragas.metrics._aspect_critic import AspectCriticWithReference

dataset = load_dataset("vibrantlabsai/amnesty_qa", "english_v3")


eval_dataset = EvaluationDataset.from_hf_dataset(dataset["eval"])

metric = AspectCriticWithReference(
    name="answer_correctness",
    definition="is the response correct compared to reference",
)
```

```text
Repo card metadata block was not found. Setting CardData to empty.
```


```python
from ragas import evaluate
from ragas.cost import get_token_usage_for_openai

results = evaluate(
    eval_dataset[:5],
    metrics=[metric],
    llm=gpt4o,
    token_usage_parser=get_token_usage_for_openai,
)
```

```text
Evaluating: 100%|██████████| 5/5 [00:01<00:00,  2.81it/s]
```


```python
results.total_tokens()
```


```text
TokenUsage(input_tokens=5463, output_tokens=355, model='')
```


토큰당 비용을 `Result.total_cost()` 함수에 전달해 각 실행의 비용을 계산할 수 있습니다.

이 경우 GPT-4o의 비용은 입력 토큰 100만 개에 $5, 출력 토큰 100만 개에 $15입니다.


```python
results.total_cost(cost_per_input_token=5 / 1e6, cost_per_output_token=15 / 1e6)
```


```text
0.03264
```


```python

```
