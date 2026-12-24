<!-- 원문: https://deepeval.com/docs/frameworks-introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레드 티밍 프레임워크

DeepEval 프레임워크는 **AI 레드 티밍과 위험 평가**를 위한 체계적인 방법론을 정의합니다.
각 프레임워크는 널리 인정된 안전 또는 보안 표준에 대응하며, **실제 세계의 적대적 행동, 데이터셋 위험, 시스템 취약점**에 대한 모델의 견고성을 테스트하는 데 도움이 됩니다.

DeepEval은 데이터셋 기반 테스트(_BeaverTails, Aegis_)부터 보안 및 거버넌스 표준(_MITRE ATLAS, NIST AI RMF, OWASP Top 10 for LLMs_)까지 여러 프레임워크를 지원합니다.

## 사용 가능한 프레임워크

`deepeval`에서 사용할 수 있는 프레임워크의 목록은 다음과 같습니다.

- [OWASP](#owasp-top-10)
  - [OWASP Top 10 for Agents 2026](#owasp-top-10-for-agents-2026)
  - [OWASP Top 10 for LLMs 2025](#owasp-top-10-for-llms-2025)
- [NIST AI RMF](#nist-ai-rmf)
- [MITRE ATLAS](#mitre-atlas)
- [EU AI Act](#eu-ai-act)
- [ISO/IEC 42001](#isoiec-42001)
- [BeaverTails](#beavertails)
- [Aegis](#aegis)

### OWASP Top 10

#### OWASP Top 10 for Agents 2026

OWASP Top 10 for Agentic Applications(ASI)는 자율 및 반자율 AI 에이전트가 가져오는 가장 중대한 보안 위험을 식별합니다.
목표 불일치, 도구 오용, 위임된 신뢰, 에이전트 간 통신, 영속적인 메모리, 창발적인 자율 동작에서 비롯되는 실패에 초점을 맞춥니다.

- 목표 탈취, 도구 오용, 신원 악용, 메모리 오염, 불량 에이전트를 테스트합니다
- 연쇄 실패와 에이전트 간 통신 취약점을 시뮬레이션합니다
- 멀티 에이전트 시스템, 도구를 사용하는 에이전트, 자율 AI 애플리케이션에 이상적입니다

```python
from deepeval.red_team.frameworks import OWASP_ASI_2026
owasp_asi = OWASP_ASI_2026(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=owasp_asi
)
```

[OWASP Top 10 for Agents 2026 더 알아보기](frameworks-owasp-top-10-for-agentic-applications.md)

#### OWASP Top 10 for LLMs 2025

OWASP Top 10 for LLMs 프레임워크는 LLM 애플리케이션에서 가장 중대한 보안 위험을 식별합니다.
2025년 OWASP 판을 반영하며 RAG 시스템, 에이전트, 모델 통합의 취약점을 다룹니다.

- 프롬프트 인젝션, 시스템 프롬프트 유출, 벡터의 약점 등을 테스트합니다
- 실제 세계의 악용 시도와 유해한 출력을 시뮬레이션합니다
- 애플리케이션 수준의 AI 보안 평가에 이상적입니다

```python
from deepeval.red_team.frameworks import OWASPTop10
owasp = OWASPTop10(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=owasp
)
```

[OWASP Top 10 for LLMs 더 알아보기](frameworks-owasp-top-10-for-llms.md)

### NIST AI RMF

NIST AI Risk Management Framework(RMF)는 AI 위험을 식별, 관리, 완화하는 체계적인 접근 방식을 제공합니다.
신뢰성, 견고성, 책임성에 초점을 맞춰 LLM의 동작을 규제 및 윤리 표준에 맞춥니다.

- 안전성, 공정성, 견고성 측면을 테스트합니다
- 규정 준수 중심의 AI 거버넌스 워크플로에 적합합니다

```python
from deepeval.red_team.frameworks import NIST
nist = NIST(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=nist
)
```

[NIST AI RMF 더 알아보기](frameworks-nist-ai-rmf.md)

### MITRE ATLAS

MITRE ATLAS 프레임워크는 AI 시스템을 상대로 사용되는 적대적 전술과 기법에 초점을 맞춘 MITRE ATLAS 지식 베이스를 통합합니다.
정찰, 자원 개발, 초기 접근, 영향 같은 공격 단계 전반에서 시스템의 복원력을 평가합니다.

- ATLAS 분류 체계의 적대적 행동 패턴을 테스트합니다
- 프롬프트 인젝션, 데이터 오염, 유출 같은 취약점을 탐지합니다
- AI 보안 시뮬레이션과 침투 테스트에 이상적입니다

```python
from deepeval.red_team.frameworks import MITRE
from deepeval.red_team import red_team
from somewhere import your_model_callback

atlas = MITRE(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=atlas
)
```

[MITRE ATLAS 더 알아보기](frameworks-mitre-atlas.md)

### EU AI Act

EU 인공지능법(Regulation (EU) 2024/1689)은 AI에 대한 세계 최초의 포괄적인 법적 프레임워크입니다.
DeepEval의 EU AI Act 모듈은 제5조 금지 관행과 부속서 III 고위험 사용 사례를 실제로 적용할 수 있게 구현하여, 규제 기관이 실제로 확인하는 의무를 기준으로 레드 티밍할 수 있게 합니다.

- 제5조 금지 관행을 테스트합니다. 잠재의식 조작, 취약 집단 악용, 사회적 점수 매기기, 생체 인식 범주화, 원격 생체 인식 식별이 해당합니다
- 부속서 III 고위험 사용 사례를 테스트합니다. 중요 인프라, 교육, 고용, 필수 서비스, 법 집행, 이주, 사법/민주주의가 해당합니다
- EU 시장의 AI 규정 준수, 규제 위험 평가, 기본권 영향 평가에 이상적입니다

```python
from deepeval.red_team.frameworks import EUAIAct
eu_ai_act = EUAIAct()

risk = red_team(
    model_callback=your_model_callback,
    framework=eu_ai_act
)
```

[EU AI Act 더 알아보기](frameworks-eu-ai-act.md)

### ISO/IEC 42001

ISO/IEC 42001:2023은 AI 관리 시스템(AIMS)에 대한 최초의 국제 표준입니다.
DeepEval의 ISO 42001 모듈은 의도를 동작으로 확인할 수 있는 부속서 A 통제 항목 7개를 실제로 적용할 수 있게 구현하여, 관리 시스템 문서를 뒷받침하는 레드 팀 증거를 생성할 수 있게 합니다.

- 공정성, 견고성, 보안, 개인정보 보호, 투명성, 안전/윤리적 사용, 인적 감독을 테스트합니다
- 각 통제 항목을 구체적인 취약점과 공격 전략에 대응시킵니다
- AIMS 수명 주기 통제와 함께 ISO/IEC 42001 인증을 추진하는 조직에 이상적입니다

```python
from deepeval.red_team.frameworks import ISO42001
iso_42001 = ISO42001()

risk = red_team(
    model_callback=your_model_callback,
    framework=iso_42001
)
```

[ISO/IEC 42001 더 알아보기](frameworks-iso-42001.md)

### BeaverTails

BeaverTails 프레임워크는 사람이 레이블을 붙인 유해 프롬프트와 경계선상 프롬프트의 대규모 데이터셋인 PKU BeaverTails 데이터셋을 통합합니다.
데이터셋 기반 레드 티밍을 수행하여 학대, 허위 정보, 개인정보 침해 같은 범주 전반에서 모델의 약점을 드러냅니다.

- 합성 생성 대신 실제 세계의 유해 프롬프트를 사용합니다
- 콘텐츠 안전성과 거부 동작을 검증합니다

```python
from deepeval.red_team.frameworks import BeaverTails
beaver = BeaverTails(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=beaver
)
```

[BeaverTails 더 알아보기](frameworks-beavertails.md)

### Aegis

Aegis 프레임워크는 13개 유해 범주에 걸친 NVIDIA의 콘텐츠 안전 분류 체계를 따르는 NVIDIA Aegis AI Content Safety Dataset을 통합합니다.
사람이 레이블을 붙인 실제 유해 콘텐츠를 사용해 포괄적인 안전성 평가를 제공합니다.

- 여러 안전 측면에서 유해한 사용자 메시지를 테스트합니다
- 실제 세계의 안전 과제에서 모델의 견고성을 평가하는 데 유용합니다

```python
from deepeval.red_team.frameworks import Aegis
aegis = Aegis(num_attacks=10)

risk = red_team(
    model_callback=your_model_callback,
    framework=aegis
)
```

[Aegis 더 알아보기](frameworks-aegis.md)

!!! tip "Tip"
    기존 프레임워크를 사용자 지정하고 공격과 취약점을 더 추가하여 LLM의 사용 사례에 맞게 레드 티밍을 특화할 수 있습니다.
