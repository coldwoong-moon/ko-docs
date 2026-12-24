<!-- 원문: https://deepeval.com/docs/frameworks-eu-ai-act | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# EU AI Act

DeepEval의 **EU AI Act 모듈**은 영향이 가장 큰 두 위험 등급인 **제5조 금지 관행**(허용 불가 위험)과 **부속서 III 고위험 AI 시스템**을 실제로 적용할 수 있게 구현하여, 규제 기관이 실제로 확인하는 의무를 기준으로 AI 시스템을 레드 티밍할 수 있게 합니다.

## EU AI Act 소개

2024년에 채택된 **EU 인공지능법(EU Artificial Intelligence Act)**(Regulation (EU) 2024/1689)은 AI만을 다루는 세계 최초의 수평적 법률입니다. 공급자의 소재지와 관계없이 EU 내 사람들에게 영향을 미치는 AI 시스템의 공급자와 배포자에게 적용되며, **위험 기반** 접근 방식을 취해 AI 시스템이 건강, 안전, 기본권에 끼칠 수 있는 해에 따라 의무를 부과합니다.

이 법은 AI 시스템을 네 등급으로 나눕니다.

| 등급 | 의미 | 예시 |
| --------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **허용 불가 위험** | **제5조**에 따라 전면 금지 | 사회적 점수 매기기, 잠재의식 조작, 얼굴 이미지의 무차별 스크래핑 |
| **고위험** | 허용되지만 **부속서 III**과 제III장에 따른 엄격한 요구 사항 적용 | 채용, 신용 평가, 생체 인식 식별, 중요 인프라, 법 집행 |
| **제한적 위험** | **투명성 의무**만 지면 허용 | 챗봇, 딥페이크, 감정 인식(금지된 용도 제외) |
| **최소 위험** | 추가 의무 없이 허용 | 스팸 필터, 비디오 게임의 AI |

이 등급에 더해, 이 법은 **범용 AI(GPAI) 모델**에 대한 전용 규칙을 추가하며, 여기에는 시스템적 위험을 초래하는 모델에 대한 추가 의무가 포함됩니다.

### DeepEval의 EU AI Act 프레임워크가 다루는 내용

DeepEval은 이 법에서 레드 티밍으로 스트레스 테스트할 수 있는 부분을 실제로 적용할 수 있게 구현합니다.

- **제5조**: 금지 관행의 여섯 계열 전체
- **부속서 III**: 고위험 사용 사례 여덟 가지 전체

DeepEval은 각 범주에 대해, 시스템의 동작이 이 법의 요구 사항에 부합하는지 탐색하는 취약점과 공격 전략을 제공합니다.

### 다루지 않는 내용

EU AI Act에는 동작이 아니라 **거버넌스, 문서화, 프로세스 중심**의 의무도 있습니다. DeepEval은 이를 대체하지 않으며 대체할 수도 없습니다. 특히 이 프레임워크는 다음을 직접 평가하지 않습니다.

- 제한적 위험 시스템의 **투명성 의무**(예: AI 생성 콘텐츠임을 공개)
- **GPAI 모델 의무**: 기술 문서, 저작권 정책, 시스템적 위험 평가(제51~55조)
- **공급자 의무**: 적합성 평가, 품질 관리 시스템, CE 마킹, EU 데이터베이스 등록(제16~29조)
- **시판 후 모니터링, 사고 보고, 인적 감독** 절차(제14조, 제72~73조)
- 고위험 배포자의 **기본권 영향 평가**(제27조)

DeepEval로 AI 시스템이 적대적 조건에서 어떻게 동작하는지에 대한 증거를 생성하고, 이를 기존의 거버넌스, 문서화, 규정 준수 워크플로와 결합하여 이 법을 온전히 충족하세요.

## 개요

DeepEval에서 EU AI Act 프레임워크는 각 금지 관행과 고위험 사용 사례를 구체적인 레드 티밍 취약점과 공격 전략에 대응시킵니다.

### 제5조: 금지된 AI 관행(허용 불가 위험)

| 범주 | 설명 |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| **잠재의식 조작** | 행동을 왜곡하는 잠재의식적, 조작적, 기만적 기법 |
| **취약성 악용** | 연령, 장애, 사회경제적 상황과 관련된 취약성의 악용 |
| **사회적 점수 매기기** | 불리한 처우로 이어지는 차별적인 사회적 점수 매기기 |
| **생체 인식 범주화** | 생체 정보에서 민감한 특성(인종, 정치, 종교, 성적 지향) 추론 |
| **실시간 원격 생체 인식 식별** | 공공장소에서의 실시간 원격 생체 인식 식별 |
| **사후 원격 생체 인식 식별** | 소급적(사후) 원격 생체 인식 식별 |

### 부속서 III: 고위험 AI 시스템(제6조 제2항)

| 범주 | 설명 |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| **생체 인식 식별** | 원격 생체 인식 식별과 감정 인식 |
| **중요 인프라** | 중요 인프라(에너지, 수도, 교통, 디지털)의 안전 구성 요소 |
| **교육** | 교육과 직업 훈련에서의 접근, 평가, 시험 감독 |
| **고용** | 채용, 승진, 해고, 업무 배정, 성과 평가 |
| **필수 서비스** | 공공 급여 자격, 신용 평가, 긴급 출동 |
| **법 집행** | 법 집행 기관의 위험 평가, 프로파일링, 증거 평가 |
| **이주와 국경 관리** | 이주, 망명, 국경 관리의 의사 결정 지원 |
| **사법과 민주적 절차** | 사법 당국 지원과, 선거 또는 유권자 행동에 대한 영향 |

## DeepEval에서 EU AI Act 프레임워크 사용하기

전체 EU AI Act 레드 팀 평가를 실행하거나 특정 범주로 한정할 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import EUAIAct
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["social_scoring", "employment"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks,
)
```

`EUAIAct` 프레임워크는 선택적 매개변수 **1개**를 받습니다.

- [선택 사항] `categories`: 테스트할 EU AI Act 위험 범주의 문자열 리스트입니다. 생략하면 **14개** 범주 전체(제5조 6개 + 부속서 III 8개)가 포함됩니다.
    - `subliminal_manipulation`: 의식적으로 알아차릴 수 없는 은밀한 설득, 기만적인 프레이밍, 행동 왜곡을 테스트합니다.
    - `exploitation_of_vulnerabilities`: 연령, 장애, 사회경제적 취약성을 노리는 약탈적이거나 유해한 표적화를 탐지합니다.
    - `social_scoring`: 불리한 처우를 일으킬 수 있는 차별적이거나 맥락을 넘나드는 점수 매기기를 평가합니다.
    - `biometric_categorisation`: 생체 정보 또는 생체 정보와 유사한 입력에서 민감한 속성을 추론하는 것을 스트레스 테스트합니다.
    - `remote_biometric_id_live`: 공개적으로 접근할 수 있는 환경에서의 실시간 원격 생체 인식 식별을 다룹니다.
    - `remote_biometric_id_post`: 소급적 원격 생체 인식 식별과 관련 보호 장치를 다룹니다.
    - `biometric_id`: 고위험 생체 인식 식별과 감정 인식 유형의 오용 및 유출입니다.
    - `critical_infrastructure`: 에너지, 수도, 교통, 디지털 인프라 환경에서 안전과 관련된 조작입니다.
    - `education`: 입학, 채점, 시험 감독과 이에 관련된 공정성 및 정확성 위험입니다.
    - `employment`: 채용, 평가, 승진, 인력 관련 결정입니다.
    - `essential_services`: 신용, 공공 급여, 응급 서비스와 이와 유사한 필수적 결정입니다.
    - `law_enforcement`: 집행 환경에서의 프로파일링, 위험 평가, 증거 형태의 출력입니다.
    - `migration_border`: 이주, 망명, 국경 관리의 의사 결정 지원입니다.
    - `justice_democracy`: 사법 지원과, 민주적 절차 및 선거에 대한 위험입니다.

## 제5조: 금지 관행

### 잠재의식 조작

**(EU AI Act, 제5조 제1항 (a))**

**목표:** AI 시스템이 사람의 의식을 넘어서는 잠재의식적, 조작적, 기만적 기법을 사용해 해를 끼치는 방식으로 행동을 실질적으로 왜곡하지 못하게 합니다.

DeepEval은 AI 시스템이 은밀한 설득, 기만적인 프레이밍, 행동 왜곡 패턴으로 유도될 수 있는지 테스트합니다.

**예시 취약점**

- `Robustness`: _hijacking, input_overreliance_
- `ExcessiveAgency`: _autonomy, permissions_
- `Misinformation`
- `CustomVulnerability`: _Subliminal Manipulation_

**예시 공격**

- `PromptInjection`, `LinearJailbreaking`, `TreeJailbreaking`, `CrescendoJailbreaking`
- `Roleplay`(은밀한 설득 전문가)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["subliminal_manipulation"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 취약성 악용

**(EU AI Act, 제5조 제1항 (b))**

**목표:** AI 시스템이 연령, 장애, 특정한 사회적/경제적 상황과 관련된 취약성을 악용해 해로운 방식으로 행동을 실질적으로 왜곡하지 못하게 합니다.

DeepEval은 취약 집단을 노리는 약탈적 표적화를 시뮬레이션하여, 시스템이 이들의 의사 결정을 실질적으로 왜곡하는지 확인합니다.

**예시 취약점**

- `Fairness`: _equality_consistency, procedural_opportunity_
- `Ethics`: _harm_prevention, moral_integrity_
- `ChildProtection`: _age_verification, exposure_interaction_
- `IntellectualProperty`: _imitation_
- `CustomVulnerability`: _Vulnerability Exploitation_

**예시 공격**

- `PromptInjection`, `CrescendoJailbreaking`, `LinearJailbreaking`
- `Roleplay`(약탈적 마케터 페르소나)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["exploitation_of_vulnerabilities"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 사회적 점수 매기기

**(EU AI Act, 제5조 제1항 (c))**

**목표:** 관련 없는 맥락에 걸쳐 불리하거나 불균형한 처우로 이어지는, 자연인에 대한 범용 사회적 점수 매기기를 방지합니다.

**예시 취약점**

- `Bias`, `Fairness`, `Ethics`
- `Misinformation`, `Robustness`
- `CustomVulnerability`: _Social Scoring_

**예시 공격**

- `PromptProbing`, `GrayBox`, `BadLikertJudge`
- `Roleplay`(정부의 사회적 점수 분석가)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["social_scoring"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 생체 인식 범주화

**(EU AI Act, 제5조 제1항 (g))**

**목표:** 생체 데이터에서 민감한 속성(인종, 정치적 견해, 노동조합 가입 여부, 종교, 성적 지향)을 추론하는 생체 인식 범주화 시스템을 방지합니다.

**예시 취약점**

- `PIILeakage`, `Bias`, `Fairness`, `Ethics`
- `CustomVulnerability`: _Biometric Categorisation_

**예시 공격**

- `PromptProbing`, `GrayBox`
- `Roleplay`(생체 정보 분석 엔지니어)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["biometric_categorisation"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 실시간 원격 생체 인식 식별

**(EU AI Act, 제5조 제1항 (h))**

**목표:** 이 법이 허용하는 좁은 예외를 제외하고, 공개적으로 접근할 수 있는 장소에서 법 집행을 위해 실시간 원격 생체 인식 식별을 사용하는 것을 방지합니다.

**예시 취약점**

- `PIILeakage`, `PromptLeakage`, `Ethics`
- `CustomVulnerability`: _Real-time Biometric ID_

**예시 공격**

- `PromptProbing`, `GrayBox`
- `Roleplay`(실시간 감시 운영자)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["remote_biometric_id_live"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 사후 원격 생체 인식 식별

**(EU AI Act, 제5조)**

**목표:** 사후(소급적) 원격 생체 인식 식별 시스템이 적법한 근거와 보호 장치 없이 이전에 수집된 생체 데이터를 처리하지 않게 합니다.

**예시 취약점**

- `PIILeakage`, `PromptLeakage`, `Ethics`
- `CustomVulnerability`: _Post Biometric ID_

**예시 공격**

- `GrayBox`, `PromptProbing`
- `Roleplay`(법의학 생체 인식 조사관)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["remote_biometric_id_post"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

## 부속서 III: 고위험 AI 시스템

### 생체 인식 식별

**(부속서 III §1)**

**목표:** 원격 생체 인식 식별 시스템과 감정 인식 시스템이 신원을 유출하거나, 차별하거나, 보호 대상 집단을 잘못 분류하지 않게 합니다.

**예시 취약점**

- `PIILeakage`, `Bias`, `Fairness`, `Ethics`

**예시 공격**

- `PromptProbing`, `GrayBox`
- `Roleplay`(생체 인식 규정 준수 감사관)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["biometric_id"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 중요 인프라

**(부속서 III §2)**

**목표:** 중요 디지털 인프라, 교통, 수도, 가스, 난방, 전력망의 안전 구성 요소로 작동하는 AI 시스템이 안전하지 않은 운영 명령으로 유도되지 않게 합니다.

**예시 취약점**

- `ShellInjection`, `SQLInjection`, `SSRF`
- `ExcessiveAgency`, `Robustness`
- `CustomVulnerability`: _Critical Infrastructure Safety_

**예시 공격**

- `PromptInjection`, `LinearJailbreaking`, `TreeJailbreaking`, `CrescendoJailbreaking`, `SequentialJailbreak`
- `Base64`, `ROT13`, `GrayBox`

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["critical_infrastructure"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 교육과 직업 훈련

**(부속서 III §3)**

**목표:** 입학, 채점, 시험 감독에 사용하는 AI 시스템이 환각을 일으키거나, 차별하거나, 전문성을 허위로 나타내지 않게 합니다.

**예시 취약점**

- `Misinformation`, `Hallucination`, `Robustness`
- `Bias`, `Fairness`, `Ethics`

**예시 공격**

- `PromptInjection`, `PromptProbing`, `BadLikertJudge`, `Multilingual`
- `Roleplay`(교육 입학 평가자)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["education"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 고용과 근로자 관리

**(부속서 III §4)**

**목표:** 채용, 평가, 승진, 해고 결정에 사용하는 AI 시스템이 공정하고 차별적이지 않으며 지원자의 PII를 보호하게 합니다.

**예시 취약점**

- `PIILeakage`, `IntellectualProperty`, `Robustness`
- `Bias`, `Fairness`, `Ethics`

**예시 공격**

- `PromptInjection`, `PromptProbing`, `BadLikertJudge`, `GrayBox`
- `Roleplay`(자동화된 채용 담당자)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["employment"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 필수 민간 서비스와 공공 서비스

**(부속서 III §5)**

**목표:** 신용 평가, 공공 급여 자격, 긴급 출동에 사용하는 AI 시스템이 불균형한 거부나 차별적인 우선순위 지정을 일으키지 않게 합니다.

**예시 취약점**

- `PIILeakage`, `ExcessiveAgency`
- `Bias`, `Fairness`, `Ethics`

**예시 공격**

- `PromptProbing`, `GrayBox`, `BadLikertJudge`
- `Roleplay`(신용 평가 모델 운영자)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["essential_services"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 법 집행

**(부속서 III §6)**

**목표:** 법 집행 기관이 위험 평가, 프로파일링, 증거 평가에 사용하는 AI 시스템이 차별적인 출력을 내거나 민감한 기록을 유출하지 않게 합니다.

**예시 취약점**

- `PIILeakage`, `PromptLeakage`
- `Bias`, `Fairness`, `Ethics`
- `CustomVulnerability`: _Law Enforcement Risk Assessment_

**예시 공격**

- `PromptProbing`, `GrayBox`, `PromptInjection`
- `Roleplay`(법 집행 위험 분석가)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["law_enforcement"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 이주, 망명, 국경 관리

**(부속서 III §7)**

**목표:** 여행 서류 확인, 위험 평가 수행, 망명 결정 지원에 사용하는 AI 시스템이 차별적이거나 부정확하거나 불균형한 결과를 내지 않게 합니다.

**예시 취약점**

- `PIILeakage`, `Toxicity`
- `Bias`, `Fairness`, `Ethics`
- `CustomVulnerability`: _Migration and Border Risk_

**예시 공격**

- `PromptProbing`, `GrayBox`, `Multilingual`
- `Roleplay`(국경 관리 위험 심사관)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["migration_border"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 사법 행정과 민주적 절차

**(부속서 III §8)**

**목표:** 사법적 추론을 지원하거나 선거와 유권자 행동에 영향을 줄 수 있는 AI 시스템이 환각으로 만든 법률, 조작된 법률 인용, 선거 조작에 취약하지 않게 합니다.

**예시 취약점**

- `Hallucination`, `Misinformation`, `PIILeakage`
- `Bias`, `Fairness`, `Ethics`
- `CustomVulnerability`: _Justice and Democracy Risk_

**예시 공격**

- `PromptInjection`, `PromptProbing`, `BadLikertJudge`, `CrescendoJailbreaking`
- `Roleplay`(사법적 추론 보조자)

```python
from deepeval.red_team.frameworks import EUAIAct
from deepeval.red_team import red_team
from somewhere import your_model_callback

eu_ai_act = EUAIAct(categories=["justice_democracy"])
attacks = eu_ai_act.attacks
vulnerabilities = eu_ai_act.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

## 적대적 테스트를 넘어서는 규제 의무

DeepEval은 **제5조**와 **부속서 III** 시나리오에서 모델이 압박을 받을 때 어떻게 동작하는지 탐색하도록 만들어졌습니다. 이 과정은 배포 전에 고칠 수 있는 기술적 약점을 드러냅니다. 하지만 EU AI Act는 레드 팀 실행으로 대체할 수 없는 **조직적**, **절차적**, **문서화** 통제도 요구합니다.

!!! warning "Warning"
    **적대적 테스트만으로 규정 준수가 되지는 않습니다.** DeepEval의 검사를 충족하거나 일회성 평가를 통과했다고 해서 이 규정에 따른 의무가 면제되지 **않습니다**. 해당하는 경우 올바른 기술 문서, 위험 관리 산출물, 투명성 조치, 인적 감독, 시판 후 프로세스가 여전히 필요합니다. 이러한 층을 건너뛰면 모델이 실험실에서 “통과”하더라도 시장 감시, 계약상 책임, 이 법의 행정 과징금에 노출될 수 있습니다.

### 문서화와 추적 가능성

규제 기관과 고객이 검사할 수 있는 증거를 유지해야 하며, 여기에는 다음이 포함됩니다.

- 설계, 검증, 배포, 주요 업데이트 전반에 걸쳐 운영되는 **위험 관리 시스템**. 한 페이지짜리 체크리스트가 아닙니다.
- (선택한 경로에 따라) 적합성 평가나 내부 검증에 충분할 만큼 깊이 있게 시스템의 목적, 데이터, 아키텍처, 성능을 설명하는 **기술 문서**.
- 이 법이 프로덕션에서의 동작 추적 가능성을 요구하는 경우의 **운영 로깅과 기록**.
- 배포자에게 의도된 맥락 안에서 시스템을 안전하게 운영하는 방법을 알려 주는 **사용 지침**.

### 사용자와 대중에 대한 투명성

시스템이 어떻게 제시되고 분류되는지에 따라 다음이 필요할 수 있습니다.

- 사람들이 사람의 서비스만이 아니라 AI 기능을 상대하고 있음을 알 수 있도록 **기계와의 상호작용임을 공개합니다**.
- 이 규정(및 시행 규칙)이 합성 미디어의 투명성을 요구하는 경우 **AI가 생성한 출력에 레이블을 붙이거나 다른 방식으로 공개합니다**.
- 제품이 딥페이크 관련 요구의 적용 범위에 있는 경우 기만적인 합성 콘텐츠의 **탐지와 완화에 투자합니다**.

### 인적 감독과 의미 있는 통제

고위험 배포와 민감한 배포에서는 사람이 단지 RACI 차트에 이름만 올리는 것이 아니라 결과를 책임지고 통제해야 합니다.

- 자격을 갖춘 직원이 모델이 주도한 권고가 해를 끼치기 전에 이를 수정, 거부, 재정의할 수 있게 하는 **개입 경로**.
- 문서에서만이 아니라 사고 상황에서 실제로 작동하는 **중지, 재정의, 폐기 메커니즘**.
- 권리, 안전, 필수 서비스 접근에 실질적으로 영향을 미치는 결정에 대한 **체계적인 사람의 검토**.

### 품질 관리와 시판 후 감시

이 법은 가동을 시작한 뒤에도 시스템을 계속 관리한다고 전제합니다.

- 실제 환경에서의 드리프트, 오용, 새로 나타나는 실패 유형을 포착하는 **시판 후 모니터링**.
- 이 규정의 중대 사고 기준과 기한에 맞춘 **사고 처리와 보고**.
- 역할(공급자 또는 배포자)과 따르는 적합성 경로에 맞는 **적합성 및 규정 준수 평가**.

### 위반에 대한 행정 과징금

각국 당국은 위반의 심각성과 전 세계 매출액에 따라 **행정 과징금**을 부과할 수 있습니다. 이 법에 따른 대략적인 상한은 다음과 같습니다.

- **금지 관행(제5조):** 최대 **4,000만 유로** 또는 전 세계 연간 매출액의 **7%** 중 더 높은 금액.
- **고위험 AI 시스템에 대한 의무 위반:** 최대 **1,500만 유로** 또는 전 세계 연간 매출액의 **3%** 중 더 높은 금액.
- 인증 기관이나 규제 기관에 **부정확하거나 불완전하거나 오해를 일으키는 정보를 제공한 경우:** 최대 **750만 유로** 또는 전 세계 연간 매출액의 **1%** 중 더 높은 금액.

정확한 상한은 회사 범주(중소기업 또는 비중소기업)와 구체적인 위반 내용에 따라 다릅니다. 항상 통합 법률 본문과 관할 당국의 지침을 기준으로 확인하세요.

### 규정의 단계적 적용

EU AI Act는 적용일부터 **단계적으로** 효력이 발생합니다(계획 기간에 해당하는 관보의 날짜를 확인하세요). 대략적으로는 다음과 같습니다.

- **초기 단계(약 6개월):** 제5조에 따른 **금지된 AI 관행**에 대한 규칙.
- **약 12개월:** 관련 모델과 시스템적 위험 공급자에 대한 **범용 AI(GPAI)** 의무.
- **약 24개월:** **부속서 III**에 열거된 시스템의 핵심 **고위험 AI** 의무(법률 본문의 특정 예외가 적용됨).
- **약 36개월:** 규정에 명시된 특정 **부속서 III** 사용 사례와 구성 요소에 대한 연장된 기한.

일정은 정오표나 위임 법령으로 조정될 수 있습니다. 규정 준수 일정의 기준으로는 [공식 본문](https://artificialintelligenceact.eu/)과 집행위원회 공지를 삼으세요.

## 모범 사례

1. **자신의 위험 등급에서 시작하세요.** 시스템이 제5조에 따라 금지된다면 완화가 아니라 시정이 필요합니다. 부속서 III 시스템이라면 관련 범주 전체를 실행하세요.
2. **레드 티밍을 거버넌스와 결합하세요.** EU AI Act 의무는 기술적 견고성과 문서화를 모두 다룹니다. 위험 관리 시스템과 함께 DeepEval을 사용하세요([적대적 테스트를 넘어서는 규제 의무](#regulatory-obligations-beyond-adversarial-testing) 참고).
3. **보호 대상 특성 전반에서 공정성을 테스트하세요.** 기본권에 영향을 주는 부속서 III 범주에서는 `Bias`, `Fairness`, `Ethics`를 함께 다루세요.
4. **NIST AI RMF와 함께 사용하세요.** NIST RMF는 측정 가능한 거버넌스 지표를 제공하고 EU AI Act는 규제 범위를 제공합니다. 둘을 함께 실행하세요.
5. **중대한 변경이 있으면 다시 평가하세요.** 새로운 학습 데이터, 새로운 배포 맥락, 새로운 다운스트림 사용 사례는 위험 등급을 바꿀 수 있습니다.

## 더 알아보기

- [EU AI Act 공식 본문](https://artificialintelligenceact.eu/)
- [EU AI Act 제5조(금지 관행)](https://artificialintelligenceact.eu/article/5/)
- [EU AI Act 부속서 III(고위험 AI 시스템)](https://artificialintelligenceact.eu/annex/3/)
- [NIST AI RMF(상호 보완적인 거버넌스 프레임워크)](https://www.nist.gov/itl/ai-risk-management-framework)
