<!-- 원문: https://docs.ragas.io/en/stable/howtos/customizations/run_config/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 타임아웃과 속도 제한 사용자 지정하기

`llm_factory`와 함께 컬렉션 API를 사용할 때는 LLM 클라이언트에서 직접 타임아웃과 재시도를 구성합니다.

## OpenAI 클라이언트 구성

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory
from ragas.metrics.collections import Faithfulness

# Configure timeout and retries on the client
client = AsyncOpenAI(
    timeout=60.0,  # 60 second timeout
    max_retries=5,  # Retry up to 5 times on failures
)

llm = llm_factory("gpt-4o-mini", client=client)

# Use with metrics
scorer = Faithfulness(llm=llm)
result = scorer.score(
    user_input="When was the first super bowl?",
    response="The first superbowl was held on Jan 15, 1967",
    retrieved_contexts=[
        "The First AFL–NFL World Championship Game was an American football game played on January 15, 1967, at the Los Angeles Memorial Coliseum in Los Angeles."
    ],
)
```

### 사용 가능한 옵션

| 매개변수 | 기본값 | 설명 |
|-----------|---------|-------------|
| `timeout` | 600.0 | 초 단위 요청 타임아웃 |
| `max_retries` | 2 | 실패한 요청의 재시도 횟수 |

### 세밀한 타임아웃 제어

타임아웃 유형별로 더 세밀하게 제어하려면 다음과 같이 합니다.

```python
import httpx
from openai import AsyncOpenAI

client = AsyncOpenAI(
    timeout=httpx.Timeout(
        60.0,  # Total timeout
        connect=5.0,  # Connection timeout
        read=30.0,  # Read timeout
        write=10.0,  # Write timeout
    ),
    max_retries=3,
)
```

!!! tip "공급자 문서"
    각 LLM 공급자에는 고유한 클라이언트 구성 옵션이 있습니다. 공급자의 SDK 문서를 참고하세요.
    
    - [OpenAI Python SDK](https://github.com/openai/openai-python)
    - [Anthropic Python SDK](https://github.com/anthropics/anthropic-sdk-python)


## 레거시 지표 API

다음 예제는 `RunConfig`를 사용하는 레거시 지표 API 패턴을 사용합니다. 새 프로젝트에는 위에서 보여 준 클라이언트 수준 구성과 함께 컬렉션 기반 API를 사용하는 것이 좋습니다.

!!! warning "사용 중단 일정"
    이 API는 버전 0.4에서 사용 중단되고 버전 1.0에서 제거됩니다. 컬렉션 기반 API로 마이그레이션하세요.

### RunConfig 매개변수

```python
from ragas.run_config import RunConfig

run_config = RunConfig(
    timeout=180,  # Max seconds per operation (default: 180)
    max_retries=10,  # Retry attempts (default: 10)
    max_wait=60,  # Max seconds between retries (default: 60)
    max_workers=16,  # Concurrent workers (default: 16)
    log_tenacity=False,  # Log retry attempts (default: False)
    seed=42,  # Random seed (default: 42)
)
```

### Evaluate와 함께 사용하기

```python
from langchain_openai import ChatOpenAI
from ragas.llms import LangchainLLMWrapper
from ragas import EvaluationDataset, SingleTurnSample, evaluate
from ragas.metrics import Faithfulness
from ragas.run_config import RunConfig

# Legacy LLM setup
llm = LangchainLLMWrapper(ChatOpenAI(model="gpt-4o"))

# Configure run settings
run_config = RunConfig(max_workers=64, timeout=60)

# Use with evaluate
results = evaluate(
    dataset=eval_dataset,
    metrics=[Faithfulness(llm=llm)],
    run_config=run_config,
)
```
