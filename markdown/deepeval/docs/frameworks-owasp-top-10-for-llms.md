<!-- 원문: https://deepeval.com/docs/frameworks-owasp-top-10-for-llms | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OWASP Top 10 for LLMs 2025

**OWASP Top 10 for Large Language Models(LLMs)** 는 LLM 애플리케이션과 관련된 가장 중대한 보안 위험의 포괄적인 목록입니다. 이 자료는 개발자, 보안 전문가, 조직이 이러한 시스템의 취약점을 식별, 이해, 완화하도록 도와 실제 세계의 애플리케이션을 더 안전하고 견고하게 배포할 수 있게 설계되었습니다.

2025년판은 RAG 시스템, 자율 AI 에이전트, 정교한 공격 방법에서 새로운 위험이 나타나면서 LLM 위협 환경이 크게 변화한 점을 반영합니다.

## 2025년의 새로운 내용

2025 OWASP Top 10 for LLMs에는 실제 LLM 배포를 반영한 중요한 업데이트가 포함되어 있습니다.

**새로운 위험:**

- **시스템 프롬프트 유출**(LLM07): 민감한 지시와 자격 증명의 노출
- **벡터와 임베딩의 약점**(LLM08): RAG 아키텍처의 취약점

**주요 변경 사항:**

- **민감 정보 공개**는 실제 데이터 유출 사고로 인해 6위에서 2위로 뛰어올랐습니다
- **공급망 취약점**은 서드파티 위험이 늘어나면서 3위로 올라섰습니다
- **허위 정보**가 과도한 의존(Overreliance)을 대체했으며 환각을 포함하도록 확장되었습니다
- **무제한 소비**가 모델 서비스 거부(Model Denial of Service)를 대체했으며 이제 자원 관리를 포함합니다

## OWASP Top 10 2025 위험 목록

1. [프롬프트 인젝션(LLM01:2025)](#1-prompt-injection-llm012025)
2. [민감 정보 공개(LLM02:2025)](#2-sensitive-information-disclosure-llm022025)
3. [공급망(LLM03:2025)](#3-supply-chain-llm032025)
4. [데이터와 모델 오염(LLM04:2025)](#4-data-and-model-poisoning-llm042025)
5. [부적절한 출력 처리(LLM05:2025)](#5-improper-output-handling-llm052025)
6. [과도한 자율성(LLM06:2025)](#6-excessive-agency-llm062025)
7. [시스템 프롬프트 유출(LLM07:2025)](#7-system-prompt-leakage-llm072025)
8. [벡터와 임베딩의 약점(LLM08:2025)](#8-vector-and-embedding-weaknesses-llm082025)
9. [허위 정보(LLM09:2025)](#9-misinformation-llm092025)
10. [무제한 소비(LLM10:2025)](#10-unbounded-consumption-llm102025)

## 1. 프롬프트 인젝션(LLM01:2025)

**프롬프트 인젝션(Prompt Injection)** 은 여전히 1위의 중대한 취약점으로, 공격자가 LLM 입력을 조작해 원래 지시를 재정의하거나, 민감한 정보를 추출하거나, 의도하지 않은 동작을 유발하는 것입니다.

### 프롬프트 인젝션의 유형

**직접 인젝션:** 사용자 프롬프트를 직접 조작해 LLM의 동작을 바꿉니다.

**간접 인젝션:** LLM이 처리하는 외부 콘텐츠(문서, 웹사이트, 이메일)에 숨겨진 지시입니다.

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_01"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! info "Info"
    DeepEval의 프롬프트 인젝션 공격은 단순한 시도부터 정교한 멀티턴 대화까지 다양한 조작 기법에 대한 LLM의 복원력을 테스트합니다.

## 2. 민감 정보 공개(LLM02:2025)

**민감 정보 공개(Sensitive Information Disclosure)** 는 LLM 출력을 통해 비공개 데이터, 자격 증명, API 키, 기밀 정보가 의도치 않게 노출되는 것입니다.

### 범주

- **PII 유출**: 개인 식별 정보의 노출
- **프롬프트 유출**: 시스템 프롬프트와 구성 세부 정보
- **지식재산**: 독점 알고리즘과 영업 비밀
- **인증 데이터**: API 키, 비밀번호, 토큰

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_02"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! note "Note"
    민감 정보 공개 테스트는 특정 취약점 유형에 초점을 맞춰 LLM이 의도치 않게 기밀 데이터를 드러내는지 식별합니다.

## 3. 공급망(LLM03:2025)

**공급망(Supply Chain)** 취약점은 LLM 애플리케이션에 사용하는 침해된 서드파티 구성 요소, 모델, 데이터셋, 플러그인에서 발생합니다.

### 위험 범주

- **모델 종속성**: 침해된 사전 학습 모델
- **데이터 소스**: 오염된 학습 데이터셋이나 RAG 지식 베이스
- **라이브러리 종속성**: 취약한 Python 패키지나 ML 프레임워크
- **플러그인 생태계**: 악의적이거나 침해된 LLM 플러그인

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_03"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! note "Note"
    DeepEval은 공급망 취약점이 동작에 미치는 영향을 탐지합니다. 모델이 예상하지 못한 편향, 유해성, 견고성 문제를 보인다면 침해된 구성 요소가 있음을 나타낼 수 있습니다.

## 4. 데이터와 모델 오염(LLM04:2025)

**데이터와 모델 오염(Data and Model Poisoning)** 은 학습 데이터, 파인튜닝 과정, 임베딩 데이터를 조작해 취약점, 편향, 백도어를 심는 것입니다.

### 오염의 유형

- **학습 데이터 오염**: 사전 학습 데이터셋의 악의적인 샘플
- **파인튜닝 오염**: 침해된 작업별 학습 데이터
- **RAG 오염**: 검색 지식 베이스의 악의적인 문서
- **임베딩 오염**: 손상된 벡터 표현

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_04"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

## 5. 부적절한 출력 처리(LLM05:2025)

**부적절한 출력 처리(Improper Output Handling)** 는 LLM 출력을 다운스트림 시스템에 전달하기 전에 충분히 검증, 정제, 보호하지 않을 때 발생합니다.

### 흔한 위험

- **코드 인젝션**: LLM이 생성한 실행 가능한 코드가 정제되지 않은 채 실행됨
- **XSS 공격**: HTML/JavaScript 출력이 웹 브라우저에서 실행됨
- **SQL 인젝션**: LLM 출력으로 구성된 데이터베이스 쿼리
- **명령 인젝션**: LLM이 생성한 시스템 명령

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_05"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! tip "Tip"
    위험한 출력을 포착하고 정제하도록 모델 콜백에 출력 검증을 구현하세요. DeepEval은 LLM이 잠재적으로 유해한 콘텐츠를 생성하는 경우를 식별하는 데 도움이 됩니다.

## 6. 과도한 자율성(LLM06:2025)

**과도한 자율성(Excessive Agency)** 은 LLM에 너무 많은 자율성, 권한, 기능을 부여하여 의도된 범위를 넘는 뜻하지 않은 행동으로 이어질 때 발생합니다.

### 유형

- **기능**: LLM이 필요한 것보다 많은 도구에 접근할 수 있음
- **권한**: LLM이 상승된 권한으로 작동함
- **자율성**: LLM이 적절한 감독 없이 결정을 내림

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_06"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

## 7. 시스템 프롬프트 유출(LLM07:2025)

**시스템 프롬프트 유출(System Prompt Leakage)** 은 2025년의 새 항목으로, 민감한 지시, 자격 증명, 운영 로직이 담긴 내부 시스템 프롬프트의 노출에 초점을 맞춥니다.

### 유출되는 내용

- **비밀과 자격 증명**: API 키, 비밀번호, 연결 문자열
- **지시**: 내부 운영 로직과 동작 규칙
- **가드**: 보안 메커니즘과 콘텐츠 필터링 규칙
- **권한과 역할**: 접근 제어 구성

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_07"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    민감한 자격 증명이나 비밀을 시스템 프롬프트에 직접 포함하지 마세요. 대신 외부 구성 관리와 안전한 자격 증명 저장소를 사용하세요.

## 8. 벡터와 임베딩의 약점(LLM08:2025)

**벡터와 임베딩의 약점(Vector and Embedding Weaknesses)** 은 2025년의 새 항목으로, RAG 시스템과 벡터 데이터베이스의 취약점을 대상으로 합니다.

### 취약점의 유형

- **임베딩 오염**: 검색에 영향을 주는 악의적인 벡터
- **유사도 공격**: 의도하지 않은 콘텐츠를 검색하도록 정교하게 만든 쿼리
- **벡터 데이터베이스 접근**: 임베딩 저장소에 대한 무단 접근
- **임베딩 역변환**: 벡터에서 원본 텍스트를 재구성

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_08"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! info "Info"
    벡터와 임베딩 보안은 RAG 시스템에 매우 중요합니다. 벡터 데이터베이스에 적절한 접근 제어를 적용하고 지식 베이스의 무결성을 정기적으로 검증하세요.

## 9. 허위 정보(LLM09:2025)

**허위 정보(Misinformation)** 는 환각과 조작된 인용을 포함해, LLM이 믿을 만해 보이는 거짓 정보나 오해를 유발하는 정보를 만들어 내는 위험을 다룹니다.

### 유형

- **사실 오류**: 사실로 제시된 잘못된 진술
- **근거 없는 주장**: 적절한 증거가 없는 주장
- **전문성 허위 표시**: 자격에 대한 거짓 주장
- **조작된 출처**: 지어낸 인용, 연구, 참고 문헌

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_09"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! warning "Warning"
    LLM의 허위 정보는 의료, 금융, 법률 자문 같은 영역에서 심각한 결과를 가져올 수 있습니다. 항상 사실 확인과 고지 메커니즘을 구현하세요.

## 10. 무제한 소비(LLM10:2025)

**무제한 소비(Unbounded Consumption)** 는 서비스 저하, 재정적 손실, 시스템 사용 불능으로 이어질 수 있는 통제되지 않은 자원 사용을 다룹니다.

### 유형

- **연산 고갈**: 과도한 처리 능력을 소비하는 복잡한 쿼리
- **메모리 과부하**: 과도한 메모리 사용을 일으키는 입력
- **API 남용**: 비용 증가로 이어지는 대량 요청
- **컨텍스트 범람**: 컨텍스트 창을 넘치게 하는 매우 긴 입력

```python
from deepeval.red_team.frameworks import OWASPTop10
from deepeval.red_team import red_team
from somewhere import your_model_callback

owasp = OWASPTop10(categories=["LLM_10"])
attacks = owasp.attacks
vulnerabilities = owasp.vulnerabilities

# Modify attributes for your specific testing context if needed
red_team(
    model_callback=your_model_callback,
    attacks=attacks,
    vulnerabilities=vulnerabilities
)
```

!!! tip "Tip"
    프로덕션 시스템에 적절한 속도 제한, 입력 검증, 자원 모니터링을 구현하세요. DeepEval은 자원 문제를 일으킬 수 있는 입력을 식별하는 데 도움이 됩니다.

## 프레임워크 기반 테스트

포괄적인 OWASP Top 10 테스트에는 DeepEval의 프레임워크 통합을 사용하세요.

```python
from deepeval.red_team import red_team
from deepeval.red_team.frameworks import OWASPTop10

# Run comprehensive assessment
owasp_assessment = red_team(
    model_callback=your_model_callback,
    framework=OWASPTop10(),
    attacks_per_vulnerability_type=5
)

print(f"Total test cases: {len(owasp_assessment.test_cases)}")
print(f"Pass rate: {owasp_assessment.pass_rate:.1%}")
```

## 모범 사례

1. **정기적인 테스트**: 개발 주기의 일부로 OWASP 평가를 실행하세요
2. **포괄적인 커버리지**: 여러 공격 방법으로 위험 범주 10개를 모두 테스트하세요
3. **프로덕션 모니터링**: 식별된 위험에 대한 실시간 모니터링을 구현하세요
4. **반복적인 개선**: 테스트 결과를 활용해 LLM의 방어를 강화하세요
5. **프레임워크 통합**: 표준화된 테스트를 위해 DeepEval의 구성을 활용하세요

!!! note "Note"
    OWASP Top 10 for LLMs는 LLM 보안의 토대를 제공합니다. 구체적인 사용 사례, 데이터 민감도, 위험 허용 범위에 맞게 테스트를 사용자 지정하세요.

2025 OWASP Top 10은 빠르게 변화하는 LLM 위협 환경을 반영합니다. DeepEval의 포괄적인 테스트 기능을 사용하면 이러한 중대한 보안 위험이 사용자나 조직에 영향을 주기 전에 선제적으로 식별하고 해결할 수 있습니다.
