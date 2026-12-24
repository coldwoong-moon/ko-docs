<!-- 원문: https://docs.ragas.io/en/stable/howtos/migrations/migrate_from_v03_to_v04/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# v0.3에서 v0.4로 마이그레이션

Ragas v0.4는 **실험 기반 아키텍처**로의 근본적인 전환을 도입합니다. 이는 v0.2 이후 가장 큰 변경으로, 고립된 지표 평가에서 평가, 분석, 반복이 긴밀하게 통합된 응집력 있는 실험 프레임워크로 옮겨 가는 것입니다.

이 아키텍처 변경은 몇 가지 구체적인 개선으로 이어졌습니다.

1. **컬렉션 기반 지표 시스템** - 실험 안에서 매끄럽게 동작하는, 지표에 대한 표준화된 접근 방식
2. **통합 LLM 팩토리 시스템** - 모든 공급자를 지원하는 간소화된 LLM 초기화
3. **최신 프롬프트 시스템** - 조합하고 재사용하기 더 쉬운 함수 기반 프롬프트

이 안내서는 주요 변경 사항을 살펴보고 단계별 마이그레이션 지침을 제공합니다.

## 주요 변경 사항 개요

실험 기반 아키텍처로의 전환은 세 가지 핵심 개선에 초점을 맞춥니다.

1. **실험 중심 설계** - 일회성 지표 실행에서 분석이 통합된 구조화된 실험 워크플로로 옮겨 갑니다
2. **컬렉션 기반 지표** - 실험 안에서 동작하도록 설계된 지표로, 더 나은 분석과 추적을 위해 구조화된 결과를 반환합니다
3. **향상된 LLM 및 프롬프트 시스템** - 모든 공급자 지원과 최신 프롬프트 패턴으로 더 나은 실험을 가능하게 합니다

### 주요 통계

- **마이그레이션된 지표**: 20개 이상의 핵심 지표를 새 컬렉션 시스템으로 이전
- **호환성을 깨는 변경**: 7개 이상의 주요 API 변경
- **사용 중단**: 레거시 래퍼 클래스와 기존 프롬프트 정의
- **새 기능**: GPT-5/o 시리즈 지원, 자동 제약 처리, 모든 공급자 지원

## 실험 기반 아키텍처 이해하기

마이그레이션하기 전에 사고방식의 전환을 이해하면 도움이 됩니다.

**v0.3(지표 중심):**
```
Data → Individual Metric → Score → Analysis
```

각 지표 실행은 비교적 고립되어 있었습니다. 지표를 실행하고 float 점수를 얻은 다음, 추적과 분석은 외부에서 처리했습니다.

**v0.4(실험 중심):**
```
Data → Experiment → [Metrics Collection] → Structured Results → Integrated Analysis
```

이제 지표는 평가, 분석, 반복이 통합된 실험 맥락 안에서 동작합니다. 이를 통해 다음이 가능해집니다.

- 설명이 포함된 지표 결과의 더 나은 추적
- 실험 실행 사이의 더 쉬운 비교
- 지표 동작 분석에 대한 내장 지원
- 시스템을 반복 개선하기 위한 더 깔끔한 워크플로


## 마이그레이션 경로

다음 순서로 마이그레이션하는 것이 좋습니다.

1. **평가 방식 업데이트하기**(섹션: [평가에서 실험으로](#evaluation-to-experiment)) - `evaluate()`에서 `experiment()`로 전환합니다
2. **LLM 설정 업데이트하기**(섹션: [LLM 초기화](#llm-initialization))
3. **지표 마이그레이션하기**(섹션: [지표 마이그레이션](#metrics-migration))
4. **임베딩 마이그레이션하기**(섹션: [임베딩 마이그레이션](#embeddings-migration))
5. **프롬프트 업데이트하기**(섹션: [프롬프트 시스템 마이그레이션](#prompt-system-migration)) - 프롬프트를 사용자 지정하는 경우
6. **데이터 스키마 업데이트하기**(섹션: [데이터 스키마 변경 사항](#data-schema-changes))
7. **사용자 지정 지표 리팩터링하기**(섹션: [사용자 지정 지표](#custom-metrics))

---

## 평가에서 실험으로

v0.4는 반복적인 평가 워크플로와 구조화된 결과 추적을 더 잘 지원하기 위해 `evaluate()` 함수를 `experiment()` 기반 방식으로 대체합니다.

### 변경된 내용

핵심 전환은 점수를 반환하는 **단순한 평가 함수**(`evaluate()`)에서, 추적과 버전 관리가 내장된 구조화된 워크플로를 지원하는 **실험 데코레이터**(`@experiment()`)로 옮겨 가는 것입니다.

### 이전(v0.3)

```python
from ragas import evaluate
from ragas.metrics.collections import Faithfulness, AnswerRelevancy

# Setup
dataset = ...  # Your dataset
metrics = [Faithfulness(llm=llm), AnswerRelevancy(llm=llm)]

# Simple evaluation
result = evaluate(dataset=dataset, metrics=metrics, llm=llm, embeddings=embeddings)

print(result)  # Returns EvaluationResult with scores
```

### 이후(v0.4)

```python
from ragas import experiment
from ragas.metrics.collections import Faithfulness, AnswerRelevancy
from pydantic import BaseModel


# Define experiment result structure
class ExperimentResult(BaseModel):
    faithfulness: float
    answer_relevancy: float


# Create experiment function
@experiment(ExperimentResult)
async def run_evaluation(row):
    faithfulness = Faithfulness(llm=llm)
    answer_relevancy = AnswerRelevancy(llm=llm)

    faith_result = await faithfulness.ascore(
        response=row.response, retrieved_contexts=row.contexts
    )

    relevancy_result = await answer_relevancy.ascore(
        user_input=row.user_input, response=row.response
    )

    return ExperimentResult(
        faithfulness=faith_result.value, answer_relevancy=relevancy_result.value
    )


# Run experiment
exp_results = await run_evaluation(dataset)
```

### `experiment()`를 사용하는 이점

1. **구조화된 결과** - 추적하려는 것을 정확히 정의합니다
2. **행별 제어** - 필요하면 샘플별로 평가를 사용자 지정합니다
3. **버전 추적** - `version_experiment()`를 통한 선택적 git 통합을 제공합니다
4. **반복적인 워크플로** - 실험을 쉽게 수정하고 다시 실행할 수 있습니다
5. **더 나은 통합** - 최신 지표 및 데이터셋과 매끄럽게 동작합니다

---

## LLM 초기화

### 변경된 내용

v0.3 시스템에서는 사용 사례에 따라 서로 다른 팩토리 함수가 필요했습니다.

- instructor가 필요한 지표를 위한 `instructor_llm_factory()`
- 일반적인 LLM 작업을 위한 `llm_factory()`
- LangChain과 LlamaIndex를 위한 다양한 래퍼 클래스

v0.4는 모든 것을 **하나의 통합 팩토리**로 합칩니다.

```python
from ragas.llms import llm_factory
```

이 팩토리는 다음과 같습니다.

- 구조화된 출력이 보장되는 `InstructorBaseRagasLLM`을 반환합니다
- 공급자별 제약을 자동으로 감지하고 구성합니다
- 자동 `temperature` 및 `top_p` 제약으로 GPT-5와 o 시리즈 모델을 지원합니다
- OpenAI, Anthropic, Cohere, Google, Azure, Bedrock 등 모든 주요 공급자에서 동작합니다

### 이전(v0.3)

```python
from ragas.llms import instructor_llm_factory, llm_factory
from openai import AsyncOpenAI

# For metrics that need instructor
llm = instructor_llm_factory(
    "openai", model="gpt-4o-mini", client=AsyncOpenAI(api_key="...")
)

# Or, the old way (not recommended, still supported in 0.3)
client = AsyncOpenAI(api_key="sk-...")
llm = llm_factory("openai", model="gpt-4o-mini", client=client)
```

### 이후(v0.4)

```python
from ragas.llms import llm_factory
from openai import AsyncOpenAI

# Single unified approach - works everywhere
client = AsyncOpenAI(api_key="sk-...")
llm = llm_factory("gpt-4o-mini", client=client)
```

**주요 차이점:**

| 측면 | v0.3 | v0.4 |
|--------|------|------|
| **팩토리 함수** | `instructor_llm_factory()` 또는 `llm_factory()` | `llm_factory()` |
| **공급자 감지** | 공급자 문자열로 수동 지정 | 모델 이름에서 자동 감지 |
| **반환 유형** | `BaseRagasLLM`(다양함) | `InstructorBaseRagasLLM` |
| **제약 처리** | 수동 구성 | GPT-5/o 시리즈는 자동 |
| **비동기 클라이언트 필요 여부** | 예 | 예 |

### 마이그레이션 단계

1. **임포트를 업데이트합니다**:

    ```python
    # Remove this
    from ragas.llms import instructor_llm_factory

    # Use this instead
    from ragas.llms import llm_factory
    ```

2. **팩토리 호출을 바꿉니다**:

    ```python
    # Old - v0.3
    llm = instructor_llm_factory("openai", model="gpt-4o", client=client)

    # New - v0.4
    llm = llm_factory("gpt-4o", client=client)
    ```

3. **다른 공급자로 업데이트합니다**(모델 이름 감지가 자동으로 동작합니다):

    ```python
    # OpenAI
    llm = llm_factory("gpt-4o-mini", client=AsyncOpenAI(api_key="..."))

    # Anthropic
    llm = llm_factory("claude-3-sonnet-20240229", client=AsyncAnthropic(api_key="..."))

    # Google
    llm = llm_factory("gemini-2.0-flash", client=...)
    ```

### LLM 래퍼 클래스(사용 중단됨)

래퍼 클래스를 사용하고 있었다면, 이제 사용 중단되었으며 앞으로 제거됩니다.

```python
# Deprecated - will be removed
from ragas.llms import LangchainLLMWrapper, LlamaIndexLLMWrapper
```

```python
# Recommended - use llm_factory directly
from ragas.llms import llm_factory
```

**마이그레이션**: 래퍼 초기화를 `llm_factory()` 직접 호출로 바꾸세요. 이제 팩토리가 공급자 감지를 자동으로 처리합니다.

---

## 지표 마이그레이션

### 지표가 변경된 이유

실험 기반 아키텍처로 전환하면서 지표가 실험 워크플로와 더 잘 통합되어야 했습니다.

- **구조화된 결과**: 이제 지표는 원시 float 대신 (점수와 추론이 있는) `MetricResult` 객체를 반환하므로, 실험 안에서 더 풍부한 분석과 추적이 가능합니다
- **키워드 인수**: 샘플 객체에서 직접적인 키워드 인수로 옮겨 가면 지표를 조합하고 실험 파이프라인과 통합하기가 더 쉬워집니다
- **표준화된 입력/출력**: 컬렉션 기반 지표는 일관된 패턴을 따르므로, 그 위에 메타 분석과 실험 기능을 만들기가 더 쉽습니다

### 아키텍처 변경 사항

지표 시스템은 실험 워크플로를 지원하도록 완전히 다시 설계되었습니다. 핵심 차이점은 다음과 같습니다.

#### 기본 클래스 변경 사항

| 측면 | v0.3 | v0.4 |
|--------|------|------|
| **임포트** | `from ragas.metrics import Metric` | `from ragas.metrics.collections import Metric` |
| **기본 클래스** | `MetricWithLLM`, `SingleTurnMetric` | `BaseMetric`(컬렉션에서 제공) |
| **채점 메서드** | `async def single_turn_ascore(sample: SingleTurnSample)` | `async def ascore(**kwargs)` |
| **입력 유형** | `SingleTurnSample` 객체 | 개별 키워드 인수 |
| **출력 유형** | `float` 점수 | `MetricResult`(`.value`와 선택적 `.reason` 포함) |
| **LLM 매개변수** | 초기화할 때 필수 | 초기화할 때 필수 |

#### 채점 워크플로

**v0.3 방식:**
```python
# 1. Create a sample object containing all data
sample = SingleTurnSample(
    user_input="What is AI?",
    response="AI is artificial intelligence...",
    retrieved_contexts=["Context 1", "Context 2"],
    ground_truths=["AI definition"],
)

# 2. Call metric with the sample
metric = Faithfulness(llm=llm)
score = await metric.single_turn_ascore(sample)  # Returns: 0.85
```

**v0.4 방식:**
```python
# 1. Call metric with individual arguments
metric = Faithfulness(llm=llm)
result = await metric.ascore(
    user_input="What is AI?",
    response="AI is artificial intelligence...",
    retrieved_contexts=["Context 1", "Context 2"],
)

# 2. Access result properties
print(result.value)  # Score: 0.85 (float)
print(result.reason)  # Optional explanation
```

### v0.4에서 사용 가능한 지표

다음 지표가 v0.4의 컬렉션 시스템으로 성공적으로 마이그레이션되었습니다.

#### RAG 평가 지표
- **Faithfulness** - 응답이 검색된 컨텍스트에 근거하나요? (v0.3.9+)
- **AnswerRelevancy** - 응답이 사용자 쿼리와 관련이 있나요? (v0.3.9+)
- **AnswerCorrectness** - 응답이 참조 답변과 일치하나요? (v0.3.9+)
- **AnswerAccuracy** - 답변이 사실적으로 정확한가요?
- **ContextPrecision** - 검색된 컨텍스트가 관련성에 따라 순위가 매겨져 있나요? (v0.3.9+)
  - 참조가 있는 경우: `ContextPrecisionWithReference`
  - 참조가 없는 경우: `ContextPrecisionWithoutReference`
  - 레거시 이름: `ContextUtilization`(이제 ContextPrecisionWithoutReference의 래퍼입니다)
- **ContextRecall** - 모든 관련 컨텍스트가 성공적으로 검색되었나요? (v0.3.9+)
- **ContextRelevance** - 검색된 컨텍스트 중 몇 퍼센트가 관련이 있나요? (v0.3.9+)
- **ContextEntityRecall** - 참조의 중요한 엔티티가 컨텍스트에 있나요? (v0.3.9+)
- **NoiseSensitivity** - 지표가 관련 없는 컨텍스트에 얼마나 견고한가요? (v0.3.9+)
- **ResponseGroundedness** - 모든 주장이 검색된 컨텍스트에 근거하나요?

#### 텍스트 비교 지표
- **SemanticSimilarity** - 두 텍스트의 의미가 비슷한가요? (v0.3.9+)
- **FactualCorrectness** - 사실 주장이 올바르게 검증되나요? (v0.3.9+)
- **BleuScore** - BLEU(Bilingual evaluation understudy) 점수 (v0.3.9+)
- **RougeScore** - ROUGE(Recall-oriented understudy for gisting evaluation) 점수 (v0.3.9+)

#### 문자열 기반 지표(비LLM)
- **ExactMatch** - 정확한 문자열 매칭
- **StringPresence** - 부분 문자열 존재 확인
- **LevenshteinDistance** - 편집 거리 유사도
- **MatchingSubstrings** - 일치하는 부분 문자열의 수
- **NonLLMStringSimilarity** - 다양한 문자열 유사도 알고리즘

#### 요약 지표
- **SummaryScore** - 전반적인 요약 품질 평가 (v0.3.9+)

#### 제거된 지표(더 이상 사용할 수 없음)
- **AspectCritic** - 대신 `@discrete_metric()` 데코레이터를 사용하세요
- **SimpleCriteria** - 대신 `@discrete_metric()` 데코레이터를 사용하세요
- **AnswerSimilarity** - 대신 `SemanticSimilarity`를 사용하세요

#### 에이전트 및 도구 지표(마이그레이션됨)
- **ToolCallAccuracy** - `ragas.metrics.collections.ToolCallAccuracy`
- **ToolCallF1** - `ragas.metrics.collections.ToolCallF1`
- **TopicAdherence** - `ragas.metrics.collections.TopicAdherence`
- **AgentGoalAccuracy** - `ragas.metrics.collections.AgentGoalAccuracy`

#### SQL 및 데이터 지표(마이그레이션됨)
- **DataCompy 점수** - `ragas.metrics.collections.DataCompyScore`
- **SQL 쿼리 동등성** - `ragas.metrics.collections.SQLSemanticEquivalence`

#### 루브릭 지표(마이그레이션됨)
- **DomainSpecificRubrics** - `ragas.metrics.collections.DomainSpecificRubrics`
- **InstanceSpecificRubrics** - `ragas.metrics.collections.InstanceSpecificRubrics`

#### 문자열 및 NLP 지표(마이그레이션됨)
- **CHRF 점수** - `ragas.metrics.collections.CHRFScore`(문자 n-gram F 점수)
- **인용 구간 정렬** - `ragas.metrics.collections.QuotedSpansAlignment`(인용 검증)

#### 특수 지표(아직 마이그레이션되지 않음)
- **멀티모달 충실성** - 아직 기존 아키텍처에 있습니다(마이그레이션 대기 중)
- **멀티모달 관련성** - 아직 기존 아키텍처에 있습니다(마이그레이션 대기 중)

!!! note "마이그레이션 상태"

    대부분의 핵심 지표가 컬렉션 시스템으로 마이그레이션되었습니다. 멀티모달 지표만 레거시 아키텍처에 남아 있습니다.

    나머지 지표는 향후 **v0.4.x** 릴리스에서 마이그레이션됩니다. 레거시 지표는 여전히 기존 API로 사용할 수 있지만 사용 중단 경고가 표시됩니다.

### 단계별 마이그레이션

#### 1단계: 임포트 업데이트하기

```python
# v0.3
from ragas.metrics import Faithfulness, AnswerRelevancy, ContextPrecision, ContextRecall
```

```python
# v0.4
from ragas.metrics.collections import (
    Faithfulness,
    AnswerRelevancy,
    ContextPrecision,
    ContextRecall,
)
```

#### 2단계: 지표 초기화하기(변경 필요 없음)

```python
# v0.3
metric = Faithfulness(llm=llm)
```

```python
# v0.4 - Same initialization
metric = Faithfulness(llm=llm)
```

#### 3단계: 지표 채점 호출 업데이트하기

`single_turn_ascore(sample)`을 `ascore(**kwargs)`로 바꿉니다.

```python
# v0.3
sample = SingleTurnSample(
    user_input="What is AI?",
    response="AI is artificial intelligence.",
    retrieved_contexts=["AI is a technology..."],
    ground_truths=["AI definition"],
)

score = await metric.single_turn_ascore(sample)
print(score)  # Output: 0.85
```

```python
# v0.4
result = await metric.ascore(
    user_input="What is AI?",
    response="AI is artificial intelligence.",
    retrieved_contexts=["AI is a technology..."],
)

print(result.value)  # Output: 0.85
print(result.reason)  # Optional: "Response is faithful to context"
```

#### 4단계: MetricResult 객체 처리하기

v0.4에서 지표는 원시 float 대신 `MetricResult` 객체를 반환합니다.

```python
from ragas.metrics.collections.base import MetricResult

result = await metric.ascore(...)

# Access the score
score_value = result.value  # float between 0 and 1

# Access the explanation (if available)
if result.reason:
    print(f"Reason: {result.reason}")

# Convert to float for compatibility
score_float = float(result.value)
```

### 지표별 마이그레이션

#### Faithfulness

**이전(v0.3):**
```python
sample = SingleTurnSample(
    user_input="What is machine learning?",
    response="ML is a subset of AI.",
    retrieved_contexts=["ML involves algorithms..."],
)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4):**
```python
result = await metric.ascore(
    user_input="What is machine learning?",
    response="ML is a subset of AI.",
    retrieved_contexts=["ML involves algorithms..."],
)
score = result.value
```

#### AnswerRelevancy

**이전(v0.3):**
```python
sample = SingleTurnSample(
    user_input="What is Python?", response="Python is a programming language..."
)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4):**
```python
result = await metric.ascore(
    user_input="What is Python?", response="Python is a programming language..."
)
score = result.value
```

#### AnswerCorrectness

참고: 이 지표는 이제 `ground_truths` 대신 `reference`를 사용합니다.

**이전(v0.3):**
```python
sample = SingleTurnSample(
    user_input="What is AI?",
    response="AI is artificial intelligence.",
    ground_truths=["AI is artificial intelligence and machine learning."],
)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4):**
```python
result = await metric.ascore(
    user_input="What is AI?",
    response="AI is artificial intelligence.",
    reference="AI is artificial intelligence and machine learning.",
)
score = result.value
```

#### ContextPrecision

**이전(v0.3):**
```python
sample = SingleTurnSample(
    user_input="What is RAG?",
    response="RAG improves LLM accuracy.",
    retrieved_contexts=["RAG = Retrieval Augmented Generation...", "..."],
    ground_truths=["RAG definition"],
)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4):**
```python
result = await metric.ascore(
    user_input="What is RAG?",
    response="RAG improves LLM accuracy.",
    retrieved_contexts=["RAG = Retrieval Augmented Generation...", "..."],
    reference="RAG definition",
)
score = result.value
```

---

## 프롬프트 시스템 마이그레이션

### 프롬프트가 변경된 이유

모듈식 아키텍처로 전환하면서 프롬프트는 이제 다음과 같은 **일급 구성 요소**가 되었습니다.

- **지표별 사용자 지정 가능** - 각 지표에 잘 정의된 프롬프트 인터페이스가 있습니다
- **타입 안전** - 입력/출력 모델이 기대되는 정확한 구조를 정의합니다
- **재사용 가능** - 프롬프트 클래스가 여러 지표에서 일관된 패턴을 따릅니다
- **테스트 가능** - 프롬프트를 독립적으로 생성하고 살펴볼 수 있습니다

v0.3은 지표 곳곳에 흩어진 단순한 문자열 기반 또는 데이터클래스 프롬프트를 사용했습니다. v0.4는 이를 전용 입력/출력 모델이 있는 통합된 `BasePrompt` 아키텍처로 합칩니다.

### 아키텍처 변경 사항

#### 기본 프롬프트 시스템

| 측면 | v0.3 | v0.4 |
|--------|------|------|
| **프롬프트 정의** | `PydanticPrompt` 데이터클래스 또는 문자열 | `to_string()` 메서드가 있는 `BasePrompt` 클래스 |
| **입력/출력 유형** | 범용 Pydantic 모델 | 지표별 입력/출력 모델 |
| **접근 방법** | 지표 코드 전반에 흩어져 있음 | 지표의 `util.py` 모듈에 집중되어 있음 |
| **사용자 지정** | 어려움, 깊은 변경이 필요 | `instruction`과 `examples` 프로퍼티가 있는 간단한 서브클래싱 |
| **구성** | 지표 파일에 섞여 있음 | 별도의 `util.py` 파일로 정리됨 |

### v0.4에서 사용 가능한 지표 프롬프트

이제 다음 지표에는 잘 정의된 사용자 지정 가능한 프롬프트가 있습니다.

- **충실성** - `FaithfulnessPrompt`, `FaithfulnessInput`, `FaithfulnessOutput`
- **컨텍스트 재현율** - `ContextRecallPrompt`, `ContextRecallInput`, `ContextRecallOutput`
- **컨텍스트 정밀도** - `ContextPrecisionPrompt`, `ContextPrecisionInput`, `ContextPrecisionOutput`
- **답변 관련성** - `AnswerRelevancyPrompt`, `AnswerRelevancyInput`, `AnswerRelevancyOutput`
- **답변 정확성** - `AnswerCorrectnessPrompt`, `AnswerCorrectnessInput`, `AnswerCorrectnessOutput`
- **응답 근거성** - `ResponseGroundednessPrompt`, `ResponseGroundednessInput`, `ResponseGroundednessOutput`
- **답변 정확도** - `AnswerAccuracyPrompt`, `AnswerAccuracyInput`, `AnswerAccuracyOutput`
- **컨텍스트 관련성** - `ContextRelevancePrompt`, `ContextRelevanceInput`, `ContextRelevanceOutput`
- **컨텍스트 엔티티 재현율** - `ContextEntityRecallPrompt`, `ContextEntityRecallInput`, `ContextEntityRecallOutput`
- **사실 정확성** - `ClaimDecompositionPrompt`, `VerificationPrompt`와 관련 입력/출력 모델
- **노이즈 민감도** - `NoiseAugmentationPrompt`와 관련 모델
- **요약 점수** - `SummaryScorePrompt`, `SummaryScoreInput`, `SummaryScoreOutput`

### 단계별 마이그레이션

#### 1단계: 지표의 프롬프트에 접근하기

```python
from ragas.metrics.collections import Faithfulness
from ragas.llms import llm_factory

# Create metric instance
metric = Faithfulness(llm=llm)

# Access the prompt object
print(metric.prompt)  # <ragas.metrics.collections.faithfulness.util.FaithfulnessPrompt>
```

#### 2단계: 프롬프트 문자열 보기

```python
from ragas.metrics.collections.faithfulness.util import FaithfulnessInput

# Create sample input
sample_input = FaithfulnessInput(
    response="The Eiffel Tower is in Paris.",
    context="The Eiffel Tower is located in Paris, France.",
)

# Generate prompt string
prompt_string = metric.prompt.to_string(sample_input)
print(prompt_string)
```

#### 3단계: 프롬프트 사용자 지정하기(필요한 경우)

**방법 A: 기본 프롬프트 서브클래싱하기**

```python
from ragas.metrics.collections import Faithfulness
from ragas.metrics.collections.faithfulness.util import FaithfulnessPrompt


# Create custom prompt by subclassing
class CustomFaithfulnessPrompt(FaithfulnessPrompt):
    @property
    def instruction(self):
        return """Your custom instruction here."""


# Apply to metric
metric = Faithfulness(llm=llm)
metric.prompt = CustomFaithfulnessPrompt()
```

**방법 B: 도메인별 평가를 위해 예시 사용자 지정하기**

```python
from ragas.metrics.collections.faithfulness.util import (
    FaithfulnessInput,
    FaithfulnessOutput,
    FaithfulnessPrompt,
    StatementFaithfulnessAnswer,
)


class DomainSpecificPrompt(FaithfulnessPrompt):
    examples = [
        (
            FaithfulnessInput(
                response="ML uses statistical techniques.",
                context="Machine learning is a field that uses algorithms to learn from data.",
            ),
            FaithfulnessOutput(
                statements=[
                    StatementFaithfulnessAnswer(
                        statement="ML uses statistical techniques.",
                        reason="Related to learning from data, but context doesn't explicitly mention statistical techniques.",
                        verdict=0,
                    ),
                ]
            ),
        ),
    ]


# Apply custom prompt
metric = Faithfulness(llm=llm)
metric.prompt = DomainSpecificPrompt()
```

### 흔한 프롬프트 사용자 지정

#### 지침 변경하기

대부분의 지표에서 instruction 프로퍼티를 재정의할 수 있습니다.

```python
class StrictFaithfulnessPrompt(FaithfulnessPrompt):
    @property
    def instruction(self):
        return """Be very strict when judging faithfulness.
Only mark statements as faithful (verdict=1) if they are directly stated or strongly implied."""
```

#### 도메인 예시 추가하기

도메인별 예시는 지표 정확도를 크게 높입니다(10-20% 개선).

```python
class MedicalFaithfulnessPrompt(FaithfulnessPrompt):
    examples = [
        # Medical domain examples here
    ]
```

#### 출력 형식 변경하기

고급 사용자 지정을 하려면 프롬프트를 서브클래싱하고 `to_string()` 메서드를 재정의하세요.

```python
class CustomPrompt(FaithfulnessPrompt):
    def to_string(self, input: FaithfulnessInput) -> str:
        # Custom prompt generation logic
        return "..."
```

### 사용자 지정 프롬프트 확인하기

사용자 지정 프롬프트를 사용하기 전에 항상 확인하세요.

```python
# Test prompt generation
sample_input = FaithfulnessInput(response="Test response.", context="Test context.")

custom_metric = Faithfulness(llm=llm)
custom_metric.prompt = MyCustomPrompt()

# View the generated prompt
prompt_string = custom_metric.prompt.to_string(sample_input)
print(prompt_string)

# Then use it for evaluation
result = await custom_metric.ascore(response="Test response.", context="Test context.")
```

### v0.3 사용자 지정 프롬프트에서 마이그레이션하기

v0.3에서 `PydanticPrompt`를 사용한 사용자 지정 프롬프트가 있었다면 다음과 같이 합니다.

**이전(v0.3) - 데이터클래스 방식:**
```python
from ragas.prompt.pydantic_prompt import PydanticPrompt
from pydantic import BaseModel


class MyInput(BaseModel):
    response: str
    context: str


class MyOutput(BaseModel):
    is_faithful: bool


class MyPrompt(PydanticPrompt[MyInput, MyOutput]):
    instruction = "Check if response is faithful to context"
    input_model = MyInput
    output_model = MyOutput
    examples = [...]
```

**이후(v0.4) - BasePrompt 방식:**
```python
from ragas.metrics.collections.base import BasePrompt
from pydantic import BaseModel


class MyInput(BaseModel):
    response: str
    context: str


class MyOutput(BaseModel):
    is_faithful: bool


class MyPrompt(BasePrompt):
    @property
    def instruction(self):
        return "Check if response is faithful to context"

    @property
    def input_model(self):
        return MyInput

    @property
    def output_model(self):
        return MyOutput

    @property
    def examples(self):
        return [...]

    def to_string(self, input: MyInput) -> str:
        # Generate prompt string from input
        return f"Check if this is faithful: {input.response}"
```

### BasePrompt.adapt()를 사용한 언어 조정

v0.4는 언어 번역을 위해 `BasePrompt` 인스턴스에 `adapt()` 메서드를 도입해, 사용 중단된 `PromptMixin.adapt_prompts()` 방식을 대체합니다.

#### 이전(v0.3) - PromptMixin 방식

```python
from ragas.prompt.mixin import PromptMixin
from ragas.metrics import Faithfulness


# Metrics inherited from PromptMixin to use adapt_prompts
class MyFaithfulness(Faithfulness, PromptMixin):
    pass


metric = MyFaithfulness(llm=llm)

# Adapt ALL prompts to another language
adapted_prompts = await metric.adapt_prompts(
    language="spanish", llm=llm, adapt_instruction=True
)

# Apply all adapted prompts
metric.set_prompts(**adapted_prompts)
```

**v0.3 방식의 문제점:**

- 믹스인 상속이 필요했습니다(강한 결합)
- 모든 프롬프트가 함께 조정되었습니다(유연하지 않음)
- 믹스인 메서드가 코드베이스 전반에 흩어져 있었습니다

#### 이후(v0.4) - BasePrompt.adapt() 메서드

```python
from ragas.metrics.collections import Faithfulness

# Create metric with default prompt
metric = Faithfulness(llm=llm)

# Adapt individual prompt to another language
adapted_prompt = await metric.prompt.adapt(
    target_language="spanish", llm=llm, adapt_instruction=True
)

# Apply adapted prompt
metric.prompt = adapted_prompt

# Use metric with adapted language
result = await metric.ascore(response="...", retrieved_contexts=[...])
```

!!! note ""
    BasePrompt를 사용한 프롬프트 저장과 불러오기는 v0.4.x의 향후 버전에서 제공될 예정입니다. 현재는 PromptMixin에만 있습니다.

#### 언어 조정 예제

**지침 텍스트 없이 조정하기(가벼움):**
```python
from ragas.metrics.collections import AnswerRelevancy

metric = AnswerRelevancy(llm=llm)

# Only update language field, keep instruction in English
adapted_prompt = await metric.prompt.adapt(
    target_language="french",
    llm=llm,
    adapt_instruction=False,  # Default - just updates language
)

metric.prompt = adapted_prompt
print(metric.prompt.language)  # "french"
```

**지침 번역과 함께 조정하기(전체 번역):**
```python
# Translate both instruction and examples
adapted_prompt = await metric.prompt.adapt(
    target_language="german",
    llm=llm,
    adapt_instruction=True,  # Translate instruction text too
)

metric.prompt = adapted_prompt

# Examples are also automatically translated
# Both instruction and examples in German now
```

**사용자 지정 프롬프트 조정하기:**
```python
from ragas.metrics.collections.faithfulness.util import FaithfulnessPrompt


class CustomFaithfulnessPrompt(FaithfulnessPrompt):
    @property
    def instruction(self):
        return "Custom instruction in English"


prompt = CustomFaithfulnessPrompt(language="english")

# Adapt to Italian
adapted = await prompt.adapt(target_language="italian", llm=llm, adapt_instruction=True)

# Check language was updated
assert adapted.language == "italian"
```

#### v0.3에서 v0.4로 마이그레이션

**1단계: PromptMixin 상속 제거하기**

```python
# v0.3
from ragas.prompt.mixin import PromptMixin
from ragas.metrics import Faithfulness


class MyMetric(Faithfulness, PromptMixin):  # ← Remove PromptMixin
    pass


# v0.4
from ragas.metrics.collections import Faithfulness

# No mixin needed - just use the metric directly
metric = Faithfulness(llm=llm)
```

**2단계: adapt_prompts()를 adapt()로 바꾸기**

```python
# v0.3
adapted_prompts = await metric.adapt_prompts(
    language="spanish", llm=llm, adapt_instruction=True
)
metric.set_prompts(**adapted_prompts)

# v0.4
adapted_prompt = await metric.prompt.adapt(
    target_language="spanish", llm=llm, adapt_instruction=True
)
metric.prompt = adapted_prompt
```

#### 전체 마이그레이션 예제

**이전(v0.3):**
```python
from ragas.prompt.mixin import PromptMixin
from ragas.metrics import Faithfulness, AnswerRelevancy


class MyMetrics(Faithfulness, AnswerRelevancy, PromptMixin):
    pass


# Setup
metrics = MyMetrics(llm=llm)

# Adapt multiple metrics to Spanish
adapted = await metrics.adapt_prompts(
    language="spanish", llm=best_llm, adapt_instruction=True
)

metrics.set_prompts(**adapted)
metrics.save_prompts("./spanish_prompts")
```

**이후(v0.4):**
```python
from ragas.metrics.collections import Faithfulness, AnswerRelevancy

# Setup individual metrics
faith_metric = Faithfulness(llm=llm)
answer_metric = AnswerRelevancy(llm=llm)

# Adapt each metric's prompt independently
faith_adapted = await faith_metric.prompt.adapt(
    target_language="spanish", llm=best_llm, adapt_instruction=True
)
faith_metric.prompt = faith_adapted

answer_adapted = await answer_metric.prompt.adapt(
    target_language="spanish", llm=best_llm, adapt_instruction=True
)
answer_metric.prompt = answer_adapted

# Use metrics with adapted prompts
faith_result = await faith_metric.ascore(...)
answer_result = await answer_metric.ascore(...)
```

---

## 데이터 스키마 변경 사항

### SingleTurnSample 업데이트

`SingleTurnSample` 스키마가 호환성을 깨는 변경과 함께 업데이트되었습니다.

#### `ground_truths` → `reference`

`ground_truths` 매개변수의 이름이 전체적으로 `reference`로 바뀌었습니다.

**이전(v0.3):**
```python
sample = SingleTurnSample(
    user_input="...",
    response="...",
    ground_truths=["correct answer"],  # List of strings
)
```

**이후(v0.4):**
```python
sample = SingleTurnSample(
    user_input="...",
    response="...",
    reference="correct answer",  # Single string
)
```

!!! tip ""

    - v0.3은 `ground_truths`를 **리스트**로 사용했습니다
    - v0.4는 `reference`를 **단일 문자열**로 사용합니다
    - 참조가 여러 개라면 별도의 평가 실행을 사용하세요

#### 업데이트된 스키마

```python
from ragas import SingleTurnSample

# v0.4 complete sample
sample = SingleTurnSample(
    user_input="What is AI?",  # Required
    response="AI is artificial intelligence.",  # Required
    retrieved_contexts=["Context 1", "Context 2"],  # Optional
    reference="Correct definition of AI",  # Optional (was ground_truths)
)
```

### EvaluationDataset 업데이트

`EvaluationDataset`을 사용한다면 데이터 불러오기를 업데이트하세요.

**이전(v0.3):**
```python
dataset = EvaluationDataset(
    samples=[
        SingleTurnSample(user_input="Q1", response="A1", ground_truths=["correct"])
    ]
)
```

**이후(v0.4):**
```python
dataset = EvaluationDataset(
    samples=[SingleTurnSample(user_input="Q1", response="A1", reference="correct")]
)
```

CSV/JSON에서 불러온다면 데이터 파일을 업데이트하세요.

**이전(v0.3) CSV 형식:**
```csv
user_input,response,retrieved_contexts,ground_truths
"Q1","A1","[""ctx1""]","[""correct""]"
```

**이후(v0.4) CSV 형식:**
```csv
user_input,response,retrieved_contexts,reference
"Q1","A1","[""ctx1""]","correct"
```

---

## 사용자 지정 지표

### 컬렉션 기반 아키텍처를 사용하는 지표

컬렉션의 `BaseMetric`을 확장하는 사용자 지정 지표를 이미 작성했다면 최소한의 변경만 필요합니다.

```python
from ragas.metrics.collections.base import BaseMetric, MetricResult
from pydantic import BaseModel


class MyCustomMetric(BaseMetric):
    name: str = "my_metric"
    dimensions: list[str] = ["my_dimension"]

    async def ascore(self, **kwargs) -> MetricResult:
        # Your metric logic
        score = 0.85
        reason = "Explanation of the score"
        return MetricResult(value=score, reason=reason)
```

**주요 고려 사항:**

- 기존 `MetricWithLLM`이 아니라 `BaseMetric`을 확장하세요
- `single_turn_ascore(sample)` 대신 `async def ascore(**kwargs)`를 구현하세요
- 원시 float가 아니라 `MetricResult` 객체를 반환하세요
- `SingleTurnSample` 대신 키워드 인수를 사용하세요

### 레거시 아키텍처를 사용하는 지표

`SingleTurnMetric`이나 `MetricWithLLM`을 확장하는 사용자 지정 지표가 있는 경우:

```python
# v0.3 - Legacy approach
from ragas.metrics.base import MetricWithLLM


class MyMetric(MetricWithLLM):
    async def single_turn_ascore(self, sample: SingleTurnSample) -> float:
        # Extract values from sample
        user_input = sample.user_input
        response = sample.response
        contexts = sample.retrieved_contexts or []

        # Your logic
        return 0.85
```

**마이그레이션 경로:**

1. 대신 컬렉션의 `BaseMetric`을 확장합니다
2. 키워드 인수를 사용하도록 메서드 시그니처를 변경합니다
3. float 대신 `MetricResult`를 반환합니다
4. `dimensions` 프로퍼티가 없다면 추가합니다

```python
# v0.4 - Collections approach
from ragas.metrics.collections.base import BaseMetric, MetricResult


class MyMetric(BaseMetric):
    name: str = "my_metric"
    dimensions: list[str] = ["quality"]

    async def ascore(
        self,
        user_input: str,
        response: str,
        retrieved_contexts: list[str] | None = None,
        **kwargs,
    ) -> MetricResult:
        # Use keyword arguments directly
        contexts = retrieved_contexts or []

        # Your logic
        score = 0.85
        return MetricResult(value=score, reason="Optional explanation")
```

### 프롬프트 시스템 업데이트

#### v0.3 - 데이터클래스 기반 프롬프트

```python
from ragas.prompt.pydantic_prompt import PydanticPrompt
from pydantic import BaseModel


class Input(BaseModel):
    query: str
    document: str


class Output(BaseModel):
    is_relevant: bool


class RelevancePrompt(PydanticPrompt[Input, Output]):
    instruction = "Is the document relevant to the query?"
    input_model = Input
    output_model = Output
    examples = [...]
```

#### v0.4 - 함수 기반 프롬프트

새 방식은 단순한 함수를 사용합니다.

```python
def relevance_prompt(query: str, document: str) -> str:
    return f"""Determine if the document is relevant to the query.

Query: {query}
Document: {document}

Respond with YES or NO."""
```

**이점:**

- 더 단순하고 조합하기 쉽습니다
- 상용구 클래스 정의가 없습니다
- 테스트하고 수정하기 더 쉽습니다
- Python 네이티브 타입 힌트를 사용합니다

**마이그레이션:**

- 사용자 지정 지표에서 프롬프트를 정의하는 위치를 찾습니다
- 데이터클래스 정의를 함수로 변환합니다
- 함수를 직접 사용하도록 지표를 업데이트합니다

---

## 제거된 기능

다음 기능은 v0.4에서 완전히 제거되었으며 사용하면 오류가 발생합니다.

### 함수

**`instructor_llm_factory()`** - 완전히 제거됨

- **통합된 곳**: `llm_factory()` 함수
- **마이그레이션**: `instructor_llm_factory()`에 대한 모든 호출을 `llm_factory()`로 바꾸세요
- **영향**: 직접적인 호환성 파괴 변경이며 대체 수단이 없습니다

**이전(v0.3) - 더 이상 동작하지 않음:**

```python
llm = instructor_llm_factory("openai", model="gpt-4o", client=client)
```

**이후(v0.4) - 대신 이것을 사용하세요:**
```python
llm = llm_factory("gpt-4o", client=client)
```

### 지표

세 가지 지표가 컬렉션 API에서 완전히 제거되었습니다. 더 이상 사용할 수 없으며 직접적인 대체 수단이 없습니다.

**1. AspectCritic** - 제거됨

- **이유**: 더 유연한 이산 지표 패턴으로 대체됨
- **대안**: 사용자 지정 측면 평가에는 `@discrete_metric()` 데코레이터를 사용하세요
- **사용법**:
  ```python
  # Instead of AspectCritic, use:
  from ragas.metrics import discrete_metric


  @discrete_metric(
      name="aspect_critic", allowed_values=["positive", "negative", "neutral"]
  )
  def evaluate_aspect(response: str, aspect: str) -> str:
      # Your evaluation logic
      return "positive"
  ```

**2. SimpleCriteria** - 제거됨

- **이유**: 더 유연한 이산 지표 패턴으로 대체됨
- **대안**: 사용자 지정 기준에는 `@discrete_metric()` 데코레이터를 사용하세요
- **사용법**:
  ```python
  from ragas.metrics import discrete_metric


  @discrete_metric(name="custom_criteria", allowed_values=["pass", "fail"])
  def evaluate_criteria(response: str, criteria: str) -> str:
      return "pass" if criteria in response else "fail"
  ```

**3. AnswerSimilarity** - 제거됨(중복)

- **이유**: 기능이 `SemanticSimilarity`에 완전히 포함됨
- **직접적인 대체 수단**: `SemanticSimilarity`
- **사용법**:
  ```python
  # v0.3 - No longer available
  from ragas.metrics import AnswerSimilarity  # ERROR

  # v0.4 - Use this instead
  from ragas.metrics.collections import SemanticSimilarity

  metric = SemanticSimilarity(llm=llm)
  result = await metric.ascore(reference="Expected answer", response="Actual answer")
  ```

### 사용 중단된 메서드(v0.4에서 제거됨)

**`Metric.ascore()`와 `Metric.score()`** - 제거됨

- **제거 시점**: v0.3에서 제거 예정으로 표시되었고 v0.4에서 제거됨
- **이유**: 컬렉션 기반 `ascore(**kwargs)` 패턴으로 대체됨
- **마이그레이션**: 대신 컬렉션 지표를 사용하세요

**레거시 샘플 기반 메서드** - 제거됨

- **`single_turn_ascore(sample: SingleTurnSample)`** - 레거시 지표에만 있음
- **대체**: `ascore(**kwargs)`를 사용하는 컬렉션 지표

---

## 사용 중단된 기능

이 기능들은 여전히 동작하지만 사용 중단 경고를 표시합니다. **향후 릴리스**에서 제거됩니다.

### evaluate() 함수 - 사용 중단됨

- **상태**: 여전히 동작하지만 권장하지 않음
- **이유**: 더 나은 구조화된 워크플로를 위해 `@experiment()` 데코레이터로 대체됨
- **마이그레이션**: [평가에서 실험으로](#evaluation-to-experiment) 섹션을 참고하세요

**이전(v0.3) - 사용 중단됨:**
```python
from ragas import evaluate

result = evaluate(dataset=dataset, metrics=metrics, llm=llm, embeddings=embeddings)
```

**이후(v0.4) - 권장:**
```python
from ragas import experiment
from pydantic import BaseModel


class Results(BaseModel):
    score: float


@experiment(Results)
async def run(row):
    result = await metric.ascore(**row.dict())
    return Results(score=result.value)


result = await run(dataset)
```

### LLM 래퍼 클래스

#### LangchainLLMWrapper - 사용 중단됨

- **상태**: 여전히 동작하지만 권장하지 않음
- **사용 중단 경고**:
  ```
  Direct usage of LangChain LLMs with Ragas prompts is deprecated and will be
  removed in a future version. Use Ragas LLM interfaces instead
  ```
- **마이그레이션**: 대신 네이티브 클라이언트와 함께 `llm_factory()`를 사용하세요

**이전(v0.3) - 사용 중단됨:**
```python
from ragas.llms import LangchainLLMWrapper
from langchain_openai import ChatOpenAI

langchain_llm = ChatOpenAI(model="gpt-4o")
ragas_llm = LangchainLLMWrapper(langchain_llm)
```

**이후(v0.4) - 권장:**
```python
from ragas.llms import llm_factory
from openai import AsyncOpenAI

client = AsyncOpenAI(api_key="...")
ragas_llm = llm_factory("gpt-4o", client=client)
```

#### LlamaIndexLLMWrapper - 사용 중단됨

- **상태**: 여전히 동작하지만 권장하지 않음
- LangchainLLMWrapper와 **비슷한 경고**가 표시됨
- **마이그레이션**: 네이티브 클라이언트와 함께 `llm_factory()`를 사용하세요

**이전(v0.3) - 사용 중단됨:**
```python
from ragas.llms import LlamaIndexLLMWrapper
from llama_index.llms.openai import OpenAI

llamaindex_llm = OpenAI(model="gpt-4o")
ragas_llm = LlamaIndexLLMWrapper(llamaindex_llm)
```

**이후(v0.4) - 권장:**
```python
from ragas.llms import llm_factory
from openai import AsyncOpenAI

client = AsyncOpenAI(api_key="...")
ragas_llm = llm_factory("gpt-4o", client=client)
```

### 임베딩 마이그레이션

#### LangchainEmbeddingsWrapper와 LlamaIndexEmbeddingsWrapper - 사용 중단됨

- **상태**: 여전히 동작하지만 사용 중단 경고를 표시함
- **이유**: 클라이언트와 직접 통합되는 네이티브 임베딩 공급자로 대체됨
- **마이그레이션**: [임베딩 마이그레이션](#embeddings-migration) 섹션을 참고하세요

v0.4는 래퍼 클래스를, LangChain 래퍼를 사용하는 대신 클라이언트 라이브러리와 직접 통합되는 **네이티브 임베딩 공급자**로 대체합니다.

### 변경된 내용

| 측면 | v0.3 | v0.4 |
|--------|------|------|
| **클래스** | `LangchainEmbeddingsWrapper`, `LlamaIndexEmbeddingsWrapper` | `OpenAIEmbeddings`, `GoogleEmbeddings`, `HuggingFaceEmbeddings` |
| **클라이언트** | LangChain/LlamaIndex 래퍼 | 네이티브 클라이언트(OpenAI, Google 등) |
| **메서드** | `embed_query()`, `embed_documents()` | `embed_text()`, `embed_texts()` |
| **설정** | 기존 LangChain 객체를 감쌈 | 네이티브 클라이언트를 직접 전달 |

#### OpenAI 마이그레이션

**이전(v0.3):**
```python
from langchain_openai import OpenAIEmbeddings as LangChainEmbeddings
from ragas.embeddings import LangchainEmbeddingsWrapper

embeddings = LangchainEmbeddingsWrapper(LangChainEmbeddings(api_key="sk-..."))
embedding = embeddings.embed_query("text")
```

**이후(v0.4):**
```python
from openai import AsyncOpenAI
from ragas.embeddings import OpenAIEmbeddings

embeddings = OpenAIEmbeddings(
    client=AsyncOpenAI(api_key="sk-..."), model="text-embedding-3-small"
)
embedding = embeddings.embed_text("text")  # Different method name
```

#### Google 임베딩 마이그레이션

**이전(v0.3):**
```python
from langchain_community.embeddings import VertexAIEmbeddings
from ragas.embeddings import LangchainEmbeddingsWrapper

embeddings = LangchainEmbeddingsWrapper(
    VertexAIEmbeddings(model_name="textembedding-gecko@001", project="my-project")
)
```

**이후(v0.4):**
```python
from ragas.embeddings import GoogleEmbeddings

embeddings = GoogleEmbeddings(
    model="text-embedding-004", use_vertex=True, project_id="my-project"
)
```

#### HuggingFace 마이그레이션

**이전(v0.3):**
```python
from ragas.embeddings import HuggingfaceEmbeddings

embeddings = HuggingfaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
```

**이후(v0.4):**
```python
from ragas.embeddings import HuggingFaceEmbeddings  # Capitalization changed

embeddings = HuggingFaceEmbeddings(
    model="sentence-transformers/all-MiniLM-L6-v2",
    device="cuda",  # Optional GPU acceleration
)
```

### embedding_factory() 사용하기

**이전(v0.3):**
```python
from ragas.embeddings import embedding_factory

embeddings = embedding_factory()  # Defaults to OpenAI
```

**이후(v0.4):**
```python
from ragas.embeddings import embedding_factory
from openai import AsyncOpenAI

embeddings = embedding_factory(
    provider="openai",
    model="text-embedding-3-small",
    client=AsyncOpenAI(api_key="sk-..."),
)
```

### 프롬프트 시스템

#### 데이터클래스 기반 프롬프트(PydanticPrompt) - 사용 중단됨

- **상태**: 레거시 프롬프트는 여전히 동작하지만 권장하지 않음
- **사용 중단**: 이제 모듈식 BasePrompt 아키텍처를 선호합니다
- **마이그레이션**: [프롬프트 시스템 마이그레이션](#prompt-system-migration) 섹션을 참고하세요

**이전(v0.3) - 사용 중단된 방식:**
```python
from ragas.prompt.pydantic_prompt import PydanticPrompt
from pydantic import BaseModel


class Input(BaseModel):
    query: str


class Output(BaseModel):
    is_relevant: bool


class RelevancePrompt(PydanticPrompt[Input, Output]):
    instruction = "Is this relevant?"
    input_model = Input
    output_model = Output
```

**이후(v0.4) - 권장 방식:**
```python
# Use BasePrompt classes instead - see Prompt System Migration section
from ragas.metrics.collections.faithfulness.util import FaithfulnessPrompt


class CustomPrompt(FaithfulnessPrompt):
    @property
    def instruction(self):
        return "Your custom instruction here"
```

### 레거시 지표 메서드

#### `single_turn_ascore(sample)` - 사용 중단됨

- **상태**: 레거시(비컬렉션) 지표에만 있음
- **사용 중단**: 대신 `ascore()`가 있는 컬렉션 지표를 사용하세요
- **일정**: 모든 지표가 마이그레이션되면 향후 릴리스에서 제거됩니다

**이전(v0.3) - 사용 중단됨:**
```python
sample = SingleTurnSample(user_input="...", response="...", ...)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4) - 권장:**
```python
result = await metric.ascore(user_input="...", response="...")
score = result.value
```

#### ContextUtilization

`ContextUtilization`은 이제 하위 호환성을 위한 `ContextPrecisionWithoutReference`의 래퍼입니다.

**이전(v0.3):**
```python
from ragas.metrics import ContextUtilization

metric = ContextUtilization(llm=llm)
score = await metric.single_turn_ascore(sample)
```

**이후(v0.4):**
```python
from ragas.metrics.collections import ContextUtilization

# or use the modern name directly:
from ragas.metrics.collections import ContextPrecisionWithoutReference

metric = ContextUtilization(llm=llm)  # Still works (wrapper)
# or
metric = ContextPrecisionWithoutReference(llm=llm)  # Preferred

result = await metric.ascore(user_input="...", response="...", retrieved_contexts=[...])
score = result.value
```

---

## 호환성을 깨는 변경 요약

다음은 v0.3과 v0.4 사이의 호환성을 깨는 변경의 전체 목록입니다.

| 변경 | v0.3 | v0.4 | 마이그레이션 |
|--------|------|------|-----------|
| **평가 방식** | `evaluate()` 함수 | `@experiment()` 데코레이터 | [평가에서 실험으로](#evaluation-to-experiment) 참고 |
| **지표 위치** | `ragas.metrics` | `ragas.metrics.collections` | 임포트 경로 업데이트 |
| **채점 메서드** | `single_turn_ascore(sample)` | `ascore(**kwargs)` | 메서드 호출 변경 |
| **점수 반환 유형** | `float` | `MetricResult` | `.value` 프로퍼티 사용 |
| **LLM 팩토리** | `instructor_llm_factory()` | `llm_factory()` | 통합 팩토리 사용 |
| **임베딩 방식** | 래퍼 클래스(LangChain) | 네이티브 공급자 | [임베딩 마이그레이션](#embeddings-migration) 참고 |
| **임베딩 메서드** | `embed_query()`, `embed_documents()` | `embed_text()`, `embed_texts()` | 메서드 호출 업데이트 |
| **ground_truths 매개변수** | `ground_truths: list[str]` | `reference: str` | 이름과 유형 변경 |
| **샘플 유형** | `SingleTurnSample` | `SingleTurnSample`(업데이트됨) | 샘플 생성 업데이트 |
| **프롬프트 시스템** | 데이터클래스 기반 | 함수 기반 | 사용자 지정 프롬프트 리팩터링 |

---

## 사용 중단과 제거

### v0.4에서 제거됨

이 기능들은 완전히 제거되었으며 오류를 일으킵니다.

- **`instructor_llm_factory()`** - 대신 `llm_factory()`를 사용하세요
- 컬렉션의 **AspectCritic** - 직접적인 대체 수단이 없습니다
- 컬렉션의 **SimpleCriteriaScore** - 직접적인 대체 수단이 없습니다
- **AnswerSimilarity** - 대신 `SemanticSimilarity`를 사용하세요

### 사용 중단됨(향후 릴리스에서 제거 예정)

이 기능들은 여전히 동작하지만 사용 중단 경고를 표시합니다.

- **`LangchainLLMWrapper`** - `llm_factory()`를 직접 사용하세요
- **`LlamaIndexLLMWrapper`** - `llm_factory()`를 직접 사용하세요
- **레거시 프롬프트 클래스** - 함수 기반 프롬프트로 마이그레이션하세요
- 레거시 지표의 **`single_turn_ascore()`** - `ascore()`가 있는 컬렉션 지표를 사용하세요

---

## v0.4의 새 기능(참고)

v0.4는 마이그레이션 요구 사항 외에도 몇 가지 새로운 기능을 도입합니다. v0.3에서 마이그레이션하는 데 꼭 필요하지는 않지만 업그레이드에 유용할 수 있습니다.

- **GPT-5 및 o 시리즈 지원** - 최신 OpenAI 모델에 대한 자동 제약 처리
- **모든 공급자 지원** - 하나의 `llm_factory()`가 모든 주요 공급자(Anthropic, Google, Azure 등)에서 동작
- **함수 기반 프롬프트** - 더 유연하고 조합하기 쉬운 프롬프트 정의
- **지표 데코레이터** - `@discrete_metric`, `@numeric_metric`, `@ranking_metric`으로 간소화된 사용자 지정 지표 생성
- **추론이 있는 MetricResult** - 선택적 설명이 포함된 구조화된 결과
- **향상된 지표 저장/불러오기** - 지표 구성의 쉬운 직렬화
- **더 나은 임베딩 지원** - 동기 및 비동기 임베딩 작업 모두 지원

새 기능에 대한 자세한 정보는 [v0.4 릴리스 노트](https://docs.ragas.io/en/stable/releases/v0.4.0/)를 참고하세요.

---

## 사용자 지정 지표 마이그레이션

`AspectCritic`이나 `SimpleCriteria`처럼 제거된 지표를 사용하고 있었다면, v0.4는 이를 대체할 데코레이터 기반 대안을 제공합니다. 다른 사용자 지정 지표에도 새로운 간소화된 지표 시스템을 사용할 수 있습니다.

### 이산 지표(범주형 출력)

**이전(v0.3) - AspectCritic:**
```python
from ragas.metrics import AspectCritic

metric = AspectCritic(name="clarity", allowed_values=["clear", "unclear"])
result = await metric.single_turn_ascore(sample)
```

**이후(v0.4) - @discrete_metric 데코레이터:**
```python
from ragas.metrics import discrete_metric


@discrete_metric(name="clarity", allowed_values=["clear", "unclear"])
def clarity(response: str) -> str:
    return "clear" if len(response) > 50 else "unclear"


metric = clarity()
result = await metric.ascore(response="...")
print(result.value)  # "clear" or "unclear"
```

모든 범주형 분류에 이산 지표를 사용하세요. 제거된 모든 지표(AspectCritic, SimpleCriteria)를 이 방법으로 대체할 수 있습니다.

### 수치 지표(연속 값)

수치 척도로 점수를 매길 때는 `@numeric_metric`을 사용하세요.

```python
from ragas.metrics import numeric_metric


@numeric_metric(name="length_score", allowed_values=(0.0, 1.0))
def length_score(response: str) -> float:
    return min(len(response) / 500, 1.0)


# Custom range
@numeric_metric(name="quality_score", allowed_values=(0.0, 10.0))
def quality_score(response: str) -> float:
    return 7.5


metric = length_score()
result = await metric.ascore(response="...")
print(result.value)  # float between 0 and 1
```

### 순위 지표(순서가 있는 목록)

여러 항목의 순위를 매기거나 정렬하려면 `@ranking_metric`을 사용하세요.

```python
from ragas.metrics import ranking_metric


@ranking_metric(name="context_rank", allowed_values=5)
def context_ranking(question: str, contexts: list[str]) -> list[str]:
    """Rank contexts by relevance."""
    scored = [(len(set(question.split()) & set(c.split())), c) for c in contexts]
    return [c for _, c in sorted(scored, reverse=True)]


metric = context_ranking()
result = await metric.ascore(question="...", contexts=[...])
print(result.value)  # Ranked list
```

### 요약

이 데코레이터들은 자동 검증, 타입 안전성, 오류 처리, 결과 래핑을 제공해, 사용자 지정 지표 코드를 v0.3의 50줄 이상에서 v0.4의 단 5-10줄로 줄여 줍니다.

---

## 흔한 문제와 해결 방법

### 문제: `instructor_llm_factory`에 대한 ImportError

**오류:**
```
ImportError: cannot import name 'instructor_llm_factory' from 'ragas.llms'
```

**해결 방법:**
```python
# Instead of this
from ragas.llms import instructor_llm_factory

# Use this
from ragas.llms import llm_factory
```

### 문제: 지표가 Float 대신 `MetricResult`를 반환함

**오류:**
```python
score = await metric.ascore(...)
print(score)  # Prints: MetricResult(value=0.85, reason=None)
```

**해결 방법:**
```python
result = await metric.ascore(...)
score = result.value  # Access the float value
print(score)  # Prints: 0.85
```

### 문제: `SingleTurnSample`에 `ground_truths`가 없음

**오류:**
```
TypeError: ground_truths is not a valid keyword
```

**해결 방법:**
```python
# Change from
sample = SingleTurnSample(..., ground_truths=["correct"])

# To
sample = SingleTurnSample(..., reference="correct")
```

## 도움 받기

마이그레이션 중에 문제가 발생하면 다음과 같이 하세요.

1. **문서 확인하기**
    - [지표 문서](../../concepts/metrics/available_metrics/index.md)
    - [컬렉션 API](../../concepts/metrics/overview/index.md)
    - [LLM 구성](../../concepts/index.md)

2. **GitHub 이슈**
    - [기존 이슈](https://github.com/explodinggradients/ragas/issues)를 검색하세요
    - 마이그레이션 관련 세부 정보로 새 이슈를 만드세요

3. **커뮤니티 지원**
    - [Discord 커뮤니티에 참여하세요](https://discord.gg/5djav8GGNZ)
    - 유지 관리자와의 [통화를 예약하세요](https://cal.com/shahul-ragas/30min)

---

## 요약

v0.4는 실험 기반 아키텍처로의 근본적인 전환을 나타내며, 평가, 분석, 반복 워크플로를 더 잘 통합할 수 있게 합니다. 호환성을 깨는 변경이 있지만, 모두 Ragas를 더 나은 실험 플랫폼으로 만들기 위한 것입니다.

마이그레이션 경로는 간단합니다.

1. `llm_factory()`를 사용하도록 LLM 초기화를 업데이트합니다
2. `ragas.metrics.collections`에서 지표를 임포트합니다
3. `single_turn_ascore()`를 `ascore()`로 바꿉니다
4. `ground_truths`의 이름을 `reference`로 바꿉니다
5. float 대신 `MetricResult` 객체를 처리합니다

이 기술적 변경은 다음을 가능하게 합니다.

- **더 나은 실험** - 더 깊은 분석을 위한, 추론이 포함된 구조화된 지표 결과
- **더 깔끔한 API** - 샘플 객체 대신 키워드 인수를 사용해 조합이 더 쉬워짐
- **통합된 워크플로** - 실험 파이프라인 안에서 매끄럽게 동작하도록 설계된 지표
- **향상된 기능** - 모든 공급자 지원과 자동 제약
- **미래 대비** - 업계 표준(instructor 라이브러리, 표준화된 패턴)을 기반으로 구축

실험 기반 아키텍처는 향후 릴리스에서도 계속 개선되며, 평가를 관리하고 분석하고 반복 개선하는 기능이 더 추가될 예정입니다.

마이그레이션이 순조롭기를 바랍니다! 막히는 부분이 있으면 저희가 도와드리겠습니다. 🎉
