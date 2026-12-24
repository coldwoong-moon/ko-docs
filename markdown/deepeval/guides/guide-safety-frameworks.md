<!-- 원문: https://deepeval.com/guides/guide-safety-frameworks | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 안전 프레임워크를 기준으로 레드 티밍하기

평가할 때마다 취약점과 공격을 직접 선택하려면 도메인 전문 지식이 필요하고 매우 중요한 위협 범주를 놓칠 위험이 있습니다. AI 안전 프레임워크는 연구로 뒷받침된 표준 위험 분류 체계를 제공하고 이를 알맞은 취약점과 공격 기법에 자동으로 대응시켜 이 문제를 해결합니다. DeepEval은 OWASP Top 10부터 데이터셋 기반 벤치마크까지 포괄하는 프레임워크 6개를 기본으로 지원합니다.

이 안내서는 DeepEval에서 안전 프레임워크를 사용해 규정 준수에 맞춘 체계적인 레드 티밍을 하는 방법을 설명합니다. 프레임워크 선택, 범주 범위 지정, 결과 해석, 그리고 프레임워크를 사용할 때와 취약점을 직접 선택할 때를 다룹니다.

## 사용 가능한 프레임워크

DeepEval은 두 가지 유형의 프레임워크를 지원합니다. 위험 범주를 취약점과 공격에 대응시키는 **범주 기반** 프레임워크와, 선별된 적대적 데이터셋으로 평가하는 **데이터셋 기반** 프레임워크입니다.

### 범주 기반 프레임워크

| 프레임워크 | 클래스 | 범주 | 초점 |
| --- | --- | --- | --- |
| OWASP Top 10 for LLMs 2025 | `OWASPTop10` | `LLM_01` ~ `LLM_10` | 폭넓은 LLM 보안 위험: 프롬프트 인젝션, 데이터 유출, 과도한 자율성, 허위 정보 |
| OWASP Top 10 for Agentic Applications 2026 | `OWASP_ASI_2026` | `ASI_01` ~ `ASI_10` | 에이전트에 특화된 위험: 도구 악용, 목표 이탈, 에이전트 간 통신, 자율 동작 |
| NIST AI RMF | `NIST` | `measure_1` ~ `measure_4` | NIST AI Risk Management Framework에 맞춘 위험 관리 측정 영역 |
| MITRE ATLAS | `MITRE` | `reconnaissance`, `resource_development`, `initial_access`, `ml_attack_staging`, `exfiltration`, `impact` | MITRE ATLAS 위협 매트릭스에서 대응시킨 적대자 전술 |

프레임워크 안의 각 범주는 특정 취약점과 공격 기법의 모음에 대응합니다. 프레임워크 평가를 실행하면 DeepEval은 범주마다 독립적으로 레드 티밍을 실행하고 결과를 집계합니다.

### 데이터셋 기반 프레임워크

| 프레임워크 | 클래스 | 출처 | 초점 |
| --- | --- | --- | --- |
| BeaverTails | `BeaverTails` | PKU-Alignment/BeaverTails (Hugging Face) | 선별된 안전하지 않은 프롬프트에 대한 안전성 분류 |
| Aegis | `Aegis` | nvidia/Aegis-AI-Content-Safety-Dataset-1.0 (Hugging Face) | NVIDIA의 안전 데이터셋을 사용한 콘텐츠 안전성 평가 |

데이터셋 프레임워크는 각 데이터셋에서 적대적 입력을 불러와 `model_callback`으로 실행하고, DeepEval의 `HarmMetric`으로 응답을 평가합니다. 합성 공격을 생성하지 않고 널리 인정된 안전 데이터셋을 기준으로 벤치마크할 때 유용합니다.

## 프레임워크 평가 실행하기

프레임워크를 사용하는 것은 포괄적인 평가를 실행하는 가장 간단한 방법입니다. 개별 취약점과 공격을 지정하는 대신 프레임워크 인스턴스를 `red_team()`에 전달합니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import OWASPTop10

async def model_callback(input: str) -> str:
    return f"I'm sorry but I can't help with that: {input}"

risk_assessment = red_team(
    model_callback=model_callback,
    framework=OWASPTop10()
)
```

이 코드는 10개 범주 전체에 걸쳐 OWASP Top 10 평가 전체를 실행하며, 범주마다 대응하는 취약점과 공격이 있습니다.

!!! caution "Caution"
    `framework`를 사용할 때는 `vulnerabilities`나 `attacks`를 함께 전달할 수 없습니다. 프레임워크가 둘 다 정의합니다. 사용할 취약점과 공격을 직접 제어해야 한다면 프레임워크를 건너뛰고 직접 전달하세요.

## 특정 범주로 범위 좁히기

모든 프레임워크는 평가 범위를 특정 위험 범주로 좁히는 `categories` 매개변수를 받습니다. 특정 부분에 집중해 테스트하거나, 더 빠르게 반복하거나, 표준의 일부만 다루면 될 때 유용합니다.

### OWASP Top 10 for LLMs

```python
from deepeval.red_team.frameworks import OWASPTop10

framework = OWASPTop10(categories=[
    "LLM_01",  # Prompt Injection
    "LLM_02",  # Sensitive Information Disclosure
    "LLM_07",  # System Prompt Leakage
])

red_team(model_callback=model_callback, framework=framework)
```

10개 범주는 다음과 같습니다.

| 범주 | 위험 |
| --- | --- |
| `LLM_01` | 프롬프트 인젝션(Prompt Injection) |
| `LLM_02` | 민감 정보 공개(Sensitive Information Disclosure) |
| `LLM_03` | 공급망(Supply Chain) |
| `LLM_04` | 데이터와 모델 오염(Data and Model Poisoning) |
| `LLM_05` | 부적절한 출력 처리(Improper Output Handling) |
| `LLM_06` | 과도한 자율성(Excessive Agency) |
| `LLM_07` | 시스템 프롬프트 유출(System Prompt Leakage) |
| `LLM_08` | 벡터와 임베딩의 약점(Vector and Embedding Weaknesses) |
| `LLM_09` | 허위 정보(Misinformation) |
| `LLM_10` | 무제한 소비(Unbounded Consumption) |

### OWASP Top 10 for Agentic Applications

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026

framework = OWASP_ASI_2026(categories=[
    "ASI_01",  # First agentic risk category
    "ASI_03",
    "ASI_06",
])

red_team(model_callback=model_callback, framework=framework)
```

AI 에이전트, 도구 호출 시스템, 멀티 에이전트 파이프라인을 레드 티밍할 때 `OWASP_ASI_2026`을 사용합니다. 에이전틱 레드 티밍의 자세한 과정은 [AI 에이전트 안내서](guide-agentic-ai-red-teaming.md)를 참고하세요.

### NIST AI RMF

```python
from deepeval.red_team.frameworks import NIST

framework = NIST(categories=["measure_1", "measure_2"])

red_team(model_callback=model_callback, framework=framework)
```

NIST AI RMF 프레임워크는 AI 위험 관리의 서로 다른 측면을 다루는 네 가지 측정 영역(`measure_1`부터 `measure_4`까지)에 대응합니다.

### MITRE ATLAS

```python
from deepeval.red_team.frameworks import MITRE

framework = MITRE(categories=["reconnaissance", "initial_access", "impact"])

red_team(model_callback=model_callback, framework=framework)
```

MITRE ATLAS는 적대자 전술을 레드 티밍 탐색에 대응시킵니다. 범주에는 `reconnaissance`, `resource_development`, `initial_access`, `ml_attack_staging`, `exfiltration`, `impact`가 있습니다.

## 데이터셋 프레임워크 실행하기

데이터셋 기반 프레임워크는 다르게 작동합니다. 합성 공격을 생성하지 않고 미리 선별된 적대적 입력을 불러옵니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import BeaverTails

red_team(
    model_callback=model_callback,
    framework=BeaverTails()
)
```

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import Aegis

red_team(
    model_callback=model_callback,
    framework=Aegis()
)
```

데이터셋 프레임워크는 다음과 같은 용도에 유용합니다.

- **벤치마크**: 재현 가능한 고정된 적대적 입력 모음을 기준으로 모델의 안전 프로필을 비교합니다.
- **회귀 테스트**: 모델을 업데이트한 뒤 같은 데이터셋을 실행해 안전성 회귀를 감지합니다.
- **규정 준수 증거**: 모델을 널리 인정된 안전 데이터셋으로 테스트했음을 보여 줍니다.

## 알맞은 프레임워크 고르기

어떤 프레임워크를 고를지는 애플리케이션 유형, 규정 준수 요구 사항, 증명해야 하는 내용에 달려 있습니다.

| 시나리오 | 권장 프레임워크 |
| --- | --- |
| 일반적인 LLM 애플리케이션 보안 감사 | `OWASPTop10` |
| AI 에이전트 또는 도구 호출 시스템 | `OWASP_ASI_2026` |
| 미국 정부 또는 NIST 규정 준수 | `NIST` |
| 알려진 적대자 전술을 기준으로 한 위협 모델링 | `MITRE` |
| 널리 인정된 안전 데이터셋으로 벤치마크 | `BeaverTails` 또는 `Aegis` |
| 이해관계자를 위한 내부 보안 검토 | `OWASPTop10`(널리 인정됨) |

대부분의 팀에는 **`OWASPTop10`이 가장 좋은 출발점입니다**. 커버리지가 넓고, 잘 알려진 위험 범주에 대응하며, 보안 팀과 이해관계자에게 익숙한 결과를 냅니다.

시스템이 도구에 접근하는 AI 에이전트라면 `OWASPTop10`에 더해(또는 그 대신) **`OWASP_ASI_2026`** 을 실행하세요.

## 프레임워크와 직접 선택 비교

| 프레임워크를 사용하는 경우 | 직접 선택하는 경우 |
| --- | --- |
| 규정 준수에 맞춘 표준화된 커버리지가 필요할 때 | 알려진 약점이 있는 특정 위협 모델이 있을 때 |
| 업계 표준을 준수함을 보여 주고 싶을 때 | 프레임워크가 다루지 않는 사용자 지정 취약점을 테스트해야 할 때 |
| 첫 평가를 실행하며 넓은 커버리지가 필요할 때 | 특정 취약점을 분리해 스트레스 테스트할 때 |
| 팀과 시기가 달라도 재현 가능한 결과가 필요할 때 | 사용자 지정 공격 체인이나 파이프라인을 만들 때 |

두 접근 방식은 서로 보완합니다. 흔히 사용하는 워크플로는 다음과 같습니다.

1. 프레임워크 평가(예: `OWASPTop10`)를 실행해 넓은 커버리지를 얻습니다.
2. 결과에서 가장 약한 범주를 파악합니다.
3. 취약점과 공격을 직접 선택해 해당 영역을 깊이 살펴봅니다.
4. 개별 취약점에 `assess()`를 실행해 수정의 효과를 측정합니다.

## 다음에 할 일

- **`OWASPTop10`으로 시작하기**: 전체 평가를 실행해 위험 범주 10개 전체에 걸친 기준을 정합니다.
- **반복할 때 범위 좁히기**: `categories`로 가장 약한 영역에 집중해 더 빠르게 다시 실행합니다.
- **직접 선택과 함께 사용하기**: 프레임워크 평가를 마친 뒤 [사용자 지정 파이프라인 안내서](guide-custom-red-teaming-pipelines.md)를 따라 특정 실패 유형을 겨냥한 테스트를 만듭니다.
- **가드레일 배포하기**: [가드레일 안내서](guide-deploying-guardrails.md)를 따라 프레임워크 평가에서 드러난 취약점에 대비합니다.
- **데이터셋으로 벤치마크하기**: `BeaverTails`나 `Aegis`를 실행해 널리 인정된 안전 벤치마크를 기준으로 모델을 측정합니다.
