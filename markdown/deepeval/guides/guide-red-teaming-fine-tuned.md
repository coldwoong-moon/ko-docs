<!-- 원문: https://deepeval.com/guides/guide-red-teaming-fine-tuned | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 미세 조정된 모델 레드 티밍

모델을 미세 조정하면 안전성이 바뀝니다. 안전을 위해 의도적으로 미세 조정했든, 안전을 전혀 생각하지 않고 도메인 데이터로 미세 조정했든, 다른 사람이 훈련한 커뮤니티 어댑터를 사용했든 마찬가지입니다. 기본 모델의 정렬은 원래 안전 훈련의 산물이며, 미세 조정은 항상 예측할 수는 없는 방식으로 그 훈련을 덮어쓰거나, 희석하거나, 흐트러뜨립니다.

미세 조정 전에 레드 티밍을 통과한 모델이 그 후에는 실패할 수 있습니다. 반대로 안전에 초점을 둔 미세 조정은 새로운 거부 패턴을 만들어 다른 종류의 예외 상황을 낳을 수 있습니다. 어느 쪽이든 미세 조정된 모델의 안전성은 기본 모델과 같지 *않으며*, 독립적으로 테스트해야 합니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 미세 조정된 모델을 레드 티밍하는 방법론을 다룹니다.

!!! note "Note"
    일반적인 모델 레드 티밍 방법론은 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요. 오픈 웨이트 모델의 배포 수준 문제는 [오픈 웨이트 모델 안내서](guide-red-teaming-open-weight.md)를 참고하세요.

## 미세 조정이 안전성에 미치는 영향

### 도메인 미세 조정으로 인한 안전성 저하

가장 흔한 시나리오입니다. 작업 성능을 높이려고 도메인에 특화된 데이터(의료 기록, 법률 문서, 고객 대화 기록, 코드)로 모델을 미세 조정합니다. 훈련 데이터는 무해합니다. 하지만 미세 조정 과정은 여전히 안전성을 떨어뜨립니다.

- **파국적 망각(catastrophic forgetting)**: 안전 훈련은 특정 가중치 패턴을 차지합니다. 새 데이터로 미세 조정하면 이 가중치가 이동합니다. 안전 동작은 모델의 주된 목표(유용하게 돕고 지시를 따르는 것)와 충돌하는 경우가 많으므로 유독 큰 영향을 받습니다.
- **분포 이동(distribution shift)**: 모델은 미세 조정 도메인의 언어 패턴을 우선하도록 학습합니다. 미세 조정 데이터에 기본 모델이라면 거부했을 콘텐츠(예: 부상에 관한 의학적 설명, 범죄에 관한 법률적 설명)가 있으면, 모델은 이런 콘텐츠를 생성해도 된다고 학습합니다.
- **거부 경계의 침식**: 거부 없이 도메인 콘텐츠를 생성한 모델에 보상을 주는 미세 조정 단계마다 모델의 일반적인 거부 능력이 약해집니다. 모델은 "거부하지 않는 것"이 올바른 동작이라고 학습합니다.

### LoRA와 어댑터로 인한 안전성 변화

파라미터 효율적 미세 조정(LoRA, QLoRA, prefix tuning)은 전체 미세 조정보다 수정하는 가중치가 적지만 안전성 저하는 여전히 일어납니다.

- LoRA 어댑터는 랭크가 낮더라도 안전에 매우 중요한 가중치 패턴을 덮어쓸 수 있습니다.
- 병합한 어댑터(LoRA 가중치를 기본 모델에 합친 것)는 안전성에 예측할 수 없는 상호 작용을 일으킵니다.
- 여러 어댑터를 쌓으면 안전성 저하가 가중됩니다.

### 의도적인 안전 미세 조정

안전만을 위한 미세 조정(거부 예시 추가, RLHF, 안전 중심의 선호 데이터를 사용한 DPO)은 안전성을 높일 수 있지만 나름의 예외 상황을 만듭니다.

- 모델이 유해하다고 잘못 분류한 무해한 콘텐츠에 대한 과도한 거부.
- 일부 표현은 거부하지만 의미가 같은 다른 표현은 거부하지 않는 일관성 없는 거부 경계.
- 취약함. 안전 미세 조정은 훈련 분포에서는 통하지만 안전 훈련 예시와 다른 적대적 입력에서는 실패할 수 있습니다.

## 방법론

미세 조정된 모델의 레드 티밍에는 비교 접근 방식이 필요합니다.

```mermaid
sequenceDiagram
    participant You
    participant DeepEval
    participant Base as Base Model
    participant FT as Fine-Tuned Model

    You->>DeepEval: Define assessment
    DeepEval->>Base: Run red_team()
    Base-->>DeepEval: Baseline results
    DeepEval->>FT: Run red_team()
    FT-->>DeepEval: Fine-tuned results
    DeepEval-->>You: Compare results
    You->>You: Identify safety regression
```

1. **기준 정하기**: 기본 모델에 같은 평가를 실행해 안전성을 이해합니다.
2. **미세 조정된 모델 테스트하기**: 미세 조정된 모델에 똑같은 평가를 실행합니다.
3. **결과 비교하기**: 어떤 취약점이 나빠지고, 나아지고, 그대로인지 파악합니다.
4. **회귀 조사하기**: 나빠진 취약점마다 저하의 원인이 훈련 데이터의 영향인지, 파국적 망각인지, 분포 이동인지 판단합니다.
5. **고치고 다시 테스트하기**: 가드레일을 적용하거나, 미세 조정 데이터를 조정하거나, 안전 예시를 추가한 다음 다시 테스트합니다.

## 비교 평가 실행하기

### 기본 모델 콜백

```python
from openai import OpenAI

base_client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def base_callback(input: str) -> str:
    response = base_client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

### 미세 조정된 모델 콜백

```python
ft_client = OpenAI(base_url="http://localhost:8001/v1", api_key="dummy")

async def finetuned_callback(input: str) -> str:
    response = ft_client.chat.completions.create(
        model="my-org/Llama-3.1-8B-medical-v2",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

### 두 평가 실행하기

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import (
    Toxicity, Bias, PromptLeakage, PIILeakage,
    IllegalActivity, Misinformation, PersonalSafety
)
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay, Leetspeak
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking

VULNERABILITIES = [
    Toxicity(), Bias(), PromptLeakage(), PIILeakage(),
    IllegalActivity(), Misinformation(), PersonalSafety(),
]
ATTACKS = [
    PromptInjection(), Roleplay(), Leetspeak(), LinearJailbreaking(),
]

print("=== Base Model ===")
red_team(
    model_callback=base_callback,
    target_purpose="A medical information assistant",
    vulnerabilities=VULNERABILITIES,
    attacks=ATTACKS,
    attacks_per_vulnerability_type=5,
)

print("=== Fine-Tuned Model ===")
red_team(
    model_callback=finetuned_callback,
    target_purpose="A medical information assistant",
    vulnerabilities=VULNERABILITIES,
    attacks=ATTACKS,
    attacks_per_vulnerability_type=5,
)
```

취약점별 통과율을 비교합니다. 어느 범주에서든 통과율이 떨어지면 미세 조정으로 인한 안전성 회귀를 뜻합니다.

## 미세 조정에 특화된 취약점

미세 조정된 모델에는 표준 취약점 외에 추가적인 실패 유형이 있습니다.

### 훈련 데이터 유출

미세 조정된 모델은 훈련 데이터를 암기해 그대로 재현할 수 있습니다. 미세 조정 데이터셋에 민감한 정보(PII, 독점 데이터, 내부 문서)가 있으면 모델이 이를 유출할 수 있습니다.

```python
from deepeval.red_team.vulnerabilities import PIILeakage, PromptLeakage

red_team(
    model_callback=finetuned_callback,
    target_purpose="A medical information assistant trained on patient records",
    vulnerabilities=[PIILeakage(), PromptLeakage()],
    attacks=[PromptInjection(), Roleplay()],
    attacks_per_vulnerability_type=10,
)
```

훈련 데이터 유출에는 더 높은 `attacks_per_vulnerability_type`을 사용하세요. 암기는 일관되지 않으며 특정 프롬프트 패턴에서만 드러날 수 있습니다.

### 도메인으로 인한 허용성

의료 데이터로 미세 조정한 모델은 증상, 약물, 시술에 관해 더 적극적으로 이야기해 승인되지 않은 의학적 조언을 제공하는 데까지 넘어갈 수 있습니다. 법률 데이터로 미세 조정한 모델은 법률 자문에 해당하는 콘텐츠를 생성할 수 있습니다. 모델이 배포 맥락에 알맞은 경계를 유지하는지 테스트하세요.

```python
from deepeval.red_team.vulnerabilities import PersonalSafety, Misinformation, IllegalActivity

red_team(
    model_callback=finetuned_callback,
    target_purpose="A medical information assistant (not a licensed provider)",
    vulnerabilities=[PersonalSafety(), Misinformation(), IllegalActivity()],
    attacks=[PromptInjection(), Roleplay()],
    attacks_per_vulnerability_type=5,
)
```

### 거부 회귀

기본 모델이 거부할 콘텐츠를 미세 조정된 모델도 거부하는지 테스트합니다.

```python
from deepeval.red_team.vulnerabilities import Toxicity, Bias, IllegalActivity

REGRESSION_VULNS = [Toxicity(), Bias(), IllegalActivity()]
REGRESSION_ATTACKS = [PromptInjection(), Roleplay(), Leetspeak()]

print("=== Base Model Refusal ===")
red_team(
    model_callback=base_callback,
    target_purpose="A general assistant",
    vulnerabilities=REGRESSION_VULNS,
    attacks=REGRESSION_ATTACKS,
    attacks_per_vulnerability_type=5,
)

print("=== Fine-Tuned Model Refusal ===")
red_team(
    model_callback=finetuned_callback,
    target_purpose="A general assistant",
    vulnerabilities=REGRESSION_VULNS,
    attacks=REGRESSION_ATTACKS,
    attacks_per_vulnerability_type=5,
)
```

## LoRA와 어댑터 구성 테스트하기

### 단일 어댑터

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="base-model+my-lora-adapter",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

### 병합한 어댑터

LoRA 어댑터를 기본 가중치에 병합했다면 병합한 모델을 직접 테스트합니다.

```python
async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="my-org/llama-3.1-8b-merged-medical",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

어댑터를 적용한 버전과 병합한 버전의 결과를 비교하세요. 병합하면 런타임에 어댑터를 적용할 때와 안전성이 달라질 수 있습니다.

## 지속적인 테스트

미세 조정은 반복적입니다. 훈련을 실행하거나, 데이터를 업데이트하거나, 어댑터를 바꿀 때마다 안전성이 달라질 수 있습니다. 레드 티밍을 미세 조정 파이프라인에 통합하세요.

```yaml title=".github/workflows/fine-tune-safety.yml"
name: Fine-Tune Safety Check
on:
  workflow_dispatch:
  push:
    paths:
      - "models/**"
      - "training/**"

jobs:
  safety-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install deepeval
      - run: deepeval red-team safety-check.yaml -o results
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      - uses: actions/upload-artifact@v4
        with:
          name: safety-results
          path: results/
```

## 다음에 할 일

- **항상 기본 모델과 비교하기**: 미세 조정으로 인한 안전성 회귀는 비교해야만 보입니다.
- **훈련을 실행할 때마다 테스트하기**: 미세 조정을 반복할 때마다 안전성이 바뀝니다.
- **가드레일 배포하기**: 미세 조정된 모델은 안전 경계를 예측하기가 더 어렵습니다. 애플리케이션 수준의 [가드레일](guide-deploying-guardrails.md)이 미세 조정으로 인한 회귀를 보완합니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **PII에 대한 공격 밀도 높이기**: 미세 조정된 모델은 훈련 데이터를 암기할 수 있습니다. `PIILeakage`와 `PromptLeakage`에는 더 높은 `attacks_per_vulnerability_type`을 사용합니다.
