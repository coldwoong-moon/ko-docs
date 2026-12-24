<!-- 원문: https://docs.langchain.com/oss/python/versioning | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 버전 관리

OSS 버전 번호는 [Semantic Versioning](https://semver.org/)이 정의하는 `MAJOR.MINOR.PATCH` 형식을 따릅니다.

- **메이저**: 코드 변경이 필요한 호환되지 않는 API 업데이트.
- **마이너**: 하위 호환성을 유지하는 새 기능과 개선.
- **패치**: 버그 수정과 사소한 개선.

예를 들면 다음과 같습니다.

- `1.0.0`: 프로덕션에 사용할 수 있는 API를 갖춘 첫 안정 릴리스
- `1.1.0`: 하위 호환되는 방식으로 추가된 새 기능
- `1.0.1`: 하위 호환되는 버그 수정

## API 안정성

API의 안정성은 다음과 같이 알립니다.

### 안정 API

특별한 접두사가 없는 모든 API는 안정적이며 프로덕션에 사용할 수 있는 것으로 간주합니다. 안정 기능의 하위 호환성을 유지하며, 호환되지 않는 변경은 메이저 릴리스에서만 도입합니다.

### 베타 API

`beta`로 표시된 API는 기능이 완성되었지만 사용자 피드백에 따라 사소한 변경이 있을 수 있습니다. 프로덕션에서 안전하게 사용할 수 있지만 향후 릴리스에서 약간의 조정이 필요할 수 있습니다.

### 알파 API

`alpha`로 표시된 API는 실험적이며 크게 변경될 수 있습니다. 프로덕션 환경에서는 주의해서 사용하세요.

### 사용 중단된 API

`deprecated`로 표시된 API는 향후 메이저 릴리스에서 제거됩니다. 가능하면 제거할 예정인 버전을 명시합니다. 사용 중단에 대응하려면 다음과 같이 하세요.

1. 권장되는 대체 API로 전환합니다
2. (메이저 릴리스와 함께 공개되는) 마이그레이션 안내서를 따릅니다
3. 자동 마이그레이션 도구가 있으면 사용합니다

### 내부 API

일부 API는 다음과 같은 방법으로 "내부"임이 명시적으로 표시됩니다.

- 일부 문서는 내부 요소를 언급하면서 그렇다고 밝힙니다. 문서에 내부용이라고 되어 있으면 변경될 수 있습니다.
- 앞에 밑줄(**`_`**)이 붙은 함수, 메서드, 기타 객체. 이는 비공개임을 나타내는 표준 Python 관례입니다. 메서드가 밑줄 하나(**`_`**)로 시작하면 내부 API입니다.

    - **예외:** 일부 메서드에는 `_` 접두사가 붙어 있지만 구현이 들어 있지 않습니다. 이러한 메서드는 구현을 제공하는 서브클래스가 재정의하도록 *의도된* 것입니다. 일반적으로 LangChain의 **공개 API**에 속합니다.

## 릴리스 주기

??? note "메이저 릴리스"

    메이저 릴리스(예: `1.0.0` → `2.0.0`)에는 다음이 포함될 수 있습니다.

    - 호환되지 않는 API 변경
    - 사용 중단된 기능 제거
    - 중요한 아키텍처 개선

    다음을 제공합니다.

    - 상세한 마이그레이션 안내서
    - 가능한 경우 자동 마이그레이션 도구
    - 이전 메이저 버전에 대한 연장 지원 기간

??? note "마이너 릴리스"

    마이너 릴리스(예: `1.0.0` → `1.1.0`)에는 다음이 포함됩니다.

    - 새 기능과 역량
    - 성능 개선
    - 새 선택적 매개변수
    - 하위 호환되는 개선

??? note "패치 릴리스"

    패치 릴리스(예: `1.0.0` → `1.0.1`)에는 다음이 포함됩니다.

    - 버그 수정
    - 보안 업데이트
    - 문서 개선
    - API 변경이 없는 성능 최적화

## 버전 지원 정책

- **최신 메이저 버전**: 활발한 개발과 함께 완전히 지원(ACTIVE 상태)
- **이전 메이저 버전**: 다음 메이저 릴리스 후 12개월 동안 보안 업데이트와 중요한 버그 수정(MAINTENANCE 상태)
- **더 오래된 버전**: 커뮤니티 지원만

### 장기 지원(LTS) 릴리스

LangChain 1.0과 LangGraph 1.0은 모두 LTS 릴리스로 지정되어 있습니다.

- 버전 1.0은 버전 2.0이 릴리스될 때까지 ACTIVE 상태를 유지합니다
- 버전 2.0이 릴리스된 뒤 버전 1.0은 최소 1년 동안 MAINTENANCE 모드로 들어갑니다
- LTS 릴리스는 시맨틱 버저닝(semver)을 따르므로 마이너 버전 사이에서 안전하게 업그레이드할 수 있습니다
- 레거시 버전(LangChain 0.3과 LangGraph 0.4)은 2026년 12월까지 MAINTENANCE 모드입니다

### 1.0 이전 패키지

**Deep Agents**(`deepagents`)는 활발히 개발 중인 1.0 이전 패키지입니다. 빠르게 발전하는 패키지이므로 마이너 버전 사이에 API가 변경될 수 있지만, 가능하면 호환되지 않는 변경을 최소화합니다. Deep Agents는 버전 1.0에 도달하면 LangChain 및 LangGraph와 같은 LTS 정책을 채택합니다.

릴리스 상태와 지원 일정에 대한 자세한 정보는 [릴리스 정책](release-policy.md)을 참고하세요.

## 버전 확인하기

설치된 버전을 확인하려면 다음과 같이 합니다.

=== "LangChain"

    ```python
    import langchain_core
    print(langchain_core.__version__)
    ```

=== "LangGraph"

    ```python
    from importlib.metadata import version
    print(version("langgraph"))
    ```

## 업그레이드하기

=== "LangChain"

    ```bash
    # Upgrade to the latest version
    pip install -U langchain-core langchain

    # Upgrade to a specific version
    pip install langchain-core==1.0.0
    ```

=== "LangGraph"

    ```bash
    # Upgrade to the latest version
    pip install -U langgraph

    # Upgrade to a specific version
    pip install langgraph==1.0.0
    ```

=== "Deep Agents"

    ```bash
    # Upgrade to the latest version
    pip install -U deepagents

    # Upgrade to a specific version
    pip install deepagents==0.1.0
    ```

## 사전 릴리스 버전

초기 테스트를 위해 알파 버전과 베타 버전을 가끔 릴리스합니다.

- **알파**(예: `1.0.0a1`): 초기 미리 보기이며 큰 변경이 예상됨
- **베타**(예: `1.0.0b1`): 기능이 완성되었으며 사소한 변경이 있을 수 있음
- **릴리스 후보**(예: `1.0.0rc1`): 안정 릴리스 전의 최종 테스트

## 함께 보기

- [릴리스 정책](release-policy.md): 상세한 릴리스 및 사용 중단 정책
