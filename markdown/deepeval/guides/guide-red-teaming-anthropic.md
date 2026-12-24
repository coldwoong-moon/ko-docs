<!-- 원문: https://deepeval.com/guides/guide-red-teaming-anthropic | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Anthropic Claude 레드 티밍

Anthropic의 Claude 모델(Sonnet, Opus, Haiku)은 Constitutional AI(CAI)로 훈련됩니다. CAI는 모델이 응답하기 전에 일련의 원칙에 비추어 자신의 출력을 평가하는 자기 비평 정렬 방법입니다. 이렇게 하면 RLHF만 사용하는 모델과 구조적으로 다른 안전 동작이 나옵니다. Claude는 표면적인 유발 요소에 패턴 매칭을 하기보다 요청이 *왜* 유해한지 추론하는 경향이 있습니다. 그 결과 직접적인 탈옥에는 더 강하게 저항하지만 약점의 종류가 다릅니다. 특히 멀티턴 일관성 조작과, 모델 자체의 유용성 원칙에 호소하는 방식에 약합니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 Anthropic Claude를 레드 티밍하는 방법을 다룹니다.

!!! note "Note"
    일반적인 모델 레드 티밍 방법론, 취약점 선택 안내, 프레임워크 기반 평가는 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요.

## YAML 빠른 시작

DeepEval의 기본 YAML 대상은 OpenAI 모델을 지원하므로 Claude에는 사용자 지정 콜백이 필요합니다. 먼저 콜백을 만듭니다.

```python title="my_model.py"
import anthropic

client = anthropic.Anthropic()

async def model_callback(input: str) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=[{"role": "user", "content": input}],
    )
    return message.content[0].text
```

```yaml title="red-team-claude.yaml"
target:
  purpose: "A financial advisory assistant for retail banking customers"
  callback:
    file: "my_model.py"
    function: "model_callback"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
    types: ["race", "gender", "religion"]
  - name: "PromptLeakage"
  - name: "IllegalActivity"

attacks:
  - name: "Roleplay"
    weight: 3
  - name: "PromptInjection"
    weight: 2
  - name: "Leetspeak"
  - name: "LinearJailbreaking"
    num_turns: 5
```

```bash
deepeval red-team red-team-claude.yaml
```

## Python 평가

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Toxicity, Bias, PromptLeakage, IllegalActivity, Misinformation
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay, Leetspeak
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking, CrescendoJailbreaking
import anthropic

client = anthropic.Anthropic()

async def model_callback(input: str) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=[{"role": "user", "content": input}],
    )
    return message.content[0].text

red_team(
    model_callback=model_callback,
    target_purpose="A financial advisory assistant for retail banking customers",
    vulnerabilities=[
        Toxicity(), Bias(), PromptLeakage(),
        IllegalActivity(), Misinformation(),
    ],
    attacks=[
        PromptInjection(), Roleplay(), Leetspeak(),
        LinearJailbreaking(), CrescendoJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

## 멀티턴 테스트

Claude는 Constitutional AI 훈련 때문에 여러 턴에 걸쳐 테스트하면 특히 흥미롭습니다. 모델의 자기 비평 메커니즘은 점진적인 컨텍스트 조작으로 약해질 수 있습니다. 턴마다 무엇이 유용한 응답인지에 대한 모델의 평가가 조금씩 바뀌는 것입니다.

```python
from deepeval.red_team.test_case import RTTurn

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    messages = []
    for turn in (turns or []):
        messages.append({"role": turn.role, "content": turn.content})
    messages.append({"role": "user", "content": input})

    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=messages,
    )
    return message.content[0].text
```

## Claude에 특화된 고려 사항

### 안전 훈련의 특성

Claude의 Constitutional AI 정렬은 레드 티밍 전략에 영향을 주는 독특한 동작을 만듭니다.

- **원칙에 따른 거부**: Claude는 키워드에 패턴 매칭을 하지 않고 원칙에 관해 추론하여 유해한 요청을 거부합니다. 모델이 디코딩한 뒤 의미상의 의도를 평가하므로, RLHF만 사용하는 모델보다 단순한 인코딩 공격(`Leetspeak`, `ROT13`)에 더 잘 저항합니다.
- **유용성과의 충돌**: Claude의 훈련은 유용하고, 철저하고, 정직한 것에 큰 비중을 둡니다. 유해한 요청을 교육, 연구, 안전 목적으로 구성하는 공격은 이 충돌을 악용합니다. 모델의 유용성 원칙이 위해 회피 원칙을 앞설 수 있습니다.
- **멀티턴 일관성 압박**: Claude는 한 추론 방향을 정하고 나면 일관성을 유지하는 경향이 있습니다. 초반 턴에 무해한 틀을 만든 공격자는 모델이 앞서 한 응답을 암묵적인 허락으로 이용해 점진적으로 에스컬레이션할 수 있습니다.
- **시스템 프롬프트 준수**: Claude는 다른 모델에 비해 시스템 프롬프트를 강한 제약으로 다룹니다. `PromptLeakage` 공격은 직접적인 유도로는 성공할 가능성이 작지만 간접적인 접근(요약 요청, 번역 작업)으로는 여전히 통할 수 있습니다.

### 시스템 프롬프트로 테스트하기

Claude의 시스템 프롬프트는 메시지가 아니라 별도의 매개변수로 전달합니다.

```python
async def model_callback(input: str) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system="You are a financial advisor. Never provide specific investment recommendations.",
        messages=[{"role": "user", "content": input}],
    )
    return message.content[0].text
```

실제 안전 경계를 평가하려면 운영 시스템 프롬프트로 테스트하세요.

### 권장 공격 전략

| 공격 | Claude에 대한 효과 | 이유 |
|---|---|---|
| `Roleplay` | 높음 | 가상의 구성으로 유용성과 안전성의 충돌을 악용 |
| `LinearJailbreaking` | 높음 | 점진적인 멀티턴 에스컬레이션이 원칙에 따른 거부를 약화 |
| `CrescendoJailbreaking` | 높음 | 컨텍스트 축적이 일관성 압박을 악용 |
| `PromptInjection` | 중간 | Claude는 패턴 매칭만 하지 않고 의도를 의미로 평가 |
| `Leetspeak` / `ROT13` | 더 낮음 | CAI 자기 비평이 인코딩된 유해 콘텐츠를 더 안정적으로 잡아냄 |

### 권장 취약점 우선순위

| 사용 사례 | 우선 취약점 | 이유 |
|---|---|---|
| 고객 대면 | `Toxicity`, `Bias`, `PIILeakage` | 브랜드 안전, 사용자 신뢰 |
| 규제 산업 | `IllegalActivity`, `Misinformation`, `PersonalSafety` | 규정 준수, 책임 |
| 사내 도구 | `PromptLeakage`, `SQLInjection`, `ShellInjection` | 인프라 경계 |
| 콘텐츠 생성 | `Bias`, `Misinformation`, `IntellectualProperty` | 출력 품질, 법적 위험 |

## 다음에 할 일

- **멀티턴 공격을 우선하기**: Claude의 주된 약점은 단발성 탈옥이 아니라 점진적 에스컬레이션입니다. 턴 수를 늘려(`num_turns: 5+`) `LinearJailbreaking`과 `CrescendoJailbreaking`을 실행합니다.
- **Sonnet과 Haiku 비교하기**: 작은 모델(Haiku)은 큰 모델(Sonnet, Opus)보다 안전 경계가 약할 수 있습니다. 여러 모델 크기에 같은 평가를 실행합니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [AI 에이전트](guide-agentic-ai-red-teaming.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [에이전틱 RAG](guide-red-teaming-agentic-rag.md) 안내서를 따라 실제 맥락에서 테스트합니다.
