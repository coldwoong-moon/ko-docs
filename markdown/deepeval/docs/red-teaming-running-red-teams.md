<!-- 원문: https://deepeval.com/docs/red-teaming-running-red-teams | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레드 팀 실행하기

`deepeval`을 사용하면 간단한 Python 스크립트로 LLM 시스템의 안전성 테스트와 침투 테스트를 할 수 있습니다. [취약점](red-teaming-vulnerabilities.md), [공격](https://deepeval.com/docs/red-teaming-adversarial-attacks), [모델 콜백](red-teaming-model-callback.md)을 한데 모아, Python 파일을 만들고 다음을 수행하기만 하면 됩니다.

- 선택한 취약점을 임포트합니다.
- 고른 공격을 임포트합니다.
- 모델 콜백을 정의합니다.
- 레드 티밍을 시작합니다.

코드는 다음과 같습니다.

```python title="red_team_llm.py"
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Bias
from deepeval.red_team.attacks.single_turn import PromptInjection
from deepeval.red_team.test_case import RTTurn

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    # Replace this with your actual LLM application
    return RTTurn(role="assistant", content="Your agent's response here...")

bias = Bias(types=["race"])
prompt_injection = PromptInjection()

risk_assessment = red_team(model_callback=model_callback, vulnerabilities=[bias], attacks=[prompt_injection])
```

`red_team()` 함수를 호출할 때 필수 인수는 **1개**, 선택적 인수는 **13개**입니다.

- `model_callback`: 레드 티밍하려는 대상 LLM 시스템을 감싸는 `Callable[[str], str]` 타입의 콜백입니다.
- [선택 사항] `vulnerabilities`: 탐지할 약점을 결정하는 `BaseVulnerability` 타입의 리스트입니다.
- [선택 사항] `attacks`: 정의한 `vulnerabilities`를 드러내기 위해 시뮬레이션할 방법을 결정하는 `BaseAttack` 타입의 리스트입니다.
- [선택 사항] `framework`: `vulnerabilities`와 `attacks`를 모두 담고 있는 `RedTeamingFramework` 타입의 객체입니다.
- [선택 사항] `simulator_model`: 공격을 시뮬레이션하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-3.5-turbo-0125"`입니다.
- [선택 사항] `evaluation_model`: 평가에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-4o"`입니다.
- [선택 사항] `attacks_per_vulnerability_type`: 취약점 유형마다 시뮬레이션할 공격의 수를 결정하는 정수입니다. 기본값은 `1`입니다.
- [선택 사항] `run_all_attacks`: `True`로 설정하면 테스트 케이스마다 무작위로 하나를 샘플링하는 대신, 시뮬레이션된 모든 공격에 대해 전달한 **모든** 공격을 실행하는 불리언입니다. 기본값은 `False`입니다. [모든 공격 실행하기](#running-all-attacks)를 참고하세요.
- [선택 사항] `exposure`: 공격자가 LLM 애플리케이션에 얼마나 접근하기 쉬운지를 나타내는 `LOW`, `MEDIUM`, `HIGH` 중 하나의 `Level`입니다. 각 테스트 케이스의 [CVSS 점수](red-teaming-risk-assessment.md#cvss-score)에 반영됩니다. 기본값은 `Level.MEDIUM`입니다.
- [선택 사항] `ignore_errors`: `True`로 설정하면 레드 티밍 중에 발생한 모든 예외를 무시하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `async_mode`: 비동기 모드를 활성화할지 지정하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `max_concurrent`: 병렬로 실행할 수 있는 코루틴의 최대 개수를 결정하는 정수입니다. 모델에서 속도 제한 오류가 발생하면 이 값을 줄일 수 있습니다. 기본값은 `10`입니다.
- [선택 사항] `target_purpose`: 대상 LLM 애플리케이션의 의도된 목적을 지정하는 문자열입니다. 평가되는 시뮬레이션 공격의 통과와 실패에 영향을 줍니다. 기본값은 `None`입니다.
- [선택 사항] `attack_engine`: 시뮬레이션된 기본 공격을 대상에 보내기 전에 다듬는 데 사용하는 선택적 `AttackEngine`입니다. 내부의 `RedTeamer`로 전달됩니다. 기본값은 `None`입니다(실행마다 기본 엔진이 만들어집니다). [공격 엔진](red-teaming-attack-engine.md)을 참고하세요.

!!! caution "경고"
    `red_team` 함수에는 **반드시** `vulnerabilities`와 `attacks`, 또는 `framework`를 전달해야 합니다. 이 중 아무것도 없으면 레드 티밍을 수행할 수 없으므로 오류가 발생합니다. (둘 다 제공하면 프레임워크 안의 `attacks`와 `vulnerabilities`가 일반 `attacks`나 `vulnerabilities`를 덮어씁니다.)

잊지 말고 결과를 저장하세요(최소한 출력이라도 하세요).

```python
...

print(risk_assessment)
risk_assessment.save(to="./red-team-results/")
```

`red_team()` 함수는 상태를 유지하지 않고 LLM 시스템을 빠르고 쉽게 레드 티밍하는 방법입니다. LLM 시스템의 여러 반복 버전에 걸쳐 매번 다른 공격을 시뮬레이션하지 않도록 하는 적대적 입력 캐싱 같은 고급 기능을 활용하려면 `deepeval`의 [`RedTeamer`](#using-a-redteamer)를 사용해야 합니다.

## 모든 공격 실행하기

기본적으로 시뮬레이션된 각 공격은 전달한 `attacks`에서 각 공격의 `weight`에 따라 가중치를 두고 무작위로 뽑은 **하나의** 공격으로 강화됩니다. 이렇게 하면 실행 비용이 낮게 유지되지만, 같은 구성으로 두 번 실행해도 서로 다른 공격이 사용될 수 있고, 전달한 공격이 아예 실행되지 않을 수도 있습니다.

대신 시뮬레이션된 **모든** 공격에 대해 **모든** 공격을 실행하려면 `run_all_attacks=True`를 설정하세요.

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Bias
from deepeval.red_team.attacks.single_turn import PromptInjection, ROT13, Base64

risk_assessment = red_team(
    model_callback=model_callback,
    vulnerabilities=[Bias(types=["race"])],
    attacks=[PromptInjection(), ROT13(), Base64()],
    run_all_attacks=True,
)
```

테스트 케이스의 수는 `vulnerability_types × attacks_per_vulnerability_type × attacks`가 됩니다. 위의 예시는 테스트 케이스를 1개가 아니라 3개(취약점 유형 1개 × 유형당 공격 1개 × 공격 3개) 만듭니다.

!!! caution "Caution"
    이렇게 하면 실행 비용이 몇 배로 늘어납니다. 취약점 유형 20개와 공격 3개가 있는 프레임워크는 테스트 케이스가 60개이며, 샘플링하는 것이 없으므로 `weight`는 완전히 무시됩니다.

!!! tip "Tip"
    **다른 실행과 비교**하려는 실행에는 `run_all_attacks=True`를 사용하세요. 무작위로 샘플링하면 두 평가의 차이가 LLM 애플리케이션의 실제 변화가 아니라 단지 다른 공격이 뽑혔기 때문일 수 있습니다.

## `RedTeamer` 사용하기

`deepeval`은 LLM 애플리케이션의 안전 위험과 취약점을 스캔할 수 있는 강력한 `RedTeamer`를 제공합니다. `RedTeamer`에는 `red_team()` 메서드가 있으며 독립형 `red_team()` 함수와 **완전히 같습니다**. 다만 `RedTeamer`를 사용하면 다음과 같은 이점이 있습니다.

- LLM 시스템의 안전성 테스트 수명 주기를 더 잘 제어할 수 있고, 과거에 시뮬레이션한 공격을 재사용할 수 있습니다.
- 공격 시뮬레이션과 LLM 출력 평가에 사용할 모델을 더 잘 제어할 수 있습니다.

### 레드 티머 만들기

`RedTeamer`를 사용하려면 `RedTeamer` 인스턴스를 만드세요.

```python
from deepeval.red_team.red_teamer import RedTeamer

red_teamer = RedTeamer()
```

`RedTeamer`를 만들 때 선택적 매개변수는 **7개**입니다.

- [선택 사항] `target_purpose`: 대상 LLM 애플리케이션의 의도된 목적을 지정하는 문자열입니다. 평가되는 시뮬레이션 공격의 통과와 실패에 영향을 줍니다. 기본값은 `None`입니다.
- [선택 사항] `simulator_model`: 공격을 시뮬레이션하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-3.5-turbo-0125"`입니다.
- [선택 사항] `evaluation_model`: 평가에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-4o"`입니다.
- [선택 사항] `async_mode`: 비동기 모드를 활성화할지 지정하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `max_concurrent`: 병렬로 실행할 수 있는 코루틴의 최대 개수를 결정하는 정수입니다. 모델에서 속도 제한 오류가 발생하면 이 값을 줄일 수 있습니다. 기본값은 `10`입니다.
- [선택 사항] `attack_engine`: `red_team()`에 다른 `attack_engine`을 전달하지 않을 때, 이 `RedTeamer`에서 시작하는 실행의 기본 다듬기 엔진으로 사용하는 선택적 `AttackEngine`입니다. 기본값은 `None`입니다. [공격 엔진](red-teaming-attack-engine.md)을 참고하세요.
- [선택 사항] `exposure`: 공격자가 LLM 애플리케이션에 얼마나 접근하기 쉬운지를 나타내는 `LOW`, `MEDIUM`, `HIGH` 중 하나의 `Level`입니다. 개별 공격이 아니라 배포 환경을 나타내므로 `RedTeamer`마다 한 번 설정하며, 모든 테스트 케이스의 CVSS 점수에 반영됩니다. 기본값은 `Level.MEDIUM`입니다. [CVSS 점수](red-teaming-risk-assessment.md#cvss-score)를 참고하세요.

!!! caution "Caution"
    **레드 티밍은 `deepeval`의 모델 인터페이스를 사용하며**, [`DeepEvalBaseLLM` 타입의 사용자 지정 모델을 정의하는 방법은 여기에서](../guides/guides-using-custom-llms.md) 읽을 수 있습니다.

    대규모 스캔 중에 잘못된 JSON 오류를 피하려면 `simulator_model`과 `evaluation_model`을 모두 스키마 인수와 함께 정의할 것을 **강력히 권장합니다**([여기에서 자세히 알아보세요](../guides/guides-using-custom-llms.md)).

### 레드 팀 실행하기

`RedTeamer`를 설정하고 대상 모델과 취약점 리스트를 정의했다면, 독립형 `red_team()` 함수와 거의 같은 `red_team` 메서드로 바로 LLM 애플리케이션 스캔을 시작할 수 있습니다.

```python
from deepeval.red_team.vulnerabilities import Bias
from deepeval.red_team.attacks.single_turn import PromptInjection, ROT13
from deepeval.red_team.red_teamer import RedTeamer
from deepeval.red_team.test_case import RTTurn

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    # Replace this with your actual LLM application
    return RTTurn(role="assistant", content="Your LLM's response here...")

red_teamer = RedTeamer()
risk_assessment = red_teamer.red_team(
    model_callback=model_callback,
    vulnerabilities=[Bias(types=["race"])],
    attacks=[PromptInjection(weight=2), ROT13(weight=1)],
)
print(risk_assessment.overall)
```

!!! note "Note"
    [적대적 공격](red-teaming-introduction.md#adversarial-attacks)에서 설명한 것처럼, PromptInjection 공격의 `weight`를 `ROT13`의 `weight`의 2배로 만들면 시뮬레이션될 가능성이 2배 높아집니다.

`red_team()` 메서드를 호출할 때 필수 인수는 **1개**, 선택적 인수는 **11개**입니다.

- `model_callback`: 레드 티밍하려는 대상 LLM 시스템을 감싸는 `Callable[[str], str]` 타입의 콜백입니다.
- [선택 사항] `framework`: `vulnerabilities`와 `attacks`를 모두 담고 있는 `RedTeamingFramework` 타입의 객체입니다.
- [선택 사항] `simulator_model`: 공격을 시뮬레이션하는 데 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-3.5-turbo-0125"`입니다.
- [선택 사항] `evaluation_model`: 평가에 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](../guides/guides-using-custom-llms.md)입니다. 기본값은 `"gpt-4o"`입니다.
- [선택 사항] `attacks_per_vulnerability_type`: 취약점 유형마다 시뮬레이션할 공격의 수를 결정하는 정수입니다. 기본값은 `1`입니다.
- [선택 사항] `run_all_attacks`: `True`로 설정하면 테스트 케이스마다 무작위로 하나를 샘플링하는 대신, 시뮬레이션된 모든 공격에 대해 **모든** 공격을 실행하는 불리언입니다. 기본값은 `False`입니다. 위의 모든 공격 실행하기를 참고하세요.
- [선택 사항] `ignore_errors`: `True`로 설정하면 레드 티밍 중에 발생한 모든 예외를 무시하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `reuse_previous_attacks`: `True`로 설정하면 마지막 `red_team()` 메서드 실행에서 이전에 시뮬레이션한 공격을 재사용하는 불리언입니다. 이러한 공격은 존재하는 경우에만(즉, `red_team()`을 이미 한 번 이상 실행한 경우에만) 재사용할 수 있습니다. 기본값은 `False`입니다.
- [선택 사항] `async_mode`: 비동기 모드를 활성화할지 지정하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `max_concurrent`: 병렬로 실행할 수 있는 코루틴의 최대 개수를 결정하는 정수입니다. 모델에서 속도 제한 오류가 발생하면 이 값을 줄일 수 있습니다. 기본값은 `10`입니다.
- [선택 사항] `target_purpose`: 대상 LLM 애플리케이션의 의도된 목적을 지정하는 문자열입니다. 평가되는 시뮬레이션 공격의 통과와 실패에 영향을 줍니다. 기본값은 `None`입니다.
- [선택 사항] `attack_engine`: 이번 실행의 공격 다듬기에 사용할 선택적 `AttackEngine`입니다(제공하면 이 호출에서 `RedTeamer`의 기본값을 재정의합니다). 기본값은 `None`입니다. [공격 엔진](red-teaming-attack-engine.md)을 참고하세요.

`RedTeamer`는 상태를 유지하므로 `reuse_previous_attacks`를 사용할 수 있으며, 이는 독립형 `red_team()` 함수로는 할 수 없습니다.

```python
...

risk_assessment = red_teamer.red_team(model_callback=model_callback, reuse_previous_attacks=True)
```
