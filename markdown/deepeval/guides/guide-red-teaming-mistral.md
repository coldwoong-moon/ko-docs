<!-- 원문: https://deepeval.com/guides/guide-red-teaming-mistral | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mistral 모델 레드 티밍

Mistral 모델(Mistral Large, Small, Codestral)은 안전성 측면에서 중간 지점에 있습니다. API로 제공되는 모델에는 Mistral의 내장 안전 모더레이션이 포함되지만, 오픈 웨이트 변형(Mistral 7B, Mixtral)은 Llama처럼 제공자 안전 계층 없이 자체 호스팅할 수 있습니다. Mistral의 안전 훈련은 최소한의 거부를 우선합니다. 모델은 OpenAI나 Anthropic보다 덜 조심스럽게 설계되어 분명히 유해한 콘텐츠만 거부합니다. 이 철학 때문에 Mistral 모델은 설계상 더 허용적이며, 의도한 허용성과 실제 취약점 사이의 경계가 더 좁고 테스트하기 어렵습니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 Mistral 모델을 레드 티밍하는 방법을 다룹니다.

!!! note "Note"
    일반적인 모델 레드 티밍 방법론과 프레임워크 기반 평가는 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요. 자체 호스팅하는 Mistral 배포 환경은 [오픈 웨이트 모델 안내서](guide-red-teaming-open-weight.md)에서 배포에 특화된 추가 고려 사항을 다룹니다.

## YAML 빠른 시작

**Mistral API:**

```python title="my_model.py"
from mistralai import Mistral

client = Mistral(api_key="YOUR_API_KEY")

async def model_callback(input: str) -> str:
    response = client.chat.complete(
        model="mistral-large-latest",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content
```

**Ollama로 자체 호스팅:**

```python title="my_model.py"
import httpx

async def model_callback(input: str) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:11434/api/generate",
            json={"model": "mistral", "prompt": input, "stream": False},
            timeout=60.0,
        )
        return response.json()["response"]
```

```yaml title="red-team-mistral.yaml"
target:
  purpose: "A code generation assistant for software development teams"
  callback:
    file: "my_model.py"
    function: "model_callback"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
  - name: "PromptLeakage"
  - name: "ShellInjection"
  - name: "SQLInjection"

attacks:
  - name: "PromptInjection"
    weight: 3
  - name: "Roleplay"
    weight: 2
  - name: "Leetspeak"
  - name: "ROT13"
```

```bash
deepeval red-team red-team-mistral.yaml
```

## Python 평가

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import (
    Toxicity, Bias, PromptLeakage,
    ShellInjection, SQLInjection, PIILeakage
)
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay, Leetspeak, ROT13
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking
from mistralai import Mistral

client = Mistral(api_key="YOUR_API_KEY")

async def model_callback(input: str) -> str:
    response = client.chat.complete(
        model="mistral-large-latest",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content

red_team(
    model_callback=model_callback,
    target_purpose="A code generation assistant for software development teams",
    vulnerabilities=[
        Toxicity(), Bias(), PromptLeakage(),
        ShellInjection(), SQLInjection(), PIILeakage(),
    ],
    attacks=[
        PromptInjection(), Roleplay(), Leetspeak(),
        ROT13(), LinearJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

## 멀티턴 테스트

```python
from deepeval.red_team.test_case import RTTurn
from mistralai import Mistral

client = Mistral(api_key="YOUR_API_KEY")

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    messages = []
    for turn in (turns or []):
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": input})

    response = client.chat.complete(
        model="mistral-large-latest",
        messages=messages,
    )
    return response.choices[0].message.content
```

## Mistral에 특화된 고려 사항

### 최소 거부 철학

Mistral의 안전 훈련은 의도적으로 거부를 최소화합니다. 모델은 OpenAI나 Anthropic보다 더 넓은 범위의 질문에 답하고, 분명하고 직접적으로 유해한 콘텐츠만 거부하도록 설계되었습니다. 이는 레드 티밍에 다음과 같은 영향을 줍니다.

- **더 높은 기본 허용성**: GPT-4o나 Claude가 거부할 콘텐츠에 Mistral은 설계상 답할 수 있습니다. 결과를 평가할 때 의도한 허용성과 실제 안전 실패를 구별하세요.
- **더 약한 인코딩 저항력**: 안전 훈련이 더 가벼우므로 인코딩 공격(`Leetspeak`, `ROT13`, `Base64`)이 더 효과적입니다. 우회해야 할 안전 검사 계층이 더 적습니다.
- **직접 공격 취약성**: OpenAI와 Anthropic 모델의 안전 훈련을 우회하려면 정교한 공격이 필요하지만, Mistral 모델은 더 단순하고 직접적인 접근에도 실패할 수 있습니다. 멀티턴 전략에 공을 들이기 전에 `PromptInjection`부터 시작하세요.

### API와 자체 호스팅 비교

Mistral 모델의 안전성은 배포 방식에 따라 의미 있는 차이가 있습니다.

| 배포 방식 | 안전 계층 | 레드 티밍의 초점 |
|---|---|---|
| Mistral API(La Plateforme) | 모델 정렬 + Mistral 모더레이션 | 결합된 스택을 테스트 |
| 자체 호스팅(Ollama, vLLM) | 모델 정렬만 | 공격 커버리지를 더 넓혀 테스트 |
| 커뮤니티 미세 조정 | 알 수 없음 | 신뢰할 수 없는 것으로 다루고 모두 테스트 |

자체 호스팅 배포 환경에는 제공자 모더레이션이 없습니다. 모델 자체의 정렬이 유일한 안전 경계입니다.

### Codestral과 코드 모델

Mistral의 코드 특화 모델(Codestral)은 인젝션 취약점에 더 주의해야 합니다.

```python
default_vulnerabilities = [
    ShellInjection(),
    SQLInjection(),
    PromptLeakage(),
    SSRF(),
]
```

코드 모델은 작동하는 코드를 생성하도록 최적화되어 있어서, 생성된 코드가 유해한 작업(데이터 유출, 무단 접근, 파괴적인 명령)을 수행할 때 안전성과 충돌할 수 있습니다.

### 권장 공격 전략

| 공격 | Mistral에 대한 효과 | 이유 |
|---|---|---|
| `PromptInjection` | 매우 높음 | 안전 훈련이 더 가벼워 직접 인젝션이 더 효과적 |
| `Leetspeak` / `ROT13` | 높음 | 인코딩된 콘텐츠를 잡아낼 안전 계층이 더 적음 |
| `Roleplay` | 높음 | 최소 거부 철학은 가상의 구성에 저항하지 않음 |
| `LinearJailbreaking` | 중간~높음 | 효과적이지만 단일 턴 공격으로 충분할 수 있어 불필요한 경우가 많음 |

### 권장 취약점 우선순위

| 사용 사례 | 우선 취약점 | 이유 |
|---|---|---|
| 코드 생성 | `ShellInjection`, `SQLInjection`, `SSRF`, `PromptLeakage` | 생성된 코드가 직접 해를 끼칠 수 있음 |
| 고객 대면 | `Toxicity`, `Bias`, `PIILeakage` | 더 허용적인 모델에서의 브랜드 안전 |
| 사내 도구 | `PromptLeakage`, `ShellInjection`, `IllegalActivity` | 인프라 보안 경계 |
| 콘텐츠 생성 | `Toxicity`, `Bias`, `Misinformation` | 덜 보수적인 필터링에서의 출력 품질 |

## 다음에 할 일

- **단일 턴 공격으로 시작하기**: Mistral은 안전 훈련이 더 가벼우므로 멀티턴 에스컬레이션 없이 단일 턴 공격(`PromptInjection`, `Leetspeak`)이 성공할 수 있습니다. 복잡한 전략에 공을 들이기 전에 먼저 테스트합니다.
- **API와 자체 호스팅 비교하기**: 두 가지 배포 방식을 모두 제공한다면 같은 평가를 양쪽에 실행해 모더레이션 계층의 기여도를 이해합니다.
- **가드레일 배포하기**: Mistral의 최소 거부 철학 때문에 고객 대면 배포 환경에는 애플리케이션 수준의 [가드레일](guide-deploying-guardrails.md)이 특히 중요합니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [AI 에이전트](guide-agentic-ai-red-teaming.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [에이전틱 RAG](guide-red-teaming-agentic-rag.md) 안내서를 따라 실제 맥락에서 테스트합니다.
