<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/_caching/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ragas의 캐싱

캐싱을 사용하면 중복 계산을 피해 평가와 테스트셋 생성 속도를 높일 수 있습니다. LLM과 임베딩 모델의 응답을 캐시하는 데 완전 일치 캐싱(Exact Match Caching)을 사용합니다.

로컬 디스크 캐시를 사용해 캐시된 응답을 저장하는 [DiskCacheBackend](https://docs.ragas.io/en/stable/references/cache/#ragas.cache.DiskCacheBackend)를 사용할 수 있습니다. [CacheInterface](https://docs.ragas.io/en/stable/references/cache/#ragas.cache.CacheInterface)를 구현해 자신만의 사용자 지정 캐시 도구를 구현할 수도 있습니다.

## 최신 LLM 및 임베딩에서 캐싱 사용하기

새로운 지표 컬렉션과 실험은 간단한 인터페이스로 캐싱을 지원합니다.

### 빠른 시작

```python
from ragas.cache import DiskCacheBackend
from ragas.llms import llm_factory
from openai import OpenAI

# Create cache once
cache = DiskCacheBackend()

# Use with LLM factory
client = OpenAI(api_key="...")
llm = llm_factory("gpt-4o-mini", client=client, cache=cache)

# All LLM calls are now cached!
from pydantic import BaseModel


class Response(BaseModel):
    answer: str


response = llm.generate("Evaluate this...", Response)
```

### llm_factory로 캐싱하기

```python
from ragas.cache import DiskCacheBackend
from ragas.llms import llm_factory
from openai import OpenAI

# Create cache instance
cache = DiskCacheBackend()

# Create LLM with caching
client = OpenAI(api_key="...")
llm = llm_factory("gpt-4o-mini", client=client, cache=cache)

# First call - makes API request and caches result
response1 = llm.generate("Evaluate this text", Response)

# Second call - returns cached result instantly
response2 = llm.generate("Evaluate this text", Response)

# Result: Same output, 60x faster, $0 cost
```

### embedding_factory로 캐싱하기

```python
from ragas.cache import DiskCacheBackend
from ragas.embeddings import embedding_factory
from openai import OpenAI

cache = DiskCacheBackend()
client = OpenAI(api_key="...")

embeddings = embedding_factory("openai", client=client, cache=cache)

# First call - makes API request
vector1 = embeddings.embed_text("Some text to embed")

# Second call - instant cache hit
vector2 = embeddings.embed_text("Some text to embed")

assert vector1 == vector2  # Identical results
```

### 실험에서 캐싱하기

캐싱은 같은 평가를 여러 번 실행하는 실험에서 특히 강력합니다.

```python
from ragas import experiment, Dataset
from ragas.cache import DiskCacheBackend
from ragas.llms import llm_factory
from ragas.metrics.collections import FactualCorrectness

# Setup cached LLM once
cache = DiskCacheBackend()
llm = llm_factory("gpt-4o-mini", client=client, cache=cache)

# Use in metric
metric = FactualCorrectness(llm=llm)


@experiment()
async def evaluate_model(row):
    score = metric.score(response=row["response"], reference=row["reference"])
    return {**row, "factual_correctness": score.value, "reason": score.reason}


# Load your dataset
dataset = Dataset.from_list(
    [
        {"response": "Paris is the capital of France", "reference": "Paris"},
        {"response": "London is the capital of UK", "reference": "London"},
    ]
)

# First run - makes API calls and caches results
print("First run (populating cache)...")
results1 = await evaluate_model.arun(dataset)
# Takes ~2 seconds for 2 samples

# Second run - uses cache, nearly instant!
print("Second run (using cache)...")
results2 = await evaluate_model.arun(dataset)
# Takes ~0.1 seconds for 2 samples

# Results are identical, but 20x faster!
```

### 캐시 관리

#### 캐시 비우기

```python
# Clear all cached data
cache = DiskCacheBackend()
cache.cache.clear()
```

#### 크기 제한 설정하기

```python
# Limit cache to 1GB
cache = DiskCacheBackend()
cache.cache.reset("size_limit", 1e9)  # 1GB
cache.cache.reset("cull_limit", 10)  # Remove 10% when full
```

#### 캐시 위치

기본적으로 캐시는 `.cache/` 디렉터리에 저장됩니다. 다음과 같이 변경할 수 있습니다.

```python
cache = DiskCacheBackend(cache_dir="my_custom_cache")
```

### 캐싱의 이점

1. **비용 절감**: 동일한 입력에 대한 반복적인 API 호출을 피합니다(50-60% 절감)
2. **속도**: 캐시된 호출은 거의 즉시 반환됩니다(60배 이상 빠름)
3. **개발**: API 호출을 기다리지 않고 빠르게 반복합니다
4. **재현성**: 같은 입력은 항상 같은 결과를 반환합니다

다음과 같은 경우 캐시 적중이 발생합니다.

- ✅ 같은 프롬프트/텍스트(완전 일치)
- ✅ 같은 모델 매개변수(temperature, max_tokens 등)
- ✅ 같은 응답 모델/구조(LLM의 경우)

다음과 같은 경우 캐시 미스가 발생합니다.

- ❌ 다른 프롬프트/텍스트
- ❌ 다른 매개변수
- ❌ 다른 응답 모델

### 안티패턴(캐시하지 말아야 할 때)

- ❌ **비결정적 프롬프트**: 프롬프트에 무작위 요소나 타임스탬프가 들어 있는 경우
- ❌ **높은 temperature**: temperature가 0.7보다 큰 경우(응답이 너무 많이 달라짐)
- ❌ **스트리밍 응답**: 스트리밍에서는 캐싱이 동작하지 않습니다
- ❌ **실시간 데이터**: 응답이 현재 상태를 반영해야 하는 경우

### 환경별 참고 사항

**노트북**: 셀을 실행하거나 커널을 다시 시작해도 캐시가 유지됩니다

**웹 애플리케이션**: 더 나은 성능을 위해 여러 요청에서 캐시를 공유하세요

**서버리스 함수**: `/tmp` 디렉터리를 사용하세요.

```python
cache = DiskCacheBackend(cache_dir="/tmp/.cache")
```

**분산 워커**: 캐시는 프로세스 안전하지만, 처리량이 많은 시스템에서는 `CacheInterface`로 Redis 백엔드를 구현하는 것을 고려하세요

### 예상 성능

| 시나리오 | 시간 | 비용 |
|----------|------|------|
| 첫 실행(샘플 100개) | 약 2분 | $0.50 |
| 두 번째 실행(캐시됨) | 약 2초 | $0.00 |
| **속도 향상** | **60배 빠름** | **100% 절감** |

---

## 레거시 캐싱(사용 중단됨)

!!! warning "사용 중단됨"
    `LangchainLLMWrapper`를 사용하는 이 방식은 사용 중단되었으며 v1.0에서 제거됩니다. 위에서 보여 준 `llm_factory()`와 `embedding_factory()`를 사용하는 최신 방식을 사용하세요.

### LangchainLLMWrapper로 레거시 캐싱 사용하기

레거시 LLM 및 임베딩 모델에서 [DiskCacheBackend](https://docs.ragas.io/en/stable/references/cache/#ragas.cache.DiskCacheBackend)를 사용하는 방법을 살펴보겠습니다.

```python
from ragas.cache import DiskCacheBackend

cacher = DiskCacheBackend()

# check if the cache is empty and clear it
print(len(cacher.cache))
cacher.cache.clear()
print(len(cacher.cache))
```

캐시 도구를 사용해 LLM과 임베딩 모델을 만듭니다. 여기서는 [langchain-openai](https://github.com/langchain-ai/langchain-openai)의 `ChatOpenAI`를 예로 사용합니다.

```python
from langchain_openai import ChatOpenAI
from ragas.llms import LangchainLLMWrapper

cached_llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o"), cache=cacher)
```

```python
# if you want to see the cache in action, set the logging level to debug
import logging
from ragas.utils import set_logging_level

set_logging_level("ragas.cache", logging.DEBUG)
```

이제 간단한 평가를 실행해 보겠습니다.

```python
from ragas import evaluate
from ragas import EvaluationDataset

from ragas.metrics import FactualCorrectness, AspectCritic
from datasets import load_dataset

# Define Answer Correctness with AspectCritic
answer_correctness = AspectCritic(
    name="answer_correctness",
    definition="Is the answer correct? Does it match the reference answer?",
    llm=cached_llm,
)

metrics = [answer_correctness, FactualCorrectness(llm=cached_llm)]

# load the dataset
dataset = load_dataset("vibrantlabsai/amnesty_qa", "english_v3", trust_remote_code=True)
eval_dataset = EvaluationDataset.from_hf_dataset(dataset["eval"])

# evaluate the dataset
results = evaluate(
    dataset=eval_dataset,
    metrics=metrics,
)

results
```

로컬 컴퓨터에서 실행하는 데 거의 2분이 걸렸습니다. 이제 캐시가 동작하는 모습을 보기 위해 다시 실행해 보겠습니다.

```python
results = evaluate(
    dataset=eval_dataset,
    metrics=metrics,
)

results
```

거의 즉시 실행됩니다.

`generator_llm`을 캐시된 버전으로 바꾸면 테스트셋 생성에도 사용할 수 있습니다. 자세한 내용은 [테스트셋 생성](../../getstarted/rag_testset_generation.md) 섹션을 참고하세요.
