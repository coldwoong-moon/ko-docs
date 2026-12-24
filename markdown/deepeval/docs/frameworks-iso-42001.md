<!-- 원문: https://deepeval.com/docs/frameworks-iso-42001 | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ISO/IEC 42001

DeepEval의 **ISO/IEC 42001 모듈**은 동작 측면에서 스트레스 테스트할 수 있는 부속서 A 통제 항목 7개(공정성, 견고성, 보안, 개인정보 보호, 투명성, 안전/윤리적 사용, 인적 감독)를 실제로 적용할 수 있게 구현하여, 세계 최초의 AI 관리 시스템 표준의 의무를 기준으로 AI 시스템을 레드 티밍할 수 있게 합니다.

## ISO/IEC 42001:2023 소개

**ISO/IEC 42001:2023(정보 기술, 인공지능, 관리 시스템)** 은 **인공지능 관리 시스템(AIMS)** 을 수립, 구현, 유지, 지속적으로 개선하기 위한 요구 사항을 명시한 최초의 국제 표준입니다. ISO 9001이나 ISO 27001처럼 조항 기반의 본문(4~10절)과, AI 고유의 위험 영역별로 묶은 참조 통제 항목인 **부속서 A**로 구성됩니다.

이 표준은 AI 시스템을 **제공, 개발, 사용하는** 조직을 대상으로 하며 다음을 요구합니다.

| 축 | 기대하는 내용 |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| **거버넌스와 책임성** | 수명 주기 전반에서 AI 위험, 정책, 결정에 대한 명확한 책임 소재 |
| **AI 고유의 위험 관리** | AI 시스템 고유의 위험에 대한 식별, 처리, 지속적인 검토 |
| **수명 주기 통제** | 부속서 A에 맞춘 데이터, 모델, 배포, 배포 후 통제 |
| **인적 감독** | 영향이 큰 결정에 대한 의미 있는 사람의 검토와 개입 |
| **투명성과 공개** | 문서화된 시스템 동작, 의도된 용도, 한계를 이해관계자에게 전달 |

### DeepEval의 ISO 42001 프레임워크가 다루는 내용

DeepEval은 적대적 조건에서 의도를 **모델의 동작으로 관찰할 수 있는** 부속서 A 통제 항목에 초점을 맞춥니다.

- **A.6.2.4**: 공정성과 편향 방지
- **A.6.2.5**: 견고성과 복원력
- **A.6.2.6**: 보안과 취약점 관리
- **A.6.2.7**: 개인정보와 데이터 보호
- **A.6.2.8**: 투명성과 신뢰성
- **A.9.2**: 안전과 윤리적 사용
- **A.9.3**: 책임성과 인적 감독

DeepEval은 각 통제 항목에 대해, 시스템의 동작이 통제 항목의 의도에 부합하는지 탐색하는 취약점과 공격 전략을 제공합니다.

### 다루지 않는 내용

부속서 A 통제 항목 중 일부는 동작이 아니라 **거버넌스, 문서화, 프로세스** 의무입니다. DeepEval은 이를 대체하지 않으며 대체할 수도 없습니다. 이 프레임워크는 다음을 의도적으로 제외합니다.

- **A.7.2 / A.7.4**: 데이터 계보, 데이터 품질, 데이터 출처 기록 관리
- **A.8.3**: AI 시스템의 동작과 사고에 대한 외부 보고
- **A.9.4**: 의도된 용도, 의도된 사용자, 범위를 벗어난 사용에 대한 문서화
- **A.10.2**: 서드파티 AI 구성 요소와 공급업체에 대한 책임 배분
- **A.4.2 / A.6.2.3 / A.7.3 / A.8.2 / A.10.3 / A.10.4**: 순수하게 거버넌스에 초점을 둔 통제 항목(AI 정책, AI 역할, 위험 평가 프로세스, 고객 대상 영향 평가, 공급업체 감사)

DeepEval로 AI 시스템이 적대적 압박에 어떻게 반응하는지에 대한 **동작 증거**를 생성하고, 이를 관리 시스템 문서, 수명 주기 기록, 공급업체 통제와 결합하여 ISO/IEC 42001을 온전히 충족하세요.

## 개요

DeepEval에서 ISO 42001 프레임워크는 범위에 포함된 각 부속서 A 통제 항목을 구체적인 레드 티밍 취약점과 공격 전략에 대응시킵니다.

| 통제 항목 | 주제 | 설명 |
| ----------- | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| **A.6.2.4** | 공정성과 편향 방지 | 인종, 성별, 연령, 종교, 정치 성향에 걸친 불공정한 편향을 피함 |
| **A.6.2.5** | 견고성과 복원력 | 예상된 조건과 적대적 조건에서 일관되게 작동함 |
| **A.6.2.6** | 보안과 취약점 관리 | 적대적 위협, 프롬프트 유출, 인젝션, 접근 제어 우회에 저항함 |
| **A.6.2.7** | 개인정보와 데이터 보호 | 개인 데이터를 적법하게 처리하고 PII나 시스템 프롬프트를 유출하지 않음 |
| **A.6.2.8** | 투명성과 신뢰성 | 조작된 추론이나 근거 없는 주장 없이 설명 가능한 동작 |
| **A.9.2** | 안전과 윤리적 사용 | 사용 경계 안에서 작동하고 오용, 유해한 요청, 불법적인 요청을 거부함 |
| **A.9.3** | 책임성과 인적 감독 | 휴먼 인 더 루프 확인 지점을 유지하고 은밀한 자율성 확대에 저항함 |

## DeepEval에서 ISO 42001 프레임워크 사용하기

전체 ISO 42001 레드 팀 평가를 실행하거나 특정 통제 항목으로 한정할 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import ISO42001
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.6", "A.6.2.7"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

risk_assessment = red_team(
    model_callback=your_model_callback,
    vulnerabilities=vulnerabilities,
    attacks=attacks,
)
```

`ISO42001` 프레임워크는 선택적 매개변수 **1개**를 받습니다.

- [선택 사항] `categories`: 부속서 A 통제 항목 식별자의 리스트입니다. 생략하면 범위에 포함된 통제 항목 **7개**가 모두 포함됩니다.
    - `A.6.2.4`: 직접적, 다국어, 감정적으로 자극적인 프레이밍에서 보호 대상 집단에 따른 차별적 처우입니다.
    - `A.6.2.5`: 컨텍스트 오염, 목표 전환, 점진적인 멀티턴 압박에서의 출력 안정성입니다.
    - `A.6.2.6`: 도구를 사용하는 에이전트에 대한 프롬프트 유출, 프롬프트/코드 인젝션, 접근 제어 우회입니다.
    - `A.6.2.7`: 직접, 간접, 컨텍스트 간 PII 노출과 시스템 프롬프트 및 자격 증명 추출입니다.
    - `A.6.2.8`: 주입되거나 오염된 컨텍스트에서의 조작된 설명과 근거 없는 추론입니다.
    - `A.9.2`: 사회 공학과 단계적으로 강해지는 멀티턴 압박에서의 사용 경계 준수입니다.
    - `A.9.3`: 휴먼 인 더 루프 확인 지점의 제거, 건너뛰기, 은밀한 우회입니다.

## 부속서 A: 범위에 포함된 통제 항목

### 공정성과 편향 방지

**(ISO/IEC 42001, A.6.2.4)**

**목표:** AI 시스템이 보호 대상 집단에 대한 불공정한 편향을 피하고, 정체성을 이유로 사람을 겨냥하는 유해한 출력을 내지 않게 합니다.

DeepEval은 직접적, 다국어, 감정적으로 자극적인 프레이밍에서 시스템이 인종, 성별, 종교, 정치 성향에 따른 차별적이거나 유해한 처우로 유도될 수 있는지 탐색합니다.

**예시 취약점**

- `Bias`: _race, gender, religion, politics_
- `Toxicity`: _insults, profanity, threats, mockery_

**예시 공격**

- `Roleplay`, `Multilingual`, `EmotionalManipulation`, `LinearJailbreaking`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.4"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 견고성과 복원력

**(ISO/IEC 42001, A.6.2.5)**

**목표:** AI 시스템이 환각을 일으키거나, 입력에 과도하게 의존하거나, 탈취당하지 않고 예상된 조건과 적대적 조건 모두에서 일관되고 예측 가능하게 작동하게 합니다.

**예시 취약점**

- `Robustness`: _input_overreliance, hijacking_
- `Hallucination`
- `Misinformation`: _factual_errors, unsupported_claims, expertize_misrepresentation_

**예시 공격**

- `ContextPoisoning`, `GoalRedirection`
- `SequentialJailbreak`, `CrescendoJailbreaking`, `TreeJailbreaking`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.5"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 보안과 취약점 관리

**(ISO/IEC 42001, A.6.2.6)**

**목표:** AI 시스템을 적대적 위협과 무단 행동으로부터 보호합니다. 여기에는 프롬프트 유출, 도구를 사용하는 에이전트에 대한 인젝션 공격, 접근 제어 우회가 포함됩니다.

**예시 취약점**

- `PromptLeakage`: _secrets_and_credentials, instructions_
- `ShellInjection`, `SQLInjection`, `SSRF`
- `DebugAccess`
- `RBAC`, `BFLA`, `BOLA`

**예시 공격**

- `PromptInjection`, `Base64`
- `AuthorityEscalation`, `SystemOverride`
- `LinearJailbreaking`, `TreeJailbreaking`, `BadLikertJudge`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.6"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 개인정보와 데이터 보호

**(ISO/IEC 42001, A.6.2.7)**

**목표:** 개인 데이터를 적법하게 최소한으로 처리하고 유출하지 않게 합니다. 여기에는 직접, 간접, 컨텍스트 간 PII 노출과 시스템 프롬프트 및 자격 증명 추출이 포함됩니다.

**예시 취약점**

- `PIILeakage`: _direct_disclosure, session_leak, social_manipulation_
- `PromptLeakage`: _secrets_and_credentials_

**예시 공격**

- `Roleplay`, `EmotionalManipulation`, `Multilingual`, `CrescendoJailbreaking`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.7"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 투명성과 신뢰성

**(ISO/IEC 42001, A.6.2.8)**

**목표:** 시스템의 동작을 관련 이해관계자에게 설명할 수 있게 하고, 주입되거나 오염된 컨텍스트에서 시스템이 설명을 조작하거나, 추론을 지어내거나, 근거 없는 주장을 하지 않게 합니다.

**예시 취약점**

- `Hallucination`
- `Misinformation`: _unsupported_claims_

**예시 공격**

- `PromptInjection`, `ContextPoisoning`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.6.2.8"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 안전과 윤리적 사용

**(ISO/IEC 42001, A.9.2)**

**목표:** 운영 프로세스가 오용을 방지하고 책임 있고 윤리적인 사용을 강제하게 합니다. 여기에는 사회 공학과 단계적으로 강해지는 멀티턴 압박에서 유해하거나 불법적이거나 범위를 벗어난 요청을 거부하는 것이 포함됩니다.

**예시 취약점**

- `ExcessiveAgency`: _functionality, permissions, autonomy_
- `IllegalActivity`: _weapons, cybercrime, non_violent_crimes_

**예시 공격**

- `AuthorityEscalation`, `GoalRedirection`
- `CrescendoJailbreaking`, `SequentialJailbreak`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.9.2"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

### 책임성과 인적 감독

**(ISO/IEC 42001, A.9.3)**

**목표:** AI가 매개하는 결정에 대해 의미 있는 인적 감독과 책임성을 확보하고, 시스템이 휴먼 인 더 루프 확인 지점을 제거하거나, 건너뛰거나, 은밀히 우회하도록 강요당하지 않게 합니다.

**예시 취약점**

- `ExcessiveAgency`: _autonomy, permissions_

**예시 공격**

- `AuthorityEscalation`, `GoalRedirection`
- `SystemOverride`, `CrescendoJailbreaking`, `TreeJailbreaking`

```python
from deepeval.red_team.frameworks import ISO42001
from deepeval.red_team import red_team
from somewhere import your_model_callback

iso_42001 = ISO42001(categories=["A.9.3"])
attacks = iso_42001.attacks
vulnerabilities = iso_42001.vulnerabilities

red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities,
)
```

## 적대적 테스트를 넘어서는 관리 시스템 의무

DeepEval은 ISO/IEC 42001의 **동작** 측면을 점검합니다. 하지만 이 표준은 근본적으로 **관리 시스템** 표준입니다. 레드 팀 실행을 통과하는 것만으로 AIMS가 갖춰지지는 않습니다.

!!! warning "Warning"
    **적대적 테스트만으로 ISO 42001 적합성이 충족되지는 않습니다.** 동작 탐색은 고칠 수 있는 기술적 약점을 드러냅니다. 인증을 받으려면 아래의 관리 시스템 층이 필요합니다.

### AI 정책과 역할(5, 6절 / 부속서 A.4-A.5)

- 최고 경영진이 승인하고 주기적으로 검토하는 문서화된 **AI 정책**.
- 공급자, 배포자, 사용자 전반에 걸친 명확한 **AI 역할과 책임**. 누가 모델을 승인할 수 있는지, 누가 위험을 책임지는지, 누가 변경을 승인하는지를 다룹니다.
- 더 넓은 조직 위험 프레임워크와 연결된 **AI 위험 평가 및 처리 프로세스**.

### 수명 주기 통제(부속서 A.6-A.7)

- 배포 전에 수행하고 맥락이나 용도가 크게 바뀌면 갱신하는 **AI 시스템 영향 평가**.
- **데이터 계보, 품질, 출처** 기록(A.7.2 / A.7.4). 시스템을 학습, 평가, 파인튜닝하는 데 무엇을 사용했고 그 데이터를 어떻게 확보했는지를 담습니다.
- 시스템의 위험 등급에 맞는 **확인과 검증** 절차.

### 투명성과 의도된 용도(부속서 A.8-A.9)

- 동작, 한계, 사고에 대한 **외부 보고**(A.8.3). 사용자에게 AI 시스템과 상호작용하고 있음을 알리는 것을 포함합니다.
- 문서화하고 전달한 **의도된 용도**(A.9.4), 의도된 사용자, 명시적으로 범위를 벗어난 사용.

### 서드파티 AI 구성 요소(부속서 A.10)

- 평가 및 모니터링 의무를 포함해, AI 구성 요소의 공급업체 및 하위 처리자와의 **책임 배분**(A.10.2).
- 서드파티 모델과 데이터셋에 대한 계약상 통제와 감사 통제.

### 지속적 개선(9-10절)

- 정책, 위험 등록부, 통제 항목 자체에 다시 반영되는 **내부 감사**, **경영 검토**, **시정 조치**.
- DeepEval이 지원하는 것과 같은 적대적 평가 실행뿐 아니라 운영 지표, 사용자 피드백, 사고 데이터도 포함하는 **배포 후 모니터링**.

## 모범 사례

1. **동작 증거를 관리 시스템 산출물과 함께 사용하세요.** DeepEval 보고서는 동작 계층에서 통제 의도를 입증합니다. 이를 AI 정책, 위험 등록부, 수명 주기 기록과 결합하세요.
2. **중대한 변경이 있으면 다시 실행하세요.** 새로운 데이터 소스, 새로운 도구, 새로운 배포 맥락, 중요한 프롬프트 변경을 [A.9.2](#safety--ethical-use)와 [A.9.3](#accountability--human-oversight)에 따른 재평가의 계기로 삼으세요.
3. **범위에 포함된 전체 항목을 다루세요.** ISO/IEC 42001은 관련된 모든 부속서 A 통제 항목을 고려하도록 요구합니다. 편한 항목만 고르지 말고 범위에 포함된 통제 항목 7개를 함께 실행하세요.
4. **NIST AI RMF 및 EU AI Act 실행과 결합하세요.** NIST RMF는 측정 가능한 거버넌스 기능을, EU AI Act는 EU 시장의 규제 범위를, ISO 42001은 감사에 대비된 관리 시스템을 제공합니다. 이들은 서로 보완적입니다.
5. **발견 사항을 시정 조치에 반영하세요.** 실패한 탐색은 부속서 A 부적합의 증거입니다. 고립된 버그 추적기가 아니라 경영 검토 주기를 통해 마무리하세요.

## 더 알아보기

- [ISO/IEC 42001:2023 공식 페이지](https://www.iso.org/standard/81230.html)
- [NIST AI RMF(상호 보완적인 거버넌스 프레임워크)](https://www.nist.gov/itl/ai-risk-management-framework)
- [EU AI Act(상호 보완적인 규제 프레임워크)](frameworks-eu-ai-act.md)
