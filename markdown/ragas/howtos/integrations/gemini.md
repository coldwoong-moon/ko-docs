<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/gemini/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Gemini 통합 안내서

이 안내서는 평가를 위해 Google의 Gemini 모델을 Ragas와 함께 설정하고 사용하는 방법을 다룹니다.

## 개요

Ragas는 자동 어댑터 선택으로 Google Gemini 모델을 지원합니다. 프레임워크는 새로운 `google-genai` SDK(권장)와 레거시 `google-generativeai` SDK 모두에서 동작합니다.

## 설정

### 사전 요구 사항

- Gemini API 접근 권한이 있는 Google API 키
- Python 3.8 이상
- Ragas 설치

### 설치

필요한 의존성을 설치합니다.

```bash
# Recommended: New Google GenAI SDK
pip install ragas google-genai

# Legacy (deprecated, support ends Aug 2025)
pip install ragas google-generativeai
```

## 구성

### 방법 1: 새 Google GenAI SDK 사용하기(권장)

새로운 `google-genai` SDK를 사용하는 것이 권장되는 방식입니다.

```python
import os
from google import genai
from ragas.llms import llm_factory

# Create client with API key
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

# Create LLM - adapter is auto-detected for google provider
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

### 방법 2: 레거시 SDK 사용하기(사용 중단됨)

기존 `google-generativeai` SDK는 여전히 동작하지만 사용 중단되었습니다(지원은 2025년 8월에 종료).

```python
import os
import google.generativeai as genai
from ragas.llms import llm_factory

# Configure with your API key
genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))

# Create client
client = genai.GenerativeModel("gemini-2.0-flash")

# Create LLM
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

### 방법 3: LiteLLM 프록시 사용하기(고급)

LiteLLM의 프록시 기능이 필요한 고급 사용 사례에서는 먼저 LiteLLM 프록시 서버를 설정한 다음 아래와 같이 사용합니다.

```python
import os
from openai import OpenAI
from ragas.llms import llm_factory

# Requires running: litellm --model gemini-2.0-flash
client = OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000",  # LiteLLM proxy endpoint
)

# Create LLM with explicit adapter selection
llm = llm_factory("gemini-2.0-flash", client=client, adapter="litellm")
```

## 지원되는 모델

Ragas는 모든 Gemini 모델에서 동작합니다.

- **최신**: `gemini-2.0-flash`(권장)
- **1.5 시리즈**: `gemini-1.5-pro`, `gemini-1.5-flash`
- **1.0 시리즈**: `gemini-1.0-pro`

최신 모델과 가격은 [Google AI Studio](https://aistudio.google.com/apikey)를 참고하세요.

## 임베딩 구성

Ragas 지표는 두 가지 범주로 나뉩니다.

1. **LLM 전용 지표**(임베딩이 필요하지 않음):
   - ContextPrecision
   - ContextRecall
   - Faithfulness
   - AspectCritic

2. **임베딩 의존 지표**(임베딩이 필요함):
   - AnswerCorrectness
   - AnswerRelevancy
   - AnswerSimilarity
   - SemanticSimilarity
   - ContextEntityRecall

### 자동 공급자 매칭

Gemini와 함께 Ragas를 사용하면 임베딩 공급자가 LLM 공급자에 **자동으로 맞춰집니다**. Gemini LLM을 제공하면 Ragas는 기본적으로 Google 임베딩을 사용합니다. **OpenAI API 키는 필요하지 않습니다.**

### 방법 1: 기본 임베딩(권장)

Ragas가 LLM을 바탕으로 적절한 임베딩을 자동으로 선택하게 합니다.

```python
import os
from datasets import Dataset
from google import genai
from ragas import evaluate
from ragas.llms import llm_factory
from ragas.metrics import (
    AnswerCorrectness,
    ContextPrecision,
    ContextRecall,
    Faithfulness,
)

# Initialize Gemini client (new SDK)
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Create sample evaluation data
data = {
    "question": ["What is the capital of France?"],
    "answer": ["Paris is the capital of France."],
    "contexts": [["France is a country in Western Europe. Paris is its capital."]],
    "ground_truth": ["Paris"],
}

dataset = Dataset.from_dict(data)

# Define metrics - embeddings are auto-configured for Google
metrics = [
    ContextPrecision(llm=llm),
    ContextRecall(llm=llm),
    Faithfulness(llm=llm),
    AnswerCorrectness(llm=llm),  # Uses Google embeddings automatically
]

# Run evaluation
results = evaluate(dataset, metrics=metrics)
print(results)
```

### 방법 2: 명시적 임베딩

임베딩을 명시적으로 제어하려면 따로 만들 수 있습니다. Google 임베딩은 여러 구성 옵션으로 동작합니다.

```python
import os
from google import genai
from ragas.llms import llm_factory
from ragas.embeddings import GoogleEmbeddings
from ragas.embeddings.base import embedding_factory
from datasets import Dataset
from ragas import evaluate
from ragas.metrics import (
    AnswerCorrectness,
    ContextPrecision,
    ContextRecall,
    Faithfulness,
)

# Initialize Gemini client (new SDK)
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Initialize Google embeddings (multiple options):

# Option A: Using the same client (recommended for new SDK)
embeddings = GoogleEmbeddings(client=client, model="gemini-embedding-001")

# Option B: Using embedding factory
embeddings = embedding_factory("google", model="gemini-embedding-001")

# Option C: Auto-import (creates client automatically)
embeddings = GoogleEmbeddings(model="gemini-embedding-001")

# Create sample evaluation data
data = {
    "question": ["What is the capital of France?"],
    "answer": ["Paris is the capital of France."],
    "contexts": [["France is a country in Western Europe. Paris is its capital."]],
    "ground_truth": ["Paris"],
}

dataset = Dataset.from_dict(data)

# Define metrics with explicit embeddings
metrics = [
    ContextPrecision(llm=llm),
    ContextRecall(llm=llm),
    Faithfulness(llm=llm),
    AnswerCorrectness(llm=llm, embeddings=embeddings),
]

# Run evaluation
results = evaluate(dataset, metrics=metrics)
print(results)
```

## 예제: 전체 평가

다음은 (자동 임베딩 공급자 매칭을 사용해) Gemini로 RAG 애플리케이션을 평가하는 전체 예제입니다.

```python
import os
from datasets import Dataset
from google import genai
from ragas import evaluate
from ragas.llms import llm_factory
from ragas.metrics import (
    AnswerCorrectness,
    ContextPrecision,
    ContextRecall,
    Faithfulness,
)

# Initialize Gemini client (new SDK)
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Create sample evaluation data
data = {
    "question": ["What is the capital of France?"],
    "answer": ["Paris is the capital of France."],
    "contexts": [["France is a country in Western Europe. Paris is its capital."]],
    "ground_truth": ["Paris"],
}

dataset = Dataset.from_dict(data)

# Define metrics - embeddings automatically use Google provider
metrics = [
    ContextPrecision(llm=llm),
    ContextRecall(llm=llm),
    Faithfulness(llm=llm),
    AnswerCorrectness(llm=llm),
]

# Run evaluation
results = evaluate(dataset, metrics=metrics)
print(results)
```

## 성능 고려 사항

### 모델 선택

- **gemini-2.0-flash**: 속도와 효율성에 가장 좋음
- **gemini-1.5-pro**: 복잡한 평가를 위한 더 나은 추론
- **gemini-1.5-flash**: 속도와 비용의 좋은 균형

### 비용 최적화

Gemini 모델은 비용 효율적입니다. 대규모 평가에는 다음과 같이 하세요.

1. 대부분의 지표에 `gemini-2.0-flash`를 사용합니다
2. 여러 평가에는 배치 처리를 고려합니다
3. 가능하면 프롬프트를 캐시합니다(Gemini는 프롬프트 캐싱을 지원합니다)

### 비동기 지원

처리량이 많은 평가에는 비동기 작업을 사용하세요.

```python
import os
from google import genai
from ragas.llms import llm_factory

# Create client (new SDK)
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Use in async evaluation
# response = await llm.agenerate(prompt, ResponseModel)
```

## 어댑터 선택

Ragas는 설정에 따라 적절한 어댑터를 자동으로 선택합니다.

```python
# Auto-detection happens automatically
# For Gemini: uses LiteLLM adapter
# For other providers: uses Instructor adapter

# Explicit selection (if needed)
llm = llm_factory(
    "gemini-2.0-flash",
    client=client,
    adapter="litellm",  # Explicit adapter selection
)

# Check auto-detected adapter
from ragas.llms.adapters import auto_detect_adapter

adapter_name = auto_detect_adapter(client, "google")
print(f"Using adapter: {adapter_name}")  # Output: Using adapter: litellm
```

## 문제 해결

### API 키 문제

```python
# Make sure your API key is set
import os

if not os.environ.get("GOOGLE_API_KEY"):
    raise ValueError("GOOGLE_API_KEY environment variable not set")
```

### 알려진 문제: Instructor 안전 설정(새 SDK)

새로운 `google-genai` SDK를 사용할 때 instructor 라이브러리가 유효하지 않은 안전 설정을 Gemini API에 보내는 알려진 업스트림 문제가 있습니다. 이 때문에 다음과 같은 오류가 발생할 수 있습니다.

```
Invalid value at 'safety_settings[5].category'... "HARM_CATEGORY_JAILBREAK"
```

**해결 방법:**

1. OpenAI 호환 엔드포인트를 사용합니다(현재로서는 권장):
```python
from openai import OpenAI

client = OpenAI(
    api_key=os.environ.get("GOOGLE_API_KEY"),
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
)
llm = llm_factory("gemini-2.0-flash", provider="openai", client=client)
```

2. 업스트림 이슈를 추적합니다: [instructor#1658](https://github.com/567-labs/instructor/issues/1658)

참고: 임베딩은 새 SDK에서 올바르게 동작합니다. 이 문제는 LLM 생성에만 영향을 줍니다.

### 속도 제한

Gemini에는 속도 제한이 있습니다. 운영 환경에서는 LLM 어댑터가 재시도와 타임아웃을 자동으로 처리합니다. 세밀한 제어가 필요하다면 HTTP 클라이언트 수준에서 클라이언트에 적절한 타임아웃이 올바르게 구성되어 있는지 확인하세요.

### 모델 사용 가능 여부

모델을 사용할 수 없는 경우:

1. [Google Cloud Console](https://console.cloud.google.com)에서 리전/할당량을 확인합니다
2. 지원되는 목록에서 다른 모델을 사용해 봅니다
3. API 키에 Generative AI API에 대한 접근 권한이 있는지 확인합니다

## 다른 공급자에서 마이그레이션하기

### OpenAI에서

```python
# Before: OpenAI-only
from openai import OpenAI

client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))
llm = llm_factory("gpt-4o", client=client)

# After: Gemini with new SDK
from google import genai

client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

### Anthropic에서

```python
# Before: Anthropic
from anthropic import Anthropic

client = Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))
llm = llm_factory("claude-3-sonnet", provider="anthropic", client=client)

# After: Gemini with new SDK
from google import genai

client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

### 레거시 google-generativeai SDK에서

```python
# Before: Legacy SDK (deprecated)
import google.generativeai as genai

genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))
client = genai.GenerativeModel("gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# After: New SDK (recommended)
from google import genai

client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

## 지표 컬렉션과 함께 사용하기(최신 방식)

최신 지표 컬렉션 API에서는 LLM과 임베딩을 모두 명시적으로 만들어야 합니다.

```python
import os
from google import genai
from ragas.llms import llm_factory
from ragas.embeddings import GoogleEmbeddings
from ragas.metrics.collections import AnswerCorrectness, ContextPrecision

# Create client (new SDK)
client = genai.Client(api_key=os.environ.get("GOOGLE_API_KEY"))

# Create LLM
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Create embeddings using the same client
embeddings = GoogleEmbeddings(client=client, model="gemini-embedding-001")

# Create metrics with explicit LLM and embeddings
metrics = [
    ContextPrecision(llm=llm),  # LLM-only metric
    AnswerCorrectness(llm=llm, embeddings=embeddings),  # Needs both
]

# Use metrics with your evaluation workflow
result = await metrics[1].ascore(
    user_input="What is the capital of France?",
    response="Paris",
    reference="Paris is the capital of France.",
)
```

**레거시 방식과의 주요 차이점:**

- 레거시 `evaluate()`: LLM 공급자에서 임베딩을 자동으로 만듭니다
- 최신 컬렉션: 각 지표에 임베딩을 명시적으로 전달합니다

이렇게 하면 더 세밀하게 제어할 수 있고 Gemini와 매끄럽게 동작합니다!

## 지원되는 지표

모든 Ragas 지표가 Gemini에서 동작합니다.

- 답변 정확성(Answer Correctness)
- 답변 관련성(Answer Relevancy)
- 답변 유사도(Answer Similarity)
- 측면 비평(Aspect Critique)
- 컨텍스트 정밀도(Context Precision)
- 컨텍스트 재현율(Context Recall)
- 컨텍스트 엔티티 재현율(Context Entities Recall)
- 충실성(Faithfulness)
- NLI 평가(NLI Eval)
- 응답 관련성(Response Relevancy)

자세한 내용은 [지표 레퍼런스](../../concepts/metrics/index.md)를 참고하세요.

## 고급: 사용자 지정 모델 매개변수

Gemini에 사용자 지정 매개변수를 전달합니다.

```python
llm = llm_factory(
    "gemini-2.0-flash",
    client=client,
    temperature=0.5,
    max_tokens=2048,
    top_p=0.9,
    top_k=40,
)
```

## 리소스

- [Google GenAI SDK 문서](https://googleapis.github.io/python-genai/)
- [Google Gemini API 문서](https://ai.google.dev/gemini-api/docs)
- [Ragas 지표 문서](../../concepts/metrics/index.md)
- [Ragas LLM Factory 안내서](https://docs.ragas.io/en/stable/howtos/llm-factory/)
