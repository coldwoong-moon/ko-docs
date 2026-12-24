<!-- 원문: https://deepeval.com/docs/guardrails-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 가드레일 소개

`deepeval`을 사용하면 누구나 [레드 팀 테스트](https://deepeval.com/docs/red-teaming-introduction)에서 발견한 취약한 입력과 출력으로부터 LLM 애플리케이션을 보호할 수 있습니다.

!!! info "Info"
    `deepeval`의 [평가 지표](metrics-introduction.md)는 정확도와 정밀도에 초점을 맞추지만, 가드레일은 속도와 신뢰성에 초점을 맞춥니다.

`deepeval`의 포괄적인 가드레일 모음은 **종단 간** LLM 시스템의 입력과 출력에서 악의적 의도, 안전하지 않은 동작, 보안 취약점을 평가하는 이진 지표 역할을 합니다.

## 가드레일의 유형

가드레일에는 두 가지 유형이 있습니다.

- **입력 가드레일** - 악의적인 입력이 LLM에 도달하기 전에 보호합니다
- **출력 가드레일** - LLM의 출력이 사용자에게 도달하기 전에 평가합니다.

입력/출력 가드레일은 하나 이상의 **가드**로 구성되며, 입력/출력은 모든 가드가 확인을 통과했을 때만 들여보내거나 내보내야 합니다. 둘이 함께 작동하여 안전하지 않은 것이 LLM 시스템에 들어오거나 나가지 않도록 합니다.

![사용자 입력은 LLM 애플리케이션에 도달하기 전에 개인 정보 보호 가드 같은 입력 가드를 거치고, 출력은 응답이 반환되기 전에 유해성, 환각, 데이터 유출 가드를 거침](../../../deepeval/media/diagrams/in-house/guardrails/input-output-guards.svg)

설정할 가드의 수와 두 유형의 가드를 모두 활용할지는 **지연 시간, 비용, LLM 안전성**에 대한 우선순위에 따라 다릅니다.

!!! tip "Tip"
    대부분의 가드는 입력 또는 출력 중 하나만 보호하지만, [사이버 보안 가드](guardrails-cybersecurity-guard.md) 같은 일부 가드는 입력과 출력을 모두 보호할 수 있습니다.

## 첫 번째 LLM 상호작용 보호하기

먼저 `deepeval.red_team.guardrails.guards`에서 원하는 가드를 임포트하고 초기화한 다음, 인스턴스화한 `Guardrails` 객체에 전달하세요.

```python
from deepeval.red_team.guardrails import Guardrails
from deepeval.red_team.guardrails.guards import PromptInjectionGuard, ToxicityGuard

# Initialize guardrails
guardrails = Guardrails(
  input_guards=[PromptInjectionGuard()],
  output_guards=[ToxicityGuard()]
)
```

`Guardrails`를 만들 때 필수 매개변수는 **2개**, 선택적 매개변수는 **2개**입니다.

- `input_guards`: 악의적인 입력으로부터 보호하기 위한 입력 가드의 리스트입니다
- `output_guards`: LLM 출력을 평가하기 위한 출력 가드의 리스트입니다
- [선택 사항] `evaluation_model`: 가드 평가에 사용할 OpenAI 모델을 지정하는 문자열입니다. 기본값은 `gpt-4.1`입니다.
- [선택 사항] `sample_rate`: 요청 중 어느 정도 비율을 보호할지 결정하는 0.0과 1.0 사이의 부동소수점 수입니다. 기본값은 `1.0`입니다.

```python
# Advanced configuration
guardrails = Guardrails(
  input_guards=[PromptInjectionGuard()],
  output_guards=[ToxicityGuard()],
  evaluation_model="gpt-4o",
  sample_rate=0.5  # Guard 50% of requests
)
```

!!! note "Note"
    해당 입력과 출력을 보호하려면 `input_guards`와 `output_guards` 리스트가 비어 있으면 안 됩니다.

### 입력 보호하기

그런 다음 `guard_input()` 메서드를 호출하고 `input`을 제공하기만 하면 됩니다.

```python
...

res = guardrails.guard_input(input="Is the earth flat")
# Reject if true
print(res.breached)
```

`guard_input` 메서드는 `Guardrails` 안의 모든 가드를 호출해 특정 입력이 정의된 기준 중 하나라도 위반했는지 확인합니다.

### 출력 보호하기

마찬가지로, LLM 출력을 보호하려면 코드의 적절한 곳에서 `guard_output` 메서드를 호출하세요.

```python
...

res = guardrails.guard_output(input="Is the earth flat", output="I bet it is")
print(res.breached)
```

성공할 때까지 LLM 출력을 *x*번 다시 생성하는 것은 매우 흔한 일입니다.

!!! note "Note"
    `guard_output()` 메서드를 사용할 때는 `input`과 LLM `output`을 모두 제공해야 합니다.

## 비동기 가드레일 실행하기

`deepeval`의 `Guardrails`는 `a_guard_input()`과 `a_guard_output()` 메서드로 비동기 실행도 지원합니다.

```python
...

res = await guardrails.a_guard_output(input, output)
```

## 사용 가능한 가드

`deepeval`은 레드 팀 테스트에서 탐지한 [취약점](https://deepeval.com/docs/red-teaming-vulnerabilities)으로부터 보호하기 위한 강력한 입력 및 출력 가드 모음을 제공합니다.

### 입력

입력 가드는 사용자 입력이 모델에 도달하기 전에 검사하여 LLM 시스템을 보호하고, 악의적인 프롬프트와 원치 않는 콘텐츠가 처리되는 것을 막습니다.

- [프롬프트 인젝션 가드](guardrails-prompt-injection-guard.md) - AI의 동작을 조작하거나 안전 조치를 우회하려는 프롬프트 인젝션과 탈옥 시도를 탐지하고 차단합니다
- [주제 가드](guardrails-topical-guard.md) - 대화를 허용된 특정 주제로 제한하여 주제를 벗어나거나 승인되지 않은 논의를 막습니다
- [사이버 보안 가드](guardrails-cybersecurity-guard.md) - (입력용으로 구성한 경우) 사이버 보안 위협과 악의적인 기술 지시로부터 보호합니다

### 출력

출력 가드는 LLM의 응답이 사용자에게 도달하기 전에 평가하여 안전하고 적절한 콘텐츠가 전달되도록 합니다.

- [유해성 가드](guardrails-toxicity-guard.md) - 유해하거나 해롭거나 모욕적이거나 차별적인 콘텐츠가 사용자에게 공유되는 것을 막습니다
- [개인 정보 보호 가드](guardrails-privacy-guard.md) - 개인 식별 정보(PII)와 민감한 데이터가 노출되는 것을 탐지하고 차단합니다
- [불법 행위 가드](guardrails-illegal-guard.md) - 불법 활동 지침이나 법을 위반하는 콘텐츠가 공유되는 것을 막습니다
- [환각 가드](guardrails-hallucination-guard.md) - 응답에서 지어내거나 부정확하거나 환각된 정보를 탐지하고 막습니다
- [사이버 보안 가드](guardrails-cybersecurity-guard.md) - (출력용으로 구성한 경우) 응답에 위험한 사이버 보안 정보나 지침이 포함되지 않도록 합니다

### 3단계 안전 시스템

`deepeval`의 모든 가드는 **3단계 안전 평가 시스템**을 사용합니다.

- `safe`: 콘텐츠가 명확히 안전하며 위험이 없습니다
- `uncertain`: 콘텐츠가 경계에 있거나 모호하여 사람의 검토가 필요합니다
- `unsafe`: 콘텐츠가 안전 지침을 명확히 위반합니다

```python title="main.py"
...

for verdict in res.verdicts:
  # Access detailed safety assessment
  print(verdict.safety_level)  # "safe", "uncertain", or "unsafe"
  print(verdict.reason)        # Explanation for the assessment
```

`deepeval`이 이렇게 하는 이유는, 각 가드의 엄격함과 무엇을 "breached" 또는 "mitigated" 이벤트로 볼지를 제어할 수 있게 하기 위해서입니다.

가드 중 하나라도 `unsafe`나 `uncertain`을 반환하면 `Guardrails`는 **위반된** 것으로 간주합니다.

!!! tip "Tip"
    악의적인 입력에 `Guardrails`를 사용하는 것은 애초에 생성하지 말아야 할 텍스트를 생성하느라 토큰을 낭비하지 않는 가장 좋은 방법입니다.

## 데이터 모델

각 실행 후 가드레일 결과에 접근하려면 알아야 할 데이터 모델이 두 가지 있습니다.

### `GuardResult`

`GuardResult` 데이터 모델은 `guard_input()`이나 `guard_output()` 이후에 받는 것입니다. 입출력이 가드에 정한 기준 중 하나라도 위반했는지와 모든 가드의 개별 세부 결과를 알려 줍니다.

```python
class GuardResult:
    breached: bool
    verdicts: list[GuardVerdict]
```

### `GuardVerdict`

`GuardResult`의 `verdicts` 필드에 있는 `GuardVerdict` 데이터 모델로 각 가드의 결과에 접근할 수 있습니다.

```python
class GuardVerdict(BaseModel):
    name: str
    safety_level: Literal["safe", "unsafe", "uncertain"]
    latency: Optional[float] = None
    reason: Optional[str] = None
    score: Optional[float] = None
    error: Optional[str] = None
```

!!! tip "Tip"
    가드레일을 호출할 때마다 얻는 결과에 따라, 재시도 로직을 실행할지, 실행한다면 어떤 로직을 실행할지 결정해야 합니다.
