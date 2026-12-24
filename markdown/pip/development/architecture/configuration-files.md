<!-- 원문: https://pip.pypa.io/en/stable/development/architecture/configuration-files.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 구성 파일 처리

`pip._internal.configuration` 모듈은 pip가 사용하는 구성 파일의 처리(예: 값을 불러오고 저장하기)를 담당합니다. 이 모듈의 기능은 대부분 모듈의 `Configuration` 클래스를 통해 공개되고 조율됩니다.

참고

이 문서 절은 현재 작성 중입니다. pip 개발자들은 이 문서를 완성하는 데 도움을 주시는 것을 환영합니다. 돕고 싶다면 [추적 이슈](https://github.com/pypa/pip/issues/6831)에 알려 주세요.

## 개요

pip는 `appdirs`가 결정하는, 운영 체제에 맞는 표준 위치에 구성 파일을 저장합니다. 이 파일들은 INI 형식이며 `RawConfigParser`로 처리됩니다.

pip는 다음 두 가지 작업에서 구성 파일을 사용합니다.

- 명령줄 옵션을 처리하는 동안.

  - *모든* 구성 소스에서 읽기
- `pip config` 명령의 일부로.

  - *모든* 구성 소스에서 읽기
  - 하나의 구성 파일 조작하기

두 작업 모두 `Configuration` 객체가 제공하는 기능을 활용합니다. 이 객체는 구성 파일을 처리하는 모든 로직을 캡슐화하고 이를 위한 API를 제공합니다.

이 절의 나머지 부분에서는 `Configuration` 클래스를 설명하고 향후 가능한 리팩터링 아이디어를 논의합니다.

## `Configuration` 클래스

`Configuration`은 로컬 환경의 소스, 즉 구성 파일과 환경 변수의 조합에서 구성 값을 불러옵니다.

로컬 환경에서 모든 값을 읽는 “모드”와 하나의 구성 파일을 조작하는 “모드”, 두 가지로 사용할 수 있습니다. 이 두 모드는 `load_only` 어트리뷰트로 구분하며, 이 값은 None이거나 조작할 구성 파일의 [종류](#config-kinds)를 나타냅니다.

`isolated` 어트리뷰트는 구성을 불러올 때 어떤 소스를 사용할지 결정합니다. `isolated`가 `True`이면 사용자별 구성 파일과 환경 변수를 사용하지 않습니다.

### 로컬 환경에서 읽기

`Configuration`을 사용해 로컬 환경의 모든 구성 소스를 읽고, [구성 우선순위](../../topics/configuration.md#config-precedence) 절에 설명된 우선순위 로직에 따라 값에 접근할 수 있습니다.

이 사용 사례에서는 `Configuration.load_only` 어트리뷰트가 `None`이며, 사용하는 메서드는 다음과 같습니다.

**class Configuration**
  **load()**
    환경과의 모든 상호 작용을 처리하여 모든 구성 데이터를 메모리의 객체로 불러옵니다.

  **items()**
    메모리에 불러온 정보에서 키-값 쌍을 (`dict.items()`처럼) 제공하며, 재정의 순서에 관한 모든 로직을 처리합니다.

  **get_value(*key*)**
    불러온 구성에서 주어진 키의 값을 제공합니다. 불러온 구성의 `load_only`는 None일 수도 있고 None이 아닐 수도 있습니다. `Configuration.items()`와 같은 내부 메커니즘을 사용하며, [구성 우선순위](../../topics/configuration.md#config-precedence)에 설명된 우선순위 로직을 따릅니다.

이 글을 쓰는 시점에 코드베이스에서 `Configuration`을 이런 방식으로 사용하는 부분은 다음과 같습니다. 명령줄 처리 로직의 일부로 구성 처리를 투명하게 포함하는 `ConfigOptionParser`와, CLI에서 [종류](#config-kinds)를 지정하지 않았을 때 전체 구성을 출력하는 `pip config get`입니다.

### 하나의 구성 파일 조작하기

`Configuration`을 사용해 특정 키-값 쌍을 추가, 변경, 제거하는 등 하나의 구성 파일을 조작할 수 있습니다.

이 사용 사례에서는 `load_only` 어트리뷰트가 None이 아니며, 조작할 구성 파일의 [종류](#config-kinds)를 나타냅니다. 앞 절에서 설명한 메서드 외에 사용하는 메서드는 다음과 같습니다.

**class Configuration**
  **get_file_to_edit()**
    `load_only`로 지정한 구성 파일 [종류](#config-kinds)에서 “우선순위가 가장 높은” 파일을 제공합니다. `load_only`가 None이 아니어야 합니다.

  **set_value(*key*, *value*)**
    `Configuration.get_file_to_edit()`으로 지정된 파일에서 키-값 쌍 하나를 추가하거나 변경하는 방법을 제공합니다.

  **unset_value(*key*)**
    `Configuration.get_file_to_edit()`으로 지정된 파일에서 키-값 쌍 하나를 제거하는 방법을 제공합니다.

  **save()**
    메모리의 상태를 원래 파일에 저장하여, `Configuration` 객체에 가한 모든 수정을 로컬 환경에 다시 저장합니다.

## 종류

구성의 “소스”를 나타내는 값을 제공하는 열거형입니다. 환경 변수와 여러 유형의 구성 파일(전역, 사이트별, user_specific, `PIP_CONFIG_FILE`로 지정한 것)이 포함됩니다.

## 향후 리팩터링 아이디어

- **`Configuration` 클래스를 사용 사례에 따라 더 작은 클래스 2개로 나누기**
    - `Command` 사용 사례(읽기 전용) -- `ConfigurationReader`
    - `pip config` 사용 사례(읽기 / 쓰기) -- `ConfigurationModifier`(`ConfigurationReader`를 상속)
- 불러올 때 `Configuration._dictionary`를 즉시 채우기.
