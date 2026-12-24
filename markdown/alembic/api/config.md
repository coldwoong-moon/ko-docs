<!-- 원문: https://alembic.sqlalchemy.org/en/latest/api/config.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 설정

참고

이 절에서는 내부 설정 구성 요소와 관련된 **Alembic의 내부 API**를 설명합니다. 이 절은 Alembic의 기능을 확장하려는 개발자에게만 유용합니다. Alembic 환경 설정에 관한 문서는 [튜토리얼](../tutorial.md)을 참고하세요.

[`Config`](#alembic.config.Config "alembic.config.Config") 객체는 Alembic 환경에 전달되는 설정을 나타냅니다. API 사용 관점에서 다음 사용 사례에 필요합니다.

- 마이그레이션 환경의 실제 스크립트 파일을 다룰 수 있게 해 주는 [`ScriptDirectory`](script.md#alembic.script.ScriptDirectory "alembic.script.ScriptDirectory")를 만들 때
- 마이그레이션 환경 안의 `env.py` 모듈을 실제로 실행할 수 있게 해 주는 [`EnvironmentContext`](runtime.md#alembic.runtime.environment.EnvironmentContext "alembic.runtime.environment.EnvironmentContext")를 만들 때
- [명령](commands.md#alembic-command-toplevel) 모듈의 명령을 프로그래밍 방식으로 실행할 때

다음 경우에는 [`Config`](#alembic.config.Config "alembic.config.Config")가 필요하지 *않습니다*.

- [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")를 직접 인스턴스화할 때 - 이 객체에는 SQLAlchemy 연결이나 방언 이름만 필요합니다.
- [`Operations`](../ops.md#alembic.operations.Operations "alembic.operations.Operations") 객체를 인스턴스화할 때 - 이 객체에는 [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")만 필요합니다.

***class* alembic.config.CommandFunction(args*, *kwargs*)**
  CLI에 alembic 명령으로 등록할 수 있는 함수입니다. 이름이 있는 함수여야 하며 첫 번째 인수로 [`Config`](#alembic.config.Config "alembic.config.Config") 객체를 받아야 합니다.

  버전 1.15.3에 추가.

***class* alembic.config.CommandLine(*prog: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*)**
  Alembic에 명령줄 인터페이스를 제공합니다.

  **main(*argv: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    제공된 인수로 명령줄을 실행합니다.

  **register_command(*fn: [CommandFunction](#alembic.config.CommandFunction "alembic.config.CommandFunction")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    함수를 CLI 하위 명령으로 등록합니다. 하위 명령 이름은 함수 이름과 같고, 인수는 시그니처에서 추출하며, 도움말 텍스트는 독스트링에서 읽습니다.

    버전 1.15.3에 추가.

    더 보기

    [CommandLine을 사용자 지정 명령으로 확장하기](../cookbook.md#custom-commandline)

***class* alembic.config.Config(*file_: str | ~os.PathLike[str] | None = None*, *toml_file: str | ~os.PathLike[str] | None = None*, *ini_section: str = 'alembic'*, *output_buffer: ~typing.TextIO | None = None*, *stdout: ~typing.TextIO = <_io.TextIOWrapper name='<stdout>' mode='w' encoding='utf-8'>*, *cmd_opts: ~argparse.Namespace | None = None*, *config_args: ~collections.abc.Mapping[str*, *~typing.Any] = {}*, *attributes: dict[str*, *~typing.Any] | None = None*)**
  Alembic 설정을 나타냅니다.

  `env.py` 스크립트 안에서는 [`EnvironmentContext.config`](runtime.md#alembic.runtime.environment.EnvironmentContext.config "alembic.runtime.environment.EnvironmentContext.config") 어트리뷰트로 사용할 수 있으며, 이는 `alembic.context`에서 사용할 수 있습니다:

  ```python
  from alembic import context

  some_param = context.config.get_main_option("my option")
  ```

  Alembic을 프로그래밍 방식으로 호출할 때는 .ini 파일의 이름을 생성자에 전달하여 새 [`Config`](#alembic.config.Config "alembic.config.Config")를 만들 수 있습니다:

  ```python
  from alembic.config import Config
  alembic_cfg = Config("/path/to/yourapp/alembic.ini")
  ```

  [`Config`](#alembic.config.Config "alembic.config.Config") 객체가 있으면 [`alembic.command`](commands.md#module-alembic.command "alembic.command")의 지시자를 사용하여 Alembic 명령을 프로그래밍 방식으로 실행할 수 있습니다.

  [`Config`](#alembic.config.Config "alembic.config.Config") 객체는 파일 이름 없이도 생성할 수 있습니다. 값은 프로그래밍 방식으로 설정할 수 있으며, 필요에 따라 새 섹션이 만들어집니다:

  ```python
  from alembic.config import Config
  alembic_cfg = Config()
  alembic_cfg.set_main_option("script_location", "myapp:migrations")
  alembic_cfg.set_main_option("sqlalchemy.url", "postgresql://foo/bar")
  alembic_cfg.set_section_option("mysection", "foo", "bar")
  ```

  경고

  프로그래밍 방식 설정을 사용할 때는 사용하는 `env.py` 파일이 대상 설정과 호환되는지 확인하세요. 프로그래밍 방식 설정에 실제로 로깅 지시자가 포함되어 있지 않다면 Python `logging.fileConfig()` 호출을 생략하는 것도 여기에 포함됩니다.

  연결이나 엔진처럼 문자열이 아닌 값을 환경에 전달하려면 [`Config.attributes`](#alembic.config.Config.attributes "alembic.config.Config.attributes") 딕셔너리를 사용하세요:

  ```python
  with engine.begin() as connection:
      alembic_cfg.attributes['connection'] = connection
      command.upgrade(alembic_cfg, "head")
  ```

  **매개변수:**
    - **file_** – `alembic.ini`를 사용할 경우 열 .ini 파일의 이름입니다. 파일 이름이나 파일의 전체 경로로 `alembic.ini` 파일을 가리켜야 합니다. 이 파일 이름을 전달한다면 **ConfigParser 형식의 ini 파일**만 가리켜야 합니다.
    - **toml_file** –

      `pyproject.toml` 파일을 사용할 경우 열 pyproject.toml 파일의 이름입니다. 파일 이름이나 파일의 전체 경로로 `pyproject.toml` 파일을 가리켜야 합니다. 이 파일은 toml 형식이어야 합니다. [`Config.file_`](#alembic.config.Config.params.file_ "alembic.config.Config")과 [`Config.toml_file`](#alembic.config.Config.params.toml_file "alembic.config.Config")은 동시에 전달하거나 하나만 전달할 수 있습니다.

      버전 1.16.0에 추가.
    - **ini_section** – .ini 파일 안의 기본 Alembic 섹션 이름입니다
    - **output_buffer** – [`MigrationContext`](runtime.md#alembic.runtime.migration.MigrationContext "alembic.runtime.migration.MigrationContext")에 전달될 파일과 비슷한 입력 버퍼로, 선택 사항입니다. Alembic을 프로그래밍 방식으로 사용할 때 “오프라인 생성”의 출력을 리디렉션하는 데 사용합니다.
    - **stdout** – 명령의 “print” 출력을 보낼 버퍼입니다. 기본값은 `sys.stdout`입니다.
    - **config_args** – alembic 설정 파일과 pyproject.toml 파일(어느 것을 사용하는지 또는 둘 다 사용하는지에 따라)에서 치환에 사용할 키와 값의 딕셔너리입니다. 주어진 딕셔너리는 두 개의 새로운 독립적인 딕셔너리로 **복사되어** `.config_args`와 `.toml_args` 어트리뷰트 아래 로컬로 저장됩니다. 두 딕셔너리 모두 해당하는 .ini 파일이나 .toml 파일의 위치를 가리키는 치환 변수 `%(here)s`로도 채워집니다.
    - **attributes** –

      임의의 Python 키/값의 딕셔너리로, 선택 사항입니다. [`Config.attributes`](#alembic.config.Config.attributes "alembic.config.Config.attributes") 딕셔너리에 채워집니다.

      더 보기

      [하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기](../cookbook.md#connection-sharing)

  새 [`Config`](#alembic.config.Config "alembic.config.Config")를 생성합니다

  **attributes**
    추가 상태를 저장하기 위한 Python 딕셔너리입니다.

    문자열뿐 아니라 엔진, 연결, 스키마 객체나 그 밖의 무엇이든 담을 수 있는 유틸리티 딕셔너리입니다. [`alembic.command`](commands.md#module-alembic.command "alembic.command")의 명령을 프로그래밍 방식으로 호출할 때 [`sqlalchemy.engine.base.Connection`](https://docs.sqlalchemy.org/en/21/core/connections/#sqlalchemy.engine.Connection "(SQLAlchemy v2.1에서)")을 전달하는 것처럼, env.py 스크립트로 객체를 전달하는 데 사용하세요.

    더 보기

    [하나 이상의 프로그래밍 방식 마이그레이션 명령에서 연결 공유하기](../cookbook.md#connection-sharing)

    [`Config.attributes`](#alembic.config.Config.params.attributes "alembic.config.Config")

  **cmd_opts*: [Namespace](../../python/library/argparse.md#argparse.Namespace "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    `alembic` 스크립트에 전달된 명령줄 옵션입니다.

    `env.py` 스크립트 안에서는 [`EnvironmentContext.config`](runtime.md#alembic.runtime.environment.EnvironmentContext.config "alembic.runtime.environment.EnvironmentContext.config") 어트리뷰트를 통해 접근할 수 있습니다.

    더 보기

    [`EnvironmentContext.get_x_argument()`](runtime.md#alembic.runtime.environment.EnvironmentContext.get_x_argument "alembic.runtime.environment.EnvironmentContext.get_x_argument")

  **config_file_name*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    사용 중인 .ini 파일의 파일 시스템 경로입니다.

  **config_ini_section*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")* *= None***
    기본 설정을 읽을 설정 파일 섹션의 이름입니다. 기본값은 `alembic`, 즉 .ini 파일의 `[alembic]` 섹션입니다. 이 값은 Alembic 실행기의 `-n/--name` 옵션으로 수정합니다.

  **file_config**
    내부의 `ConfigParser` 객체를 반환합니다.

    여기서 .ini 파일에 직접 접근할 수 있지만, [`Config.get_section()`](#alembic.config.Config.get_section "alembic.config.Config.get_section")과 [`Config.get_main_option()`](#alembic.config.Config.get_main_option "alembic.config.Config.get_main_option") 메서드가 아마 더 간단한 인터페이스를 제공할 것입니다.

  **get_alembic_option(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

  **get_alembic_option(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    configparser로 파싱한 .ini 파일(예: `alembic.ini`)이나 toml로 파싱한 `pyproject.toml` 파일의 “[alembic]” 또는 “[tool.alembic]” 섹션에서 옵션을 반환합니다.

    반환되는 값은 None, 문자열, 문자열의 리스트 또는 문자열의 딕셔너리여야 합니다. 각 유형의 문자열 값 안에서 `%(here)s` 토큰은 `pyproject.toml` 파일의 절대 경로로 치환되며, [`Config.config_args`](#alembic.config.Config.params.config_args "alembic.config.Config") 딕셔너리에서 추출한 다른 토큰도 마찬가지입니다.

    검색은 항상 toml 네임스페이스를 검색하기 전에 configparser 네임스페이스를 우선합니다.

    다른 기본 섹션 이름을 지정하기 위해 `-n/--name` 플래그를 사용하여 Alembic을 실행했다면, 이는 configparser로 파싱한 .ini 파일에 대해서**만** 고려됩니다. toml의 섹션 이름은 항상 `[tool.alembic]`입니다.

    버전 1.16.0에 추가.

  **get_main_option(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**

  **get_main_option(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    .ini 파일의 ‘main’ 섹션에서 옵션을 반환합니다.

    다른 섹션을 지정하기 위해 `-n/--name` 플래그를 사용하지 않았다면 기본적으로 `[alembic]` 섹션의 키입니다.

    pyproject.toml 파일에서는 읽지 **않습니다**.

    더 보기

    [`Config.get_alembic_option()`](#alembic.config.Config.get_alembic_option "alembic.config.Config.get_alembic_option") - pyproject 지원을 포함합니다

  **get_section(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**

  **get_section(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**

  **get_section(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]*) → [dict](../../python/builtins/stdtypes.md#dict "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [Mapping](../../python/library/collections.abc.md#collections.abc.Mapping "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)"), [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")]**
    주어진 .ini 파일 섹션의 모든 설정 옵션을 딕셔너리로 반환합니다.

    주어진 섹션이 존재하지 않으면 `default`의 값을 반환하며, 이는 딕셔너리나 다른 매핑이어야 합니다.

  **get_section_option(*section: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *default: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*) → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    .ini 파일의 주어진 섹션에서 옵션을 반환합니다.

  **get_template_directory() → [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")**
    Alembic 설정 템플릿이 있는 디렉터리를 반환합니다.

    이 메서드는 alembic의 `init`과 `list_templates` 명령에서 사용합니다.

  **messaging_opts**
    메시지 옵션입니다.

  **print_stdout(*text: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, arg: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    메시지를 표준 출력으로 렌더링합니다.

    추가 인수와 함께 [`Config.print_stdout()`](#alembic.config.Config.print_stdout "alembic.config.Config.print_stdout")을 호출하면 그 인수를 제공된 텍스트에 맞춰 형식화하고, 그렇지 않으면 제공된 텍스트를 그대로 출력합니다.

    `quiet` 메시지 옵션이 활성화되어 있으면 아무 일도 하지 않습니다.

    e.g.:

    ```python
    >>> config.print_stdout('Some text %s', 'arg')
    Some Text arg
    ```

  **set_main_option(*name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *value: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    ‘main’ 섹션 안의 옵션을 프로그래밍 방식으로 설정합니다.

    .ini 파일에 있던 값을 재정의합니다.

    **매개변수:**
      - **name** – 값의 이름입니다
      - **value** – 값입니다. 이 값은 pyformat을 사용한 변수 보간(예: `%(some_value)s`)을 지원하는 `ConfigParser.set`에 전달됩니다. 따라서 보간 기호의 일부가 아닌 퍼센트 기호는 `%%`처럼 이스케이프해야 합니다. 주어진 값은 보간 형식을 사용하여 파일에 이미 있는 다른 값을 참조할 수 있습니다.

  **set_section_option(*section: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *name: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*, *value: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
    주어진 섹션 안의 옵션을 프로그래밍 방식으로 설정합니다.

    섹션이 아직 없으면 만듭니다. 여기의 값은 .ini 파일에 있던 값을 재정의합니다.

    pyproject.toml 파일에서는 읽지 **않습니다**.

    더 보기

    [`Config.get_alembic_option()`](#alembic.config.Config.get_alembic_option "alembic.config.Config.get_alembic_option") - pyproject 지원을 포함합니다

    **매개변수:**
      - **section** – 섹션의 이름입니다
      - **name** – 값의 이름입니다
      - **value** – 값입니다. 이 값은 pyformat을 사용한 변수 보간(예: `%(some_value)s`)을 지원하는 `ConfigParser.set`에 전달됩니다. 따라서 보간 기호의 일부가 아닌 퍼센트 기호는 `%%`처럼 이스케이프해야 합니다. 주어진 값은 보간 형식을 사용하여 파일에 이미 있는 다른 값을 참조할 수 있습니다.

  **toml_alembic_config**
    pyproject.toml의 [tool.alembic] 섹션을 딕셔너리로 반환합니다

  **toml_file_name*: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)")* *= None***
    사용 중인 pyproject.toml 파일의 파일 시스템 경로입니다.

    버전 1.16.0에 추가.

***class* alembic.config.MessagingOptions**

**alembic.config.main(*argv: [Sequence](../../python/library/collections.abc.md#collections.abc.Sequence "(Python v3.15에서)")[[str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)")] | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *prog: [str](../../python/builtins/stdtypes.md#str "(Python v3.15에서)") | [None](../../python/builtins/constants.md#None "(Python v3.15에서)") = None*, *kwargs: [Any](../../python/library/typing.md#typing.Any "(Python v3.15에서)")*) → [None](../../python/builtins/constants.md#None "(Python v3.15에서)")**
  Alembic의 콘솔 실행 함수입니다.
