<!-- 원문: https://pip.pypa.io/en/stable/topics/configuration.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 구성

Pip은 사용자가 세 가지 메커니즘으로 동작을 변경할 수 있게 합니다.

- 명령줄 옵션
- 환경 변수
- 구성 파일

이 페이지에서는 구성 파일과 환경 변수의 작동 방식, 그리고 이들이 pip의 다양한 명령줄 옵션과 어떤 관계가 있는지 설명합니다.

더 보기

pip의 구성을 관리하는 데 도움이 되는 [pip config](../cli/pip_config.md) 명령.

## 구성 파일

구성 파일은 명령줄 옵션의 기본값을 변경할 수 있습니다. 파일은 표준 INI 형식으로 작성합니다.

Pip에는 세 가지 “수준”의 구성 파일이 있습니다.

- `global`: 사용자 간에 공유되는 시스템 전체 구성 파일입니다.
- `user`: 사용자별 구성 파일입니다.
- `site`: 환경별 구성 파일, 즉 virtualenv 또는 Python 설치별 구성 파일입니다.

또한 위의 모든 것을 재정의하는 환경 변수를 지정할 수 있습니다.

### 위치

Pip의 구성 파일은 상당히 표준적인 위치에 있습니다. 이 위치는 운영 체제마다 다르며, 하위 호환성 때문에 조금 더 복잡합니다. 사용자 구성 파일이 레거시 위치와 현재 위치에 모두 있으면 현재 파일의 값이 레거시 파일의 값을 재정의합니다.

UnixMacOSWindows

**전역**
  `XDG_CONFIG_DIRS` 환경 변수가 있으면 그 변수에 설정된 모든 경로의 “pip” 하위 디렉터리. 예: `/etc/xdg/pip/pip.conf`

  그다음 `/etc/pip.conf`를 불러옵니다.

**사용자**
  `$HOME/.config/pip/pip.conf`. `XDG_CONFIG_HOME` 환경 변수를 준수합니다.

  레거시 “사용자별” 구성 파일이 있으면 이것도 불러옵니다: `$HOME/.pip/pip.conf`

**사이트**
  `$VIRTUAL_ENV/pip.conf`. 활성화된 가상 환경이 없으면 Python 설치 루트에서 `pip.conf`를 불러옵니다(정확한 경로는 `pip config debug`를 실행하여 확인).

**전역**
  `XDG_DATA_DIRS` 환경 변수가 비어 있지 않으면 그 변수에 나열된 각 경로의 “pip” 하위 디렉터리.

  `XDG_DATA_DIRS`가 설정되지 않았거나 비어 있으면 대신 `/Library/Application Support/pip/pip.conf`를 불러옵니다(정확한 경로는 `pip config debug`를 실행하여 확인).

**사용자**
  사용자 구성 파일은 다음 위치 중 하나에서 불러옵니다.

  - `XDG_DATA_HOME`이 비어 있지 않고 `$XDG_DATA_HOME/pip`이 있으면 `$XDG_DATA_HOME/pip/pip.conf`
  - `XDG_DATA_HOME`이 설정되지 않았거나 비어 있고 `$HOME/Library/Application Support/pip`이 있으면 `$HOME/Library/Application Support/pip/pip.conf`
  - 그 외에는 `$HOME/.config/pip/pip.conf`

  레거시 “사용자별” 구성 파일이 있으면 이것도 불러옵니다: `$HOME/.pip/pip.conf`

**사이트**
  `$VIRTUAL_ENV/pip.conf`. 활성화된 가상 환경이 없으면 Python 설치 루트에서 `pip.conf`를 불러옵니다(정확한 경로는 `pip config debug`를 실행하여 확인).

**전역**
  - Windows 7 이상: `C:\ProgramData\pip\pip.ini`(숨겨져 있지만 쓰기 가능)
  - Windows Vista: 전역 구성은 지원되지 않습니다.
  - Windows XP: `C:\Documents and Settings\All Users\Application Data\pip\pip.ini`

**사용자**
  `%APPDATA%\pip\pip.ini`

  레거시 “사용자별” 구성 파일이 있으면 이것도 불러옵니다: `%HOME%\pip\pip.ini`

**사이트**
  `%VIRTUAL_ENV%\pip.ini`. 활성화된 가상 환경이 없으면 Python 설치 루트에서 `pip.ini`를 불러옵니다(정확한 경로는 `pip config debug`를 실행하여 확인).

버전 26.2에서 변경: Pip은 macOS에서도 `XDG_DATA_DIRS`와 `XDG_DATA_HOME`을 준수합니다.

### `PIP_CONFIG_FILE`

또한 `PIP_CONFIG_FILE` 환경 변수를 사용하여 마지막에 불러올 구성 파일을 지정할 수 있으며, 그 값은 앞서 언급한 파일에 설정된 값을 재정의합니다. 이를 [`os.devnull`](../../python/library/os.md#os.devnull "(in Python v3.15)")로 설정하면 *모든* 구성 파일을 불러오지 않습니다. 이 변수에 설정된 위치에 파일이 있으면 사용자 구성 파일은 불러오지 않는다는 점에 유의하세요.

### 불러오는 순서

구성 파일이 여러 개 있으면 pip은 다음 순서로 결합합니다.

- 전역
- 사용자
- 사이트
- 지정한 경우 `PIP_CONFIG_FILE`

읽은 각 파일은 이전 파일에서 읽은 값을 재정의합니다. 따라서 전역 타임아웃이 전역 파일과 사용자별 파일에 모두 지정되어 있으면 후자의 값이 사용됩니다.

### 이름 짓기

설정의 이름은 긴 명령줄 옵션에서 유래합니다.

예를 들어 다른 패키지 인덱스를 사용하고(`--index-url`) HTTP 타임아웃(`--timeout`)을 60초로 설정하려면 구성 파일은 다음과 같습니다.

```ini
[global]
timeout = 60
index-url = https://download.zope.org/ppix
```

### 명령별 섹션

각 하위 명령은 선택적으로 자체 섹션에서 구성할 수 있습니다. 이는 이름이 같은 전역 설정을 재정의합니다.

예를 들어 [pip freeze](../cli/pip_freeze.md#pip-freeze)를 실행할 때는 `timeout`을 `10`초로 줄이고 다른 모든 명령에는 `60`초를 사용하려면 다음과 같이 합니다.

```ini
[global]
timeout = 60

[freeze]
timeout = 10
```

### 불리언 옵션

`--ignore-installed`나 `--no-dependencies` 같은 불리언 옵션은 다음과 같이 설정할 수 있습니다.

```ini
[install]
ignore-installed = true
no-dependencies = yes
```

불리언 옵션 `--no-compile`, `--no-warn-script-location`, `--no-cache-dir`를 활성화하려면 거짓으로 평가되는 값을 사용해야 합니다.

```ini
[global]
no-cache-dir = false

[install]
no-compile = no
no-warn-script-location = false
```

### 반복 가능한 옵션

`--verbose`와 `--quiet`처럼 반복할 수 있는 옵션은 음이 아닌 정수를 사용하여 지정할 수준을 나타낼 수 있습니다.

```ini
[global]
quiet = 0
verbose = 2
```

구성 파일의 한 섹션에 값을 추가할 수 있습니다. 이는 여러 줄에 쓸 수 있는 `--find-links`나 `--trusted-host` 같은 추가 방식 옵션에 적용됩니다.

```ini
[global]
find-links =
    http://download.example.com

[install]
find-links =
    http://mirror1.example.com
    http://mirror2.example.com

trusted-host =
    mirror1.example.com
    mirror2.example.com
```

이를 통해 사용자는 이러한 명령줄 인자에 입력한 순서대로 값을 추가할 수 있습니다.

## 환경 변수

Pip의 명령줄 옵션은 `PIP_<UPPER_LONG_NAME>` 형식의 환경 변수로 설정할 수 있습니다. 대시(`-`)는 밑줄(`_`)로 바꿔야 합니다.

- `PIP_TIMEOUT=60`은 `--timeout=60`과 같습니다
- ```python
  PIP_FIND_LINKS="http://mirror1.example.com http://mirror2.example.com"
  ```

  위는 다음과 같습니다.

  ```python
  --find-links=http://mirror1.example.com --find-links=http://mirror2.example.com
  ```

(`--verbose`처럼) 값을 받지 않는 반복 가능한 옵션은 반복 횟수를 사용하여 지정할 수 있습니다.

- `PIP_VERBOSE=3`은 `pip install -vvv`와 같습니다

참고

(Unix의 `export X=`처럼) 빈 문자열로 설정한 환경 변수는 거짓으로 처리되지 **않습니다**. 대신 `no`, `false` 또는 `0`을 사용하세요.

## 우선순위 / 재정의 순서

명령줄 옵션은 환경 변수를 재정의하고, 환경 변수는 구성 파일의 값을 재정의합니다. 구성 파일 안에서는 명령별 섹션의 값이 전역 섹션의 값을 재정의합니다.

예:

- `--host=foo`는 `PIP_HOST=foo`를 재정의합니다
- `PIP_HOST=foo`는 `[global] host = foo`가 있는 구성 파일을 재정의합니다
- 구성 파일의 명령별 섹션 `[<command>] host = bar`는 `[global]` 구성 파일 섹션에 있는 이름이 같은 옵션을 재정의합니다.
