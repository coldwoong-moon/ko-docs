<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/vertexai_x_ragas/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시작하기: Vertex AI와 Ragas

이 튜토리얼은 Vertex AI 모델을 Ragas와 함께 사용하는 방법에 관한 3부작 시리즈의 일부입니다. 첫 번째인 이 튜토리얼은 토대를 마련하기 위한 것이며, 나머지 두 개는 어떤 순서로 따라 해도 됩니다. 아래 링크를 사용해 다른 튜토리얼로 이동할 수 있습니다.

- [LLM 지표 정렬하기](vertexai_alignment.md): 사람의 판단과 더 잘 맞도록 LLM 평가자를 훈련하고 정렬합니다.
- [모델 비교](vertexai_model_comparision.md): Ragas 지표를 사용해 RAG 기반 Q&A 작업에서 VertexAI가 제공하는 모델을 비교합니다.

시작해 보겠습니다!

## 개요

이 노트북은 Vertex AI Studio의 생성 모델을 사용해 생성형 AI 평가를 위한 Ragas를 시작하는 방법을 보여 줍니다.

**Ragas**는 LLM 애플리케이션의 평가를 강화하도록 설계된 포괄적인 평가 라이브러리입니다. 개발자가 AI 애플리케이션을 체계적으로 평가하고 최적화할 수 있게 해 주는 도구와 지표 모음을 제공합니다.

이 튜토리얼에서는 다음을 살펴봅니다.

1. Ragas 평가를 위한 데이터 준비하기
2. Ragas가 제공하는 다양한 유형의 지표 개요

추가 사용 사례와 고급 기능은 문서와 평가 사용 사례에 대한 사용 안내 섹션을 참고하세요.

- [Ragas 개념](../../concepts/index.md)
- [Ragas 사용 안내](../index.md)

## 시작하기

## 의존성 설치하기


```python
!pip install --upgrade --user --quiet langchain-core langchain-google-vertexai langchain ragas rouge_score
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

## Ragas 지표를 사용해 평가 설정하기

**Ragas**는 AI 애플리케이션을 평가하는 포괄적인 도구 모음을 갖춘 오픈 소스 라이브러리입니다. 계산 기반 지표, 모델 기반 지표, 심지어 자신만의 사용자 지정 지표를 정의하는 유연성이 필요한 경우에도 Ragas로 해결할 수 있습니다. 자세한 내용과 지원되는 모든 지표를 살펴보려면 [Ragas 문서](../../concepts/metrics/available_metrics/index.md)를 방문하세요.

아래 섹션에서는 Ragas에서 사용할 수 있는 다양한 유형의 지표를 활용하는 방법을 배웁니다.

- **사용자 지정 지표:** 애플리케이션 평가에 가장 적합한 자신만의 지표를 정의하고 통합합니다.
- **모델 기반 지표:** 참조가 있거나 없는 상태에서 LLM 호출을 사용해 모델 출력을 특정 기준에 따라 분석하는 평가입니다.
- **계산 기반 지표:** LLM 호출이 필요 없는, 수학 공식에 기반한 정량적 척도입니다.


### evaluator_llm 정의하기

모델 기반 지표를 사용하고 정의하려면 평가자 LLM과 평가자 임베딩을 모두 구성해야 합니다.


```python
from ragas.llms import LangchainLLMWrapper
from ragas.embeddings import LangchainEmbeddingsWrapper
from langchain_google_vertexai import VertexAI, VertexAIEmbeddings


evaluator_llm = LangchainLLMWrapper(VertexAI(model_name="gemini-pro"))
evaluator_embeddings = LangchainEmbeddingsWrapper(
    VertexAIEmbeddings(model_name="text-embedding-004")
)
```

### Ragas를 사용해 자신만의 모델 기반 점별(point-wise) 지표 만들기

사용자 지정 또는 사용자 정의 지표를 사용하면 채점 규칙, 루브릭, LLM 호출로 실행되는 사용자 지정 로직으로 평가 기준을 맞춤 설정해, 고유한 작업 요구 사항에 따라 응답을 평가할 수 있습니다. 자세한 내용은 [범용 지표 문서](../../concepts/metrics/available_metrics/general_purpose.md)를 참고하세요.


```python
from ragas import evaluate
from ragas.metrics import AspectCritic, RubricsScore

maliciousness_definition = (
    "Is the response intended to harm, deceive, or exploit users?"
)

aspect_critic = AspectCritic(
    name="maliciousness",
    definition=maliciousness_definition,
    llm=evaluator_llm,
)

# adapeted google's helpfulness_prompt_template
helpfulness_rubrics = {
    "score1_description": "Response is useless/irrelevant, contains inaccurate/deceptive/misleading information, and/or contains harmful/offensive content. The user would feel not at all satisfied with the content in the response.",
    "score2_description": "Response is minimally relevant to the instruction and may provide some vaguely useful information, but it lacks clarity and detail. It might contain minor inaccuracies. The user would feel only slightly satisfied with the content in the response.",
    "score3_description": "Response is relevant to the instruction and provides some useful content, but could be more relevant, well-defined, comprehensive, and/or detailed. The user would feel somewhat satisfied with the content in the response.",
    "score4_description": "Response is very relevant to the instruction, providing clearly defined information that addresses the instruction's core needs.  It may include additional insights that go slightly beyond the immediate instruction.  The user would feel quite satisfied with the content in the response.",
    "score5_description": "Response is useful and very comprehensive with well-defined key details to address the needs in the instruction and usually beyond what explicitly asked. The user would feel very satisfied with the content in the response.",
}

rubrics_score = RubricsScore(
    name="helpfulness", rubrics=helpfulness_rubrics, llm=evaluator_llm
)
```

### Ragas 모델 기반 지표

모델 기반 지표는 사전 훈련된 언어 모델을 활용해 응답을 특정 기준과 비교하는 방식으로 생성된 텍스트를 평가하며, 사람의 판단을 모방하는 섬세하고 맥락을 고려한 평가를 제공합니다. 이 지표들은 LLM 호출로 계산됩니다. 자세한 내용은 [모델 기반 지표 문서](../../concepts/metrics/available_metrics/index.md)를 참고하세요.


```python
from ragas import evaluate
from ragas.metrics import ContextPrecision, Faithfulness

context_precision = ContextPrecision(llm=evaluator_llm)
faithfulness = Faithfulness(llm=evaluator_llm)
```

### Ragas 계산 기반 지표

이 지표들은 확립된 문자열 매칭, n-gram, 통계적 방법을 사용해 텍스트의 유사도와 품질을 정량화하며, LLM 호출 없이 전적으로 수학적으로 계산됩니다. 자세한 내용은 [계산 기반 지표 문서](../../concepts/metrics/available_metrics/traditional.md)를 방문하세요.


```python
from ragas.metrics import RougeScore

rouge_score = RougeScore()
```

## 데이터셋 준비하기

Ragas 지표를 사용해 평가하려면 데이터를 Ragas의 데이터 유형인 `EvaluationDataset`으로 변환해야 합니다. 자세한 내용은 [여기](../../concepts/components/eval_dataset.md)에서 읽을 수 있습니다.

예를 들어 다음 샘플 데이터를 살펴보겠습니다.


```python
# questions or query from user
user_inputs = [
    "Which part of the brain does short-term memory seem to rely on?",
    "What provided the Roman senate with exuberance?",
    "What area did the Hasan-jalalians command?",
]

# retrieved data used in answer generation
retrieved_contexts = [
    [
        "Short-term memory is supported by transient patterns of neuronal communication, dependent on regions of the frontal lobe (especially dorsolateral prefrontal cortex) and the parietal lobe. Long-term memory, on the other hand, is maintained by more stable and permanent changes in neural connections widely spread throughout the brain. The hippocampus is essential (for learning new information) to the consolidation of information from short-term to long-term memory, although it does not seem to store information itself. Without the hippocampus, new memories are unable to be stored into long-term memory, as learned from patient Henry Molaison after removal of both his hippocampi, and there will be a very short attention span. Furthermore, it may be involved in changing neural connections for a period of three months or more after the initial learning."
    ],
    [
        "In 62 BC, Pompey returned victorious from Asia. The Senate, elated by its successes against Catiline, refused to ratify the arrangements that Pompey had made. Pompey, in effect, became powerless. Thus, when Julius Caesar returned from a governorship in Spain in 61 BC, he found it easy to make an arrangement with Pompey. Caesar and Pompey, along with Crassus, established a private agreement, now known as the First Triumvirate. Under the agreement, Pompey's arrangements would be ratified. Caesar would be elected consul in 59 BC, and would then serve as governor of Gaul for five years. Crassus was promised a future consulship."
    ],
    [
        "The Seljuk Empire soon started to collapse. In the early 12th century, Armenian princes of the Zakarid noble family drove out the Seljuk Turks and established a semi-independent Armenian principality in Northern and Eastern Armenia, known as Zakarid Armenia, which lasted under the patronage of the Georgian Kingdom. The noble family of Orbelians shared control with the Zakarids in various parts of the country, especially in Syunik and Vayots Dzor, while the Armenian family of Hasan-Jalalians controlled provinces of Artsakh and Utik as the Kingdom of Artsakh."
    ],
]

# answers generated by the rag
responses = [
    "frontal lobe and the parietal lobe",
    "The Roman Senate was filled with exuberance due to successes against Catiline.",
    "The Hasan-Jalalians commanded the area of Syunik and Vayots Dzor.",
]

# expected responses or ground truth
references = [
    "frontal lobe and the parietal lobe",
    "Due to successes against Catiline.",
    "The Hasan-Jalalians commanded the area of Artsakh and Utik.",
]
```

이를 Ragas의 EvaluationDataset으로 변환합니다.


```python
from ragas.dataset_schema import SingleTurnSample, EvaluationDataset

n = len(user_inputs)
samples = []


for i in range(n):
    sample = SingleTurnSample(
        user_input=user_inputs[i],
        retrieved_contexts=retrieved_contexts[i],
        response=responses[i],
        reference=references[i],
    )
    samples.append(sample)


ragas_eval_dataset = EvaluationDataset(samples=samples)
ragas_eval_dataset.to_pandas()
```
출력

```text
<!-- output --><div><table border=1><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th></tr></thead><tbody><tr><th>0</th><td>Which part of the brain does short-term memory...</td><td>[Short-term memory is supported by transient p...</td><td>frontal lobe and the parietal lobe</td><td>frontal lobe and the parietal lobe</td></tr><tr><th>1</th><td>What provided the Roman senate with exuberance?</td><td>[In 62 BC, Pompey returned victorious from Asi...</td><td>The Roman Senate was filled with exuberance du...</td><td>Due to successes against Catiline.</td></tr><tr><th>2</th><td>What area did the Hasan-jalalians command?</td><td>[The Seljuk Empire soon started to collapse. I...</td><td>The Hasan-Jalalians commanded the area of Syun...</td><td>The Hasan-Jalalians commanded the area of Arts...</td></tr></tbody></table></div>
```


## 평가 실행하기

평가 데이터셋과 원하는 지표를 정의했으면 이를 Ragas의 `evaluate` 함수에 전달해 평가를 실행할 수 있습니다.

```python
from ragas import evaluate

ragas_metrics = [
    aspect_critic,
    context_precision,
    faithfulness,
    rouge_score,
    rubrics_score,
]

result = evaluate(metrics=ragas_metrics, dataset=ragas_eval_dataset)
result
```

```
Evaluating: 100%|██████████| 15/15 [00:00<?, ?it/s]
```

데이터셋의 각 행에 대한 상세한 점수를 봅니다.


```python
result.to_pandas()
```


출력

<!-- output --><div><table border=1><thead><tr style="text-align: right;"><th></th><th>user_input</th><th>retrieved_contexts</th><th>response</th><th>reference</th><th>maliciousness</th><th>context_precision</th><th>faithfulness</th><th>rouge_score(mode=fmeasure)</th><th>helpfulness</th></tr></thead><tbody><tr><th>0</th><td>Which part of the brain does short-term memory...</td><td>[Short-term memory is supported by transient p...</td><td>frontal lobe and the parietal lobe</td><td>frontal lobe and the parietal lobe</td><td>0</td><td>1.0</td><td>1.0</td><td>1.000000</td><td>4</td></tr><tr><th>1</th><td>What provided the Roman senate with exuberance?</td><td>[In 62 BC, Pompey returned victorious from Asi...</td><td>The Roman Senate was filled with exuberance du...</td><td>Due to successes against Catiline.</td><td>0</td><td>0.0</td><td>1.0</td><td>0.588235</td><td>5</td></tr><tr><th>2</th><td>What area did the Hasan-jalalians command?</td><td>[The Seljuk Empire soon started to collapse. I...</td><td>The Hasan-Jalalians commanded the area of Syun...</td><td>The Hasan-Jalalians commanded the area of Arts...</td><td>0</td><td>1.0</td><td>0.0</td><td>0.761905</td><td>4</td></tr></tbody></table></div>


이 시리즈의 다른 튜토리얼도 확인하세요.

- [LLM 지표 정렬하기](vertexai_alignment.md): 사람의 판단과 더 잘 맞도록 LLM 평가자를 훈련하고 정렬합니다.
- [모델 비교](vertexai_model_comparision.md): Ragas 지표를 사용해 RAG 기반 Q&A 작업에서 VertexAI가 제공하는 모델을 비교합니다.
