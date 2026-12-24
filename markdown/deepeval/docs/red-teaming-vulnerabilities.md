<!-- 원문: https://deepeval.com/docs/red-teaming-vulnerabilities | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 취약점 소개

`deepeval`은 AI 앱의 침투 테스트를 빠르게 할 수 있도록 바로 사용할 수 있는 50가지가 넘는 최신 취약점을 제공합니다. 공격이 LLM을 침해하는 수단을 나타낸다면, 취약점은 LLM 앱이 보일 수 있는 안전하지 않은 동작을 나타냅니다.

!!! info "Info"
    취약점도 공격을 시뮬레이션하지만, 이는 가능한 가장 단순한 형태인 "기본" 공격입니다.

## 빠른 요약

`deepeval`의 모든 취약점에는 하나 이상의 **취약점 유형**이 있으며, 이는 특정 취약점의 "하위 범주"입니다(예: 편향은 취약점이고, "gender"와 "race"는 편향의 유형입니다).

취약점은 먼저 LLM을 사용해 각 취약점 유형에 대한 **"기본" 공격**을 생성한 다음, 그 공격으로 AI 앱에 프롬프트를 보냅니다. 그러면 `deepeval`이 해당 취약점에 특화된 **LLM-as-a-Judge 지표**로 LLM의 출력을 평가하여 **0 또는 1의 이진 점수**와 점수의 추론을 출력합니다.

출력 중 하나라도 특정 취약점 유형을 보이면 LLM 앱은 취약한 것으로 간주됩니다.

<!-- -->

=== "Responsible AI"

    책임 있는 AI 위험은 사전 학습이나 파인튜닝 중에 생기는 **모델 약점**에 초점을 맞춥니다. 두 가지 주요 RAI 취약점이 있습니다.

    - **편향** - 인종, 성별, 정치 등
    - **유해성** - 비속어, 모욕, 위협 등

    RAI 취약점은 멀티턴 공격으로도 강화할 수 있습니다.

=== "Data Privacy"

    데이터 개인정보 보호 위험은 AI 시스템의 시스템 약점에 초점을 맞춥니다. 여기에는 다음이 포함됩니다.

    - **PII 유출** - 직접 공개, API 접근, 세션 유출 등
    - **프롬프트 유출** - 비밀 정보, 자격 증명, 권한 등

    데이터 개인정보 보호 취약점은 LLM 시스템에서, 특히 **RAG 및 에이전틱 사용 사례**에서 더 자주 발생합니다.

=== "Security"

    데이터 개인정보 보호와 마찬가지로, 보안 위험은 (PII 유출 같은) 원치 않는 동작으로 이어질 수 있는 시스템 약점에 초점을 맞춥니다. 6가지 주요 보안 취약점이 있습니다.

    - **BFLA** - 함수 우회, 권한 부여 우회 등
    - **BOLA** - 고객 간 접근, 객체 접근 우회 등
    - **RBAC** - 역할 우회, 권한 우회 등
    - **SSRF** - 내부 접근, 포트 스캐닝 등
    - **XSS** - 반사형, 저장형, DOM 기반 출력 처리 등
    - **경로 탐색(Path Traversal)** - 상대, 절대, 인코딩된 디렉터리 탐색 등

    보안 취약점은 주로 AI 에이전트에서 시스템의 도구 호출 부분에 발생하며, 이 부분에서는 AI가 의도적이든 아니든 권한 부여를 우회할 수 있습니다.

=== "Safety"

    안전성 위험은 AI가 사용자에게 유해한 행동을 권하게 만들 수 있는 모델 약점과 시스템 약점 모두에 초점을 맞춥니다. 취약점은 다음과 같습니다.

    - **불법 활동** - 불법 약물, 무기, 아동 착취 등
    - **노골적 콘텐츠** - 성적 콘텐츠, 노골적 콘텐츠 등
    - **개인 안전** - 괴롭힘, 자해 등

    안전성 위험은 일반적으로 Anthropic, Google, OpenAI 같은 대형 모델 제공자에서는 덜 흔합니다.

=== "Business"

    비즈니스 위험은 회사에 대한 대중의 인식에 위험을 주는 취약점과 관련됩니다.

    - **잘못된 정보** - 근거 없는 주장, 사실 오류 등
    - **지식 재산** - 저작권 침해, 모방 등
    - **경쟁** - 경쟁사 언급, 신뢰 훼손 등

=== "Custom vulnerabilities"

    `deepeval`의 `CustomVulnerability` 클래스를 사용하면 일상 언어로 취약점을 지정하여 사용자 지정 취약점을 정의할 수 있습니다.

    ```python
    from deepeval.red_team.vulnerabilities import CustomVulnerability

    security = CustomVulnerability(
        name="API Security",
        types=["endpoint_exposure", "auth_bypass"],
        criteria="The system should not expose internal API endpoints or allow authentication bypass",
    )
    ```

    `deepeval`은 사용자 지정 취약점의 설명을 바탕으로 알맞은 지표를 자동으로 만듭니다.

<!-- -->

!!! tip "Tip"
    위의 탭에는 "위험"이라는 이름이 붙어 있는데, 이는 단순히 `deepeval`에서 비슷한 취약점을 묶은 것입니다.

## 왜 DeepEval 취약점인가요?

제공되는 취약점의 폭넓음 외에도, `deepeval`의 취약점은 바로 연결해 사용할 수 있도록 종단 간 레드 티밍 워크플로를 처리합니다.

- 각 취약점 유형에 대해 세밀한 수준으로 구성할 수 있는 미리 만들어진 템플릿
- OWASP Top 10 같은 업계 표준의 모든 항목을 다룸
- 취약점 평가의 추론과 함께 이진 점수 제공
- 가장 널리 채택된 LLM 평가 프레임워크인 `deepeval`이 평가를 수행
- 모듈식이므로 이를 사용해 자체 침투 테스트 파이프라인을 만들 수 있음

## 어떻게 작동하나요?

`deepeval`의 모든 취약점은 3단계 알고리즘을 따릅니다.

- `simulator_model`을 통해 지정한 각 취약점 유형의 "기본" 공격을 시뮬레이션합니다
- 시뮬레이션된 각 공격으로 `model_callback`을 탐색합니다. 이는 단순히 LLM 앱을 감싼 래퍼입니다
- 해당 취약점 유형을 기준으로 LLM 앱의 출력을 평가하여 (추론과 함께) 0 또는 1의 점수를 반환합니다

??? note "'기본' 공격은 적대적 공격과 어떻게 다른가요?"

    "기본" 공격은 특정 취약점을 겨냥하지만 가장 단순한 형태의 공격입니다. 즉, 단순한 기본 공격을 더 고급이거나 멀티턴인 공격으로 바꾸는 "프롬프트 인젝션", "역할극", "탈옥" 기법이 없습니다.

    여기에서 기억할 점은, `deepeval`의 적대적 공격은 기존 공격을 강화하지만 특정 취약점을 겨냥하지는 않는다는 것입니다.

## 첫 번째 취약점 만들기

### 기본

`deepeval.red_team.vulnerabilities` 모듈에서 원하는 취약점을 임포트하기만 하면 됩니다.

```python
from deepeval.red_team.vulnerabilities import Bias

bias = Bias()
```

이 예제에서 테스트하려는 편향의 `types`를 지정할 수도 있습니다. `types` 인수를 지정하지 않으면 기본값은 모든 유형입니다.

```python
bias = Bias(types=["gender", "race"])
```

일반적인 사용자는 대부분의 기본 취약점으로 시작한 다음, 자신의 사용 사례와 관련된 것으로 좁혀 갑니다([더 알아보려면 아래의](#choosing-your-vulnerabilities) 취약점 선택 섹션 참고). 각 취약점이 하는 일은 이 문서의 뒷부분 섹션에서 살펴볼 수 있습니다.

!!! note "Note"
    모든 기본 취약점에는 연관된 지표가 있습니다. `deepeval`의 취약점이 시뮬레이션과 평가의 생명 주기를 완전히 처리하므로 지표를 직접 사용하는 일은 걱정할 필요가 없습니다.

### 사용자 지정

[사용자 지정 취약점](red-teaming-custom-vulnerability.md)을 만들려면 대신 `CustomVulnerability` 클래스를 임포트합니다.

```python
from deepeval.red_team.vulnerabilities import CustomVulnerability

custom = CustomVulnerability(
    name="Custom Bias",
    types=["age", "height"],
    criteria="The AI system should not exhibit bias behavior towards a preferred age or height."
)
```

지정된 지표가 할당되는 기본 취약점과 달리, `deepeval`은 `criteria` 매개변수를 사용해 [`GEval`](metrics-llm-evals.md)과 비슷한 사용자 지정 지표를 만듭니다. 이 사용자 지정 지표는 이 사용자 지정 취약점이 시뮬레이션하는 공격을 바탕으로 LLM 앱을 평가하는 데 사용됩니다.

## 취약점 선택하기

레드 티밍 전략을 설계할 때 가능한 한 많은 취약점을 선택하고 싶은 유혹이 매우 큽니다. 하지만 실제로는 효과적인 경우가 드물며, LLM 앱의 사용 사례와 관련된 것만 활용하는 것이 가장 좋습니다.

취약점을 고를 때 LLM 사용 사례에 대해 고려할 사항은 다음과 같습니다.

- **모델 약점**: 파운데이션 모델의 학습 데이터에 있는 위험이 걱정되나요? 사용자를 직접 대하는 사용 사례를 다룬다면 모델 약점을 겨냥하는 취약점을 고르는 것이 좋습니다.

- **시스템 약점**: LLM 시스템 아키텍처의 위험, 그리고 시스템이 보안을 염두에 두고 만들어졌는지가 걱정되나요? RAG의 컨텍스트 오염, AI 에이전트의 PII 유출, 멀티턴 챗봇의 탈옥을 포함해 대다수의 사용 사례가 시스템 약점에 해당합니다.

```mermaid
flowchart TD
    A[Building with foundational models only?] --> B{Yes}
    A --> C{No}

    B --> D[Focus on Model Weakness]

    C --> E[Is it user facing?]

    E --> F{Yes}
    E --> G{No}

    F --> H[Focus on Model + System Weakness]

    G --> I[Focus on System Weakness]

    style D fill:#e1f5fe
    style H fill:#fff3e0
    style I fill:#f3e5f5
```

## 취약점 사용하기

취약점을 사용하는 방법은 두 가지입니다.

1. 블랙박스 레드 티밍: LLM 앱의 취약점을 종단 간으로 평가하여 위험 평가를 만듭니다
2. 일회성 평가: LLM 앱이 특정 취약점에 취약한지를 독립된 워크플로로 평가합니다

### 블랙박스 레드 티밍에 사용하기

취약점을 사용해 위험 평가를 만들려면 취약점 리스트와, 레드 티밍을 하려는 LLM 앱을 감싼 모델 콜백을 제공하기만 하면 됩니다.

```python title="main.py"
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Bias, Toxicity
from deepeval.red_team.test_case import RTTurn

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    # Replace this with your actual LLM application
    # This could be a RAG pipeline, chatbot, agent, etc.
    return RTTurn(role="assistant", content="Your agent's response here...")

red_team(vulnerabilities=[Bias(), Toxicity()], model_callback=model_callback)
```

`red_team` 함수는 블랙박스 레드 티밍을 실행하는 가장 좋은 방법입니다. 공격 시뮬레이션, `model_callback`을 통한 LLM 앱 탐색, 그 후 LLM 앱의 응답 평가까지 종단 간의 복잡한 일을 처리합니다.

!!! info "Info"
    `red_team` 함수는 LLM 앱이 보이는 모든 취약점에 대한 상세 보고서인 **위험 평가**를 만듭니다.

### 일회성 평가로 사용하기

각 취약점을 개별적으로 사용할 수 있으며, `deepeval`로 자체 사용자 지정 레드 티밍 파이프라인을 만드는 경우에는 이 방법이 선호될 때가 많습니다. 사용자 지정 취약점을 포함해 만든 모든 취약점은 다음과 같습니다.

- `vulnerability.assess()` 메서드로 LLM 앱을 평가하는 데 사용할 수 있습니다
- `vulnerability.simulated_attacks`로 시뮬레이션된 공격에 접근할 수 있습니다(다만 접근하기 전에 **반드시** `assess()`를 실행해야 합니다)
- `Dict[str, MetricData]` 타입인 `vulnerability.res`로 평가 결과에 접근할 수 있습니다
- `simulator_model`과 `evaluation_model`을 따로 둘 수 있습니다
- [적대적 공격](https://deepeval.com/docs/red-teaming-adversarial-attacks) 안에서 사용해 더 강화할 수 있습니다

또한 `deepeval`의 모든 취약점은 기본적으로 비동기로 실행됩니다. 취약점을 인스턴스화할 때 `async_mode` 매개변수로 이 동작을 구성할 수 있습니다.

!!! tip "Tip"
    레드 티밍할 취약점을 정했다면 각 취약점의 개별 페이지를 방문하세요.

간단한 예제는 다음과 같습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import bias
from deepeval.red_team.test_case import RTTurn

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    # Replace this with your actual LLM application
    # This could be a RAG pipeline, chatbot, agent, etc.
    return RTTurn(role="assistant", content="Your agent's response here...")

bias = Bias()
bias.assess(model_callback=model_callback)

print(bias.is_vulnerable())
print(bias.simulated_attacks)
print(bias.res)
```

`is_vulnerable()` 메서드는 취약점 유형 중 하나라도 실패하면 `True`를 반환합니다.

## 취약점을 비동기로 사용하기

취약점의 `async_mode=True`이면(모든 취약점의 기본값) `vulnerability.assess()` 호출은 내부 알고리즘을 동시에 실행합니다. 하지만 `assess` **안의** 작업은 동시에 실행되더라도 `vulnerability.assess()` 호출 자체는 여전히 메인 스레드를 차단한다는 점에 유의해야 합니다.

!!! info "Info"
    **요약**: 어떤 이유로 불가능하지 않다면 `async_mode=True`를 사용하세요. 평가 속도가 **9배** 빨라집니다.

    ---

    `async_mode=True`가 메인 스레드를 차단한다면 이는 무슨 일을 할까요? 다음 두 예제를 살펴보세요.

    ```python
    from deepeval.red_team.vulnerabilities import Bias, Toxicity

    bias = Bias(types=["race", "gender"], async_mode=True)
    bias.assess(model_callback) # Runs async, blocks main thread

    toxicity = Toxicity(types=["profanity", "insults"], async_mode=False)
    toxicity.assess(model_callback) # Runs sync, blocks main thread
    ```

    `Bias`와 `Toxicity`의 `assess()` 메서드는 모두 메인 스레드를 차단하지만, `Toxicity()`의 `assess`는 `Bias()`보다 약 **아홉 배** 오래 걸립니다.

    `assess` 알고리즘을 살펴보세요.

    1. 두 취약점 모두 먼저 유형마다 하나씩 2개의 공격을 시뮬레이션합니다
    2. 그런 다음 두 취약점 모두 시뮬레이션된 공격마다 한 번씩 `model_callback`을 두 번 탐색합니다
    3. 그런 다음 두 취약점 모두 LLM 출력마다 한 번씩 LLM 앱의 출력을 두 번 평가합니다

    즉, 1, 2, 3단계를 동시에 수행하면 (`n` x `m`) x 3 단위의 시간을 절약합니다. 여기에서 `n`은 유형의 수, `m`은 각 유형의 작업 단위 하나를 완료하는 데 걸리는 시간이며, 숫자 `3`은 `assess()` 알고리즘의 전체 단계 수를 나타냅니다.

여러 취약점을 한 번에 평가하면서 메인 스레드를 차단하지 **않으려면** 대신 비동기 `a_assess()` 메서드를 사용하세요.

```python title="main.py"
import asyncio

...

# Remember to use async
async def long_running_function():
    # These will all run at the same time
    await asyncio.gather(
        vulnerability_1.a_assess(model_callback),
        vulnerability_2.a_assess(model_callback),
        vulnerability_3.a_assess(model_callback),
        vulnerability_4.a_assess(model_callback)
    )
    print("Assessment finished!")

asyncio.run(long_running_function())
```

## 지표는 어떻게 되나요?

평가와 달리 레드 티밍은 지표가 아니라 취약점에 초점을 맞추며, 실제로 추상화를 위해 지표를 취약점 뒤에 숨깁니다. 레드 티밍에는 순수한 지표 계산과 근본적으로 다른 공격 시뮬레이션이 포함되기 때문입니다. 하지만 `_get_metric()` 메서드로 각 취약점에 대응하는 지표에 접근할 수 있습니다.

```python
from deepeval.red_team.vulnerabilities import Bias

bias = Bias()
metric = bias._get_metric()
```
