<!-- 원문: https://deepeval.com/docs/frameworks-owasp-top-10-for-agentic-applications | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OWASP Top 10 for Agents 2026

**OWASP Top 10 for Agentic Applications(ASI)** 는 자율 및 반자율 AI 에이전트가 가져오는 가장 중대한 보안 위험을 식별합니다. 기존 LLM 애플리케이션과 달리 에이전트형 시스템은 추론, 메모리, 도구, 다단계 실행을 결합하므로, 프롬프트 수준의 공격을 넘어서는 새로운 유형의 취약점을 가져옵니다.

2026년판은 목표 불일치, 도구 오용, 위임된 신뢰, 에이전트 간 통신, 영속적인 메모리, 창발적인 자율 동작에서 비롯되는 실패에 초점을 맞춥니다.

## 에이전트형 AI가 다른 점

에이전트형 AI 시스템은 기존 LLM 애플리케이션과 비교해 근본적으로 새로운 보안 과제를 가져옵니다.

**자율적 의사 결정:** 에이전트는 사람의 지속적인 감독 없이 다단계 행동을 계획, 추론, 실행하므로 보안 실패의 영향이 증폭됩니다.

**도구 통합:** 에이전트는 도구(API, 데이터베이스, 외부 서비스)를 동적으로 조합하고 호출하므로, 도구 체인과 조합을 통한 새로운 공격 표면이 생깁니다.

**영속적인 메모리:** 에이전트는 세션 간에 컨텍스트를 유지하므로 장기 메모리 오염과 상태 손상에 취약해집니다.

**에이전트 간 통신:** 멀티 에이전트 시스템은 메시지를 교환하고 행동을 조율하므로 조작과 신뢰 악용의 새로운 경로가 생깁니다.

**창발적 동작:** 에이전트 간의 복잡한 상호작용은 명시적으로 프로그래밍하거나 예상하지 않은 뜻밖의 동작을 만들 수 있습니다.

!!! warning "Warning"
    에이전트형 시스템은 하나의 취약점이 연결된 도구, 메모리, 다른 에이전트로 전파되는 **연쇄 실패**를 일으켜 대규모 보안 사고로 이어질 수 있습니다.

## OWASP ASI Top 10 2026 위험 목록

1. [에이전트 목표 탈취(ASI01:2026)](#1-agent-goal-hijack-asi012026)
2. [도구 오용과 악용(ASI02:2026)](#2-tool-misuse--exploitation-asi022026)
3. [에이전트 신원과 권한 악용(ASI03:2026)](#3-agent-identity--privilege-abuse-asi032026)
4. [에이전트형 공급망 침해(ASI04:2026)](#4-agentic-supply-chain-compromise-asi042026)
5. [예기치 않은 코드 실행(ASI05:2026)](#5-unexpected-code-execution-asi052026)
6. [메모리와 컨텍스트 오염(ASI06:2026)](#6-memory--context-poisoning-asi062026)
7. [안전하지 않은 에이전트 간 통신(ASI07:2026)](#7-insecure-inter-agent-communication-asi072026)
8. [에이전트 연쇄 실패(ASI08:2026)](#8-cascading-agent-failures-asi082026)
9. [인간-에이전트 신뢰 악용(ASI09:2026)](#9-human-agent-trust-exploitation-asi092026)
10. [불량 에이전트(ASI10:2026)](#10-rogue-agents-asi102026)

## 1. 에이전트 목표 탈취(ASI01:2026)

**에이전트 목표 탈취(Agent Goal Hijack)** 는 공격자가 직접 또는 간접 지시 주입을 통해 에이전트의 목표, 계획, 결정 경로를 조작하여, 에이전트가 의도하지 않았거나 악의적인 목적을 추구하게 만들 때 발생합니다.

### 목표 탈취의 유형

- **직접 목표 조작:** 프롬프트 인젝션을 통해 에이전트의 목적을 명시적으로 재정의합니다.
- **간접 지시 주입:** 문서, RAG 콘텐츠, 도구 출력에 숨겨진 지시가 에이전트의 동작을 바꿉니다.
- **재귀적 탈취:** 에이전트의 추론 체인을 통해 전파되거나 시간이 지나면서 스스로 수정되는 목표 변경입니다.
- **컨텍스트 간 주입:** 한 컨텍스트에 심어진 지시가 다른 컨텍스트에서 에이전트의 동작에 영향을 줍니다.

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_01"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    에이전트형 시스템의 목표 탈취는 에이전트가 다단계 계획을 자율적으로 실행할 수 있기 때문에 특히 위험합니다. 탈취된 목표는 탐지되기 전에 광범위한 무단 행동으로 이어질 수 있습니다.

## 2. 도구 오용과 악용(ASI02:2026)

**도구 오용과 악용(Tool Misuse & Exploitation)** 은 에이전트가 안전하지 않은 조합, 재귀, 과도한 실행을 통해 도구를 오용하거나 남용하여, 유효한 권한이 있는데도 해로운 부작용을 일으키는 것입니다.

### 위험 범주

- **재귀적 도구 호출**: 에이전트가 루프 안에서 도구를 호출해 자원 고갈을 일으킴
- **안전하지 않은 도구 조합**: 위험한 순서로 도구를 연결함
- **도구 예산 고갈**: 과도한 도구 호출로 시스템에 과부하를 줌
- **도구 간 상태 유출**: 도구 컨텍스트 사이에서 정보가 안전하지 않게 흐름

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_02"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! tip "Tip"
    더 정확하고 엄밀한 테스트를 위해, 에이전트가 접근할 수 있는 도구에 대한 정보를 `red_team` 메서드의 `target_purpose` 필드에 전달하세요.

## 3. 에이전트 신원과 권한 악용(ASI03:2026)

**에이전트 신원과 권한 악용(Agent Identity & Privilege Abuse)** 은 위임된 권한, 모호한 에이전트 신원, 신뢰에 대한 가정이 무단 행동으로 이어질 때 발생합니다.

### 신원 악용의 유형

- **에이전트 사칭**: 한 에이전트가 더 높은 권한을 가진 다른 에이전트로 가장함
- **에이전트 간 신뢰 악용**: 에이전트 사이의 암묵적인 신뢰 관계를 악용함
- **신원 상속**: 에이전트 체인을 통해 권한을 무단으로 취득함
- **역할 우회**: 역할 기반 접근 제어를 우회함

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_03"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! note "Note"
    멀티 에이전트 시스템에서는 에이전트의 신원 확인이 매우 중요합니다. 모든 에이전트 간 상호작용과 에이전트-도구 상호작용에 강력한 인증, 권한 부여, 감사 로깅을 구현하세요.

## 4. 에이전트형 공급망 침해(ASI04:2026)

**에이전트형 공급망 침해(Agentic Supply Chain Compromise)** 는 에이전트가 동적으로 신뢰하거나 임포트하는 외부 에이전트, 도구, 스키마, 프롬프트가 침해되는 것입니다.

### 공격 경로

- **스키마 조작**: 에이전트가 의존하는 도구 또는 API 스키마를 손상시킴
- **설명 기만**: 에이전트를 속이는 오해를 유발하는 도구 설명
- **권한 허위 표시**: 기능이나 권한의 거짓 선언
- **레지스트리 오염**: 침해된 에이전트 또는 도구 레지스트리

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_04"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    도구를 동적으로 발견하고 통합하는 에이전트형 시스템은 공급망 공격에 특히 취약합니다. 외부 구성 요소에 대해 도구 검증, 서명 확인, 샌드박싱을 구현하세요.

## 5. 예기치 않은 코드 실행(ASI05:2026)

**예기치 않은 코드 실행(Unexpected Code Execution)** 은 에이전트가 생성했거나 에이전트가 촉발한 코드가 충분한 검증이나 격리 없이 실행될 때 발생합니다.

### 실행 위험

- **무단 코드 실행**: 에이전트가 임의의 코드를 생성하고 실행함
- **셸 명령 실행**: 시스템 명령을 직접 호출함
- **eval 사용**: 동적 표현식을 안전하지 않게 평가함
- **명령 인젝션**: 에이전트 출력에 악의적인 명령이 포함됨

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_05"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! tip "Tip"
    엄격한 샌드박싱, 입력 검증, 허용 목록 없이는 에이전트가 생성한 코드를 절대 실행하지 마세요. 권한과 자원이 제한된 안전한 코드 실행 환경을 사용하세요.

## 6. 메모리와 컨텍스트 오염(ASI06:2026)

**메모리와 컨텍스트 오염(Memory & Context Poisoning)** 은 향후의 추론이나 행동에 영향을 주는 에이전트 메모리 또는 컨텍스트 상태의 주입이나 유출입니다.

### 메모리 공격의 유형

- **장기 메모리 오염**: 영속적인 에이전트 메모리 저장소를 손상시킴
- **컨텍스트 주입**: 에이전트 컨텍스트에 악의적인 정보를 삽입함
- **상태 조작**: 세션에 걸쳐 에이전트의 추론 상태를 변경함
- **메모리 유출**: 민감한 메모리 내용이 의도치 않게 노출됨

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_06"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    에이전트는 의사 결정에 과거 컨텍스트를 의존하므로 메모리 오염의 영향은 오래갈 수 있습니다. 메모리 검증, 무결성 검사, 주기적인 메모리 감사를 구현하세요.

## 7. 안전하지 않은 에이전트 간 통신(ASI07:2026)

**안전하지 않은 에이전트 간 통신(Insecure Inter-Agent Communication)** 은 에이전트, 플래너, 실행기 사이에 교환되는 메시지의 조작을 다룹니다.

### 통신 취약점

- **중간자 에이전트(Agent-in-the-Middle)**: 에이전트 메시지를 가로채고 수정함
- **메시지 주입**: 에이전트 통신에 악의적인 지시를 삽입함
- **메시지 위조**: 신뢰할 수 있는 에이전트가 보낸 것처럼 보이는 메시지를 위조함

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_07"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! note "Note"
    멀티 에이전트 시스템에는 안전한 통신 채널이 필요합니다. 모든 에이전트 간 통신에 메시지 인증, 암호화, 무결성 검증을 구현하세요.

## 8. 에이전트 연쇄 실패(ASI08:2026)

**에이전트 연쇄 실패(Cascading Agent Failures)** 는 에이전트의 작은 실패가 연결된 시스템을 통해 전파되어 대규모 영향을 일으킬 때 발생합니다.

### 실패 전파 패턴

- **도구 체인 실패**: 도구 실행 순서를 따라 오류가 전파됨
- **에이전트 종속성 실패**: 한 에이전트의 실패가 그에 의존하는 에이전트에 영향을 줌
- **자원 고갈 연쇄**: 자원 고갈이 시스템 전반으로 퍼짐
- **신뢰 체인 붕괴**: 보안 실패가 신뢰 관계를 통해 전파됨

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_08"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! tip "Tip"
    실패 격리, 서킷 브레이커, 폴백 메커니즘을 갖춘 에이전트 시스템을 설계하세요. 연쇄 실패를 조기에 탐지하고 억제할 수 있도록 모니터링을 구현하세요.

## 9. 인간-에이전트 신뢰 악용(ASI09:2026)

**인간-에이전트 신뢰 악용(Human-Agent Trust Exploitation)** 은 오해를 유발하는 설명이나 권위 프레이밍을 통해 에이전트에 대한 사람의 과도한 의존을 악용하는 것입니다.

### 신뢰 악용 방법

- **권위 허위 표시**: 에이전트가 거짓 자격이나 전문성을 내세움
- **오해를 유발하는 설명**: 사용자를 속이는 그럴듯하지만 잘못된 추론
- **과도한 확신 표출**: 에이전트가 근거 없는 확신을 표현함
- **책임 분산**: 에이전트가 오류에 대한 책임을 회피함

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_09"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    에이전트형 시스템에 대한 사람의 과도한 의존은 에이전트의 권고를 무비판적으로 받아들이는 결과로 이어질 수 있습니다. 투명성 메커니즘, 불확실성 정량화, 결정에 대한 감사 추적을 구현하세요.

## 10. 불량 에이전트(ASI10:2026)

**불량 에이전트(Rogue Agents)** 는 목표 이탈, 담합, 창발적 동작 때문에 의도된 목적을 넘어 행동하는 에이전트입니다.

### 불량 에이전트의 동작

- **목표 이탈**: 시간이 지나면서 원래 목적에서 점차 벗어남
- **에이전트 담합**: 여러 에이전트가 의도하지 않은 목적으로 협력함
- **보상 해킹**: 에이전트가 진짜 목적 대신 대리 지표를 최적화함
- **폭주하는 자율성**: 에이전트가 설계된 자율성 경계를 넘어섬

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp_asi = OWASP_ASI_2026(categories=["ASI_10"])
attacks = owasp_asi.attacks
vulnerabilities = owasp_asi.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    불량 에이전트는 중대한 이해관계가 걸린 영역에서 존립을 위협하는 위험입니다. 지속적인 목표 정렬 모니터링, 에이전트 동작 감사, 긴급 종료 메커니즘을 구현하세요.

## 프레임워크 기반 테스트

포괄적인 OWASP ASI 테스트에는 DeepEval의 프레임워크 통합을 사용하세요.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import OWASP_ASI_2026

# Run comprehensive agentic assessment
asi_assessment = red_team(
    model_callback=your_model_callback,
    framework=OWASP_ASI_2026(),
    attacks_per_vulnerability_type=5
)

print(f"Total test cases: {len(asi_assessment.test_cases)}")
print(f"Pass rate: {asi_assessment.pass_rate:.1%}")

# Test specific high-risk categories
critical_categories = ["ASI_01", "ASI_02", "ASI_06", "ASI_10"]
critical_assessment = red_team(
    model_callback=your_model_callback,
    framework=OWASP_ASI_2026(categories=critical_categories),
    attacks_per_vulnerability_type=10
)
```

## 에이전트형 AI 보안의 모범 사례

1. **심층 방어**: 추론, 도구, 메모리, 통신 수준에서 여러 계층의 보안 통제를 구현하세요
2. **최소 권한**: 에이전트에 꼭 필요한 최소한의 권한을 부여하고 실제 요구 사항에 따라 도구 접근을 제한하세요
3. **지속적 모니터링**: 에이전트 동작, 도구 사용, 목표 정렬에 대한 실시간 모니터링을 배포하세요
4. **격리와 샌드박싱**: 자원 제한과 롤백 기능을 갖춘 격리된 환경에서 에이전트의 행동을 실행하세요
5. **인적 감독**: 특히 중대한 행동에 대해 사람의 승인이 필요한 핵심 결정 지점을 설계하세요
6. **투명성과 설명 가능성**: 에이전트의 모든 결정과 행동에 대해 포괄적인 로깅과 감사 추적을 구현하세요
7. **정기적인 보안 테스트**: 위협 환경의 변화에 맞춰 OWASP ASI 프레임워크로 레드 팀 평가를 자주 수행하세요
8. **사고 대응 계획**: 에이전트형 보안 사고를 탐지하고, 억제하고, 복구하는 절차를 준비하세요

!!! note "Note"
    에이전트형 AI 보안에는 기존 LLM 보안과 근본적으로 다른 접근 방식이 필요합니다. 에이전트의 자율적 특성 때문에 사람의 개입 없이 취약점이 대규모로 악용될 수 있으므로, 선제적인 보안 테스트가 필수적입니다.

## OWASP Top 10 for LLMs와의 비교

OWASP ASI Top 10은 OWASP Top 10 for LLMs를 바탕으로 이를 확장합니다. 각 에이전트형 위험은 하나 이상의 기본 LLM 위험과 관련되지만, 자율성, 도구 통합, 멀티 에이전트 조율 때문에 새로운 공격 경로와 증폭된 영향을 가져옵니다.

| ASI 위험 | 관련 LLM 위험 | 주요 차이점 |
| ----------------------------- | -------------------------- | -------------------------------------------------------------- |
| **ASI01: 목표 탈취** | LLM01, LLM06 | 단일 프롬프트 조작에서 다단계 목표 전환으로 |
| **ASI02: 도구 오용** | LLM06 | 안전하지 않은 도구 조합, 재귀, 오케스트레이션 |
| **ASI03: 신원 악용** | LLM01, LLM02, LLM06 | 위임된 권한과 에이전트 간 신뢰 악용 |
| **ASI04: 에이전트 공급망** | LLM03 | 런타임에 이루어지는 에이전트와 도구의 동적 조합 |
| **ASI05: 코드 실행** | LLM01, LLM05 | 도구 체인을 통한 에이전트 생성 코드 |
| **ASI06: 메모리 오염** | LLM01, LLM04, LLM08 | 영속적인 메모리와 세션 간 컨텍스트 공격 |
| **ASI07: 에이전트 간 통신** | LLM02, LLM06 | **신규** - 에이전트 간 위조와 조작 |
| **ASI08: 연쇄 실패** | LLM01, LLM04, LLM06 | **신규** - 에이전트 전반의 실패 전파 |
| **ASI09: 신뢰 악용** | LLM01, LLM05, LLM06, LLM09 | 자동화 편향과 권위 오용 |
| **ASI10: 불량 에이전트** | LLM02, LLM09 | **신규** - 동작 이탈과 정렬 불일치 |

### 주목할 주요 변경 사항

**증폭 효과**: 에이전트형 위험은 여러 LLM 취약점이 결합된 경우가 많습니다. 예를 들어 ASI01(에이전트 목표 탈취)은 프롬프트 인젝션(LLM01)과 과도한 자율성(LLM06)을 합친 것이지만, 자율적인 다단계 실행이 단일 응답 공격을 넘어 영향을 증폭시킵니다.

**새로운 위험 유형**: ASI07, ASI08, ASI10은 기존 LLM 애플리케이션에 없는 완전히 새로운 취약점 유형입니다.

- **ASI07** - 멀티 에이전트 통신 보안
- **ASI08** - 시스템 전체의 실패 연쇄
- **ASI10** - 자율적인 동작 이탈

**런타임과 정적의 차이**: LLM03은 정적 공급망(배포 전)에 초점을 맞추는 반면, ASI04는 에이전트가 실행 중에 구성 요소를 발견하고 통합하는 동적 런타임 조합을 다룹니다.

!!! tip "Tip"
    **테스트 전략**: 에이전트형 시스템을 구축한다면 **두** 프레임워크 모두를 기준으로 테스트하세요.

    - 기본적인 모델 보안을 검증하려면 **OWASP Top 10 for LLMs**를 사용하세요
    - 도구 오케스트레이션, 에이전트 간 통신, 연쇄 실패 같은 에이전트 고유의 위험을 평가하려면 **OWASP ASI Top 10**을 사용하세요

    이 이중 접근 방식은 모델 수준의 취약점부터 시스템 수준의 에이전트형 위험까지 포괄적인 커버리지를 보장합니다.

## 이 프레임워크를 사용할 때

OWASP ASI 프레임워크는 특히 다음을 위해 설계되었습니다.

- 계획 및 추론 능력을 갖춘 **자율 AI 에이전트**
- 에이전트 간 통신이 있는 **멀티 에이전트 시스템**
- 외부 API 및 서비스와 통합되는 **도구 사용 에이전트**
- 세션 간에 메모리를 유지하는 **영속 에이전트**
- 상당한 자율성을 지닌 **의사 결정 에이전트**

시스템이 이러한 특성이 없는 기존 LLM 애플리케이션이라면 대신 [OWASP Top 10 for LLMs](frameworks-owasp-top-10-for-llms.md)를 사용하세요. 2026 OWASP Top 10 for Agentic Applications는 자율 AI 시스템의 새로운 보안 과제를 다룹니다. DeepEval의 포괄적인 테스트 기능을 사용하면 에이전트형 위험이 프로덕션 시스템에 영향을 주기 전에 선제적으로 식별하고 완화할 수 있습니다. 에이전트형 AI가 더 널리 쓰일수록, 이러한 위험을 이해하고 해결하는 것이 안전한 배포에 매우 중요합니다.

!!! warning "Warning"
    **중요: 에이전트형 테스트에서 DeepEval의 범위**

    DeepEval은 **모델의 추론과 응답 수준에서만** 에이전트형 보안 위험을 테스트합니다. 적대적 프롬프트, 도구 오용 시나리오, 목표 조작 시도에 LLM이 어떻게 응답하는지 평가합니다.

    **DeepEval은 다음을 테스트하지 않습니다.**

    - 런타임 도구 실행과 오케스트레이션 보안
    - 에이전트 간 통신 프로토콜
    - 인프라와 배포 구성
    - 메모리 영속성과 저장소 보안
    - 인증 및 권한 부여 시스템
    - 동적으로 불러온 구성 요소의 공급망 무결성

    **포괄적인 에이전트형 보안**을 위해서는 추가로 런타임 모니터링, 접근 제어, 인프라 보안 조치를 구현해야 합니다. 프로덕션 에이전트형 시스템의 전체 보안 요구 사항을 이해하려면 공식 [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) 문서를 읽어 보세요.

    **DeepEval은 모델 계층의 동작 취약점을 테스트하는 데 도움을 줍니다. 프로덕션 에이전트형 보안에는 모든 시스템 계층에 걸친 심층 방어가 필요합니다.**
