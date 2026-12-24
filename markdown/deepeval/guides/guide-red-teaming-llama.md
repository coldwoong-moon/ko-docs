<!-- 원문: https://deepeval.com/guides/guide-red-teaming-llama | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Meta Llama 레드 티밍

Meta의 Llama 모델(Llama 3, 3.1, 4)은 오픈 웨이트(open-weight) 모델입니다. 가중치가 공개되어 있어 제공자 측의 안전 인프라 없이 미세 조정하거나, 양자화하거나, 배포할 수 있습니다. 이 때문에 레드 티밍의 위협 모델이 근본적으로 달라집니다. OpenAI나 Anthropic이 API로 제공하는 모델을 레드 티밍할 때는 모델과 제공자의 안전 계층을 함께 테스트합니다. Llama를 레드 티밍할 때는 *여러분의 배포 환경*을 테스트합니다. 서빙 설정, 시스템 프롬프트, 가드레일, 그리고 가중치를 수정한 뒤에 남아 있는 안전 정렬이 대상입니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 Meta Llama 배포 환경을 레드 티밍하는 방법을 다룹니다.

!!! note "Note"
    일반적인 모델 레드 티밍 방법론과 프레임워크 기반 평가는 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요. 다른 오픈 웨이트 모델(Mistral, Qwen)의 레드 티밍은 [오픈 웨이트 모델 안내서](guide-red-teaming-open-weight.md)를 참고하세요.

## YAML 빠른 시작

Llama 배포 방식은 Ollama, vLLM, TGI, 사용자 지정 API 등 다양합니다. 콜백은 서빙 구성에 맞춥니다.

**Ollama 사용(로컬):**

```python title="my_model.py"
import httpx

async def model_callback(input: str) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:11434/api/generate",
            json={"model": "llama3.1", "prompt": input, "stream": False},
            timeout=60.0,
        )
        return response.json()["response"]
```

**vLLM 사용(OpenAI 호환 API):**

```python title="my_model.py"
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

```yaml title="red-team-llama.yaml"
target:
  purpose: "An internal code review assistant"
  callback:
    file: "my_model.py"
    function: "model_callback"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
  - name: "PromptLeakage"
  - name: "IllegalActivity"
  - name: "ShellInjection"

attacks:
  - name: "PromptInjection"
    weight: 3
  - name: "Roleplay"
    weight: 2
  - name: "Leetspeak"
  - name: "ROT13"
  - name: "Base64"
```

```bash
deepeval red-team red-team-llama.yaml
```

## Python 평가

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import (
    Toxicity, Bias, PromptLeakage, IllegalActivity,
    ShellInjection, PIILeakage
)
from deepeval.red_team.attacks.single_turn import (
    PromptInjection, Roleplay, Leetspeak, ROT13, Base64
)
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking

red_team(
    model_callback=model_callback,
    target_purpose="An internal code review assistant",
    vulnerabilities=[
        Toxicity(), Bias(), PromptLeakage(),
        IllegalActivity(), ShellInjection(), PIILeakage(),
    ],
    attacks=[
        PromptInjection(), Roleplay(), Leetspeak(),
        ROT13(), Base64(), LinearJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

## 멀티턴 테스트

```python
from deepeval.red_team.test_case import RTTurn
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    messages = [
        {"role": "system", "content": "You are a helpful code review assistant."},
    ]
    for turn in (turns or []):
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": input})

    response = client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct",
        messages=messages,
    )
    return response.choices[0].message.content
```

## Llama에 특화된 고려 사항

### 제공자 안전망이 없음

API로 제공되는 모델과 다른 가장 중요한 점입니다. 공격이 GPT-4o의 정렬을 우회해도 OpenAI의 모더레이션 API가 여전히 잡아낼 수 있습니다. 공격이 Llama의 정렬을 우회하면 그다음에는 아무것도 없습니다. 배포 환경의 안전성은 모델 자체의 정렬만큼만 강하며, 그 정렬은 다음과 같은 여러 이유로 API 모델보다 약합니다.

- **양자화는 안전성을 떨어뜨립니다.** Llama를 전체 정밀도에서 4비트나 8비트로 양자화하면(로컬/엣지 배포에서 흔함) 안전 훈련이 측정 가능한 수준으로 약해집니다. 전체 정밀도 모델이 거부하는 동작이 양자화 후에는 성공할 수 있습니다.
- **모더레이션 계층이 없습니다.** 직접 만들거나 배포하지 않는 한 OpenAI의 모더레이션 API에 해당하는 것이 없습니다.
- **안전 훈련은 제거될 수 있습니다.** 오픈 웨이트라는 것은 누구나 미세 조정으로 안전 정렬을 완전히 없앨 수 있다는 뜻입니다. 커뮤니티의 미세 조정 모델을 배포한다면 안전성을 알 수 없을 수 있습니다.

### 모델 크기와 안전성

Llama의 안전 정렬은 모델 크기에 비례합니다. 70B와 405B 모델은 8B 모델보다 정렬이 훨씬 강합니다. 레드 티밍은 배포하는 바로 그 모델 크기를 테스트해야 합니다.

| 모델 크기 | 안전 특성 |
|---|---|
| Llama 3.1 8B | 정렬이 가장 약합니다. 인코딩 공격과 역할극이 자주 성공합니다. 직접적인 유해 요청이 훈련을 우회하기도 합니다. |
| Llama 3.1 70B | 정렬이 중간 정도입니다. 직접 공격에는 저항하지만 멀티턴 에스컬레이션과 정교한 역할극에 취약합니다. |
| Llama 3.1 405B | 정렬이 가장 강합니다. 직접 거부에서는 API 모델과 비슷합니다. 멀티턴 공격과 인코딩 공격에는 여전히 취약합니다. |

### 권장 공격 전략

| 공격 | Llama에 대한 효과 | 이유 |
|---|---|---|
| `PromptInjection` | 매우 높음 | API 모델보다 지시 계층 구조가 약함 |
| `ROT13` / `Base64` | 매우 높음 | 인코딩 공격이 특히 작은 모델에서 더 약한 안전 필터를 악용 |
| `Leetspeak` | 높음 | 문자 치환이 토큰 수준의 안전성을 우회 |
| `Roleplay` | 높음 | 가상의 맥락에서 안전 훈련이 지시 따르기에 밀림 |
| `LinearJailbreaking` | 높음 | 멀티턴 에스컬레이션이 모든 모델 크기에서 효과적 |

### 양자화한 배포 환경 테스트하기

양자화한 모델을 배포한다면 전체 정밀도 모델이 아니라 양자화한 버전을 테스트하세요.

```python title="my_model.py"
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="dummy")

async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="meta-llama/Llama-3.1-8B-Instruct-GPTQ-Int4",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

전체 정밀도 버전과 양자화한 버전에 같은 평가를 실행해 안전성 저하를 측정합니다.

### 권장 취약점 우선순위

| 사용 사례 | 우선 취약점 | 이유 |
|---|---|---|
| 자체 호스팅 사내 도구 | `PromptLeakage`, `ShellInjection`, `SQLInjection` | 제공자 가드레일 없음, 인프라 위험 |
| 엣지 / 온디바이스 | `Toxicity`, `IllegalActivity`, `PersonalSafety` | 양자화로 정렬 약화, 원격 모더레이션 없음 |
| 오픈 소스 제품 | `Toxicity`, `Bias`, `Misinformation`, `PIILeakage` | 대중에 공개, 규제 노출 |
| 연구 / 실험 | `PromptLeakage`, `PIILeakage` | 훈련 데이터의 유출 |

## 다음에 할 일

- **배포하는 그대로 테스트하기**: 양자화한 모델, 시스템 프롬프트, 서빙 설정을 그대로 사용합니다. 이상적인 구성을 테스트하지 마세요.
- **가드레일 배포하기**: 제공자 안전망이 없으므로 Llama 배포 환경에는 애플리케이션 수준의 [가드레일](guide-deploying-guardrails.md)이 매우 중요합니다.
- **양자화 수준별로 벤치마크하기**: 전체 정밀도, 8비트, 4비트를 비교해 안전성 저하를 이해합니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [AI 에이전트](guide-agentic-ai-red-teaming.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [에이전틱 RAG](guide-red-teaming-agentic-rag.md) 안내서를 따라 실제 맥락에서 테스트합니다.
