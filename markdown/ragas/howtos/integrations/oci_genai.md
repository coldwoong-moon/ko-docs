<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/oci_genai/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OCI Gen AI 통합

이 안내서는 Oracle Cloud Infrastructure(OCI) Generative AI 모델을 Ragas와 함께 평가에 사용하는 방법을 보여 줍니다.

## 설치

먼저 OCI 의존성을 설치합니다.

```bash
pip install ragas[oci]
```

## 설정

### 1. OCI 인증 구성하기

다음 방법 중 하나로 OCI 구성을 설정합니다.

#### 방법 A: OCI CLI 구성
```bash
oci setup config
```

#### 방법 B: 환경 변수
```bash
export OCI_CONFIG_FILE=~/.oci/config
export OCI_PROFILE=DEFAULT
```

#### 방법 C: 수동 구성
```python
config = {
    "user": "ocid1.user.oc1..example",
    "key_file": "~/.oci/private_key.pem",
    "fingerprint": "your_fingerprint",
    "tenancy": "ocid1.tenancy.oc1..example",
    "region": "us-ashburn-1",
}
```

### 2. 필요한 ID 가져오기

다음이 필요합니다.

- **모델 ID**: OCI 모델 ID(예: `cohere.command`, `meta.llama-3-8b`)
- **컴파트먼트 ID**: OCI 컴파트먼트 OCID
- **엔드포인트 ID**(선택 사항): 사용자 지정 엔드포인트를 사용하는 경우

## 사용법

### 기본 사용법

```python
from ragas.llms import oci_genai_factory
from ragas import evaluate
from datasets import Dataset

# Initialize OCI Gen AI LLM
llm = oci_genai_factory(
    model_id="cohere.command", compartment_id="ocid1.compartment.oc1..example"
)

# Your dataset
dataset = Dataset.from_dict(
    {
        "question": ["What is the capital of France?"],
        "answer": ["Paris"],
        "contexts": [["France is a country in Europe. Its capital is Paris."]],
        "ground_truth": ["Paris"],
    }
)

# Evaluate with OCI Gen AI
result = evaluate(
    dataset,
    llm=llm,
    embeddings=None,  # You can use any embedding model
)
```

### 고급 구성

```python
from ragas.llms import oci_genai_factory
from ragas.run_config import RunConfig

# Custom OCI configuration
config = {
    "user": "ocid1.user.oc1..example",
    "key_file": "~/.oci/private_key.pem",
    "fingerprint": "your_fingerprint",
    "tenancy": "ocid1.tenancy.oc1..example",
    "region": "us-ashburn-1",
}

# Custom run configuration
run_config = RunConfig(timeout=60, max_retries=3)

# Initialize with custom config and endpoint
llm = oci_genai_factory(
    model_id="cohere.command",
    compartment_id="ocid1.compartment.oc1..example",
    config=config,
    endpoint_id="ocid1.endpoint.oc1..example",  # Optional
    run_config=run_config,
)
```

### 여러 모델과 함께 사용하기

```python
# Cohere Command model
llm_cohere = oci_genai_factory(
    model_id="cohere.command", compartment_id="ocid1.compartment.oc1..example"
)

# Meta Llama model
llm_llama = oci_genai_factory(
    model_id="meta.llama-3-8b", compartment_id="ocid1.compartment.oc1..example"
)

# Using with different endpoints
llm_endpoint = oci_genai_factory(
    model_id="cohere.command",
    compartment_id="ocid1.compartment.oc1..example",
    endpoint_id="ocid1.endpoint.oc1..example",
)
```

## 사용 가능한 모델

OCI Gen AI는 다음을 포함한 다양한 모델을 지원합니다.

- **Cohere**: `cohere.command`, `cohere.command-light`
- **Meta**: `meta.llama-3-8b`, `meta.llama-3-70b`
- **Mistral**: `mistral.mistral-7b-instruct`
- **그 밖의 모델**: 사용 가능한 최신 모델은 OCI 문서에서 확인하세요

## 오류 처리

OCI Gen AI 래퍼에는 포괄적인 오류 처리가 포함되어 있습니다.

```python
try:
    result = evaluate(dataset, llm=llm)
except Exception as e:
    print(f"Evaluation failed: {e}")
```

## 성능 고려 사항

1. **속도 제한**: OCI Gen AI에는 속도 제한이 있습니다. 적절한 재시도 구성을 사용하세요.
2. **타임아웃**: 사용 사례에 맞는 적절한 타임아웃을 설정하세요.
3. **배치 처리**: 래퍼는 여러 완성에 대한 배치 처리를 지원합니다.

## 문제 해결

### 흔한 문제

1. **인증 오류**
   ```
   Error: OCI SDK authentication failed
   ```
   해결 방법: OCI 구성과 자격 증명을 확인하세요.

2. **모델을 찾을 수 없음**
   ```
   Error: Model not found in compartment
   ```
   해결 방법: 컴파트먼트에 모델 ID가 있는지 확인하세요.

3. **권한 오류**
   ```
   Error: Insufficient permissions
   ```
   해결 방법: 사용자에게 Generative AI에 필요한 IAM 정책이 있는지 확인하세요.

### 디버그 모드

문제를 해결하려면 디버그 로깅을 활성화하세요.

```python
import logging

logging.basicConfig(level=logging.DEBUG)

# Your OCI Gen AI code here
```

## 예제

### 전체 평가 예제

```python
from ragas import evaluate
from ragas.llms import oci_genai_factory
from ragas.metrics import faithfulness, answer_relevancy, context_precision
from datasets import Dataset

# Initialize OCI Gen AI
llm = oci_genai_factory(
    model_id="cohere.command", compartment_id="ocid1.compartment.oc1..example"
)

# Create dataset
dataset = Dataset.from_dict(
    {
        "question": ["What is the capital of France?", "Who wrote Romeo and Juliet?"],
        "answer": [
            "Paris is the capital of France.",
            "William Shakespeare wrote Romeo and Juliet.",
        ],
        "contexts": [
            ["France is a country in Europe. Its capital is Paris."],
            ["Romeo and Juliet is a play by William Shakespeare."],
        ],
        "ground_truth": ["Paris", "William Shakespeare"],
    }
)

# Evaluate
result = evaluate(
    dataset, metrics=[faithfulness, answer_relevancy, context_precision], llm=llm
)

print(result)
```

### OCI Gen AI로 사용자 지정 지표 사용하기

```python
from ragas.metrics import MetricWithLLM


# Create custom metric using OCI Gen AI
class CustomMetric(MetricWithLLM):
    def __init__(self):
        super().__init__()
        self.llm = oci_genai_factory(
            model_id="cohere.command", compartment_id="ocid1.compartment.oc1..example"
        )


# Use in evaluation
result = evaluate(dataset, metrics=[CustomMetric()], llm=llm)
```

## 모범 사례

1. **적절한 모델 사용하기**: 평가 요구에 따라 모델을 선택하세요.
2. **비용 모니터링하기**: OCI Gen AI 사용에는 요금이 부과됩니다. 사용량을 모니터링하세요.
3. **오류 처리하기**: 운영 환경에서는 적절한 오류 처리를 구현하세요.
4. **캐싱 사용하기**: 반복되는 평가에는 캐싱을 활성화하세요.
5. **배치 작업**: 효율성을 위해 가능하면 배치 작업을 사용하세요.

## 지원

OCI Gen AI 통합과 관련된 문제는 다음을 참고하세요.

- OCI 문서 확인하기: https://docs.oracle.com/en-us/iaas/Content/generative-ai/
- OCI Python SDK: https://docs.oracle.com/en-us/iaas/tools/python/2.160.1/api/generative_ai.html
- Ragas GitHub 이슈: https://github.com/vibrantlabsai/ragas/issues
