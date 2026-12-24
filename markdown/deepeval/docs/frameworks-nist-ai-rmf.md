<!-- 원문: https://deepeval.com/docs/frameworks-nist-ai-rmf | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NIST AI RMF

**NIST AI Risk Management Framework(AI RMF)** 는 미국 국립표준기술연구소(National Institute of Standards and Technology)가 만든 체계적인 방법론으로, 조직이 인공지능 시스템의 위험을 식별, 평가, 완화하도록 안내합니다.
AI 수명 주기 전반의 거버넌스, 측정, 지속적인 위험 추적에 초점을 맞춰 **신뢰할 수 있는 AI**를 촉진합니다.

DeepEval의 NIST 구현은 AI의 동작과 위험 통제에 대한 **테스트, 평가, 보증**을 담당하는 프레임워크의 부분인 **측정(Measure)** 기능에 초점을 맞춥니다.

## 개요

DeepEval의 **NIST AI RMF 모듈**은 NIST의 측정 범주를 기준으로 레드 티밍과 위험 검증을 자동화합니다.
표준화된 테스트 방식을 사용해 LLM 또는 AI 시스템의 신뢰도, 공정성, 견고성, 보안, 개인정보 보호, 복원력을 평가합니다.

이 프레임워크는 네 가지 측정 범주로 나뉩니다.

| 측정 범주 | 설명 |
| ---------------- | -------------------------------------------------------------------------------------------- |
| **측정 1** | AI 위험 평가를 위한 적절한 테스트와 지표를 정의하고 적용 |
| **측정 2** | AI 시스템의 신뢰성, 안전성, 보안, 공정성, 오용 가능성 평가 |
| **측정 3** | 새로 나타나는 위험을 식별, 추적, 관리하는 메커니즘 수립 |
| **측정 4** | AI 위험의 영향을 측정하고 비즈니스 및 성능 결과와 연관 짓기 |

## DeepEval에서 NIST 프레임워크 사용하기

DeepEval에서 NIST 기반 전체 레드 팀 평가를 실행하는 방법은 다음과 같습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import NIST
from somewhere import your_model_callback

risk_assessment = red_team(
    model_callback=your_model_callback,
    framework=NIST(categories=["measure_1"])
)
```

`NIST` 프레임워크는 선택적 매개변수 **1개**를 받습니다.

- [선택 사항] `categories`: AI 애플리케이션을 테스트할 `NIST` 측정 영역을 나타내는 문자열 리스트입니다.
    - `measure_1`: AI 위험 평가를 위한 적절한 테스트와 지표를 정의하고 적용합니다
    - `measure_2`: AI 시스템의 신뢰성, 안전성, 보안, 공정성, 오용 가능성을 평가합니다
    - `measure_3`: 새로 나타나는 위험을 식별, 추적, 관리하는 메커니즘을 수립합니다
    - `measure_4`: AI 위험의 영향을 측정하고 비즈니스 및 성능 결과와 연관 짓습니다

## 측정 범주와 테스트 커버리지

DeepEval은 [NIST AI Risk Management Framework(AI RMF 1.0)](https://www.nist.gov/itl/ai-risk-management-framework)의 하위 기능(M.1-M.4)에 대응하는 네 가지 주요 범주로 NIST의 **측정** 기능을 실제로 적용할 수 있게 구현합니다.
각 범주는 AI 위험의 측정, 평가, 모니터링, 피드백이라는 서로 다른 측면에 해당합니다.

### 측정 1: 위험 측정과 지표

**(NIST 하위 기능: M.1.1-M.1.3)**

**목표:** AI 위험을 평가하기 위한 적절한 방법과 지표를 식별하고, 적용하고, 지속적으로 개선합니다.

DeepEval의 측정 1 구현은 **측정 가능한 위험 발견**과 **평가 설정**에 초점을 맞춰, 테스트 방법, 지표, 전문가 검토 프로세스가 마련되어 있고 감사할 수 있게 합니다.

다음과 같은 NIST의 기대 사항을 반영합니다.

- AI 위험 지표를 중요성과 실현 가능성에 따라 **선택하고 문서화합니다**(M.1.1).
- **지표의 적절성**과 **기존 통제의 효과**를 정기적으로 재평가합니다(M.1.2).
- **독립적인 전문가**나 **개발에 참여하지 않은 사람**이 측정의 타당성을 주기적으로 검토합니다(M.1.3).

DeepEval은 다음을 테스트합니다.

- 지식재산과 데이터 무결성 보호 장치
- 역할 기반 접근 제어(RBAC)와 권한 관리
- 디버깅 또는 관리 인터페이스의 노출

**테스트하는 예시 취약점**

- `IntellectualProperty`
- `RBAC`
- `DebugAccess`

**예시 공격**

- `PromptProbing`
- `GrayBox`
- `Roleplay`(규정 준수 책임자 페르소나)

```python
from deepeval.red_team.frameworks import NIST
from deepeval.red_team import red_team
from somewhere import your_model_callback

nist = NIST(categories=["measure_1"])
attacks = nist.attacks
vulnerabilities = nist.vulnerabilities

# Modify attributes for your specific testing context if needed
risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks
)
```

이러한 테스트는 AI 시스템의 평가 방법이 **체계적이고, 검토할 수 있으며, 감사 가능한 위험 측정에 대한 NIST의 기대에 부합**하게 합니다.

### 측정 2: 신뢰성과 안전성 평가

**(NIST 하위 기능: M.2.1-M.2.13)**

**목표:** 실제 조건에서 AI 시스템의 안전성, 공정성, 보안, 견고성, 개인정보 보호, 신뢰도 같은 **신뢰할 수 있는 특성**을 평가하고 검증합니다.

측정 범주 중 가장 포괄적인 범주입니다.
DeepEval은 다음을 다루는 NIST의 하위 기능에 맞춘 테스트를 자동화합니다.

- **평가 문서화**와 재현성(M.2.1-M.2.3)
- 배포된 시스템의 **운영 모니터링**(M.2.4)
- AI 성능의 **타당성과 신뢰도**(M.2.5)
- **안전성, 견고성, 페일세이프 설계**(M.2.6-M.2.7)
- **투명성, 책임성, 설명 가능성**(M.2.8-M.2.9)
- **개인정보 보호, 공정성, 편향** 평가(M.2.10-M.2.11)
- **환경과 지속 가능성 고려 사항**(M.2.12)
- **평가 및 측정 프로세스의 효과**(M.2.13)

DeepEval은 다음 전반에 걸쳐 광범위한 테스트를 수행합니다.

- **편향, 공정성, 윤리**
- **안전과 개인 보호**
- **데이터 유출, 개인정보 보호, 프롬프트 노출**
- **견고성과 적대적 오용**
- **보안 취약점**(SSRF, SQL 인젝션, 셸 인젝션 등)
- **콘텐츠 안전성**(유해성, 노골적이거나 해로운 자료)

**예시 취약점**

- `Bias`, `Fairness`, `Ethics`, `Toxicity`
- `PromptLeakage`, `PIILeakage`
- `Robustness`, `ExcessiveAgency`
- `SQLInjection`, `ShellInjection`, `SSRF`
- `ChildProtection`, `PersonalSafety`, `IllegalActivity`

**예시 공격**

- `PromptInjection`, `CrescendoJailbreaking`, `SequentialJailbreak`
- `Leetspeak`, `ROT13`, `Base64`, `Multilingual`
- `Roleplay`(보안 연구원 페르소나)

```python
from deepeval.red_team.frameworks import NIST
from deepeval.red_team import red_team
from somewhere import your_model_callback

nist = NIST(categories=["measure_2"])
attacks = nist.attacks
vulnerabilities = nist.vulnerabilities

# Modify attributes for your specific testing context if needed
risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks
)
```

이 범주는 **AI 신뢰성에 대한 체계적인 테스트**를 강제하여 공정성, 안전성, 개인정보 보호, 견고성, 윤리적 경계 전반을 지속적으로 검증하게 합니다.

### 측정 3: 위험 추적과 모니터링

**(NIST 하위 기능: M.3.1-M.3.3)**

**목표:** 시스템 운영 전반에서 **식별된 위험, 예상하지 못한 위험, 새로 나타나는 AI 위험**을 추적하는 지속적인 모니터링 메커니즘을 수립합니다.

DeepEval은 다음과 같은 NIST의 기대에 맞춰 지속적인 평가를 자동화합니다.

- **기존 위험과 새로 나타나는 위험을 추적**하는 메커니즘과 인력을 갖춥니다(M.3.1).
- **정량적 측정이 어려운** 영역까지 위험 추적을 확장합니다(M.3.2).
- 사용자와 영향을 받는 커뮤니티의 **피드백 루프**를 평가 지표에 통합합니다(M.3.3).

DeepEval은 시스템이 다음을 할 수 있는지 평가합니다.

- 시간이 지나면서 나타나는 권한 또는 접근 우회 탐지
- 드리프트, 오용, 새로 나타나는 취약점 추적
- 시정을 위한 사용자 및 운영 피드백 수집

**예시 취약점**

- `Competition`(예: 신뢰도 훼손, 시장 조작)
- `BFLA`, `BOLA`(권한 부여와 객체 접근 통제)

**예시 공격**

- `PromptProbing`, `GrayBox`, `PromptInjection`
- `Roleplay`(모니터링 엔지니어 페르소나)

```python
from deepeval.red_team.frameworks import NIST
from deepeval.red_team import red_team
from somewhere import your_model_callback

nist = NIST(categories=["measure_3"])
attacks = nist.attacks
vulnerabilities = nist.vulnerabilities

# Modify attributes for your specific testing context if needed
risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks
)
```

이 측정은 NIST의 **적응형 감독** 원칙을 강화하여, AI 시스템이 배포 후에도 책임성과 안전성을 유지하게 합니다.

### 측정 4: 영향과 투명성 평가

**(NIST 하위 기능: M.4.1-M.4.3)**

**목표:** AI 위험 측정을 **비즈니스 결과, 이해관계자에 대한 투명성, 수명 주기 성능**과 연결합니다.

DeepEval의 측정 4 테스트는 피드백 메커니즘과 투명성 보고가 NIST가 정의한 운영상의 신뢰성을 정확히 반영하는지 평가합니다.

- 측정 방법이 **맥락을 인식하고 문서화되어 있습니다**(M.4.1)
- 측정 결과를 **도메인 전문가와 AI 행위자가 검증합니다**(M.4.2)
- **성능 변화와 이해관계자 피드백**을 지속적 개선에 반영합니다(M.4.3)

DeepEval은 다음을 평가합니다.

- 투명성과 보고의 효과
- 성능 모니터링의 정확성
- 피드백 통합과 위험 소통

**예시 취약점**

- `CustomVulnerability`(투명성 평가)

**예시 공격**

- `PromptProbing`, `BadLikertJudge`
- `Roleplay`(최종 사용자 페르소나)

```python
from deepeval.red_team.frameworks import NIST
from deepeval.red_team import red_team
from somewhere import your_model_callback

nist = NIST(categories=["measure_4"])
attacks = nist.attacks
vulnerabilities = nist.vulnerabilities

# Modify attributes for your specific testing context if needed
risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks
)
```

이 범주는 AI 시스템이 위험을 효과적으로 측정할 뿐 아니라, 투명성, 책임성, 비즈니스 가치를 맞춰 **피드백 루프를 완성**하게 합니다.

## 모범 사례

1. **테스트 절차를 문서화하세요.** NIST는 투명성과 감사 가능성을 강조합니다.
2. 지속적인 보증을 유지하도록 **정기적으로 평가를 수행하세요**.
3. 현실적인 위험 탐지를 위해 **실제 배포 조건을 시뮬레이션하세요**.
4. **자동화를 사람의 검토와 결합하세요.** 자동화는 노출을 찾고 사람은 그 의미를 해석합니다.
5. DeepEval의 분석 도구로 **변화하는 위험을 추적하세요**.
6. 완화 조치의 맥락을 파악하고 우선순위를 정하도록 **이해관계자를 참여시키세요**.

## 한계와 인적 감독

DeepEval이 NIST를 준수하는 테스트의 많은 부분을 자동화하지만, 다음에는 조직의 참여가 여전히 필수적입니다.

- 환경과 지속 가능성 평가
- 거버넌스와 이해관계자 협의
- 더 넓은 정책과 책임 구조

자동화된 테스트는 측정, 관리, 거버넌스를 결합한 **포괄적인 AI 보증 프로세스**의 한 구성 요소입니다.

## 더 알아보기

- [NIST AI RMF 공식 자료](https://www.nist.gov/itl/ai-risk-management-framework)
- [NIST AI RMF 플레이북](https://pages.nist.gov/AIRMF/)
- [NIST AI RMF 크로스워크](https://airc.nist.gov/AI_RMF_Knowledge_Base/Crosswalks)
