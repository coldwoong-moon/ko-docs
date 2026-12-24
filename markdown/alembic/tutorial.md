<!-- 원문: https://alembic.sqlalchemy.org/en/latest/tutorial.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 튜토리얼

Alembic은 SQLAlchemy를 기반 엔진으로 사용하여 관계형 데이터베이스의 *변경 관리* 스크립트를 생성, 관리, 실행하는 기능을 제공합니다. 이 튜토리얼에서는 이 도구의 이론과 사용법을 전반적으로 소개합니다.

시작하기 전에 Alembic이 설치되어 있는지 확인하세요. 로컬 가상 환경에 설치하는 일반적인 방법은 [설치](front.md#installation)에 설명되어 있습니다. 그 장에서 보여 주듯이 Alembic은 **대상 프로젝트와 같은 모듈/Python 경로**에 설치하는 것이 유용하며, 보통 [Python 가상 환경](https://docs.python.org/3/tutorial/venv.html)을 사용합니다. 그러면 `alembic` 명령을 실행할 때 `alembic`이 호출하는 Python 스크립트, 즉 프로젝트의 `env.py` 스크립트가 애플리케이션의 모델에 접근할 수 있습니다. 모든 경우에 꼭 필요한 것은 아니지만 대개 이 방식을 선호합니다.

아래 튜토리얼에서는 `alembic` 명령줄 유틸리티가 로컬 경로에 있으며, 호출했을 때 대상 프로젝트와 같은 Python 모듈 환경에 접근할 수 있다고 가정합니다.

## 마이그레이션 환경

Alembic 사용은 *마이그레이션 환경*을 만드는 것으로 시작합니다. 마이그레이션 환경은 특정 애플리케이션에 속하는 스크립트 디렉터리입니다. 한 번만 만들고, 그 뒤에는 애플리케이션의 소스 코드와 함께 유지 관리합니다. 환경은 Alembic의 `init` 명령으로 만들며, 그런 다음 애플리케이션의 구체적인 필요에 맞게 사용자 지정할 수 있습니다.

생성된 마이그레이션 스크립트 몇 개를 포함한 이 환경의 구조는 다음과 같습니다:

```python
yourproject/
    alembic.ini
    pyproject.toml
    alembic/
        env.py
        README
        script.py.mako
        versions/
            3512b954651e_add_account.py
            2b1ae634e5cd_add_order_id.py
            3adcc9a56557_rename_username_field.py
```

이 디렉터리에는 다음 디렉터리와 파일이 있습니다.

- `alembic.ini` - 모든 템플릿이 생성하는 Alembic의 기본 설정 파일입니다. 이 파일은 뒤의 [.ini 파일 편집하기](#tutorial-alembic-ini) 절에서 자세히 살펴봅니다.
- `pyproject.toml` - 대부분의 최신 Python 프로젝트에는 `pyproject.toml` 파일이 있습니다. Alembic은 선택적으로 프로젝트 관련 설정을 이 파일에도 저장할 수 있습니다. `pyproject.toml` 설정을 사용하려면 [설정에 pyproject.toml 사용하기](#using-pep-621) 절을 참고하세요.
- `yourproject` - 애플리케이션 소스 코드의 루트이거나 그 안의 어떤 디렉터리입니다.
- `alembic` - 이 디렉터리는 애플리케이션의 소스 트리 안에 있으며 마이그레이션 환경이 위치하는 곳입니다. 이름은 자유롭게 지을 수 있고, 여러 데이터베이스를 사용하는 프로젝트라면 둘 이상 둘 수도 있습니다.
- `env.py` - alembic 마이그레이션 도구가 호출될 때마다 실행되는 Python 스크립트입니다. 최소한 SQLAlchemy 엔진을 설정하고 생성하며, 그 엔진에서 연결과 트랜잭션을 얻은 다음, 그 연결을 데이터베이스 연결 수단으로 사용하여 마이그레이션 엔진을 호출하는 지시가 들어 있습니다.

  `env.py` 스크립트는 생성된 환경의 일부이므로 마이그레이션이 실행되는 방식을 완전히 사용자 지정할 수 있습니다. 연결 방법의 정확한 세부 사항과 마이그레이션 환경을 호출하는 방법의 세부 사항이 모두 여기에 있습니다. 여러 엔진을 대상으로 작업하거나, 사용자 지정 인수를 마이그레이션 환경에 전달하거나, 애플리케이션별 라이브러리와 모델을 로드하여 사용할 수 있도록 스크립트를 수정할 수 있습니다.

  Alembic에는 사용 사례별로 다양한 `env.py`를 갖춘 초기화 템플릿 모음이 포함되어 있습니다.
- `README` - 여러 환경 템플릿에 포함되며, 유용한 정보를 담고 있을 것입니다.
- `script.py.mako` - 새 마이그레이션 스크립트를 생성하는 데 사용하는 [Mako](http://www.makotemplates.org) 템플릿 파일입니다. 여기에 있는 내용이 `versions/` 안에 새 파일을 생성하는 데 사용됩니다. 스크립트로 작성할 수 있으므로 각 마이그레이션 파일의 구조를 제어할 수 있습니다. 각 파일에 들어갈 표준 임포트는 물론 `upgrade()`와 `downgrade()` 함수의 구조도 바꿀 수 있습니다. 예를 들어 `multidb` 환경에서는 `upgrade_engine1()`, `upgrade_engine2()` 같은 이름 규칙으로 여러 함수를 생성할 수 있습니다.
- `versions/` - 개별 버전 스크립트를 담는 디렉터리입니다. 다른 마이그레이션 도구를 사용해 본 사람이라면 이곳의 파일이 오름차순 정수를 쓰지 않고 부분 GUID 방식을 사용한다는 점을 알아차릴 것입니다. Alembic에서 버전 스크립트의 순서는 스크립트 자체에 있는 지시자를 기준으로 상대적으로 정해집니다. 이론적으로는 버전 파일을 다른 파일들 사이에 “끼워 넣는” 것도 가능하므로, 신중하게 직접 작업해야 하지만 서로 다른 브랜치의 마이그레이션 순서를 병합할 수 있습니다.

## 환경 만들기

환경이 무엇인지 기본적으로 이해했으니 `alembic init`으로 환경을 만들 수 있습니다. 다음 명령은 “generic” 템플릿을 사용하여 환경을 만듭니다:

```python
$ cd /path/to/yourproject
$ source /path/to/yourproject/.venv/bin/activate   # assuming a local virtualenv
$ alembic init alembic
```

위에서는 `init` 명령을 호출하여 `alembic`이라는 마이그레이션 디렉터리를 생성했습니다:

```python
Creating directory /path/to/yourproject/alembic...done
Creating directory /path/to/yourproject/alembic/versions...done
Generating /path/to/yourproject/alembic.ini...done
Generating /path/to/yourproject/alembic/env.py...done
Generating /path/to/yourproject/alembic/README...done
Generating /path/to/yourproject/alembic/script.py.mako...done
Please edit configuration/connection/logging settings in
'/path/to/yourproject/alembic.ini' before proceeding.
```

위의 레이아웃은 `generic`이라는 레이아웃 템플릿으로 만들어집니다. Alembic에는 다른 환경 템플릿도 포함되어 있습니다. `list_templates` 명령으로 목록을 볼 수 있습니다:

```python
$ alembic list_templates
Available templates:

generic - Generic single-database configuration.
pyproject - pep-621 compliant configuration that includes pyproject.toml
async - Generic single-database configuration with an async dbapi.
multidb - Rudimentary multi-database configuration.

Templates are used via the 'init' command, e.g.:

  alembic init --template generic ./scripts
```

버전 1.16.0에서 변경: 새로운 `pyproject` 템플릿이 추가되었습니다. 배경 설명은 [설정에 pyproject.toml 사용하기](#using-pep-621) 절을 참고하세요.

## .ini 파일 편집하기

Alembic은 현재 디렉터리에 `alembic.ini` 파일을 만들었습니다. 다른 명령을 실행하면 Alembic은 현재 디렉터리에서 이 파일을 찾습니다. 다른 위치를 지정하려면 `--config` 옵션을 사용하거나 `ALEMBIC_CONFIG` 환경 변수를 설정합니다.

팁

`generic` 설정 템플릿으로 생성한 파일에는 소스 코드 설정과 데이터베이스 설정을 위한 모든 지시자가 들어 있습니다. `pyproject` 템플릿을 사용하면 소스 코드 설정 요소는 별도의 `pyproject.toml` 파일에 들어가며, 이는 [설정에 pyproject.toml 사용하기](#using-pep-621) 절에서 설명합니다.

`generic`이 만드는 일체형 .ini 파일은 다음과 같습니다:

```python
# A generic, single database configuration.

[alembic]
# path to migration scripts.
# this is typically a path given in POSIX (e.g. forward slashes)
# format, relative to the token %(here)s which refers to the location of this
# ini file
script_location = %(here)s/alembic

# template used to generate migration file names; The default value is %%(rev)s_%%(slug)s
# Uncomment the line below if you want the files to be prepended with date and time
# file_template = %%(year)d_%%(month).2d_%%(day).2d_%%(hour).2d%%(minute).2d-%%(rev)s_%%(slug)s
# Or organize into date-based subdirectories (requires recursive_version_locations = true)
# file_template = %%(year)d/%%(month).2d/%%(day).2d_%%(hour).2d%%(minute).2d_%%(second).2d_%%(rev)s_%%(slug)s

# sys.path path, will be prepended to sys.path if present.
# defaults to the current working directory.
prepend_sys_path = .

# timezone to use when rendering the date within the migration file
# as well as the filename.
# If specified, requires the python>=3.9 or backports.zoneinfo library and tzdata library.
# Any required deps can installed by adding `alembic[tz]` to the pip requirements
# string value is passed to ZoneInfo()
# leave blank for localtime
# timezone =

# max length of characters to apply to the
# "slug" field
# truncate_slug_length = 40

# set to 'true' to run the environment during
# the 'revision' command, regardless of autogenerate
# revision_environment = false

# set to 'true' to allow .pyc and .pyo files without
# a source .py file to be detected as revisions in the
# versions/ directory
# sourceless = false

# version location specification; This defaults
# to <script_location>/versions.  When using multiple version
# directories, initial revisions must be specified with --version-path.
# the special token `%(here)s` is available which indicates the absolute path
# to this configuration file.
#
# The path separator used here should be the separator specified by "version_path_separator" below.
# version_locations = %(here)s/bar:%(here)s/bat:%(here)s/alembic/versions

# path_separator (New in Alembic 1.16.0, supersedes version_path_separator);
# This indicates what character is used to
# split lists of file paths, including version_locations and prepend_sys_path
# within configparser files such as alembic.ini.
#
# The default rendered in new alembic.ini files is "os", which uses os.pathsep
# to provide os-dependent path splitting.
#
# Note that in order to support legacy alembic.ini files, this default does NOT
# take place if path_separator is not present in alembic.ini.  If this
# option is omitted entirely, fallback logic is as follows:
#
# 1. Parsing of the version_locations option falls back to using the legacy
#    "version_path_separator" key, which if absent then falls back to the legacy
#    behavior of splitting on spaces and/or commas.
# 2. Parsing of the prepend_sys_path option falls back to the legacy
#    behavior of splitting on spaces, commas, or colons.
#
# Valid values for path_separator are:
#
# path_separator = :
# path_separator = ;
# path_separator = space
# path_separator = newline
#
# Use os.pathsep. Default configuration used for new projects.
path_separator = os

# set to 'true' to search source files recursively
# in each "version_locations" directory
# new in Alembic version 1.10
# recursive_version_locations = false

# the output encoding used when revision files
# are written from script.py.mako
# output_encoding = utf-8

# database URL.  This is consumed by the user-maintained env.py script only.
# other means of configuring database URLs may be customized within the env.py
# file.
# See notes in "escaping characters in ini files" for guidelines on
# passwords
sqlalchemy.url = driver://user:pass@localhost/dbname

# [post_write_hooks]
# This section defines scripts or Python functions that are run
# on newly generated revision scripts.  See the documentation for further
# detail and examples

# format using "black" - use the console_scripts runner,
# against the "black" entrypoint
# hooks = black
# black.type = console_scripts
# black.entrypoint = black
# black.options = -l 79 REVISION_SCRIPT_FILENAME

# lint with attempts to fix using "ruff" - use the module runner, against the "ruff" module
# hooks = ruff
# ruff.type = module
# ruff.module = ruff
# ruff.options = check --fix REVISION_SCRIPT_FILENAME

# Alternatively, use the exec runner to execute a binary found on your PATH
# hooks = ruff
# ruff.type = exec
# ruff.executable = ruff
# ruff.options = check --fix REVISION_SCRIPT_FILENAME

# Logging configuration.  This is also consumed by the user-maintained
# env.py script only.
[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARNING
handlers = console
qualname =

[logger_sqlalchemy]
level = WARNING
handlers =
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers =
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
```

Alembic은 Python의 [configparser.ConfigParser](https://docs.python.org/3/library/configparser.html#configparser.ConfigParser) 라이브러리를 사용하여 `alembic.ini` 파일을 읽습니다. `%(here)s` 변수는 `alembic.ini` 파일 자체의 절대 경로로 채워지는 치환 변수로 제공됩니다. 이를 사용하면 설정 파일의 위치를 기준으로 디렉터리와 파일의 올바른 경로명을 만들 수 있습니다.

팁

`alembic.ini` 설정 변수에서 `%(here)s` 같은 보간 토큰의 일부가 아닌 퍼센트 기호는 그 자체를 이스케이프해야 합니다. SQLAlchemy 데이터베이스 URL이 자체 URL 이스케이프를 위해 사용하는 퍼센트 기호도 마찬가지입니다. 자세한 내용은 [ini 파일의 문자 이스케이프](#escaping-percent-signs) 절을 참고하세요.

이 파일에는 다음과 같은 기능이 있습니다.

- `[alembic]` - Alembic이 설정을 결정하기 위해 읽는 섹션입니다. Alembic의 핵심 구현은 이 파일의 다른 영역을 직접 읽지 않습니다. 단, 최종 사용자가 사용자 지정할 수 있는 `env.py` 파일에서 추가 지시자를 읽을 수는 있습니다(아래 참고 사항 참조). “alembic”이라는 이름은 (`pyproject.toml`이 아닌 configparser 설정에서만) `--name` 명령줄 플래그로 바꿀 수 있습니다. 기본 예는 [하나의 .ini 파일에서 여러 Alembic 환경 실행하기](cookbook.md#multiple-environments)를 참고하세요.

  참고

  Alembic의 환경 템플릿에 포함된 기본 `env.py` 파일은 로깅 섹션인 `[logging]`, `[handlers]` 등도 읽습니다. 사용하는 설정 파일에 로깅 지시자가 없으면, 생성된 `env.py` 파일에서 `fileConfig()` 지시자를 제거하여 로깅을 설정하려고 시도하지 않게 하세요.
- `script_location` - Alembic 환경의 위치입니다. 보통 설정 파일 자체가 있는 위치를 나타내는 `%(here)s` 토큰을 기준으로 한 파일 시스템 위치로 지정합니다. 일반적인 상대 경로로 지정할 수도 있는데, 이때는 현재 디렉터리를 기준으로 해석합니다. 절대 경로도 사용할 수 있습니다.

  모든 경우에 Alembic이 반드시 요구하는 유일한 키입니다. `alembic init alembic` 명령으로 .ini 파일을 생성하면 디렉터리 이름 `alembic`이 자동으로 여기에 들어갑니다. `%(here)s/alembic`처럼 특수 변수 `%(here)s`도 사용할 수 있습니다.

  자신을 .egg 파일로 패키징하는 애플리케이션을 지원하기 위해, 이 값을 [패키지 리소스](https://setuptools.readthedocs.io/en/latest/pkg_resources.html)로 지정할 수도 있습니다. 이 경우 `resource_filename()`으로 파일을 찾습니다(0.2.2에서 새로 추가). 쌍점이 들어 있는 절대 경로가 아닌 URI는 모두 단순한 파일 이름이 아니라 리소스 이름으로 해석됩니다.
- `file_template` - 새 마이그레이션 파일을 생성할 때 사용하는 이름 규칙입니다. 마이그레이션 파일 앞에 날짜와 시간을 붙여 시간순으로 나열되게 하려면 제시된 값의 주석을 해제하세요. 기본값은 `%%(rev)s_%%(slug)s`입니다. 사용할 수 있는 토큰은 다음과 같습니다.

  > - `%%(rev)s` - 리비전 id
  > - `%%(slug)s` - 리비전 메시지에서 만든 잘린 문자열
  > - `%%(epoch)s` - 생성 날짜를 기준으로 한 epoch 타임스탬프입니다. Python의 `datetime.timestamp()` 메서드를 사용하여 epoch 값을 만듭니다.
  > - `%%(year)d`, `%%(month).2d`, `%%(day).2d`, `%%(hour).2d`, `%%(minute).2d`, `%%(second).2d` - 생성 날짜의 구성 요소입니다. `timezone` 설정 옵션을 함께 사용하지 않는 한 기본적으로 `datetime.datetime.now()`를 사용합니다.

  `file_template`에는 디렉터리 구분자를 넣어 마이그레이션 파일을 하위 디렉터리로 정리할 수도 있습니다. `file_template`에서 디렉터리 경로를 사용할 때는 `recursive_version_locations`를 `true`로 설정해야 합니다. 예를 들면 다음과 같습니다:

  ```python
  file_template = %%(year)d/%%(month).2d/%%(day).2d_%%(hour).2d%%(minute).2d_%%(second).2d_%%(rev)s_%%(slug)s
  recursive_version_locations = true
  ```

  이렇게 하면 마이그레이션 파일이 `versions/2024/12/26_143022_abc123_add_user_table.py` 같은 구조로 날짜별로 정리되어 생성됩니다.

  버전 1.18.0에 추가: `file_template`에서 디렉터리 경로를 지원합니다.
- `timezone` - 마이그레이션 파일의 주석과 파일 이름에 렌더링되는 타임스탬프에 적용할 선택적 시간대 이름(예: `UTC`, `EST5EDT` 등)입니다. 이 옵션을 사용하려면 Python>=3.9이거나 `backports.zoneinfo` 라이브러리와 `tzdata` 라이브러리를 설치해야 합니다. `timezone`을 지정하면 생성 날짜 객체는 더 이상 `datetime.datetime.now()`에서 얻지 않고 다음과 같이 생성됩니다:

  ```python
  datetime.datetime.utcnow().replace(
    tzinfo=datetime.timezone.utc
  ).astimezone(ZoneInfo(<timezone>))
  ```

  버전 1.13.0에서 변경: 이제 마이그레이션에서 시간대를 렌더링할 때 Python 표준 라이브러리의 `zoneinfo`를 사용합니다. 이전에는 `python-dateutil`을 사용했습니다.
- `truncate_slug_length` - 기본값은 40이며, “slug” 필드에 포함할 최대 문자 수입니다.
- `sqlalchemy.url` - SQLAlchemy를 통해 데이터베이스에 연결하는 URL입니다. 이 설정값은 `env.py` 파일이 호출할 때만 사용됩니다. “generic” 템플릿에서는 `run_migrations_offline()` 함수의 `config.get_main_option("sqlalchemy.url")` 호출과 `run_migrations_online()` 함수의 `engine_from_config(prefix="sqlalchemy.")` 호출에서 이 키를 참조합니다. SQLAlchemy URL을 환경 변수나 전역 레지스트리 같은 다른 출처에서 가져와야 하거나 마이그레이션 환경이 여러 데이터베이스 URL을 사용한다면, 개발자는 데이터베이스 URL을 얻기에 적합한 방법을 사용하도록 `env.py` 파일을 수정하는 것이 좋습니다.
- `revision_environment` - 값을 ‘true’로 설정하면 새 리비전 파일을 생성할 때와 `alembic history` 명령을 실행할 때 마이그레이션 환경 스크립트 `env.py`를 무조건 실행하도록 지정하는 플래그입니다.
- `sourceless` - ‘true’로 설정하면 versions 디렉터리에 .pyc나 .pyo 파일로만 존재하는 리비전 파일을 버전으로 사용하여, “소스 없는” 버전 폴더를 사용할 수 있게 합니다. 기본값인 ‘false’로 두면 .py 파일만 버전 파일로 사용합니다.
- `version_locations` - 리비전이 여러 디렉터리에 동시에 존재할 수 있도록 하는 선택적 리비전 파일 위치 목록입니다. 예는 [여러 Base 다루기](branches.md#multiple-bases)를 참고하세요.
- `path_separator` - `version_locations`와 `prepend_sys_path` 경로 목록의 구분 문자입니다. configparser 설정에만 적용되며 `pyproject.toml` 설정을 사용하면 필요하지 않습니다. 예는 [여러 Base 다루기](branches.md#multiple-bases)를 참고하세요.
- `recursive_version_locations` - ‘true’로 설정하면 각 “version_locations” 디렉터리에서 리비전 파일을 재귀적으로 검색합니다.

  버전 1.10에 추가.
- `output_encoding` - Alembic이 `script.py.mako` 파일로 새 마이그레이션 파일을 쓸 때 사용할 인코딩입니다. 기본값은 `'utf-8'`입니다.
- `[loggers]`, `[handlers]`, `[formatters]`, `[logger_*]`, `[handler_*]`, `[formatter_*]` - 이 섹션은 모두 Python 표준 로깅 설정의 일부이며, 동작 방식은 [Configuration File Format](http://docs.python.org/library/logging.config.html#configuration-file-format)에 문서화되어 있습니다. 데이터베이스 연결과 마찬가지로 이 지시자는 `env.py` 스크립트에 있는 `logging.config.fileConfig()` 호출의 결과로 직접 사용되며, 이 호출은 자유롭게 수정할 수 있습니다.

단일 데이터베이스와 generic 설정으로 시작할 때는 SQLAlchemy URL만 설정하면 됩니다:

```python
sqlalchemy.url = postgresql://scott:tiger@localhost/test
```

### ini 파일의 문자 이스케이프

앞에서 언급했듯이 Alembic의 .ini 파일 형식은 Python [ConfigParser](https://docs.python.org/3/library/configparser.html#configparser.ConfigParser)를 사용하여 파일을 파싱합니다. 이 작업에서는 `ConfigParser`의 [보간 기능이 활성화되어 있어](https://docs.python.org/3/library/configparser.html#interpolation-of-values) `%(here)s` 토큰은 물론, 사용자 지정 [`Config`](api/config.md#alembic.config.Config "alembic.config.Config") 객체를 만들 때 [`Config.config_args`](api/config.md#alembic.config.Config.params.config_args "alembic.config.Config") 매개변수로 사용자가 구성할 수 있는 다른 토큰도 지원합니다.

따라서 보간 변수의 일부가 아닌 퍼센트 기호가 들어 있는 리터럴 문자열은 모두 퍼센트 기호를 두 번 써서 이스케이프해야 합니다. 즉, Python 스크립트에서 다음과 같은 설정값은:

```python
my_configuration_value = "some % string"
```

.ini 파일에서 파싱되려면 다음과 같이 적어야 합니다:

```python
[alembic]

my_configuration_value = some %% string
```

이러한 이스케이프는 예제 `alembic.ini` 파일의 `file_template` 같은 값에서 볼 수 있습니다:

```python
# template used to generate migration file names; The default value is %%(rev)s_%%(slug)s
file_template = %%(year)d_%%(month).2d_%%(day).2d_%%(hour).2d%%(minute).2d-%%(rev)s_%%(slug)s
```

위에서 Alembic의 파일 생성 시스템에 실제로 전달되는 `file_template`은 `%(year)d_%(month).2d_%(day).2d_%(hour).2d%(minute).2d-%(rev)s_%(slug)s`입니다.

팁

Alembic은 [설정에 pyproject.toml 사용하기](#using-pep-621)에 문서화된 대로 `pyproject.toml` 파일에서 값을 가져올 때도 퍼센트 기호 보간을 사용합니다. 따라서 `file_template` 같은 필드처럼 Alembic이 파싱하는 값에는 똑같이 퍼센트 기호를 두 번 써야 합니다.

SQLAlchemy URL에서 퍼센트 기호는 `@` 기호 같은 구문상 의미 있는 문자와 퍼센트 기호 자체를 이스케이프하는 데 사용됩니다. `"P@ssw%rd"` 같은 비밀번호의 경우는 다음과 같습니다:

```python
>>> my_actual_password = "P@ssw%rd"
```

[SQLAlchemy 문서에 설명된 대로](https://docs.sqlalchemy.org/core/engines.html#escaping-special-characters-such-as-signs-in-passwords), URL에 넣는 `@` 기호와 퍼센트 기호는 `urllib.parse.quote_plus`로 이스케이프해야 합니다:

```python
>>> import urllib.parse
>>> sqlalchemy_quoted_password = urllib.parse.quote_plus(my_actual_password)
>>> sqlalchemy_quoted_password
'P%40ssw%25rd'
```

이러한 URL 인용 처리는 SQLAlchemy가 URL을 문자열로 변환할 때도 볼 수 있습니다:

```python
>>> from sqlalchemy import URL
>>> URL.create(
...   "some_db", username="scott", password=my_actual_password, host="host"
... ).render_as_string(hide_password=False)
'some_db://scott:P%40ssw%25rd@host'
```

위의 이스케이프된 비밀번호 문자열 `'P%40ssw%rd'`를 퍼센트 기호 보간이 포함된 `ConfigParser` 파일에 넣으려면 `%` 문자를 두 번 씁니다:

```python
>>> sqlalchemy_quoted_password.replace("%", "%%")
'P%%40ssw%%25rd'
```

다음은 주어진 데이터베이스 연결 정보로 URL을 구성하고 올바른 configparser 형식을 보여 주는 완전한 프로그램입니다. 이 형식이 올바른지 단언하는 방법도 보여 줍니다:

```python
from sqlalchemy import URL, make_url

database_driver = input("database driver? ")
username = input("username? ")
password = input("password? ")
host = input("host? ")
port = input("port? ")
database = input("database? ")

sqlalchemy_url = URL.create(
    drivername=database_driver,
    username=username,
    password=password,
    host=host,
    port=int(port),
    database=database,
)

stringified_sqlalchemy_url = sqlalchemy_url.render_as_string(
    hide_password=False
)

# assert make_url round trip
assert make_url(stringified_sqlalchemy_url) == sqlalchemy_url

print(
    f"The correctly escaped string that can be passed "
    f"to SQLAlchemy make_url() and create_engine() is:"
    f"\n\n     {stringified_sqlalchemy_url!r}\n"
)

percent_replaced_url = stringified_sqlalchemy_url.replace("%", "%%")

# assert percent-interpolated plus make_url round trip
assert make_url(percent_replaced_url % {}) == sqlalchemy_url

print(
    f"The SQLAlchemy URL that can be placed in a ConfigParser "
    f"file such as alembic.ini is:\n\n      "
    f"sqlalchemy.url = {percent_replaced_url}\n"
)
```

위 프로그램을 사용하면 SQLAlchemy URL을 configparser 파일에 넣을 때 생기는 모호함을 모두 없앨 수 있습니다:

```python
$ python alembic_pw_script.py
database driver? postgresql+psycopg2
username? scott
password? P@ssw%rd
host? localhost
port? 5432
database? testdb
The correctly escaped string that can be passed to SQLAlchemy make_url() and create_engine() is:

    'postgresql+psycopg2://scott:P%40ssw%25rd@localhost:5432/testdb'

The SQLAlchemy URL that can be placed in a ConfigParser file such as alembic.ini is:

      sqlalchemy.url = postgresql+psycopg2://scott:P%%40ssw%%25rd@localhost:5432/testdb
```

## 설정에 pyproject.toml 사용하기

버전 1.16.0에 추가.

`alembic.ini` 파일에는 로컬 환경에서 Python 코드를 구성하고 생성하는 것과 관련된 일부 옵션이 들어 있는데, 이 옵션들은 [**PEP 621**](https://peps.python.org/pep-0621/)을 준수하는 설정이 가능하도록 애플리케이션의 `pyproject.toml` 파일에 대신 둘 수 있습니다.

`pyproject.toml`을 사용한다고 해서 `alembic.ini` 파일을 함께 둘 수 없는 것은 아닙니다. 데이터베이스 URL, 연결 옵션, 로깅 같은 **배포** 세부 정보의 기본 위치는 여전히 `alembic.ini`입니다. 그러나 연결과 로깅은 `env.py` 파일 안의 사용자 관리 코드에서만 사용하므로, 이러한 설정 요소를 애플리케이션의 다른 곳에서 가져온다면 `alembic.ini` 파일 자체가 전혀 필요 없는 환경도 가능합니다. `pyproject.toml` 파일만 있고 `alembic.ini`를 찾을 수 없어도 Alembic은 정상적으로 실행됩니다.

pyproject 설정으로 시작하는 가장 간단한 방법은 `pyproject` 템플릿을 사용하는 것입니다:

```python
alembic init --template pyproject alembic
```

출력에는 기존 pyproject 파일에 지시자가 추가된다고 표시됩니다:

```python
Creating directory /path/to/yourproject/alembic...done
Creating directory /path/to/yourproject/alembic/versions...done
Appending to /path/to/yourproject/pyproject.toml...done
Generating /path/to/yourproject/alembic.ini...done
Generating /path/to/yourproject/alembic/env.py...done
Generating /path/to/yourproject/alembic/README...done
Generating /path/to/yourproject/alembic/script.py.mako...done
Please edit configuration/connection/logging settings in
'/path/to/yourproject/pyproject.toml' and
'/path/to/yourproject/alembic.ini' before proceeding.
```

Alembic의 템플릿 실행기는 `pyproject.toml` 파일이 없으면 새로 생성하고, alembic 지시자가 아직 들어 있지 않은 기존 `pyproject.toml` 파일이 있으면 지시자를 덧붙입니다.

`pyproject.toml` 파일 안에 생성되는 기본 섹션은 대체로 `alembic.ini` 파일과 비슷하지만, 반갑게도 값 목록을 직접 지원합니다. 따라서 `prepend_sys_path`와 `version_locations` 값은 리스트로 지정합니다. `%(here)s` 토큰도 `pyproject.toml` 파일의 절대 경로로 계속 사용할 수 있습니다:

```python
[tool.alembic]
# path to migration scripts
script_location = "%(here)s/alembic"

# template used to generate migration file names; The default value is %%(rev)s_%%(slug)s
# Uncomment the line below if you want the files to be prepended with date and time
# file_template = %%(year)d_%%(month).2d_%%(day).2d_%%(hour).2d%%(minute).2d-%%(rev)s_%%(slug)s
# Or organize into date-based subdirectories (requires recursive_version_locations = true)
# file_template = %%(year)d/%%(month).2d/%%(day).2d_%%(hour).2d%%(minute).2d_%%(second).2d_%%(rev)s_%%(slug)s

# additional paths to be prepended to sys.path. defaults to the current working directory.
prepend_sys_path = [
    "."
]

# timezone to use when rendering the date within the migration file
# as well as the filename.
# If specified, requires the python>=3.9 or backports.zoneinfo library and tzdata library.
# Any required deps can installed by adding `alembic[tz]` to the pip requirements
# string value is passed to ZoneInfo()
# leave blank for localtime
# timezone =

# max length of characters to apply to the
# "slug" field
# truncate_slug_length = 40

# set to 'true' to run the environment during
# the 'revision' command, regardless of autogenerate
# revision_environment = false

# set to 'true' to allow .pyc and .pyo files without
# a source .py file to be detected as revisions in the
# versions/ directory
# sourceless = false

# version location specification; This defaults
# to <script_location>/versions.  When using multiple version
# directories, initial revisions must be specified with --version-path.
# version_locations = [
#    "%(here)s/alembic/versions",
#    "%(here)s/foo/bar"
# ]

# set to 'true' to search source files recursively
# in each "version_locations" directory
# new in Alembic version 1.10
# recursive_version_locations = false

# the output encoding used when revision files
# are written from script.py.mako
# output_encoding = "utf-8"

# This section defines scripts or Python functions that are run
# on newly generated revision scripts.  See the documentation for further
# detail and examples
# [[tool.alembic.post_write_hooks]]
# format using "black" - use the console_scripts runner,
# against the "black" entrypoint
# name = "black"
# type = "console_scripts"
# entrypoint = "black"
# options = "-l 79 REVISION_SCRIPT_FILENAME"
#
# [[tool.alembic.post_write_hooks]]
# lint with attempts to fix using "ruff" - use the exec runner,
# execute a binary
# name = "ruff"
# type = "exec"
# executable = "%(here)s/.venv/bin/ruff"
# options = "check --fix REVISION_SCRIPT_FILENAME"
```

팁

Alembic은 `pyproject.toml` 값을 처리할 때 `%(here)s` 같은 보간 토큰 지원을 추가하므로, `alembic.ini` 설정 변수에 적용되는 것과 같은 퍼센트 기호 이스케이프 방법이 `pyproject.toml`에도 적용됩니다. 데이터베이스 URL을 이 파일에서 설정하지 않더라도 마찬가지입니다. 이 이스케이프는 위의 예제 `file_template` 값에서 볼 수 있습니다. 배경 설명은 [ini 파일의 문자 이스케이프](#escaping-percent-signs) 절을 참고하세요.

이 템플릿의 `alembic.ini` 파일은 축소되어 데이터베이스 설정과 로깅 설정만 들어 있습니다:

```python
[alembic]

# database URL.  This is consumed by the user-maintained env.py script only.
# other means of configuring database URLs may be customized within the env.py
# file.
sqlalchemy.url = driver://user:pass@localhost/dbname

# Logging configuration.  This is also consumed by the user-maintained
# env.py script only.
[loggers]
keys = root,sqlalchemy,alembic

[handlers]
keys = console

[formatters]
keys = generic

[logger_root]
level = WARNING
handlers = console
qualname =

[logger_sqlalchemy]
level = WARNING
handlers =
qualname = sqlalchemy.engine

[logger_alembic]
level = INFO
handlers =
qualname = alembic

[handler_console]
class = StreamHandler
args = (sys.stderr,)
level = NOTSET
formatter = generic

[formatter_generic]
format = %(levelname)-5.5s [%(name)s] %(message)s
datefmt = %H:%M:%S
```

`env.py`가 데이터베이스 연결과 로깅 설정을 `alembic.ini`가 아닌 곳에서 얻도록 구성되어 있다면 이 파일을 아예 생략할 수 있습니다.

## 마이그레이션 스크립트 만들기

환경이 준비되었으니 `alembic revision`으로 새 리비전을 만들 수 있습니다:

```python
$ alembic revision -m "create account table"
Generating /path/to/yourproject/alembic/versions/1975ea83b712_create_accoun
t_table.py...done
```

새 파일 `1975ea83b712_create_account_table.py`가 생성됩니다. 파일 안을 살펴보면 다음과 같습니다:

```python
"""create account table

Revision ID: 1975ea83b712
Revises:
Create Date: 2011-11-08 11:40:27.089406

"""

# revision identifiers, used by Alembic.
revision = '1975ea83b712'
down_revision = None
branch_labels = None

from alembic import op
import sqlalchemy as sa

def upgrade():
    pass

def downgrade():
    pass
```

이 파일에는 몇 가지 헤더 정보, 현재 리비전과 “다운그레이드” 리비전의 식별자, 기본 Alembic 지시자의 임포트, 그리고 빈 `upgrade()`와 `downgrade()` 함수가 들어 있습니다. 여기서 할 일은 데이터베이스에 일련의 변경을 적용하는 지시자로 `upgrade()`와 `downgrade()` 함수를 채우는 것입니다. 일반적으로 `upgrade()`는 필수이고 `downgrade()`는 이전 리비전으로 내리는 기능이 필요할 때만 있으면 되지만, 작성해 두는 편이 아마 좋을 것입니다.

또 하나 눈여겨볼 것은 `down_revision` 변수입니다. Alembic은 이 변수로 마이그레이션을 적용할 올바른 순서를 압니다. 다음 리비전을 만들면 새 파일의 `down_revision` 식별자가 이 리비전을 가리킵니다:

```python
# revision identifiers, used by Alembic.
revision = 'ae1027a6acf'
down_revision = '1975ea83b712'
```

Alembic은 `versions/` 디렉터리를 대상으로 작업을 실행할 때마다 모든 파일을 읽고, `down_revision` 식별자가 서로 연결된 방식을 바탕으로 목록을 구성합니다. `down_revision`이 `None`인 것이 첫 번째 파일입니다. 이론적으로 마이그레이션 환경에 수천 개의 마이그레이션이 있으면 시작할 때 지연이 생길 수 있지만, 실제로는 어차피 프로젝트에서 오래된 마이그레이션을 정리하는 것이 좋습니다(현재 데이터베이스를 온전히 구축하는 능력을 유지하면서 정리하는 방법은 [최신 상태의 데이터베이스를 처음부터 구축하기](cookbook.md#building-uptodate) 절을 참고하세요).

이제 스크립트에 지시자를 추가할 수 있습니다. 새 테이블 `account`를 추가한다고 하면 다음과 같습니다:

```python
def upgrade():
    op.create_table(
        'account',
        sa.Column('id', sa.Integer, primary_key=True),
        sa.Column('name', sa.String(50), nullable=False),
        sa.Column('description', sa.Unicode(200)),
    )

def downgrade():
    op.drop_table('account')
```

[`create_table()`](ops.md#alembic.operations.Operations.create_table "alembic.operations.Operations.create_table")과 [`drop_table()`](ops.md#alembic.operations.Operations.drop_table "alembic.operations.Operations.drop_table")은 Alembic 지시자입니다. Alembic은 이러한 지시자로 모든 기본 데이터베이스 마이그레이션 작업을 제공하며, 최대한 단순하고 최소한으로 설계되어 있습니다. 이 지시자들은 대부분 기존 테이블 메타데이터에 의존하지 않습니다. 명령을 실행하기 위해 데이터베이스 연결을 얻는 방법을 나타내는 전역 “컨텍스트”를 사용합니다(연결이 있는 경우이며, 마이그레이션은 SQL/DDL 지시자를 파일로 덤프할 수도 있습니다). 이 전역 컨텍스트는 다른 모든 것과 마찬가지로 `env.py` 스크립트에서 설정합니다.

모든 Alembic 지시자의 개요는 [작업 레퍼런스](ops.md#ops)에 있습니다.

## 첫 번째 마이그레이션 실행하기

이제 마이그레이션을 실행하려고 합니다. 데이터베이스가 완전히 비어 있다고 가정하면 아직 버전이 없는 상태입니다. `alembic upgrade` 명령은 현재 데이터베이스 리비전(이 예에서는 `None`)에서 주어진 대상 리비전까지 업그레이드 작업을 실행합니다. 업그레이드할 리비전으로 `1975ea83b712`를 지정할 수도 있지만, 대부분의 경우 “가장 최근 것”, 즉 여기서는 `head`라고 지정하는 편이 더 쉽습니다:

```python
$ alembic upgrade head
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
INFO  [alembic.context] Running upgrade None -> 1975ea83b712
```

와, 정말 멋집니다! 화면에 보이는 정보는 `alembic.ini`에 설정된 로깅 설정의 결과로, `alembic` 스트림을 콘솔(구체적으로는 표준 오류)에 기록한 것입니다.

여기서 일어난 과정을 보면, Alembic은 먼저 데이터베이스에 `alembic_version`이라는 테이블이 있는지 확인하고, 없으면 만들었습니다. 이 테이블에서 현재 버전이 있으면 찾은 다음, 그 버전에서 요청된 버전까지의 경로를 계산합니다. 여기서 요청된 버전은 `head`이며, `1975ea83b712`로 알려져 있습니다. 그런 다음 대상 리비전에 도달하기 위해 각 파일의 `upgrade()` 메서드를 호출합니다.

## 두 번째 마이그레이션 실행하기

다룰 거리가 더 있도록 하나 더 만들어 봅시다. 다시 리비전 파일을 만듭니다:

```python
$ alembic revision -m "Add a column"
Generating /path/to/yourapp/alembic/versions/ae1027a6acf_add_a_column.py...
done
```

이 파일을 편집하여 `account` 테이블에 새 열을 추가합니다:

```python
"""Add a column

Revision ID: ae1027a6acf
Revises: 1975ea83b712
Create Date: 2011-11-08 12:37:36.714947

"""

# revision identifiers, used by Alembic.
revision = 'ae1027a6acf'
down_revision = '1975ea83b712'

from alembic import op
import sqlalchemy as sa

def upgrade():
    op.add_column('account', sa.Column('last_transaction_date', sa.DateTime))

def downgrade():
    op.drop_column('account', 'last_transaction_date')
```

다시 `head`까지 실행합니다:

```python
$ alembic upgrade head
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
INFO  [alembic.context] Running upgrade 1975ea83b712 -> ae1027a6acf
```

이제 데이터베이스에 `last_transaction_date` 열을 추가했습니다.

## 부분 리비전 식별자

리비전 번호를 명시적으로 참조해야 할 때는 언제든지 번호의 일부만 사용할 수 있습니다. 그 번호가 버전을 고유하게 식별하기만 하면, 버전 번호를 받는 모든 명령의 모든 위치에서 사용할 수 있습니다:

```python
$ alembic upgrade ae1
```

위에서는 `ae1`을 사용하여 리비전 `ae1027a6acf`를 참조합니다. 그 접두사로 시작하는 버전이 둘 이상이면 Alembic은 중단하고 알려 줍니다.

## 상대 마이그레이션 식별자

상대적인 업그레이드와 다운그레이드도 지원합니다. 현재에서 두 버전 이동하려면 10진수 값 “+N”을 지정합니다:

```python
$ alembic upgrade +2
```

다운그레이드에는 음수 값을 사용할 수 있습니다:

```python
$ alembic downgrade -1
```

상대 식별자는 특정 리비전을 기준으로 할 수도 있습니다. 예를 들어 리비전 `ae1027a6acf`에서 두 단계 더 업그레이드하려면 다음과 같이 합니다:

```python
$ alembic upgrade ae10+2
```

## 정보 얻기

리비전이 몇 개 있으면 상태에 관한 정보를 얻을 수 있습니다.

먼저 현재 리비전을 볼 수 있습니다:

```python
$ alembic current
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
Current revision for postgresql://scott:XXXXX@localhost/test: 1975ea83b712 -> ae1027a6acf (head), Add a column
```

`head`는 이 데이터베이스의 리비전 식별자가 head 리비전과 일치할 때만 표시됩니다.

`alembic history`로 이력도 볼 수 있습니다. `--verbose` 옵션(`history`, `current`, `heads`, `branches`를 비롯한 여러 명령에서 사용 가능)은 각 리비전에 관한 전체 정보를 보여 줍니다:

```python
$ alembic history --verbose

Rev: ae1027a6acf (head)
Parent: 1975ea83b712
Path: /path/to/yourproject/alembic/versions/ae1027a6acf_add_a_column.py

    add a column

    Revision ID: ae1027a6acf
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:02:54.849677

Rev: 1975ea83b712
Parent: <base>
Path: /path/to/yourproject/alembic/versions/1975ea83b712_add_account_table.py

    create account table

    Revision ID: 1975ea83b712
    Revises:
    Create Date: 2014-11-20 13:02:46.257104
```

### 이력 범위 보기

`alembic history`에 `-r` 옵션을 사용하면 이력의 여러 구간을 볼 수도 있습니다. `-r` 인수는 `[start]:[end]` 형식의 인수를 받습니다. 각각은 리비전 번호, `head`, `heads`, `base` 같은 기호, 현재 리비전을 지정하는 `current`가 될 수 있으며, `[start]`에는 음수 상대 범위를, `[end]`에는 양수 상대 범위를 쓸 수도 있습니다:

```python
$ alembic history -r1975ea:ae1027
```

세 리비전 전부터 현재 마이그레이션까지의 상대 범위입니다. 현재 마이그레이션을 얻기 위해 데이터베이스에 대해 마이그레이션 환경을 호출합니다:

```python
$ alembic history -r-3:current
```

참고

위에서 보여 준 것처럼, 음수(즉 대시)로 시작하는 범위를 사용하려면 [argparse의 버그](https://github.com/python/cpython/issues/53580) 때문에 위와 같이 공백 없이 `-r-<base>:<head>` 구문을 사용하거나:

```python
$ alembic history -r-3:current
```

`--rev-range`를 사용한다면 등호를 사용해야 합니다:

```python
$ alembic history --rev-range=-3:current
```

인수 이름 뒤에 공백이 있으면 따옴표나 이스케이프 기호를 사용해도 동작하지 않습니다.

1975부터 head까지 모든 리비전을 봅니다:

```python
$ alembic history -r1975ea:
```

## 다운그레이드하기

Alembic에서 `base`라고 부르는 맨 처음까지 `alembic downgrade`를 호출하여, 아무것도 없는 상태로 다운그레이드하는 과정을 볼 수 있습니다:

```python
$ alembic downgrade base
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
INFO  [alembic.context] Running downgrade ae1027a6acf -> 1975ea83b712
INFO  [alembic.context] Running downgrade 1975ea83b712 -> None
```

아무것도 없는 상태로 돌아갔다가 다시 올라갑니다:

```python
$ alembic upgrade head
INFO  [alembic.context] Context class PostgresqlContext.
INFO  [alembic.context] Will assume transactional DDL.
INFO  [alembic.context] Running upgrade None -> 1975ea83b712
INFO  [alembic.context] Running upgrade 1975ea83b712 -> ae1027a6acf
```

## 다음 단계

대다수의 Alembic 환경은 “autogenerate” 기능을 많이 사용합니다. 다음 절인 [마이그레이션 자동 생성하기](autogenerate.md)로 넘어가세요.
