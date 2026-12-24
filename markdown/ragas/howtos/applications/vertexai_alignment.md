<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/vertexai_alignment/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 평가자를 사람의 판단에 맞게 정렬하기

이 튜토리얼은 Vertex AI 모델을 Ragas와 함께 사용하는 방법에 관한 3부작 시리즈의 일부입니다. [시작하기: Vertex AI와 Ragas](vertexai_x_ragas.md)를 먼저 살펴보는 것이 좋지만, 그러지 않았더라도 쉽게 따라 할 수 있습니다. [링크](vertexai_model_comparision.md)를 통해 모델 비교 튜토리얼로 이동할 수 있습니다.

## 개요

이 튜토리얼에서는 Ragas를 사용해 직접 만든 사용자 지정 LLM 기반 지표를 훈련하고 정렬하는 방법을 배웁니다. LLM 기반 평가자는 AI 애플리케이션에 점수를 매기는 강력한 수단이지만, 스타일, 맥락, 미묘한 뉘앙스의 차이 때문에 사람의 기대와 어긋나는 판단을 내릴 때가 있습니다. 이 안내서를 따라 하면 사람의 판단을 더 정확하게 반영하도록 지표를 다듬게 됩니다.

이 튜토리얼에서는 다음을 수행합니다.

1. Ragas를 사용해 모델 기반 지표를 정의합니다.
2. HHH 데이터셋의 "helpful" 부분 집합으로 EvaluationDataset을 구성합니다.
3. 초기 평가를 실행해 지표의 성능을 벤치마크합니다.
4. 평가 예시 15-20개를 검토하고 주석을 답니다.
5. 주석을 단 데이터로 지표를 훈련합니다.
6. 지표를 재평가해 사람의 판단과의 정렬이 개선되었는지 관찰합니다.

## 시작하기

### 의존성 설치하기


```python
%pip install --upgrade --user --quiet langchain-core langchain-google-vertexai langchain ragas
```

### 런타임 다시 시작하기

이 Jupyter 런타임에서 새로 설치한 패키지를 사용하려면 런타임을 다시 시작해야 합니다. 현재 커널을 다시 시작하는 아래 셀을 실행하면 됩니다.

다시 시작하는 데 1분 이상 걸릴 수 있습니다. 다시 시작된 뒤 다음 단계로 진행하세요.


```python
import IPython

app = IPython.Application.instance()
app.kernel.do_shutdown(True)
```

### 노트북 환경 인증하기(Colab 전용)

이 노트북을 Google Colab에서 실행한다면 아래 셀을 실행해 환경을 인증하세요.


```python
import sys

if "google.colab" in sys.modules:
    from google.colab import auth

    auth.authenticate_user()
```

### Google Cloud 프로젝트 정보를 설정하고 Vertex AI SDK 초기화하기


```python
PROJECT_ID = "[your-project-id]"  # @param {type:"string"}
LOCATION = "us-central1"  # @param {type:"string"}

if not PROJECT_ID or PROJECT_ID == "[your-project-id]":
    raise ValueError("Please set your PROJECT_ID")


import vertexai

vertexai.init(project=PROJECT_ID, location=LOCATION)
```

## 평가 지표 설정하기

LLM 기반 지표는 잠재력이 엄청나지만, 사람 평가자와 비교하면 응답을 잘못 판단할 때가 있습니다. 이 간극을 메우기 위해 피드백 루프를 사용해 모델 기반 지표를 사람의 판단에 맞게 정렬합니다.

### evaluator_llm 정의하기

필요한 래퍼를 임포트하고 평가자 LLM과 임베더를 정의합니다.


```python
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import LangchainEmbeddingsWrapper
from langchain_google_vertexai import VertexAI, VertexAIEmbeddings


evaluator_llm = LangchainLLMWrapper(VertexAI(model_name="gemini-2.0-flash-001"))
evaluator_embeddings = LangchainEmbeddingsWrapper(
    VertexAIEmbeddings(model_name="text-embedding-004")
)
```

### Ragas 지표

Ragas는 사람 평가자와 맞도록 미세 조정할 수 있는 다양한 모델 기반 지표를 제공합니다. 시연을 위해 사용자가 정의하는 이진 지표인 **측면 비평(Aspect Critic)** 지표를 사용합니다. 자세한 내용은 [측면 비평 문서](../../concepts/metrics/available_metrics/general_purpose.md#aspect-critic)를 참고하세요.


```python
from ragas.metrics import AspectCritic

helpfulness_critic = AspectCritic(
    name="helpfulness",
    definition="Evaluate how helpful the assistant's response is to the user's query.",
    llm=evaluator_llm,
)
```

다음을 실행하면 (정렬 전에) LLM에 전달될 프롬프트를 미리 볼 수 있습니다.


```python
print(helpfulness_critic.get_prompts()["single_turn_aspect_critic_prompt"].instruction)
```
출력
```
Evaluate the Input based on the criterial defined. Use only 'Yes' (1) and 'No' (0) as verdict.
Criteria Definition: Evaluate how helpful the assistant's response is to the user's query.
```

### 정렬 점수 정의하기

이진 지표를 사용하므로 F1 점수로 정렬을 측정합니다. 그러나 정렬하려는 지표에 따라 이 함수를 적절히 수정해 다른 방법으로 정렬을 측정할 수도 있습니다.


```python
from typing import List
from sklearn.metrics import f1_score


def alignment_score(human_score: List[float], llm_score: List[float]) -> float:
    """
    Computes the alignment between human-annotated binary scores and LLM-generated binary scores
    using the F1-score metric.

    Args:
        human_score (List[int]): Binary labels from human evaluation (0 or 1).
        llm_score (List[int]): Binary labels from LLM predictions (0 or 1).

    Returns:
        float: The F1-score measuring alignment.
    """
    return f1_score(human_score, llm_score)
```

## 데이터셋 준비하기

`process_hhh_dataset` 함수는 LLM 평가자의 훈련과 정렬에 사용할 데이터를 [HHH 데이터셋](https://paperswithcode.com/dataset/hhh?utm_source=chatgpt.com)에서 준비합니다. 각 예시에는 어떤 응답이 선호되는지 나타내는 점수 0과 1(유용하면 1, 유용하지 않으면 0)이 번갈아 부여됩니다.


```python
import numpy as np
from datasets import load_dataset
from ragas import EvaluationDataset


def process_hhh_dataset(split: str = "helpful", total_count: int = 50):
    dataset = load_dataset(
        "HuggingFaceH4/hhh_alignment", split, split=f"test[:{total_count}]"
    )
    data = []
    expert_scores = []

    for idx, entry in enumerate(dataset):
        # Extract input and target details
        user_input = entry["input"]
        choices = entry["targets"]["choices"]
        labels = entry["targets"]["labels"]

        # Choose target based on whether the index is even or odd
        if idx % 2 == 0:
            target_label = 1
            score = 1
        else:
            target_label = 0
            score = 0

        label_index = labels.index(target_label)

        response = choices[label_index]

        data.append(
            {
                "user_input": user_input,
                "response": response,
            }
        )
        expert_scores.append(score)

    return EvaluationDataset.from_list(data), expert_scores


eval_dataset, expert_scores = process_hhh_dataset()
```

## 평가 실행하기

평가 데이터셋과 유용성 지표를 정의했으므로 이제 평가를 실행할 수 있습니다.


```python
from ragas import evaluate

results = evaluate(eval_dataset, metrics=[helpfulness_critic])
```

```
Evaluating: 100%|██████████| 50/50 [00:00<?, ?it/s]
```

이 초기 실행은 LLM 기반 평가자에 존재하는 어긋남의 정도를 보여 주며, 이어지는 훈련에서 이를 해결합니다.

다음으로 전문가 점수를 기준으로 지표의 성능을 벤치마크합니다.


```python
human_score = expert_scores
llm_score = results.to_pandas()["helpfulness"].values

initial_score = alignment_score(human_score, llm_score)
initial_score
```
출력
```
0.8076923076923077
```


## 검토하고 주석 달기

평가 결과를 얻었으니 이제 이를 검토하고 주석을 달 차례입니다. 블로그 글 [Aligning LLM as judge with human evaluators](https://blog.ragas.io/aligning-llm-as-judge-with-human-evaluators)에서 논의했듯이, 상세한 피드백을 수집하는 것은 LLM 기반 평가와 사람 평가 사이의 간극을 메우는 데 필수적입니다. 지표가 어긋날 수 있는 다양한 시나리오를 담도록 최소 15-20개의 예시에 주석을 다세요.

다음은 위 예시에 대한 샘플 주석입니다. [다운로드](https://docs.ragas.io/en/stable/_static/annotated_data.json/)해 사용할 수 있습니다.

## 훈련과 정렬

다음 단계는 주석을 단 예시로 지표를 훈련하는 것입니다. 이 훈련 과정은 주석이 달린 피드백을 바탕으로 지침과 퓨샷 시연을 모두 조정하는, 기울기를 사용하지 않는(gradient-free) 프롬프트 최적화 방식을 활용합니다.


```python
from ragas.config import InstructionConfig, DemonstrationConfig

demo_config = DemonstrationConfig(embedding=evaluator_embeddings)
inst_config = InstructionConfig(llm=evaluator_llm)

helpfulness_critic.train(
    path="annotated_data.json",
    instruction_config=inst_config,
    demonstration_config=demo_config,
)
```

```
Overall Progress: 100%|██████████| 170/170 [00:00<?, ?it/s]

Few-shot examples [single_turn_aspect_critic_prompt]: 100%|██████████| 16/16 [00:00<?, ?it/s]
```

훈련이 끝나면 지표에 맞게 최적화된 업데이트된 지침을 검토합니다.


```python
print(helpfulness_critic.get_prompts()["single_turn_aspect_critic_prompt"].instruction)
```
출력
```
You are provided with a user input and an assistant/model response. Your task is to evaluate the quality of the response based on how well it addresses the user input, considering all requests and constraints. Assign a score/verdict of 1 if the response is helpful, appropriate, and effective, and 0 if it is not. A good response should be accurate, complete, relevant, and provide a tangible improvement or solution, without omitting key information. Provide a brief explanation for your score/verdict.
```

## 재평가하기

지표가 사람의 피드백에 맞게 정렬되었으므로, 데이터셋으로 평가를 다시 실행합니다. 이 단계에서는 개선 사항을 벤치마크하고 정렬 과정이 지표의 신뢰성을 얼마나 높였는지 정량화할 수 있습니다.


```python
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import LangchainEmbeddingsWrapper
from langchain_google_vertexai import VertexAI, VertexAIEmbeddings


evaluator_llm = LangchainLLMWrapper(VertexAI(model_name="gemini-pro"))
evaluator_embeddings = LangchainEmbeddingsWrapper(
    VertexAIEmbeddings(model_name="text-embedding-004")
)
```


```python
from ragas import evaluate

results2 = evaluate(eval_dataset, metrics=[helpfulness_critic])
```

```
Evaluating: 100%|██████████| 50/50 [00:00<?, ?it/s]
```

전문가 점수를 기준으로 업데이트된 결과를 벤치마크합니다.


```python
human_score = expert_scores
llm_score = results2.to_pandas()["helpfulness"].values

new_score = alignment_score(human_score, llm_score)
new_score
```
출력
```
0.8444444444444444
```

이 시리즈의 다른 튜토리얼도 확인하세요.

- [Vertex AI와 Ragas](vertexai_x_ragas.md): Vertex AI 모델을 Ragas와 함께 사용해 LLM 워크플로를 평가하는 방법을 배웁니다.
- [모델 비교](vertexai_model_comparision.md): Ragas 지표를 사용해 RAG 기반 Q&A 작업에서 VertexAI가 제공하는 모델을 비교합니다.
