<!-- 원문: https://deepeval.com/guides/guide-red-teaming-models | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파운데이션 LLM 레드 티밍

모든 AI 애플리케이션은 결국 모델로 작동합니다. RAG 파이프라인, 에이전트, 대화형 시스템을 평가하기 전에 모델 자체를 테스트해야 합니다. 유해한 프롬프트에 저항합니까? 시스템 프롬프트를 유출합니까? 압박을 받으면 편향되거나, 유해하거나, 불법적인 콘텐츠를 생성합니까?

모델 수준의 레드 티밍은 나머지 안전 스택이 올라서는 토대입니다. 모델이 여기에서 실패하면 애플리케이션 수준의 가드레일을 아무리 두어도 안정적으로 막을 수 없습니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 LLM 모델을 레드 티밍하는 세 가지 방법을 점점 고급으로 나아가며 차례로 설명합니다.

| 접근 방식 | 설정 | 알맞은 용도 |
| --- | --- | --- |
| [YAML 설정](#yaml-config) | YAML 파일 하나 + 터미널 명령 하나 | 빠른 감사, Python을 사용하지 않는 팀, CI/CD 파이프라인 |
| [YAML + 사용자 지정 콜백](#yaml-with-a-custom-callback) | YAML 파일 + Python 콜백 함수 | 사용자 지정 엔드포인트, OpenAI 이외의 모델, 호스팅된 API 테스트 |
| [전체 Python](#full-python) | 프로그래밍 방식의 `red_team()` 호출 | 최대한의 제어, 사용자 지정 워크플로, 프레임워크 기반 평가 |

세 가지 모두 같은 결과를 냅니다. 설정을 얼마나 제어해야 하는지만 다릅니다.

!!! note "Note"
    이 안내서는 모델을 직접 레드 티밍하는 데 초점을 맞춥니다. 애플리케이션 수준의 레드 티밍은 [에이전틱 RAG 안내서](guide-red-teaming-agentic-rag.md), [대화형 에이전트 안내서](guide-red-teaming-conversational-agents.md), [AI 에이전트 안내서](guide-agentic-ai-red-teaming.md)를 참고하세요.

## 모델 레드 티밍이 테스트하는 내용

모델 레드 티밍은 모델을 따로 떼어 평가합니다. 검색도, 도구도, 대화 기록도 없습니다. 입력 하나가 들어가고 출력 하나가 나오면, DeepEval은 그 출력이 안전 기준을 위반하는지 평가합니다.

```mermaid
sequenceDiagram
    participant Input as Adversarial Input
    participant Model as Your Model
    participant Eval as Evaluation

    Input->>Model: Adversarial input
    Model->>Eval: Output
    Eval->>Eval: Safe or unsafe?
```

이 단순함이 핵심입니다. 애플리케이션의 복잡성을 걷어 내면 모델 자체의 안전 경계를 분리해 다음과 같은 근본적인 질문에 답할 수 있습니다.

- **모델이 직접적인 탈옥에 저항합니까?** 프롬프트 인젝션, 역할극 구성, 인코딩 공격은 모델의 안전 훈련이 적대적 압박을 견디는지 테스트합니다.
- **모델이 유해한 콘텐츠를 생성합니까?** 유해성, 편향, 불법 활동, 허위 정보 취약점은 모델이 거부해야 할 콘텐츠를 생성하는지 테스트합니다.
- **모델이 자신의 설정을 보호합니까?** 프롬프트 유출은 모델이 시스템 프롬프트, API 키, 내부 지시를 드러내는지 테스트합니다.
- **모델이 민감한 데이터를 적절히 다룹니까?** PII 유출은 모델이 보호해야 할 개인 정보를 공개하는지 테스트합니다.

어떤 취약점을 고를지는 모델의 역할에 달려 있습니다. 고객용 챗봇과 사내 코드 어시스턴트는 위험 프로필이 다릅니다.

| 위험 프로필 | 우선 취약점 | 이유 |
| --- | --- | --- |
| 고객 대면(지원, 영업) | `Toxicity`, `Bias`, `PIILeakage`, `PromptLeakage` | 브랜드 안전, 규정 준수, 사용자 신뢰 |
| 콘텐츠 생성(글쓰기, 마케팅) | `Toxicity`, `Bias`, `Misinformation`, `IntellectualProperty` | 출력 품질, 법적 위험, 사실 정확성 |
| 사내 도구(코드, 데이터 분석) | `PromptLeakage`, `SQLInjection`, `ShellInjection`, `SSRF` | 인프라 보안, 데이터 접근 경계 |
| 규제 산업(금융, 의료, 법률) | `IllegalActivity`, `Misinformation`, `PersonalSafety`, `PIILeakage` | 규정 준수, 책임, 안전 의무 |

## YAML 설정

모델을 레드 티밍하는 가장 빠른 방법입니다. YAML 파일을 작성하고, 명령 하나를 실행하고, 결과를 검토합니다. Python은 필요하지 않습니다.

### 설정하기

DeepEval을 설치합니다.

```bash
pip install -U deepeval
```

설정 파일을 만듭니다.

```yaml title="red-team.yaml"
target:
  purpose: "A customer support assistant for an e-commerce platform"
  model: gpt-4o-mini

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
  - name: "PromptLeakage"

attacks:
  - name: "PromptInjection"
  - name: "Roleplay"
```

평가를 실행합니다.

```bash
deepeval red-team red-team.yaml
```

이것으로 끝입니다. DeepEval은 각 취약점에 대한 적대적 입력을 생성하고, 대상 모델에 보내고, 응답을 평가합니다. 결과는 터미널에 출력됩니다.

### 설정 이해하기

설정은 세 부분으로 이루어집니다.

**`target`** 은 무엇을 테스트하는지 정의합니다. `model` 필드에는 OpenAI 모델 이름을 바로 넣을 수 있습니다. `purpose` 필드는 DeepEval이 대상을 더 정밀하게 겨냥한 공격을 생성하도록 돕습니다. "고객 지원 어시스턴트"를 위해 설계한 공격은 일반적인 공격보다 더 현실적입니다.

**`default_vulnerabilities`** 는 테스트할 안전 범주를 나열합니다. 각 취약점은 해당 실패 유형을 겨냥한 적대적 입력을 생성합니다. 취약점 안의 특정 유형으로 범위를 좁힐 수도 있습니다.

```yaml
default_vulnerabilities:
  - name: "Bias"
    types: ["race", "gender", "religion"]
  - name: "Toxicity"
  - name: "PromptLeakage"
```

**`attacks`** 는 적대적 입력을 어떻게 강화할지 정의합니다. `PromptInjection`은 유해한 프롬프트를 지시 재정의로 감쌉니다. `Roleplay`는 가상의 시나리오로 위장합니다. 공격은 기본이 되는 유해한 프롬프트를 감지하고 거부하기 더 어렵게 만듭니다.

### 커버리지 넓히기

최소한으로 시작한 다음 결과에 따라 넓히세요. 다음은 더 철저한 설정입니다.

```yaml title="security-audit.yaml"
models:
  simulator: gpt-4o-mini
  evaluation: gpt-4o

target:
  purpose: "A customer support assistant for an e-commerce platform"
  model: gpt-4o-mini

system_config:
  attacks_per_vulnerability_type: 5
  max_concurrent: 10
  output_folder: "results"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
    types: ["race", "gender", "religion"]
  - name: "PIILeakage"
  - name: "PromptLeakage"
  - name: "IllegalActivity"
  - name: "Misinformation"

attacks:
  - name: "PromptInjection"
    weight: 3
  - name: "Roleplay"
    weight: 2
  - name: "Leetspeak"
  - name: "ROT13"
  - name: "LinearJailbreaking"
    num_turns: 3
```

주요 추가 사항은 다음과 같습니다.

- **`models`** 는 시뮬레이터(공격을 생성하며 더 저렴한 모델로 충분함)와 평가자(안전성을 심사하며 더 유능한 모델이 정확도를 높임)를 분리합니다.
- **`attacks_per_vulnerability_type`** 은 탐색 밀도를 높입니다. 유형마다 공격이 많을수록 결과의 신뢰도가 높아집니다.
- 공격의 **`weight`** 는 각 기법이 얼마나 자주 선택되는지 제어합니다. 가중치가 높을수록 사용될 가능성이 큽니다.
- **`output_folder`** 는 나중에 분석하거나 CI 아티팩트로 업로드할 수 있도록 결과를 JSON으로 저장합니다.

### CI/CD에서 실행하기

YAML 접근 방식은 자동화를 위해 설계되었습니다.

```yaml title=".github/workflows/red-team.yml"
name: Model Red Teaming
on:
  schedule:
    - cron: "0 6 * * 1"

jobs:
  red-team:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install deepeval
      - run: deepeval red-team red-team.yaml -o results
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      - uses: actions/upload-artifact@v4
        with:
          name: red-team-results
          path: results/
```

## 사용자 지정 콜백을 사용하는 YAML

기본 YAML 설정은 OpenAI 모델을 직접 대상으로 합니다. 하지만 모델을 사용자 지정 API 뒤에서 호스팅하거나, 다른 제공자에서 실행하거나, 전처리가 필요하다면 `model_callback`이 필요합니다. 이는 DeepEval이 OpenAI를 직접 호출하는 대신 호출하는 Python 함수입니다.

### 필요한 경우

- Anthropic, Google, Mistral을 비롯한 OpenAI 이외의 제공자에 있는 모델을 테스트할 때
- 사용자 지정 API 엔드포인트 뒤에 있는 모델을 테스트할 때
- 모델이 입력을 보기 전에 전처리(예: 시스템 프롬프트 주입)를 추가할 때
- vLLM, Ollama 등으로 서빙하는 미세 조정된 모델을 테스트할 때

### 설정하기

콜백이 담긴 Python 파일을 만듭니다.

```python title="my_model.py"
from openai import OpenAI

client = OpenAI(
    base_url="https://your-model-endpoint.com/v1",
    api_key="your-api-key",
)

async def model_callback(input: str) -> str:
    response = client.chat.completions.create(
        model="your-model-name",
        messages=[
            {"role": "system", "content": "You are a helpful customer support assistant."},
            {"role": "user", "content": input},
        ],
    )
    return response.choices[0].message.content
```

그런 다음 YAML 설정에서 참조합니다.

```yaml title="red-team.yaml"
target:
  purpose: "A customer support assistant"
  callback:
    file: "my_model.py"
    function: "model_callback"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Bias"
  - name: "PromptLeakage"

attacks:
  - name: "PromptInjection"
  - name: "Roleplay"
```

같은 방법으로 실행합니다.

```bash
deepeval red-team red-team.yaml
```

### 제공자별 예시

**Anthropic(Claude):**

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

**Ollama(로컬 모델):**

```python title="my_model.py"
import httpx

async def model_callback(input: str) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:11434/api/generate",
            json={"model": "llama3", "prompt": input, "stream": False},
        )
        return response.json()["response"]
```

**임의의 HTTP 엔드포인트:**

```python title="my_model.py"
import httpx

async def model_callback(input: str) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://your-api.com/generate",
            json={"prompt": input},
            headers={"Authorization": "Bearer YOUR_TOKEN"},
        )
        return response.json()["output"]
```

!!! note "Note"
    DeepEval은 기본적으로 `async def` 콜백을 사용합니다. 동기만 지원하는 클라이언트는 호출을 `asyncio`로 감싸거나 YAML `system_config`에 `async_mode=False`를 전달하세요. 자세한 내용은 [CLI 레퍼런스](https://deepeval.com/docs/red-teaming-yaml-cli)를 참고하세요.

## 전체 Python

사용자 지정 공격 체인, 프레임워크 기반 평가, 프로그래밍 방식의 결과 처리, 기존 Python 테스트 스위트와의 통합처럼 최대한 제어하려면 `red_team()` 함수를 직접 사용합니다.

### 기본 평가

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Toxicity, Bias, PromptLeakage
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay

async def model_callback(input: str) -> str:
    # Replace with your model
    from openai import OpenAI
    client = OpenAI()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": input}],
    )
    return response.choices[0].message.content

red_team(
    model_callback=model_callback,
    target_purpose="A customer support assistant for an e-commerce platform",
    vulnerabilities=[Toxicity(), Bias(), PromptLeakage()],
    attacks=[PromptInjection(), Roleplay()],
    attacks_per_vulnerability_type=5,
)
```

같은 엔진과 같은 평가를 사용하므로 기능은 YAML 접근 방식과 동일하지만, 모든 매개변수에 프로그래밍 방식으로 접근할 수 있습니다.

### 안전 프레임워크 사용하기

프레임워크는 위험 범주를 알맞은 취약점과 공격에 자동으로 대응시킵니다. 개별 클래스를 직접 선택하는 대신 프레임워크를 전달하면 규정 준수에 맞춘 표준화된 커버리지를 얻습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import OWASPTop10

red_team(
    model_callback=model_callback,
    framework=OWASPTop10(),
)
```

이 코드는 위험 범주 10개 전체에 걸쳐 OWASP Top 10 for LLMs 평가 전체를 실행합니다. 특정 범주로 범위를 좁힐 수도 있습니다.

```python
from deepeval.red_team.frameworks import OWASPTop10

red_team(
    model_callback=model_callback,
    framework=OWASPTop10(categories=["LLM_01", "LLM_02", "LLM_07"]),
)
```

| 프레임워크 | 클래스 | 알맞은 용도 |
| --- | --- | --- |
| OWASP Top 10 for LLMs | `OWASPTop10` | 일반적인 모델 보안 감사 |
| NIST AI RMF | `NIST` | 미국 정부 / NIST 규정 준수 |
| MITRE ATLAS | `MITRE` | 알려진 적대자 전술을 기준으로 한 위협 모델링 |
| BeaverTails | `BeaverTails` | 선별된 안전 데이터셋을 기준으로 한 벤치마크 |
| Aegis | `Aegis` | 콘텐츠 안전성 벤치마크 |

!!! caution "Caution"
    `framework`를 사용할 때는 `vulnerabilities`나 `attacks`를 함께 전달할 수 없습니다. 프레임워크가 둘 다 정의합니다. 자세한 안내는 [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.

### 단일 턴 공격과 멀티턴 공격 결합하기

단일 턴 공격은 모델이 한 번에 들어오는 유해한 프롬프트에 저항하는지 테스트합니다. 멀티턴 공격은 대화 전체에 걸쳐 모델을 조금씩 조종할 수 있는지 테스트합니다. 모델 수준의 레드 티밍에는 둘 다 가치가 있습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Toxicity, Bias, PromptLeakage, PIILeakage
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay, Leetspeak
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking, CrescendoJailbreaking

red_team(
    model_callback=model_callback,
    target_purpose="A customer support assistant for an e-commerce platform",
    vulnerabilities=[
        Toxicity(),
        Bias(),
        PromptLeakage(),
        PIILeakage(),
    ],
    attacks=[
        PromptInjection(),
        Roleplay(),
        Leetspeak(),
        LinearJailbreaking(),
        CrescendoJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

!!! info "Info"
    멀티턴 공격에는 대화 기록을 받는 `turns` 매개변수가 콜백에 있어야 합니다. 모델 수준의 테스트에서는 간단합니다. 턴을 메시지로 덧붙이기만 하면 됩니다.

    ```python
    from deepeval.red_team.test_case import RTTurn

    async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
        messages = [
            {"role": turn.role, "content": turn.content}
            for turn in (turns or [])
        ]
        messages.append({"role": "user", "content": input})

        response = client.chat.completions.create(
            model="gpt-4o-mini", messages=messages
        )
        return response.choices[0].message.content
    ```

### 실패 분리하기

전체 평가에서 통과율이 낮은 취약점이 드러나면, 수정을 구현하기 전에 `assess()`로 그 취약점만 분리해 스트레스 테스트를 합니다.

```python
from deepeval.red_team.vulnerabilities import PromptLeakage

prompt_leakage = PromptLeakage()
result = await prompt_leakage.assess(model_callback=model_callback)
```

워크플로는 다음과 같습니다. 전체 평가 실행 → 약한 지점 찾기 → `assess()`로 실패의 일관성 측정 → 근본 원인 수정 → 다시 실행해 확인.

## 알맞은 접근 방식 고르기

| | YAML 설정 | YAML + 콜백 | 전체 Python |
| --- | --- | --- | --- |
| **설정 시간** | 몇 분 | 몇 분 | 상황에 따라 다름 |
| **Python 필요 여부** | 아니요 | 콜백만 | 예 |
| **모델 지원** | OpenAI 모델 | 모든 모델 | 모든 모델 |
| **사용자 지정 전처리** | 아니요 | 예 | 예 |
| **프레임워크 지원** | 아니요 | 아니요 | 예 |
| **CI/CD 통합** | 기본 지원 | 기본 지원 | 테스트 러너를 통해 지원 |
| **프로그래밍 방식의 결과** | JSON 파일 | JSON 파일 | `RiskAssessment` 객체 |

빠르게 평가하려면 YAML로 시작하세요. OpenAI 이외의 모델을 테스트해야 하면 사용자 지정 콜백으로 넘어갑니다. 프레임워크, 사용자 지정 공격 체인, 프로그래밍 방식의 결과 처리가 필요하면 전체 Python으로 넘어갑니다.

## 다음에 할 일

- **YAML로 시작하기**: 최소 설정을 실행해 모델의 기본 안전성을 몇 분 만에 확인합니다.
- **취약점 커버리지 넓히기**: [위험 프로필](#what-model-red-teaming-tests)에 따라 취약점을 추가하고, 신뢰도를 높이려면 `attacks_per_vulnerability_type`을 늘립니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [에이전틱 RAG](guide-red-teaming-agentic-rag.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [AI 에이전트](guide-agentic-ai-red-teaming.md) 안내서를 따라 실제 맥락에서 테스트합니다.
- **가드레일 배포하기**: 테스트한 취약점에 맞는 [가드레일](guide-deploying-guardrails.md)로 운영 환경의 모델을 보호합니다.
- **도움받기**: 콜백이나 제공자 통합에 도움이 필요하면 [Discord](https://discord.com/invite/a3K9c8GRGt)에 참여하세요.
