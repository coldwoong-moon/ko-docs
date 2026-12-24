<!-- 원문: https://pip.pypa.io/en/stable/development/architecture/command-line-interface.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 명령줄 인터페이스

`pip._internal.cli` 패키지는 pip의 명령줄 인터페이스를 처리하고 제공하는 일을 담당합니다. 이 패키지가 처리하는 것은 다음과 같습니다.

- CLI 옵션 정의와 파싱
- 자동 완성
- 여러 명령으로의 디스패치
- 진행 표시줄과 스피너 같은 유틸리티

참고

이 문서 절은 현재 작성 중입니다. pip 개발자들은 이 문서를 완성하는 데 도움을 주시는 것을 환영합니다. 돕고 싶다면 [추적 이슈](https://github.com/pypa/pip/issues/6831)에 알려 주세요.

## 개요

`ConfigOptionParser` 인스턴스가 최상위 인수를 파싱하는 “주 파서”로 사용됩니다.

그다음 `Command`가 다른 `ConfigOptionParser` 인스턴스를 사용해 명령별 인수를 파싱합니다.

### 명령 구조

이 절에서는 모든 명령의 클래스가 상속하는 클래스 계층을 보여 줍니다.

[base_command.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/base_command.py)는 기본 `Command` 클래스를 정의하며, 다른 모든 명령은 이 클래스를 직접 또는 간접적으로 상속합니다(이 절 끝의 *명령 트리* 참고).

이 클래스는 `ConfigOptionParser`([구성과 CLI의 “혼합”](#id2) 참고)를 사용해 일반 옵션을 추가하고 *cmd_opts* 그룹을 인스턴스화합니다. 필요한 경우 다른 모든 개별 옵션은 각 명령의 클래스에서 이 그룹에 추가됩니다. `pip install` 명령의 `--dry-run`처럼 개별 옵션을 정의하는 명령은 옵션을 *cmd_opts*에 추가해야 합니다. 이는 *add_options* 메서드가 하는 일이며, 이 메서드는 `Command`를 초기화할 때 자동으로 호출됩니다.

기본 `Command`에는 다음 메서드가 있습니다.

**class Command**
  **main()**
    클래스의 주 메서드로, 항상 호출됩니다(main.py의 [main](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/main.py#L46)에서 볼 수 있습니다). 클래스의 개별 `run` 메서드를 호출하고 발생할 수 있는 오류를 처리합니다.

  **run()**
    명령의 실제 동작을 정의하는 추상 메서드입니다.

  **add_options()**
    클래스에 추가 옵션을 넣기 위한 선택적 메서드로, `Command`를 초기화할 때 호출됩니다.

일부 명령은 더 특화된 동작을 합니다(예: `pip index`). 이런 명령은 대신 `IndexGroupCommand`를 상속하며, 이 클래스는 해당 요청에 쓸 pip 세션을 만들기 위해 `Command`와 `SessionCommandMixin`을 상속합니다.

마지막으로 `IndexGroupCommand`를 상속하는 `RequirementCommand`는 `pip install`처럼 어떤 형태로든 요구 사항을 사용하는 명령의 기본 클래스입니다.

앞의 클래스 외에 마지막으로 언급해야 할 믹스인 클래스는 `Command`와 `SessionCommandMixin`이 모두 상속하는 `CommandContextMixIn`이며, 명령의 컨텍스트를 담당합니다.

다음 명령 트리에서는 여러 pip 명령에 정의된 계층을 볼 수 있습니다. 각 명령은 자신이 상속하는 기본 클래스 아래에 정의되어 있습니다.

`Command`

├─ `cache`, `check`, `completion`, `configuration`, `debug`, `freeze`, `hash`, `help`, `inspect`, `show`, `search`, `uninstall`

└─ `IndexGroupCommand`

├─ `index`, `list`

└─ `RequirementCommand`

└─ `wheel`, `download`, `install`

### 옵션 정의

공유 옵션 모음은 [cmdoptions.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/cmdoptions.py) 모듈에 정의되어 있습니다. 명령의 도움말이나 `pip index`의 도움말 메시지를 호출할 때 보이는 *일반 옵션*과 *패키지 인덱스 옵션* 그룹도 각각 여기에 정의되어 있습니다. 모든 옵션은 호출하면 [optparse.Option](https://docs.python.org/3/library/optparse.html#optparse.Option) 인스턴스를 반환하는 함수로 정의됩니다. 반면 `pip config`의 *구성 옵션* 같은 특정 옵션 그룹은 각 명령 파일에 정의됩니다(예: [configuration.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/commands/configuration.py) 참고).

### 인수 파싱

애플리케이션의 주 진입점은 [main.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/main.py) 모듈의 `main` 함수에 정의되어 있습니다. 이 함수는 [자동 완성](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/autocompletion.py)을 처리하고, `parse_command` 함수를 호출하며, `create_command`를 통해 하위 프로그램을 만들고 실행합니다. 이렇게 만든 하위 프로그램에서 `main` 메서드가 호출됩니다.

`parse_command`는 [main_parser.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/main_parser.py) 모듈에 정의되어 있으며, 이 모듈은 다음 두 함수를 정의합니다.

**parse_command()**
  `pip` 프로그램의 초기 파싱을 담당하는 함수입니다. 주 파서를 만들어(다음 함수 `create_main_parser` 참고) 일반 옵션과 나머지 인수를 추출합니다. 예를 들어 `pip --timeout=5 install --user INITools`를 실행하면 일반 옵션 `['--timeout=5']`와 나머지 `['install', '--user', 'INITools']`로 나뉩니다.

  이 단계에서 프로그램은 `--python`, `--version`, `pip` 또는 `pip help` 옵션을 처리합니다. 앞의 옵션이 하나도 없으면 명령 이름과 인수를 추출하려고 시도합니다.

**create_main_parser()**
  주 파서를 만듭니다(프로그램 설명을 보려면 콘솔에 `pip`을 입력하세요). 내부 파서([ConfigOptionParser](#id2))는 이 시점에 일반 옵션 그룹과 `cmdoptions.py`에서 온 명령 목록을 추가합니다.

초기 파싱이 끝나면 `create_command`가 [commands_dict](https://github.com/pypa/pip/blob/main/src/pip/_internal/commands/__init__.py) 변수에 저장된 정보를 사용해 알맞은 명령을 만들고 그 `main` 메서드를 호출합니다([명령 구조](https://pip.pypa.io/en/stable/development/architecture/command-line-interface/Commandstructure.html) 참고).

두 번째 인수 파싱은 각 명령에서(기본 `Command` 클래스에 정의됨) 다시 `ConfigOptionParser`를 사용해 이루어집니다.

### 인수 접근

모든 옵션과 인수에 접근하기 위해 `Command.run()`은 옵션을 [optparse.Values](https://docs.python.org/3/library/optparse.html#optparse.Values)로, 인수를 문자열 목록으로 받습니다(`Command.main()`에서 파싱됨). 특정 명령에 대해 `parse_args`가 호출된 뒤 이 변수들을 전달하는 일은 기본 `Command` 클래스의 내부 메서드가 담당합니다.

### 구성과 CLI의 “혼합”

기본 `Command`는 (부모 클래스 [optparse.OptionParser](https://docs.python.org/3/library/optparse.html#optparse.OptionParser)를 통해) 파싱 과정을 담당하는 [ConfigOptionParser](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/parser.py) 클래스를 인스턴스화합니다. 주로 추가된 것은 다음 함수입니다.

**class ConfigOptionParser(*OptionParser*)**
  **get_default_values()**
    옵션 파서를 인스턴스화한 뒤에 기본값을 갱신할 수 있도록 원래 메서드를 재정의합니다.

`Configuration` 클래스(자세한 정보는 [구성](../../topics/configuration.md#configuration)에서 볼 수 있음)를 사용해 기본 옵션과 인수를 재정의하여 환경 변수와 구성 파일의 설정을 포함할 수 있게 합니다.

### 진행 표시줄과 스피너

`cli` 하위 패키지에는 프로그램의 상태를 보여 주는 모듈이 두 개 더 있습니다.

- [progress_bars.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/progress_bars.py)

  이 모듈에는 다음 함수가 들어 있습니다.

  **get_download_progress_renderer()**
    [rich](https://rich.readthedocs.io/en/stable/reference/progress.html#module-rich.progress) 기능을 사용해 다운로드 진행 상황을 렌더링합니다.

  이 함수([download.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/network/download.py)의 `Downloader` 클래스 안에서 사용됨)를 사용하면 *큰* 패키지에 `pip install`을 실행할 때 다운로드 과정을 지켜볼 수 있습니다.
- [spinner.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/cli/spinners.py)

  이 모듈의 주 함수는 다음과 같습니다.

  **open_spinner()**
    알맞은 유형의 스피너를 산출하며, 이 스피너는 [subprocess.py](https://github.com/pypa/pip/blob/main/src/pip/_internal/utils/subprocess.py) 모듈의 `call_subprocess` 함수에서 사용되어 사용자가 실행 중인 프로그램이 있음을 알 수 있게 합니다.
- TODO: 특이점 / 표준 관행 / 전반적인 아이디어. (옵션 정의에서 리스트 피하기, 특수 처리되는 옵션 값 유형, )

## 향후 리팩터링 아이디어

- 현재의 `partial(Option, ...)` 형태를 대체하여 옵션 정의를 더 선언적이고 일관되며 정적인 데이터 구조로 바꾸기
- 진행 표시줄과 스피너를 `cli.ui` 하위 패키지로 옮기기
- 모든 `Command` 클래스를 `cli.commands` 하위 패키지로 옮기기(기본 클래스 포함)
