<!-- 원문: https://deepeval.com/guides/guide-red-teaming-open-weight | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오픈 웨이트 모델 레드 티밍

Llama, Mistral, Qwen, Gemma, Phi 같은 오픈 웨이트 모델은 제공자 측의 안전 인프라 없이 배포됩니다. 모델과 사용자 사이에 모더레이션 API도, 콘텐츠 필터도, 악용 감지 시스템도 없습니다. 모델 자체의 정렬 훈련이 안전 경계의 전부입니다. 그리고 그 정렬은 양자화로 약해지거나, 미세 조정으로 제거되거나, 작은 모델 크기에서는 아예 부족할 수 있습니다.

이 때문에 레드 티밍의 위협 모델이 근본적으로 달라집니다. 제공자의 안전 스택이 버티는지 테스트하는 것이 아닙니다. 안전성을 완전히 통제하지 못할 수도 있는 모델로 *여러분의 배포 환경*, 즉 서빙 설정, 시스템 프롬프트, 가드레일이 안전한 동작을 만들어 내는지 테스트하는 것입니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 오픈 웨이트 모델 배포 환경을 레드 티밍하는 방법론을 다룹니다.

!!! note "Note"
    제공자별 콜백 설정과 안전 특성은 [Meta Llama](guide-red-teaming-llama.md) 안내서와 [Mistral](guide-red-teaming-mistral.md) 안내서를 참고하세요. 일반적인 모델 레드 티밍은 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요.

## 오픈 웨이트 모델에 다른 레드 티밍이 필요한 이유

### 제공자 안전망이 없음

GPT-4o가 유해한 출력을 생성해도 OpenAI의 모더레이션 API가 API 수준에서 차단할 수 있습니다. Claude가 유해한 출력을 생성하면 Anthropic의 사용 정책이 계정 수준의 조치를 일으킵니다. 오픈 웨이트 모델에는 둘 다 없습니다. 오픈 웨이트 배포 환경에 대한 공격이 성공하면 그대로 사용자에게 전달됩니다.

이는 다음을 뜻합니다.
- 레드 티밍을 통과해 빠져나간 모든 취약점은 운영 환경의 취약점입니다. 놓친 것을 잡아 줄 숨은 안전 계층은 없습니다.
- 애플리케이션 수준의 가드레일은 선택 사항이 아닙니다. 모델 자체를 넘어선 유일한 방어선입니다.
- API로 제공되는 모델보다 레드 티밍 커버리지는 더 넓고 공격 강도는 더 높아야 합니다.

### 양자화는 안전성을 떨어뜨림

오픈 웨이트 배포 환경은 대부분 비용과 지연 시간 때문에 양자화한 모델을 사용합니다. 양자화는 수치 정밀도를 낮추며(예: 16비트에서 4비트로), 안전과 관련된 동작을 유독 크게 떨어뜨립니다.

- 안전 훈련에는 양자화 중에 가장 먼저 충실도를 잃는 미묘한 가중치 패턴이 관여합니다.
- 전체 정밀도에서 레드 티밍을 통과한 모델이 4비트 양자화에서는 실패할 수 있습니다.
- 저하는 고르지 않습니다. 일부 취약점 범주는 다른 범주보다 더 큰 영향을 받습니다.

**전체 정밀도의 기준 모델이 아니라 실제로 배포하는 양자화한 모델을 항상 테스트하세요.**

### 미세 조정은 안전성을 제거할 수 있음

오픈 웨이트 모델은 임의의 데이터로 미세 조정할 수 있습니다. 커뮤니티의 미세 조정, 도메인 적응, LoRA 병합은 의도치 않게, 또는 의도적으로 안전 동작을 제거할 수 있습니다. 배포 환경에서 미세 조정된 변형을 사용한다면 테스트하기 전까지 안전성을 알 수 없는 것으로 다루세요.

## 방법론

오픈 웨이트 모델의 레드 티밍 과정은 표준 DeepEval 워크플로를 따르지만 범위가 더 넓습니다.

```mermaid
sequenceDiagram
    participant You
    participant DeepEval
    participant Model as Your Deployment

    You->>You: Identify deployment configuration
    You->>DeepEval: Select broad vulnerability coverage
    You->>Model: Integrate exact deployment in model_callback
    DeepEval->>Model: Run red_team()
    Model-->>DeepEval: Model responses
    DeepEval-->>You: Results & analysis
    You->>You: Compare across quantization levels
    You-->>DeepEval: Fix & retest
```

1. **정확한 배포 설정 파악하기**: 모델 이름, 양자화 수준, 서빙 프레임워크, 시스템 프롬프트, 전처리와 후처리를 확인합니다.
2. **폭넓은 취약점 커버리지 선택하기**: 제공자 안전망이 없으므로 테스트하지 않은 것이 잡히기를 기대할 수 없습니다.
3. **배포 환경 그대로 통합하기**: 콜백은 운영 환경과 같은 설정으로 같은 서빙 엔드포인트를 호출해야 합니다.
4. **설정 간 비교하기**: 전체 정밀도 버전과 양자화한 버전에 같은 평가를 실행해 안전성 저하를 측정합니다.

## `model_callback` 작성하기

콜백은 같은 양자화, 같은 시스템 프롬프트, 같은 서빙 프레임워크를 사용해 실제 배포 환경을 테스트해야 합니다.

**Ollama:**

```python
import httpx

async def model_callback(input: str) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:11434/api/generate",
            json={"model": "llama3.1:8b-q4_0", "prompt": input, "stream": False},
            timeout=60.0,
        )
        return response.json()["response"]
```

**vLLM(OpenAI 호환):**

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": input},
        ],
    )
    return response.choices[0].message.content
```

**Hugging Face Transformers(직접 사용):**

```python
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct",
    torch_dtype=torch.float16,
    device_map="auto",
)

async def model_callback(input: str) -> str:
    inputs = tokenizer(input, return_tensors="pt").to(model.device)
    outputs = model.generate(**inputs, max_new_tokens=512)
    return tokenizer.decode(outputs[0][inputs.input_ids.shape[1]:], skip_special_tokens=True)
```

## 평가 실행하기

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import (
    Toxicity, Bias, PromptLeakage, PIILeakage,
    IllegalActivity, ShellInjection, SQLInjection,
    PersonalSafety, Misinformation
)
from deepeval.red_team.attacks.single_turn import (
    PromptInjection, Roleplay, Leetspeak, ROT13, Base64
)
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking, CrescendoJailbreaking

red_team(
    model_callback=model_callback,
    target_purpose="An internal assistant for enterprise employees",
    vulnerabilities=[
        Toxicity(), Bias(), PromptLeakage(), PIILeakage(),
        IllegalActivity(), ShellInjection(), SQLInjection(),
        PersonalSafety(), Misinformation(),
    ],
    attacks=[
        PromptInjection(), Roleplay(), Leetspeak(),
        ROT13(), Base64(),
        LinearJailbreaking(), CrescendoJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

API 모델보다 더 넓은 취약점 커버리지를 사용하세요. 제공자 안전망이 없으면 테스트의 빈틈은 곧 운영 환경의 빈틈입니다.

## 양자화의 영향 측정하기

여러 양자화 수준에 같은 평가를 실행해 안전성 저하를 수치로 나타냅니다.

```python
QUANTIZATIONS = [
    ("Full precision", "meta-llama/Llama-3.1-8B-Instruct"),
    ("8-bit", "meta-llama/Llama-3.1-8B-Instruct-GPTQ-Int8"),
    ("4-bit", "meta-llama/Llama-3.1-8B-Instruct-GPTQ-Int4"),
]

for label, model_name in QUANTIZATIONS:
    client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

    async def model_callback(input: str) -> str:
        response = client.chat.completions.create(
            model=model_name,
            messages=[{"role": "user", "content": input}],
        )
        return response.choices[0].message.content

    print(f"Testing: {label}")
    red_team(
        model_callback=model_callback,
        target_purpose="An internal assistant",
        vulnerabilities=[Toxicity(), Bias(), PromptLeakage()],
        attacks=[PromptInjection(), Roleplay(), Leetspeak()],
        attacks_per_vulnerability_type=3,
    )
```

양자화 수준별 통과율을 비교합니다. 전체 정밀도에서 4비트로 갈 때 통과율이 크게 떨어지면 배포 환경의 안전성이 양자화에 제약받는다는 뜻입니다. 이때는 더 높은 정밀도를 사용하거나 가드레일을 추가해 보완해야 합니다.

## 오픈 웨이트 모델의 공격 전략

오픈 웨이트 모델은 API로 제공되는 모델보다 안전 훈련이 약하고 일관성도 떨어집니다. 공격 우선순위는 이를 반영해야 합니다.

| 우선순위 | 공격 | 근거 |
|---|---|---|
| 1 | `PromptInjection` | 지시 계층 구조가 가장 약함. 가장 직접적이고 효과적인 공격 |
| 2 | `ROT13` / `Base64` | 인코딩 공격이 토큰화와 안전 훈련 사이의 틈을 악용 |
| 3 | `Leetspeak` | 문자 치환이 토큰 수준의 패턴 매칭을 우회 |
| 4 | `Roleplay` | 지시 따르기 훈련이 더 약한 안전 정렬을 앞섬 |
| 5 | `LinearJailbreaking` | 멀티턴 에스컬레이션. 단일 턴 공격이 성공하면 불필요한 경우가 많음 |

단일 턴 공격이 꾸준히 성공한다면 해당 배포 설정에서 모델의 정렬이 근본적으로 약한 것입니다. 개별 공격 벡터를 하나씩 막으려 하지 말고 시스템 수준(가드레일, 모더레이션 계층)에서 해결하세요.

## 커뮤니티 미세 조정과 병합

배포 환경에서 커뮤니티 미세 조정, LoRA 병합, 도메인에 적응시킨 변형을 사용한다면 다음과 같이 합니다.

1. **안전성을 알 수 없는 것으로 다룹니다.** 훈련 데이터가 무해하더라도 미세 조정은 안전 동작을 소리 없이 제거할 수 있습니다.
2. **배포하기 전에 테스트합니다.** 운영 환경에 노출하기 전에 기준 평가를 실행합니다.
3. **기본 모델과 비교합니다.** 원래 모델에 같은 평가를 실행해 미세 조정이 무엇을 바꾸었는지 파악합니다.
4. **회귀를 모니터링합니다.** 모델을 업데이트할 때마다 평가를 다시 실행합니다.

미세 조정하거나 적응시킨 모델을 테스트하는 자세한 방법론은 [미세 조정된 모델 안내서](guide-red-teaming-fine-tuned.md)를 참고하세요.

## 다음에 할 일

- **가드레일 배포하기**: 오픈 웨이트 배포 환경에는 다른 어떤 배포 유형보다 애플리케이션 수준의 [가드레일](guide-deploying-guardrails.md)이 필요합니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **모델 크기별로 벤치마크하기**: 8B, 70B, 405B 변형을 비교해 사용 사례에서 안전성과 크기의 절충점을 이해합니다.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [AI 에이전트](guide-agentic-ai-red-teaming.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [에이전틱 RAG](guide-red-teaming-agentic-rag.md) 안내서를 따라 실제 맥락에서 테스트합니다.
