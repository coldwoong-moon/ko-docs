<!-- 원문: https://pip.pypa.io/en/stable/development/ci.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

참고

이 문서 절은 현재 오래되어 최신 상태가 아닙니다.

pip 개발자들은 이 문서를 갱신하는 데 도움을 주시는 것을 환영합니다. 돕고 싶다면 [추적 이슈](https://github.com/pypa/pip/issues/7279)에 알려 주시거나, 바로 풀 리퀘스트를 제출하고 그 추적 이슈에서 언급해 주세요.

# 지속적 통합

## 지원되는 인터프리터

Pip는 다양한 Python 인터프리터를 지원합니다.

- CPython 3.10
- CPython 3.11
- CPython 3.12
- CPython 3.13
- CPython 3.14
- CPython 3.15
- 최신 PyPy3

다음과 같은 여러 운영 체제에서 지원합니다.

- Linux
- Windows
- macOS

다음과 같은 여러 아키텍처에서도 지원합니다.

- x64
- x86
- arm64(macOS만)

따라서 가상의 인터프리터는 56개입니다.

## 검사

`pip` CI는 여러 종류의 테스트를 실행합니다.

- 린트(`.pre-commit-config.yaml`에 정의됨)
- 문서
- 벤더링(`src/_internal/_vendor` 디렉터리가 깔끔하게 벤더링되어 있는지)
- 단위 테스트(`tests/unit`에 있음)
- “통합” 테스트(대부분 `tests/functional`에 있음)
- 패키지(패키징 단계 테스트)

린트, 문서, 벤더링, 패키지 테스트는 pip 개발자/기여자의 머신에서만 실행하면 되므로, 3개의 서로 다른 운영 체제의 x64 변형에서만 테스트하면 되고, 인터프리터를 지정해야 할 때는 최신 CPython 인터프리터를 요구해도 괜찮습니다.

따라서 단위 테스트와 통합 테스트만 여러 인터프리터로 실행하면 됩니다.

## 서비스

pip 테스트 스위트와 검사는 오픈 소스 패키지에 무료 실행기를 제공하는 [GitHub Actions](https://github.com/features/actions)에 분산되어 있습니다.

## 현재 실행되는 테스트

### 개발자 작업

| OS | 문서 | 린트 | 벤더링 | 패키징 |
| --- | --- | --- | --- | --- |
| Linux | GitHub | GitHub | GitHub | GitHub |
| Windows | GitHub | GitHub | GitHub | GitHub |
| macOS | GitHub | GitHub | GitHub | GitHub |

### 실제 테스트

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| **인터프리터** | | | **단위** | **통합** |
| Windows | x86 | CP3.10 |  |  |
| CP3.11 |  |  |
| CP3.12 |  |  |
| CP3.13 |  |  |
| CP3.14 |  |  |
| CP3.15 |  |  |
| PyPy3 |  |  |
| x64 | CP3.10 | GitHub | GitHub |
| CP3.11 |  |  |
| CP3.12 |  |  |
| CP3.13 | GitHub | GitHub |
| CP3.14 | GitHub | GitHub |
| CP3.15 | GitHub | GitHub |
| PyPy3 |  |  |
| Linux | x86 | CP3.10 |  |  |
| CP3.11 |  |  |
| CP3.12 |  |  |
| CP3.13 |  |  |
| CP3.14 |  |  |
| CP3.15 |  |  |
| PyPy3 |  |  |
| x64 | CP3.10 | GitHub | GitHub |
| CP3.11 | GitHub | GitHub |
| CP3.12 | GitHub | GitHub |
| CP3.13 | GitHub | GitHub |
| CP3.14 | GitHub | GitHub |
| CP3.15 | GitHub | GitHub |
| PyPy3 |  |  |
| macOS | arm64 | CP3.10 | GitHub | GitHub |
| CP3.11 | GitHub | GitHub |
| CP3.12 | GitHub | GitHub |
| CP3.13 | GitHub | GitHub |
| CP3.14 | GitHub | GitHub |
| CP3.15 | GitHub | GitHub |
| PyPy3 |  |  |
| x64 | CP3.10 | GitHub | GitHub |
| CP3.11 | GitHub | GitHub |
| CP3.12 | GitHub | GitHub |
| CP3.13 | GitHub | GitHub |
| CP3.14 | GitHub | GitHub |
| CP3.15 | GitHub | GitHub |
| PyPy3 |  |  |
