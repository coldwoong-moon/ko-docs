<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/changelog.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 변경 이력

이 프로젝트의 주목할 만한 모든 변경 사항을 이 파일에 기록합니다.

형식은 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)를 바탕으로 하며, 이 프로젝트는 [유의적 버전(Semantic Versioning)](https://semver.org/spec/v2.0.0.html)을 따릅니다.

이 프로젝트는 변경 이력 관리에 [towncrier](https://towncrier.readthedocs.io/)를 사용하며, 다음 릴리스의 변경 사항은 <https://github.com/pytest-dev/pytest-asyncio/tree/main/changelog.d/> 에서 찾을 수 있습니다.

## [1.5.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.5.0) - 2026-11-12

### 추가

- `asyncio_default_fixture_loop_scope`에 `fixture-scope` 값을 추가했습니다. 이 값을 사용하면 `loop_scope`가 없는 비동기 픽스처는 자신의 `scope`를 루프 스코프로 사용합니다. 이는 pytest-asyncio 1.x에서 옵션을 설정하지 않았을 때의 동작입니다. ([#1095](https://github.com/pytest-dev/pytest-asyncio/issues/1095))

### 수정

- 잘못된 `loop_scope`를 포함해 `asyncio` 마커에 잘못된 인자를 전달하면, 트레이스백 대신 해당 테스트의 이름을 밝히는 메시지로 보고합니다. ([#1584](https://github.com/pytest-dev/pytest-asyncio/issues/1584))

## [1.4.1.post1](https://github.com/pytest-dev/pytest-asyncio/tree/1.4.1.post1) - 2026-11-01

### 변경

- `pytest` 의존성의 버전 상한을 제거했습니다. ([#1605](https://github.com/pytest-dev/pytest-asyncio/issues/1605))

## [1.4.1](https://github.com/pytest-dev/pytest-asyncio/tree/1.4.1) - 2026-10-25

### 추가

- Python 3.15 지원을 선언했습니다. ([#1588](https://github.com/pytest-dev/pytest-asyncio/issues/1588))

### 수정

- pytest_asyncio.fixture로 데코레이트한 비동기 제너레이터 픽스처의 반환 타입으로 AsyncIterable을 허용합니다. ([#1090](https://github.com/pytest-dev/pytest-asyncio/issues/1090))

### 다운스트림 패키저를 위한 참고 사항

- 소스 트리의 개발 의존성은 이제 PEP 735 의존성 그룹과 `uv.lock`을 사용합니다. ([#1518](https://github.com/pytest-dev/pytest-asyncio/issues/1518))

## [1.4.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.4.0) - 2026-05-26

### 사용 중단

- *event_loop_policy* 픽스처를 재정의하는 것은 사용 중단되었습니다. 대신 `pytest_asyncio_loop_factories` 훅을 사용하세요. ([#1419](https://github.com/pytest-dev/pytest-asyncio/issues/1419))

### 추가

- 사용자 지정 이벤트 루프 팩토리로 asyncio 테스트를 매개변수화하는 `pytest_asyncio_loop_factories` 훅을 추가했습니다.

  이 훅은 팩토리 이름을 루프 팩토리에 대응시키는 매핑을 반환하며, `pytest.mark.asyncio(loop_factories=[...])`는 테스트별로 구성된 팩토리의 일부를 선택합니다. 팩토리를 하나만 구성하면 테스트 이름은 바뀌지 않습니다.

  사용자 지정 루프 팩토리를 구성한 경우, 테스트 코드가 현재 이벤트 루프를 방해하더라도(예: `asyncio.run()`이나 `asyncio.set_event_loop(None)`을 통해) 동기 `@pytest_asyncio.fixture` 함수가 이제 올바른 이벤트 루프를 봅니다. ([#1164](https://github.com/pytest-dev/pytest-asyncio/issues/1164))

### 변경

- `asyncio_default_fixture_loop_scope`가 설정되지 않았을 때 표시되는 경고 메시지의 가독성을 개선했습니다. ([#1298](https://github.com/pytest-dev/pytest-asyncio/issues/1298))
- DeprecationWarning이 발생하지 않도록 `asyncio.AbstractEventLoopPolicy`를 타입 검사 용도로만 임포트합니다. ([#1394](https://github.com/pytest-dev/pytest-asyncio/issues/1394))
- 지원하는 최소 pytest 버전을 v8.4.0으로 올렸습니다. ([#1397](https://github.com/pytest-dev/pytest-asyncio/issues/1397))

### 수정

- pytest-asyncio가 비동기 테스트나 픽스처를 실행한 뒤 동기 테스트가 `asyncio.run()`을 호출하거나 다른 방식으로 현재 이벤트 루프를 해제하면 발생할 수 있던 `ResourceWarning: unclosed event loop` 경고를 수정했습니다. ([#724](https://github.com/pytest-dev/pytest-asyncio/issues/724))

### 다운스트림 패키저를 위한 참고 사항

- 문서의 예제를 탭으로 정리하기 위해 `sphinx-tabs >= 3.5` 의존성을 추가했습니다. ([#1395](https://github.com/pytest-dev/pytest-asyncio/issues/1395))

## [1.3.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.3.0) - 2025-11-10

### 제거

- Python 3.9 지원 ([#1278](https://github.com/pytest-dev/pytest-asyncio/issues/1278))

### 추가

- pytest 9 지원 ([#1279](https://github.com/pytest-dev/pytest-asyncio/issues/1279))

### 다운스트림 패키저를 위한 참고 사항

- 테스트하는 Python 버전에 자유 스레딩 Python 3.14t를 포함합니다. ([#1274](https://github.com/pytest-dev/pytest-asyncio/issues/1274))
- pytest.Pytester.runpytest_subprocess로 하위 프로세스를 생성하는 대신 같은 pytest 프로세스에서 테스트를 실행합니다. 이렇게 하면 테스트 스위트가 시스템에 설치된 pytest-asyncio를 실수로 사용해 테스트 오류가 생기는 일을 막을 수 있습니다. ([#1275](https://github.com/pytest-dev/pytest-asyncio/issues/1275))

## [1.2.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.2.0) - 2025-09-12

### 추가

- 기본 이벤트 루프의 asyncio 디버그 모드를 활성화하는 `--asyncio-debug` CLI 옵션과 `asyncio_debug` 구성 옵션. ([#980](https://github.com/pytest-dev/pytest-asyncio/issues/980))
- `asyncio_default_fixture_loop_scope`와 `asyncio_default_test_loop_scope`의 구성 값이 잘못되었을 때 발생하는 `pytest.UsageError`. ([#1189](https://github.com/pytest-dev/pytest-asyncio/issues/1189))
- Pyright 타입 검사기와의 호환성 ([#731](https://github.com/pytest-dev/pytest-asyncio/issues/731))

### 수정

- 테스트가 이벤트 루프를 해제할 때(예: `asyncio.run`과 `asyncio.Runner`를 사용할 때) 발생하던 `RuntimeError: There is no current event loop in thread 'MainThread'`. ([#1177](https://github.com/pytest-dev/pytest-asyncio/issues/1177))
- strict 모드에서 비동기 픽스처를 `@pytest.fixture`로 데코레이트할 때의 사용 중단 경고. 이제 경고 메시지가 올바른 패키지를 가리킵니다. ([#1198](https://github.com/pytest-dev/pytest-asyncio/issues/1198))

### 다운스트림 패키저를 위한 참고 사항

- 필요한 최소 tox 버전을 v4.28로 올렸습니다. 이 변경은 pytest-asyncio가 제공하는 `tox.ini` 파일로 테스트를 실행하는 경우에만 관련이 있습니다.
- typing-extensions>=4.12 의존성의 적용 범위를 Python<3.10에서 Python<3.13으로 확장했습니다.

## [1.1.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.1.0) - 2025-07-16

### 추가

- Python 3.10 이하에서 비동기 픽스처의 ContextVar를 다른 픽스처와 테스트로 전파 ([#127](https://github.com/pytest-dev/pytest-asyncio/issues/127))
- loop_scope가 끝날 때 태스크 취소 ([#200](https://github.com/pytest-dev/pytest-asyncio/issues/200))
- 테스트가 현재 이벤트 루프를 닫았을 때의 경고

### 수정

- 태스크의 finally 절에서 루프가 필요한 함수를 호출할 때 루프가 없다고 하던 오류 ([#878](https://github.com/pytest-dev/pytest-asyncio/issues/878))
- 중복된 경고가 발생할 수 있던 오류

### 다운스트림 패키저를 위한 참고 사항

- Python 3.10 이하에서 사용하기 위해 [backports.asyncio.runner](https://pypi.org/project/backports.asyncio.runner/) 런타임 의존성을 추가했습니다.

## [1.0.0](https://github.com/pytest-dev/pytest-asyncio/tree/1.0.0) - 2025-05-26

더 보기

[pytest-asyncio v0.23에서 마이그레이션하는 방법](../how-to-guides/migrate_from_0_23.md#how-to-guides-migrate-from-0-23)

### 제거

- 사용 중단되었던 *event_loop* 픽스처. ([#1106](https://github.com/pytest-dev/pytest-asyncio/issues/1106))

### 추가

- Python 3.14 예비 지원 ([#1025](https://github.com/pytest-dev/pytest-asyncio/issues/1025))

### 변경

- 스코프가 지정된 이벤트 루프(예: 모듈 스코프 루프)는 스코프마다(예: 모듈마다)가 아니라 한 번만 생성됩니다. 이로써 픽스처 수가 줄고, 특히 큰 테스트 스위트에서 수집 시간이 빨라집니다. ([#1107](https://github.com/pytest-dev/pytest-asyncio/issues/1107))
- `pytest.mark.asyncio`의 *loop_scope* 인자는 지정한 스코프 수준에 pytest Collector가 존재할 것을 더 이상 강제하지 않습니다. 예를 들어 `pytest.mark.asyncio(loop_scope="class")`로 표시한 테스트 함수는 더 이상 테스트를 감싸는 클래스가 필요하지 않습니다. 이는 `pytest_asyncio.fixture`의 *scope* 인자 동작과 일치합니다. ([#1112](https://github.com/pytest-dev/pytest-asyncio/issues/1112))

### 수정

- pytest의 –setup-plan 옵션을 사용할 때 발생하던 오류. ([#630](https://github.com/pytest-dev/pytest-asyncio/issues/630))
- pytest 옵션 `--doctest-ignore-import-errors`를 사용할 때 억제되지 않던 임포트 오류 ([#797](https://github.com/pytest-dev/pytest-asyncio/issues/797))
- 패키지 스코프 루프와 관련된 “fixture not found” 오류 ([#1052](https://github.com/pytest-dev/pytest-asyncio/issues/1052))

### 다운스트림 패키저를 위한 참고 사항

- 다른 테스트와 순서 의존성이 있던 테스트를 제거했습니다. ([#1114](https://github.com/pytest-dev/pytest-asyncio/issues/1114))

## 0.26.0 (2025-03-25)

- 모든 테스트의 기본 이벤트 루프 스코프를 설정하는 구성 옵션을 추가합니다. [#793](https://github.com/pytest-dev/pytest-asyncio/issues/793)
- `pytest_asyncio.fixture`의 타입 어노테이션을 개선했습니다. [#1045](https://github.com/pytest-dev/pytest-asyncio/pull/1045)
- Python `<3.10`용 추가 의존성으로 `typing-extensions`를 추가했습니다. [#1045](https://github.com/pytest-dev/pytest-asyncio/pull/1045)

## 0.25.3 (2025-01-28)

- 이벤트 루프가 이미 닫혔을 때 비동기 제너레이터를 정리하는 과정에서 오류가 나지 않게 합니다. [#1040](https://github.com/pytest-dev/pytest-asyncio/issues/1040)

## 0.25.2 (2025-01-08)

- `asyncio.run`과 같은 방식으로 비동기 제너레이터가 닫히도록, 이벤트 루프를 닫기 전에 `loop.shutdown_asyncgens()`를 호출합니다. [#1034](https://github.com/pytest-dev/pytest-asyncio/pull/1034)

## 0.25.1 (2025-01-02)

- 루프 스코프가 더 넓은 두 테스트 사이에서 함수 스코프 테스트를 실행하면 이벤트 루프가 망가지던 문제를 수정합니다. [#950](https://github.com/pytest-dev/pytest-asyncio/issues/950)
- auto 모드에서 테스트 수집 속도를 개선합니다. [#1020](https://github.com/pytest-dev/pytest-asyncio/pull/1020)
- event_loop 픽스처를 재정의할 때 발생하는 경고를 바로잡습니다.

## 0.25.0 (2024-12-13)

- 사용 중단: strict 모드에서 asyncio 테스트가 비동기 `@pytest.fixture`를 요청할 때의 경고를 추가했습니다. 이는 향후 pytest-asyncio 버전에서 오류가 됩니다. [#979](https://github.com/pytest-dev/pytest-asyncio/pull/979)
- pytest.mark.asyncio의 scope 키워드 인자에 관한 오류 메시지가 대신 loop_scope라고 표시하도록 갱신합니다. [#1004](https://github.com/pytest-dev/pytest-asyncio/pull/1004)
- 상세 로그가 올바른 매개변수 이름을 표시합니다: asyncio_default_fixture_loop_scope [#990](https://github.com/pytest-dev/pytest-asyncio/pull/990)
- Python 3.11 이상에서 비동기 픽스처에 설정한 contextvars를 다른 픽스처와 테스트로 전파합니다. [#1008](https://github.com/pytest-dev/pytest-asyncio/pull/1008)
- Python 3.8 지원을 제거합니다. ([#968](https://github.com/pytest-dev/pytest-asyncio/issues/968))

## 0.24.0 (2024-08-22)

- 호환성을 깨는 변경: 지원하는 최소 pytest 버전을 v8.2.0으로 올렸습니다.
- pytest.mark.asyncio에 선택적 loop_scope 키워드 인자를 추가합니다. 이 인자는 표시된 비동기 테스트를 실행하는 데 어떤 이벤트 루프를 사용할지 제어합니다. [#706](https://github.com/pytest-dev/pytest-asyncio/issues/706), [#871](https://github.com/pytest-dev/pytest-asyncio/pull/871)
- `pytest_asyncio.fixture`와의 API 일관성을 위해 pytest.mark.asyncio의 선택적 scope 키워드 인자를 사용 중단합니다. 정확히 같은 일을 하는 loop_scope 키워드 인자를 사용하기를 권장합니다.
- `@pytest.mark.asyncio`에 scope나 loop_scope를 위치 인자로 전달하면 오류를 발생시킵니다. [#812](https://github.com/pytest-dev/pytest-asyncio/issues/812)
- 모듈 스코프 비동기 픽스처를 다른 모듈에서 재사용하면 실패하던 버그를 수정합니다. [#862](https://github.com/pytest-dev/pytest-asyncio/issues/862) [#668](https://github.com/pytest-dev/pytest-asyncio/issues/668)
- `asyncio_default_fixture_loop_scope` 구성 옵션을 추가했습니다. [c74d1c3](https://github.com/pytest-dev/pytest-asyncio/commit/c74d1c3fba1afac0b8316763257c915bfba5f5e3)

## 0.23.8 (2024-07-17)

- 비동기 테스트에 중복 마커가 생기던 버그를 수정합니다. [#813](https://github.com/pytest-dev/pytest-asyncio/issues/813)
- Python 3.13 지원을 선언합니다.

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.7 (2024-05-19)

- 특정 CPython 패치 릴리스에서 발생하던, 닫히지 않은 이벤트 루프에 관한 사용 중단 경고를 표시하지 않습니다. [#817](https://github.com/pytest-dev/pytest-asyncio/pull/817)

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.6 (2024-03-19)

- pytest 8.2와의 호환성을 수정합니다. [#800](https://github.com/pytest-dev/pytest-asyncio/pull/800)

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.5 (2024-02-09)

- pytest 8과의 호환성을 선언합니다. [#737](https://github.com/pytest-dev/pytest-asyncio/issues/737)
- 최근 mypy 버전에서 발생하는 타입 오류를 수정합니다. [#769](https://github.com/pytest-dev/pytest-asyncio/issues/769)
- asyncio.get_event_loop()의 내부 사용에 관한 DeprecationWarning이 테스트 케이스에 영향을 주지 않게 합니다. [#757](https://github.com/pytest-dev/pytest-asyncio/issues/757)

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.4 (2024-01-28)

- pytest-asyncio가 테스트 수집 중에 관련 없는 추가 패키지를 더 이상 임포트하지 않습니다. [#729](https://github.com/pytest-dev/pytest-asyncio/issues/729)
- 테스트 수집 중 pytest 내부 오류를 일으키던 추가 문제를 해결합니다.
- pytest 8과 호환되지 않음을 선언합니다. [#737](https://github.com/pytest-dev/pytest-asyncio/issues/737)

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.3 (2024-01-01)

- 함수 스코프 테스트에서 클래스 이상 스코프의 비동기 제너레이터 픽스처를 사용하면 이벤트 루프가 너무 일찍 닫히던 버그를 수정합니다. [#706](https://github.com/pytest-dev/pytest-asyncio/issues/706)
- 테스트 수집 중 pytest 내부 오류를 일으키던 여러 버그를 수정합니다. [#711](https://github.com/pytest-dev/pytest-asyncio/issues/711) [#713](https://github.com/pytest-dev/pytest-asyncio/issues/713) [#719](https://github.com/pytest-dev/pytest-asyncio/issues/719)

### 알려진 문제

v0.23부터 pytest-asyncio는 테스트 스위트의 각 항목(즉 세션, 패키지, 모듈, 클래스, 함수)에 asyncio 이벤트 루프를 연결하고, 그에 맞게 표시한 테스트를 해당 루프에서 실행할 수 있게 합니다. 현재 pytest-asyncio는 비동기 픽스처 스코프가 새 이벤트 루프 스코프와 연관되어 있다고 가정합니다. 이 때문에 픽스처를 이벤트 루프 스코프와 독립적으로 평가할 수 없으며, 일부 기존 테스트 스위트가 깨집니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고). 예를 들어 어떤 테스트 스위트는 모든 픽스처와 테스트가 같은 이벤트 루프에서 실행되어야 하지만, 모듈마다 설정되고 해제되는 비동기 픽스처를 가질 수 있습니다. 이 문제의 영향을 받는다면 해결될 때까지 v0.21 릴리스를 계속 사용하세요.

## 0.23.2 (2023-12-04)

- .txt 파일을 수집할 때 pytest 내부 오류를 일으키던 버그를 수정합니다. [#703](https://github.com/pytest-dev/pytest-asyncio/issues/703)

## 0.23.1 (2023-12-03)

- 모듈 수준 건너뛰기를 사용할 때 pytest 내부 오류를 일으키던 버그를 수정합니다. [#701](https://github.com/pytest-dev/pytest-asyncio/issues/701)

## 0.23.0 (2023-12-03)

이 릴리스는 v0.21과 하위 호환됩니다. v0.22에서 업그레이드하는 경우가 아니라면 변경 사항은 호환성을 깨지 않습니다.

더 보기

[pytest-asyncio v0.21에서 마이그레이션하는 방법](../how-to-guides/migrate_from_0_21.md#how-to-guides-migrate-from-0-21)

- 호환성을 깨는 변경: *asyncio_event_loop* 마크를 제거했습니다. 클래스, 모듈, 패키지, 세션 스코프의 이벤트 루프는 _asyncio_ 마크의 *scope* 키워드 인자로 요청할 수 있습니다.
- 기본이 아닌 이벤트 루프나 여러 이벤트 루프로 테스트할 수 있게 하는 *event_loop_policy* 픽스처를 도입합니다. [#662](https://github.com/pytest-dev/pytest-asyncio/pull/662)
- 테스트 항목을 pytest-asyncio가 관리하는지 여부를 반환하는 `pytest_asyncio.is_async_test`를 도입합니다. [#376](https://github.com/pytest-dev/pytest-asyncio/issues/376)
- 테스트 의존성에서 *pytest-trio,* *mypy,* *flaky*를 제거합니다. [#620](https://github.com/pytest-dev/pytest-asyncio/pull/620), [#674](https://github.com/pytest-dev/pytest-asyncio/pull/674), [#678](https://github.com/pytest-dev/pytest-asyncio/pull/678)

## 0.22.0 (2023-10-31)

이 릴리스는 _asyncio_event_loop_ 마크의 근본적인 문제 때문에 PyPI에서 철회(yank)되었습니다.

- 클래스 스코프와 모듈 스코프 이벤트 루프를 _asyncio_event_loop_ 마크로 요청할 수 있습니다. [#620](https://github.com/pytest-dev/pytest-asyncio/pull/620)
- event_loop 픽스처의 재정의를 사용 중단합니다. [#587](https://github.com/pytest-dev/pytest-asyncio/issues/531) 테스트에 클래스 스코프나 모듈 스코프 asyncio 이벤트 루프가 필요하면 해당 클래스나 모듈을 asyncio_event_loop로 표시해야 합니다.
- 비동기 제너레이터에 기반한 테스트 항목은 항상 *xfail* 상태로 종료되며 수집 단계에서 경고를 냅니다. 이 동작은 동기 yield 테스트와 일치합니다. [#642](https://github.com/pytest-dev/pytest-asyncio/issues/642)
- Python 3.7 지원을 제거합니다.
- Python 3.12 지원을 선언합니다.

## 0.21.2 (2024-04-29)

- pytest 8.2와의 호환성을 수정합니다. 더 최신 버전으로 업그레이드할 수 없는 사용자를 위해 [#800](https://github.com/pytest-dev/pytest-asyncio/pull/800)을 pytest-asyncio v0.21로 백포트한 것입니다([#706](https://github.com/pytest-dev/pytest-asyncio/issues/706) 참고).

## 0.21.1 (2023-07-12)

- 잘못된 `asyncio_mode`를 선택하면 적절한 오류 메시지를 출력합니다.
- 닫히지 않은 이벤트 루프에 관한 경고 메시지에 가능한 원인을 추가합니다. [#531](https://github.com/pytest-dev/pytest-asyncio/issues/531)
- 이전에는 그 결과로 일부 테스트가 “skipped”나 “xfailed”로 보고되었습니다. 이제 모든 테스트가 “success” 결과를 보고합니다.

## 0.21.0 (2023-03-19)

- pytest 6.1과의 호환성을 제거합니다. pytest-asyncio는 이제 pytest 7.0 이상에 의존합니다.
- pytest-asyncio는 event_loop 픽스처를 설정하고 해제할 때 오래된 이벤트 루프를 정리합니다. 이 동작은 사용 중단되었으며, event_loop 픽스처를 해제할 때 현재 이벤트 루프가 닫혀 있지 않으면 pytest-asyncio가 DeprecationWarning을 냅니다.

## 0.20.3 (2022-12-08)

- CPython 3.10.9와 3.11.1에서 DeprecationWarning이 위로 전파되지 않게 합니다. [#460](https://github.com/pytest-dev/pytest-asyncio/issues/460)

## 0.20.2 (2022-11-11)

- 테스트 클래스의 메서드로 정의한 비동기 픽스처가 실제 테스트 인스턴스에 다시 바인딩되지 않던 문제를 수정합니다. [#197](https://github.com/pytest-dev/pytest-asyncio/issues/197)
- 사용 중단된 `@pytest.mark.tryfirst` 사용을 `@pytest.hookimpl(tryfirst=True)`로 대체했습니다. [#438](https://github.com/pytest-dev/pytest-asyncio/pull/438)

## 0.20.1 (2022-10-21)

- 가장 최신 버전이 설치되어 있는데도 오래된 pytest 버전을 사용한다고 경고하던 문제를 수정합니다. [#430](https://github.com/pytest-dev/pytest-asyncio/issues/430)

## 0.20.0 (2022-10-21)

- 호환성을 깨는 변경: *legacy* 모드를 제거했습니다. v0.19에서 업그레이드하면서 `asyncio_mode = legacy`를 구성하지 않았다면 추가 조치 없이 업그레이드할 수 있습니다. 더 이전 버전에서 업그레이드하거나 *legacy* 모드를 명시적으로 활성화했다면, 이 버전으로 업그레이드하기 전에 *auto*나 *strict* 모드로 전환해야 합니다.
- pytest v6 사용을 사용 중단합니다.
- 픽스처 설정이 캐시되지 않던 문제를 수정했습니다. [#404](https://github.com/pytest-dev/pytest-asyncio/pull/404)

## 0.19.0 (2022-07-13)

- 호환성을 깨는 변경: 이제 기본 `asyncio_mode`는 *strict*입니다. [#293](https://github.com/pytest-dev/pytest-asyncio/issues/293)
- 관련 구성이 모두 setup.cfg에 있으므로 setup.py를 제거합니다. pytest-asyncio의 편집 가능한 설치가 필요하면 pip v21.1 이상을 사용해야 합니다. [#283](https://github.com/pytest-dev/pytest-asyncio/issues/283)
- Python 3.11 지원을 선언합니다.

## 0.18.3 (2022-03-25)

- 테스트 의존성에 [pytest-trio](https://pypi.org/project/pytest-trio/)를 추가합니다.
- strict 모드에서 pytest-asyncio가 비동기 pytest_trio 픽스처를 설정하려고 하던 버그를 수정합니다. [#298](https://github.com/pytest-dev/pytest-asyncio/issues/298)

## 0.18.2 (2022-03-03)

- asyncio auto 모드가 정적 메서드를 표시하지 않던 문제를 수정합니다. [#295](https://github.com/pytest-dev/pytest-asyncio/issues/295)
- Hypothesis 6.39.0과의 호환성 문제를 수정합니다. [#302](https://github.com/pytest-dev/pytest-asyncio/issues/302)

## 0.18.1 (2022-02-10)

- 동기 테스트에서 비동기 픽스처가 동작하지 않던 회귀를 수정합니다. [#286](https://github.com/pytest-dev/pytest-asyncio/issues/286)

## 0.18.0 (2022-02-07)

- 비동기가 아닌 함수에 @pytest.mark.asyncio를 적용하면 경고를 냅니다. [#275](https://github.com/pytest-dev/pytest-asyncio/issues/275)
- 매개변수화된 `event_loop` 픽스처를 지원합니다. [#278](https://github.com/pytest-dev/pytest-asyncio/issues/278)

## 0.17.2 (2022-01-17)

- Python<3.8에서만 `typing-extensions`를 요구합니다. [#269](https://github.com/pytest-dev/pytest-asyncio/issues/269)
- 0.17.1에서 생긴 테스트 수집 회귀를 수정합니다. 플러그인이 python이 아닌 테스트에서도 다시 잘 동작합니다. [#267](https://github.com/pytest-dev/pytest-asyncio/issues/267)

## 0.17.1 (2022-01-16)

- `--asyncio-mode=auto`가 설정되었을 때 명시적인 `asyncio` 마커 없이는 비동기 Hypothesis 테스트가 동작하지 않던 버그를 수정합니다. [#258](https://github.com/pytest-dev/pytest-asyncio/issues/258)
- 루프가 존재하지 않을 때 기본 이벤트 루프를 닫던 버그를 수정했습니다. [#257](https://github.com/pytest-dev/pytest-asyncio/issues/257)
- 타입 어노테이션을 추가했습니다. [#198](https://github.com/pytest-dev/pytest-asyncio/issues/198)
- pytest 보고서 헤더에 asyncio 모드를 표시합니다. [#266](https://github.com/pytest-dev/pytest-asyncio/issues/266)
- `asyncio_mode` 타입 정의를 완화했습니다. 이로써 pytest 6.1+를 지원할 수 있습니다. [#262](https://github.com/pytest-dev/pytest-asyncio/issues/262)

## 0.17.0 (2022-01-13)

- pytest-asyncio는 더 이상 기존 이벤트 루프 정책을 변경하지 않습니다. [#168](https://github.com/pytest-dev/pytest-asyncio/issues/168), [#188](https://github.com/pytest-dev/pytest-asyncio/issues/168)
- Python 3.6 지원을 제거합니다.
- pytest-asyncio를 flaky나 상속된 비동기 Hypothesis 테스트와 함께 사용할 때의 문제를 수정했습니다. [#178](https://github.com/pytest-dev/pytest-asyncio/issues/178) [#231](https://github.com/pytest-dev/pytest-asyncio/issues/231)
- 테스트 의존성에 [flaky](https://pypi.org/project/flaky/)를 추가했습니다.
- `unused_udp_port`와 `unused_udp_port_factory` 픽스처를 추가했습니다(대응하는 `unused_tcp_port`, `unused_tcp_port_factory`와 비슷합니다). [#99](https://github.com/pytest-dev/pytest-asyncio/issues/99)
- 플러그인 모드 *strict*, *auto*, *legacy*를 추가했습니다. 자세한 내용은 [문서](https://github.com/pytest-dev/pytest-asyncio#modes)를 참고하세요. [#125](https://github.com/pytest-dev/pytest-asyncio/issues/125)
- 비동기 픽스처 설정 단계에서 `KeyboardInterrupt`를 올바르게 처리합니다. [#219](https://github.com/pytest-dev/pytest-asyncio/issues/219)

## 0.16.0 (2021-10-16)

- Python 3.10 지원을 추가합니다.

## 0.15.1 (2021-04-22)

- 이벤트 루프를 교체하면서 닫을 때 발생하는 오류의 핫픽스입니다. [#209](https://github.com/pytest-dev/pytest-asyncio/issues/209) [#210](https://github.com/pytest-dev/pytest-asyncio/issues/210)

## 0.15.0 (2021-04-19)

- Python 3.9 지원을 추가합니다.
- Python 3.5 지원을 중단합니다. 아직 Python 3.5 지원이 필요하면 pytest-asyncio v0.14 이하를 사용하세요.
- `unused_tcp_port_factory` 픽스처의 스코프를 ‘session’으로 설정합니다. [#163](https://github.com/pytest-dev/pytest-asyncio/pull/163)
- 이벤트 루프를 교체할 때 올바르게 닫습니다. [#208](https://github.com/pytest-dev/pytest-asyncio/issues/208)

## 0.14.0 (2020-06-24)

- [#162](https://github.com/pytest-dev/pytest-asyncio/issues/162)를 수정했으며, 이제 `event_loop` 픽스처의 동작이 모든 스코프에서 일관됩니다. [#164](https://github.com/pytest-dev/pytest-asyncio/pull/164)

## 0.12.0 (2020-05-04)

- 이벤트 루프 픽스처를 가능한 한 빨리 실행합니다. 이는 이벤트 루프에 암묵적으로 의존하는 픽스처에 도움이 됩니다. [#156](https://github.com/pytest-dev/pytest-asyncio/pull/156)

## 0.11.0 (2020-04-20)

- 3.8에서 테스트하고 3.3과 3.4를 제외합니다. 이 버전에서는 0.10을 계속 사용하세요. [#152](https://github.com/pytest-dev/pytest-asyncio/pull/152)
- 새로운 Pytest 5.4.0 Function API를 사용합니다. 따라서 pytest >= 5.4.0에 의존합니다. [#142](https://github.com/pytest-dev/pytest-asyncio/pull/142)
- `pytest.skip` 지원을 개선했습니다. [#126](https://github.com/pytest-dev/pytest-asyncio/pull/126)

## 0.10.0 (2019-01-08)

- `pytest-asyncio`는 [Hypothesis](https://hypothesis.readthedocs.io)와 통합되어, `asyncio`를 사용하는 비동기 테스트 함수에서 `@given`을 지원합니다. [#102](https://github.com/pytest-dev/pytest-asyncio/pull/102)
- Pytest 4.1 지원. [#105](https://github.com/pytest-dev/pytest-asyncio/pull/105)

## 0.9.0 (2018-07-28)

- Python 3.7 지원.
- `event_loop_process_pool` 픽스처와 `pytest.mark.asyncio_process_pool` 마커를 제거합니다(사용 중단과 제거에 관한 자세한 내용은 <https://bugs.python.org/issue34075> 참고).

## 0.8.0 (2017-09-23)

- 이벤트 루프를 더 신중하게 처리해 다른 패키지(aiohttp 등)와의 통합을 개선합니다. [#64](https://github.com/pytest-dev/pytest-asyncio/pull/64)

## 0.7.0 (2017-09-08)

- 3.6 이전 Python 버전에서는 비동기 픽스처에 async_generator 라이브러리를 사용할 수 있습니다. #62 <https://github.com/pytest-dev/pytest-asyncio/pull/62>

## 0.6.0 (2017-05-28)

- 3.5 이전 Python 버전의 지원을 제거했습니다.
- `pytestmark`가 이제 모듈과 클래스 수준 모두에서 동작합니다.
- `forbid_global_loop` 매개변수를 제거했습니다.
- 비동기 픽스처와 비동기 제너레이터 픽스처 지원을 추가했습니다. [#45](https://github.com/pytest-dev/pytest-asyncio/pull/45)
- `asyncio.async()`에 관한 사용 중단 경고를 수정했습니다. [#51](https://github.com/pytest-dev/pytest-asyncio/pull/51)

## 0.5.0 (2016-09-07)

- 변경 이력을 도입했습니다. [#31](https://github.com/pytest-dev/pytest-asyncio/issues/31)
- `event_loop` 픽스처가 다시 자신을 닫는 책임을 집니다. 이로써 픽스처를 올바르게 재정의하기는 조금 더 어려워지지만, 다른 픽스처가 이 픽스처에 올바르게 의존할 수 있습니다. [#30](https://github.com/pytest-dev/pytest-asyncio/issues/30)
- 특별한 pytest 훅인 `pytest_fixture_setup`을 감싸서 이벤트 루프 정책을 처리합니다. 이렇게 하면 `event_loop` 픽스처에 의존하는 픽스처가 실행되기 전에 정책을 설정할 수 있어, 그 픽스처들이 `forbid_global_loop` 매개변수를 활용할 수 있습니다. 그 결과 이제 pytest 3.0에 의존합니다. [#29](https://github.com/pytest-dev/pytest-asyncio/issues/29)

## 0.4.1 (2016-06-01)

- 플러그인에서 예외가 전파되지 못하게 하던 버그를 수정합니다. [#25](https://github.com/pytest-dev/pytest-asyncio/issues/25)

## 0.4.0 (2016-05-30)

- 픽스처에서 직접 닫는 대신 플러그인에서 닫도록 하여 `event_loop` 픽스처를 더 쉽게 재정의할 수 있게 합니다. [#21](https://github.com/pytest-dev/pytest-asyncio/pull/21)
- `forbid_global_loop` 매개변수를 도입합니다. [#21](https://github.com/pytest-dev/pytest-asyncio/pull/21)

## 0.3.0 (2015-12-19)

- Python 3.5 `async`/`await` 구문 지원. [#17](https://github.com/pytest-dev/pytest-asyncio/pull/17)

## 0.2.0 (2015-08-01)

- `unused_tcp_port_factory` 픽스처. [#10](https://github.com/pytest-dev/pytest-asyncio/issues/10)

## 0.1.1 (2015-04-23)

최초 릴리스.
