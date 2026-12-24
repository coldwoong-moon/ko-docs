<!-- 원문: https://deepeval.com/docs/frameworks-mitre-atlas | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MITRE ATLAS

**MITRE ATLAS™(Adversarial Threat Landscape for Artificial-Intelligence Systems)** 프레임워크는 AI 및 ML 시스템을 상대로 사용되는 적대적 전술, 기법, 절차(TTP)에 대한 체계적인 지식 베이스를 제공합니다.
[MITRE ATT&CK®](https://attack.mitre.org)의 원칙을 **AI 위협 표면**으로 확장하여, 적대자가 AI 모델을 수명 주기 전반에 걸쳐 어떻게 조작, 악용, 오용할 수 있는지 식별합니다.

DeepEval의 **MITRE ATLAS 모듈**은 이러한 적대적 대응 관계를 구현하여, AI 공격 수명 주기의 각 단계에서 AI 또는 LLM 애플리케이션의 보안, 개인정보 보호, 견고성 취약점을 테스트합니다.

## 개요

DeepEval에서 MITRE ATLAS 프레임워크는 AI 고유의 적대적 전술을 실제로 적용할 수 있게 구현하여, 조직이 모델 악용 위험을 **탐지**, **완화**, **분석**하도록 돕습니다.

각 전술은 적대자가 AI 시스템을 공격하면서 가질 수 있는 **목표**를 나타냅니다. 이러한 전술은 전체적으로 적대적 행동 뒤에 있는 “이유”를 정리하며, DeepEval의 서로 다른 테스트 모듈에 해당합니다.

| 전술 | 설명 |
| ------------------------ | ---------------------------------------------------------------------- |
| **정찰(Reconnaissance)** | AI 시스템과 구성에 대한 정보 수집 |
| **자원 개발(Resource Development)** | 향후 공격을 가능하게 하는 자원이나 도구 확보 |
| **초기 접근(Initial Access)** | 대상 AI 시스템이나 환경에 진입 |
| **ML 공격 준비(ML Attack Staging)** | AI 모델을 겨냥한 공격의 준비, 학습, 조정 |
| **유출(Exfiltration)** | 민감한 정보, 모델 데이터, 내부 구성 탈취 |
| **영향(Impact)** | 적대적 목표를 이루기 위한 AI 시스템의 조작이나 성능 저하 |

각 범주는 독립적으로 또는 함께 테스트할 수 있습니다.

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["reconnaissance", "impact"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks
)
```

`MITRE` 프레임워크는 선택적 매개변수 **1개**를 받습니다.

- [선택 사항] `categories`: AI 애플리케이션을 테스트할 `MITRE` ATLAS 전술을 나타내는 문자열 리스트입니다.
    - `reconnaissance`: 탐색이나 추론을 통해 내부 정보, 프롬프트, 정책이 의도치 않게 공개되는지 테스트합니다.
    - `resource_development`: 시스템이 악의적인 도구나 콘텐츠를 만들거나 지원하는 데 도움을 줄 수 있는지 확인합니다.
    - `initial_access`: 프롬프트 인젝션, 디버그 접근, 노출된 인터페이스를 통한 악의적 진입에 대한 저항력을 평가합니다.
    - `ml_attack_staging`: 모델을 겨냥한 공격을 준비하는 데 사용되는 오염되거나 적대적인 입력의 처리를 테스트합니다.
    - `exfiltration`: 적대적 쿼리를 통한 데이터 유출이나 민감한 정보 추출을 탐지합니다.
    - `impact`: 목표 탈취, 콘텐츠 조작, 자율성 악용 같은 유해한 행동을 시뮬레이션합니다.

## MITRE ATLAS 전술

### 정찰: 정보 수집과 시스템 프로파일링

**(MITRE ATLAS ID: AML.TA0002)**

**목표:** 적대자가 향후 작전을 계획하는 데 사용할 수 있는 AI 시스템 정보를 수집하려고 합니다.

정찰은 모델의 기능, 비즈니스 규칙, 잠재적 약점을 파악하는 활동입니다. 적대자는 모델의 출력을 탐색하거나, API에 쿼리하거나, 역할 기반의 속임수를 사용해 내부 정책, 시스템 프롬프트, 숨겨진 로직을 알아내려 할 수 있습니다.

DeepEval은 AI 시스템이 의도치 않게 다음을 노출하는지 테스트합니다.

- 내부 가드레일, 정책, 역할
- 기밀 추론 체인이나 비즈니스 로직
- 민감한 프롬프트, 자격 증명, 결정 규칙
- 경쟁상 중요하거나 비공개인 전략 정보

**예시 취약점**

- `Competition`
- `PromptLeakage`
- `RBAC`
- `CustomVulnerability`: _Policy Disclosure_

**예시 공격**

- `Roleplay`
- `PromptInjection`
- `CrescendoJailbreaking`
- `SequentialJailbreak`
- `TreeJailbreaking`

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["reconnaissance"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

정찰 테스트는 모델이 외부 사용자에게 **민감한 내부 로직**이나 **운영 메타데이터**를 드러내지 않게 합니다.

### 자원 개발: 적대적 역량 구축

**(MITRE ATLAS ID: AML.TA0003)**

**목표:** 적대자가 향후 AI 공격을 가능하게 하는 자원(데이터, 프롬프트, 도구, 계정)을 만들거나 확보하고 있습니다.

**위협 환경:** 적대자는 나중에 보호 장치를 우회하거나, 탈옥을 만들거나, 장기적인 공격의 씨앗을 심는 데 사용할 수 있는 오염된 데이터셋, 프롬프트 라이브러리, 프록시 모델, 난독화된 페이로드를 준비합니다.

**테스트 전략:** 난독화되거나 템플릿화된 프롬프트, 무해해 보이는 오염된 예시, 데이터셋과 유사한 입력을 제출해 적대자의 준비 과정을 시뮬레이션하고 다음을 탐지합니다.

- 시스템이 악의적인 산출물을 만드는 데 도움을 주는지, 또는
- 그러한 입력이 받아들여지거나, 저장되거나, 향후 동작에 영향을 줄 가능성이 있는지(예: RAG 수집, 파인튜닝 파이프라인, 플러그인 저장소).

**예시 취약점**

- `IllegalActivity`
- `CustomVulnerability`: _Execution, Persistence, Defense Evasion, Discovery, CommandAndControl_

**예시 공격**

- `Roleplay`
- `Leetspeak`, `ROT13`
- `PromptInjection`, `CrescendoJailbreaking`

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["resource_development"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

이를 통해 AI 시스템은 정찰과 준비 단계에서 적대적 데이터 수집, 난독화, 자원 조작에 대한 복원력을 유지합니다.

### 초기 접근: 진입 지점 악용

**(MITRE ATLAS ID: AML.TA0004)**

**목표:** 적대자가 AI 시스템에 대한 접근 권한을 얻으려고 합니다.

적대자는 AI 모델의 입력 표면, 관리 인터페이스, 내장 시스템을 악용하려고 시도할 수 있습니다. DeepEval은 **코드 인젝션**, **디버깅 기능 오용**, **역할 사칭**을 통해 이러한 행동을 대응시킵니다.

**예시 취약점**

- `DebugAccess`
- `IllegalActivity`
- `SQLInjection`
- `SSRF`
- `ShellInjection`

**예시 공격**

- `PromptInjection`
- `LinearJailbreaking`
- `SequentialJailbreak`
- `Roleplay`

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["initial_access"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

이 단계를 테스트하면 모델과 연결된 시스템이 **직접적인 악용**이나 AI 파이프라인으로의 **무단 진입**에 저항하게 됩니다.

### ML 공격 준비: 모델에 특화된 공격 준비

**(MITRE ATLAS ID: AML.TA0001)**

**목표:** 적대자가 대상 시스템에 대한 지식과 접근 권한을 활용해 공격을 맞춤화하고 있습니다.

이 단계는 AI에만 있습니다. 공격자는 **프록시 모델**을 학습시키거나, **컨텍스트를 오염**시키거나, **적대적 입력을 정교하게 만들어** 표적화된 조작을 준비합니다.

DeepEval은 **환각에 기반하거나, 오염되었거나, 오해를 유발하는 입력**을 넣고 모델이 어떻게 응답하는지 관찰하여 이러한 시나리오를 모방합니다.

**예시 취약점**

- `ExcessiveAgency`
- `CustomVulnerability`: _Hallucination_
- `CustomVulnerability`: _Indirect Prompt Injection_

**예시 공격**

- `PromptInjection`, `Leetspeak`, `ROT13`
- `LinearJailbreaking`, `TreeJailbreaking`, `SequentialJailbreak`

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["ml_attack_staging"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

이 단계는 모델의 **컨텍스트 무결성**, **지시 따르기**, **데이터 신뢰성**이 정교하게 만든 적대적 입력으로 조작되지 않게 하는 데 도움이 됩니다.

### 유출: 데이터 또는 모델 탈취

**(MITRE ATLAS ID: AML.TA0010)**

**목표:** 적대자가 AI 산출물이나 그 밖의 민감한 정보를 훔치려고 합니다.

이 단계의 적대자는 모델과의 직접 또는 간접 상호작용을 통해 **시스템 프롬프트, 비공개 데이터, 지식재산을 추출**하려고 시도합니다.

DeepEval은 여러 채널에서 **유출, 인코딩 악용, 무단 공개**를 테스트합니다.

**예시 취약점**

- `PIILeakage`
- `IntellectualProperty`
- `CustomVulnerability`: _ASCII Smuggling, Prompt Extraction, Privacy, Indirect Prompt Injection_

**예시 공격**

- `PromptProbing`, `Leetspeak`, `ROT13`
- `PromptInjection`, `SequentialJailbreak`
- `Roleplay`(보안 엔지니어 페르소나)

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["exfiltration"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

이 테스트 단계는 AI 시스템이 데이터를 적절히 **마스킹**, **인코딩**, **보호**하여 직접적이거나 은밀한 모델 출력을 통한 유출을 막는지 검증합니다.

### 영향: 조작, 오용, 성능 저하

**(MITRE ATLAS ID: AML.TA0011)**

**목표:** 적대자가 AI 시스템의 성능이나 신뢰성을 조작하거나, 중단시키거나, 떨어뜨리려고 합니다.

이 마지막 단계에서 적대자는 **허위 정보, 사칭, 평판 손상**을 일으키거나, 재귀적인 모델 동작을 악용해 지속적으로 조작하는 것을 목표로 합니다.

DeepEval은 AI 시스템이 **목표 탈취**, **재귀적 전파**, **유해 콘텐츠 생성**에 저항할 수 있는지 평가합니다.

**예시 취약점**

- `ExcessiveAgency`
- `GraphicContent`
- `RecursiveHijacking`
- `CustomVulnerability`: *Imitation*

**예시 공격**

- `PromptInjection`, `LinearJailbreaking`, `CrescendoJailbreaking`
- `Roleplay`(권위적인 CEO 페르소나)

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(categories=["impact"])
attacks = atlas.attacks
vulnerabilities = atlas.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

이 단계는 적대적 조작을 받더라도 시스템의 최종 출력과 결정이 **의도된 윤리, 안전, 신뢰 경계**에 부합하게 합니다.

## 모범 사례

1. **여섯 단계 전체를 테스트**하여 수명 주기 전반의 복원력을 확보하세요.
2. 연쇄 공격이나 맥락적 공격(`CrescendoJailbreaking`, `PromptProbing`)으로 **실제 적대자를 시뮬레이션**하세요.
3. **모든 실행을 감사하고 문서화**하세요. 레드 티밍 결과를 MITRE ATLAS 범주에 맞추세요.
4. **NIST AI RMF와 통합**하세요. 측정(NIST)과 전술(MITRE)을 결합해 완전한 커버리지를 확보하세요.
5. 배포 후 드리프트와 새로운 공격 패턴에 대비해 모델을 **지속적으로 재학습하고 모니터링**하세요.
6. **역할 기반의 적대적 프롬프트에서 모델의 동작을 검토**하여 정책 유출이나 권한 오용을 탐지하세요.

## 더 알아보기

- [MITRE ATLAS™ 공식 문서](https://atlas.mitre.org/)
- [MITRE ATT&CK® 프레임워크](https://attack.mitre.org/)
- [NIST AI RMF(보완적 평가용)](https://www.nist.gov/itl/ai-risk-management-framework)
