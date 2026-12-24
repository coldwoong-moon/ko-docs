<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/nvidia_metrics/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Nvidia 지표

## 답변 정확도(Answer Accuracy)

**답변 정확도**는 주어진 질문에 대한 모델의 응답과 참조 정답 사이의 일치도를 측정합니다. 이는 각각 평점(0, 2, 4)을 반환하는 서로 다른 두 개의 "심사자로서의 LLM(LLM-as-a-Judge)" 프롬프트로 수행됩니다. 이 지표는 평점을 [0,1] 척도로 변환한 다음 심사자들의 두 점수를 평균합니다. 점수가 높을수록 모델의 답변이 참조와 밀접하게 일치합니다.

- **0** → **응답**이 부정확하거나 **참조**와 같은 질문을 다루지 않습니다.
- **2** → **응답**이 **참조**와 부분적으로 일치합니다.
- **4** → **응답**이 **참조**와 정확히 일치합니다.


### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import AnswerAccuracy

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = AnswerAccuracy(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="When was Einstein born?",
    response="Albert Einstein was born in 1879.",
    reference="Albert Einstein was born in 1879.",
)
print(f"Answer Accuracy Score: {result.value}")
```

출력:

```
Answer Accuracy Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="When was Einstein born?",
        response="Albert Einstein was born in 1879.",
        reference="Albert Einstein was born in 1879.",
    )
    ```

### 계산 방법

**1단계:** LLM이 견고성을 보장하기 위해 서로 다른 두 템플릿으로 평점을 생성합니다.

- **템플릿 1:** LLM이 **응답**을 **참조**와 비교하고 **0, 2, 4** 척도로 평점을 매깁니다.
- **템플릿 2:** LLM이 같은 질문을 다시 평가하지만, 이번에는 **응답**과 **참조**의 역할을 바꿉니다.

이 이중 관점 접근 방식은 답변의 정확도를 공정하게 평가하도록 보장합니다.

**2단계:** 두 평점이 모두 유효하면 최종 점수는 score1과 score2의 평균이고, 그렇지 않으면 유효한 쪽을 사용합니다.

**계산 예:**

- **사용자 입력:** "When was Einstein born?"
- **응답:** "Albert Einstein was born in 1879."
- **참조:** "Albert Einstein was born in 1879."

두 템플릿이 모두 (정확한 일치를 나타내는) **4** 평점을 반환했다고 가정하면 변환은 다음과 같습니다.

- 평점 **4**는 [0,1] 척도에서 **1**에 해당합니다.
- 두 점수의 평균: (1 + 1) / 2 = **1**.

따라서 최종 **답변 정확도** 점수는 **1**입니다.

### 비슷한 Ragas 지표

1. [답변 정확성(Answer Correctness)](answer_correctness.md): 의미적 유사도와 사실적 유사도를 모두 고려해, 정답과 비교한 생성된 답변의 정확도를 측정하는 지표입니다.

2. [루브릭 점수(Rubric Score)](general_purpose.md#rubrics-based-criteria-scoring): 루브릭 기반 기준 채점 지표는 사용자가 정의한 루브릭을 바탕으로 평가할 수 있게 해 주며, 각 루브릭은 구체적인 채점 기준을 제시합니다. LLM은 이 사용자 지정 설명에 따라 응답을 평가하므로 일관되고 객관적인 평가 과정이 보장됩니다.

### 지표 비교

#### 답변 정확성과 답변 정확도 비교

- **LLM 호출:** 답변 정확성은 LLM 호출이 세 번 필요하지만(응답과 참조를 독립적인 진술로 분해하는 데 두 번, 이를 분류하는 데 한 번), 답변 정확도는 독립적인 LLM 판정 두 번을 사용합니다.
- **토큰 사용량:** 답변 정확성은 세부적인 분해와 분류 과정 때문에 토큰을 훨씬 더 많이 소비합니다.
- **설명 가능성:** 답변 정확성은 사실 정확성과 의미 유사도에 대한 자세한 통찰을 제공해 설명 가능성이 높은 반면, 답변 정확도는 단순한 원시 점수를 제공합니다.
- **견고한 평가:** 답변 정확도는 이중 LLM 평가로 일관성을 보장하고, 답변 정확성은 응답의 품질을 깊이 평가해 전체적인 관점을 제공합니다.

#### 답변 정확도와 루브릭 점수 비교

- **LLM 호출**: 답변 정확도는 두 번(LLM 심사자당 한 번) 호출하지만, 루브릭 점수는 한 번만 필요합니다.
- **토큰 사용량**: 답변 정확도는 점수만 출력하므로 최소한인 반면, 루브릭 점수는 추론을 생성하므로 토큰 소비가 늘어납니다.
- **설명 가능성**: 답변 정확도는 근거 없이 원시 점수를 제공하지만, 루브릭 점수는 판정과 함께 추론을 제공합니다.
- **효율성**: 답변 정확도는 가볍고 더 작은 모델에서도 매우 잘 동작합니다.

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import AnswerAccuracy

sample = SingleTurnSample(
    user_input="When was Einstein born?",
    response="Albert Einstein was born in 1879.",
    reference="Albert Einstein was born in 1879.",
)

scorer = AnswerAccuracy(
    llm=evaluator_llm
)  # evaluator_llm wrapped with ragas LLM Wrapper
score = await scorer.single_turn_ascore(sample)
print(score)
```

출력:

```
1.0
```

## 컨텍스트 관련성(Context Relevance)

**컨텍스트 관련성**은 **retrieved_contexts**(청크 또는 구절)가 **user_input**과 관련 있는지 평가합니다. 이는 각각 **0, 1, 2** 척도로 관련성을 평가하는 독립적인 "심사자로서의 LLM" 프롬프트 호출 두 번으로 수행됩니다. 그런 다음 평점을 [0,1] 척도로 변환하고 평균해 최종 점수를 만듭니다. 점수가 높을수록 컨텍스트가 사용자의 쿼리와 더 밀접하게 맞습니다.

- **0** → 검색된 컨텍스트가 사용자의 쿼리와 전혀 관련이 없습니다.
- **1** → 컨텍스트가 부분적으로 관련 있습니다.
- **2** → 컨텍스트가 완전히 관련 있습니다.

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ContextRelevance

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ContextRelevance(llm=llm)

# Evaluate
result = await scorer.ascore(
    user_input="When and Where Albert Einstein was born?",
    retrieved_contexts=[
        "Albert Einstein was born March 14, 1879.",
        "Albert Einstein was born at Ulm, in Württemberg, Germany.",
    ],
)
print(f"Context Relevance Score: {result.value}")
```

출력:

```
Context Relevance Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        user_input="When and Where Albert Einstein was born?", retrieved_contexts=[...]
    )
    ```

### 구현 참고 사항

**원 논문과의 차이점:** 원래 Ragas 논문은 문장 수준 추출을 사용해 컨텍스트 관련성을 정의하지만(CR = 관련 문장 수 / 전체 문장 수), 현재 구현은 더 견고한 이산 판정 방식을 사용합니다. 각 LLM에 전반적인 컨텍스트 관련성을 0-2 척도로 평가하도록 요청하며, 이 방식이 더 효율적이고 문장 경계 오류에 덜 취약합니다. 이는 핵심 평가 목표를 유지하면서 신뢰성을 높이고 계산 오버헤드를 줄이기 위한 의도적인 설계 결정이었습니다.

### 계산 방법

**1단계:** 사용자의 쿼리에 대한 검색된 컨텍스트의 관련성을 평가하도록 서로 다른 두 템플릿(template_relevance1과 template_relevance2)으로 LLM에 프롬프트를 보냅니다. 각 프롬프트는 관련성 평점 **0**, **1**, **2** 중 하나를 반환합니다. 독립적인 평가 두 번을 사용하면 견고성이 생기고 개별 LLM의 편향을 완화하는 데 도움이 됩니다.

**2단계:** 각 평점을 2로 나누어 [0,1] 척도로 정규화합니다. 두 평점이 모두 유효하면 최종 점수는 정규화된 값의 평균이고, 하나만 유효하면 그 점수를 사용합니다.

**계산 예:**

- **사용자 입력:** "When and Where Albert Einstein was born?"
- **검색된 컨텍스트:**
  - "Albert Einstein was born March 14, 1879."
  - "Albert Einstein was born at Ulm, in Württemberg, Germany."

이 예제에서 검색된 두 컨텍스트는 Albert Einstein의 생년월일과 출생지를 모두 제공해 사용자의 쿼리를 함께 완전히 다룹니다. 따라서 두 프롬프트 모두 결합된 컨텍스트를 **2**(완전히 관련 있음)로 평가하게 됩니다. 각 점수를 정규화하면 **1.0**(2/2)이 되고, 두 결과를 평균하면 최종 컨텍스트 관련성 점수는 **1**로 유지됩니다.

### 비슷한 Ragas 지표

1. [컨텍스트 정밀도(Context Precision)](context_precision.md): 검색된 컨텍스트 중 사용자의 쿼리에 답하는 데 관련 있는 컨텍스트의 비율을 측정합니다. 검색된 모든 청크에 걸친 precision@k의 평균으로 계산하며, 검색 시스템이 관련 정보의 순위를 얼마나 정확하게 매기는지 나타냅니다.

2. [컨텍스트 재현율(Context Recall)](context_recall.md): 관련 정보가 어느 정도 성공적으로 검색되었는지 정량화합니다. 참조의 전체 관련 주장 수에 대한 검색 결과에서 발견된 관련 주장(또는 컨텍스트) 수의 비율로 계산하며, 중요한 정보를 놓치지 않도록 보장합니다.

3. [루브릭 점수(Rubric Score)](general_purpose.md#rubrics-based-criteria-scoring): 루브릭 기반 기준 채점 지표는 채점 기준을 사용자 지정할 수 있는 사용자 정의 루브릭을 바탕으로 응답을 평가해 일관되고 객관적인 평가를 보장합니다. 채점 척도는 사용자의 필요에 맞게 유연하게 조정할 수 있습니다.

#### 컨텍스트 정밀도 및 컨텍스트 재현율과 컨텍스트 관련성 비교

- **LLM 호출:** 컨텍스트 정밀도와 컨텍스트 재현율은 각각 LLM 호출이 한 번 필요합니다. 하나는 참조를 얻는 데 컨텍스트가 유용한지 확인하고(판정 "1" 또는 "0"), 다른 하나는 각 답변 문장의 출처를 컨텍스트로 볼 수 있는지 분류합니다(이진 'Yes' (1) 또는 'No' (0)). 반면 컨텍스트 관련성은 견고성을 높이기 위해 LLM 호출을 두 번 사용합니다.
- **토큰 사용량:** 컨텍스트 정밀도와 컨텍스트 재현율은 토큰을 훨씬 더 많이 소비하지만, 컨텍스트 관련성은 토큰 효율이 더 높습니다.
- **설명 가능성:** 컨텍스트 정밀도와 컨텍스트 재현율은 자세한 추론으로 높은 설명 가능성을 제공하지만, 컨텍스트 관련성은 설명 없이 원시 점수를 제공합니다.
- **견고한 평가:** 컨텍스트 관련성은 이중 LLM 판정으로, 단일 호출 방식인 컨텍스트 정밀도와 컨텍스트 재현율보다 더 견고한 평가를 제공합니다.

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import ContextRelevance

sample = SingleTurnSample(
    user_input="When and Where Albert Einstein was born?",
    retrieved_contexts=[
        "Albert Einstein was born March 14, 1879.",
        "Albert Einstein was born at Ulm, in Württemberg, Germany.",
    ],
)

scorer = ContextRelevance(llm=evaluator_llm)
score = await scorer.single_turn_ascore(sample)
print(score)
```

출력:

```
1.0
```

## 응답 근거성(Response Groundedness)

**응답 근거성**은 응답이 검색된 컨텍스트로 얼마나 잘 뒷받침되는지, 즉 얼마나 "근거하고 있는지"를 측정합니다. 응답의 각 주장을 제공된 컨텍스트에서 전체적으로든 부분적으로든 찾을 수 있는지 평가합니다.

- **0** → 응답이 컨텍스트에 전혀 근거하지 **않습니다**.
- **1** → 응답이 부분적으로 근거합니다.
- **2** → 응답이 완전히 근거합니다(모든 진술을 검색된 컨텍스트에서 찾거나 추론할 수 있습니다).

### 예제

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import ResponseGroundedness

# Setup LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create metric
scorer = ResponseGroundedness(llm=llm)

# Evaluate
result = await scorer.ascore(
    response="Albert Einstein was born in 1879.",
    retrieved_contexts=[
        "Albert Einstein was born March 14, 1879.",
        "Albert Einstein was born at Ulm, in Württemberg, Germany.",
    ],
)
print(f"Response Groundedness Score: {result.value}")
```

출력:

```
Response Groundedness Score: 1.0
```

!!! note "동기 사용법"
    동기 코드를 선호한다면 `.ascore()` 대신 `.score()` 메서드를 사용할 수 있습니다.
    
    ```python
    result = scorer.score(
        response="Albert Einstein was born in 1879.", retrieved_contexts=[...]
    )
    ```

### 계산 방법

**1단계:** 검색된 컨텍스트에 대한 응답의 근거를 평가하도록 서로 다른 두 템플릿으로 LLM에 프롬프트를 보냅니다. 각 프롬프트는 근거 평점 **0**, **1**, **2** 중 하나를 반환합니다.

**2단계:** 각 평점을 2로 나누어 [0,1] 척도로 정규화합니다(즉, 0은 0.0, 1은 0.5, 2는 1.0이 됩니다). 두 평점이 모두 유효하면 최종 점수는 정규화된 값의 평균으로 계산하고, 하나만 유효하면 그 점수를 사용합니다.

**계산 예:**

- **응답:** "Albert Einstein was born in 1879."
- **검색된 컨텍스트:**
  - "Albert Einstein was born March 14, 1879."
  - "Albert Einstein was born at Ulm, in Württemberg, Germany."

이 예제에서 검색된 컨텍스트는 Albert Einstein의 생년월일과 출생지를 모두 제공합니다. 응답의 주장이 컨텍스트로 뒷받침되므로(날짜는 부분적으로만 제공되었지만), 두 프롬프트 모두 근거를 **2**(완전히 근거함)로 평가할 가능성이 높습니다. 점수 2를 정규화하면 **1.0**(2/2)이 되고, 정규화된 두 평점을 평균하면 최종 응답 근거성 점수는 **1**로 유지됩니다.

### 비슷한 Ragas 지표

1. [충실성(Faithfulness)](faithfulness.md): 응답이 검색된 컨텍스트와 사실적으로 얼마나 일관되는지 측정하는 지표로, 응답의 모든 주장이 제공된 정보로 뒷받침되도록 보장합니다. 충실성 점수의 범위는 0에서 1 사이이며, 점수가 높을수록 일관성이 높습니다.

2. [루브릭 점수(Rubric Score)](general_purpose.md#rubrics-based-criteria-scoring): 사용자가 정의한 기준을 바탕으로 응답을 평가하는 범용 지표로, 루브릭을 요구 사항에 맞추면 답변 정확도, 컨텍스트 관련성, 응답 근거성을 평가하도록 조정할 수 있습니다.

### 지표 비교

#### 충실성과 응답 근거성 비교

- **LLM 호출:** 충실성은 주장의 세부 분해와 판정을 위해 호출이 두 번 필요하고, 응답 근거성은 독립적인 LLM 판정 두 번을 사용합니다.
- **토큰 사용량:** 충실성은 토큰을 더 많이 소비하는 반면, 응답 근거성은 토큰 효율이 더 높습니다.
- **설명 가능성:** 충실성은 각 주장에 대해 투명한 추론을 제공하지만, 응답 근거성은 원시 점수를 제공합니다.
- **견고한 평가:** 충실성은 포괄적인 평가를 위해 사용자 입력을 반영하는 반면, 응답 근거성은 이중 LLM 평가로 일관성을 보장합니다.

### 레거시 지표 API

다음 예제는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 위에서 보여 준 컬렉션 기반 API로 마이그레이션하세요.

#### SingleTurnSample을 사용하는 예제

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import ResponseGroundedness

sample = SingleTurnSample(
    response="Albert Einstein was born in 1879.",
    retrieved_contexts=[
        "Albert Einstein was born March 14, 1879.",
        "Albert Einstein was born at Ulm, in Württemberg, Germany.",
    ],
)

scorer = ResponseGroundedness(llm=evaluator_llm)
score = await scorer.single_turn_ascore(sample)
print(score)
```

출력:

```
1.0
```
