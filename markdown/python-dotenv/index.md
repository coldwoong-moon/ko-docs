<!-- 원문: https://saurabh-kumar.com/python-dotenv/ | python-dotenv 1.2.4 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# python-dotenv

[![Build Status][build_status_badge]][build_status_link]
[![PyPI version][pypi_badge]][pypi_link]

python-dotenv는 `.env` 파일에서 키-값 쌍을 읽어 환경 변수로 설정할 수 있습니다.
[12-factor](https://12factor.net/) 원칙을 따르는 애플리케이션을 개발하는 데 도움이
됩니다.

- [시작하기](#getting-started)
- [기타 사용 사례](#other-use-cases)
  - [환경을 변경하지 않고 구성 불러오기](#load-configuration-without-altering-the-environment)
  - [구성을 스트림으로 구문 분석하기](#parse-configuration-as-a-stream)
  - [IPython에서 .env 파일 불러오기](#load-env-files-in-ipython)
- [명령줄 인터페이스](#command-line-interface)
- [파일 형식](#file-format)
  - [여러 줄 값](#multiline-values)
  - [변수 확장](#variable-expansion)
- [관련 프로젝트](#related-projects)
- [감사의 말](#acknowledgements)

## 시작하기

```shell
pip install python-dotenv
```

애플리케이션이 12-factor 애플리케이션처럼 환경 변수에서 구성을 가져온다면, 해당 환경 변수를
직접 설정해야 하므로 개발 중에 애플리케이션을 실행하는 것이 그다지
실용적이지 않습니다.

이를 돕기 위해 애플리케이션에 python-dotenv를 추가하면, `.env` 파일이 있을 때(예: 개발 중)
그 파일에서 구성을 불러오면서도 여전히 환경을 통해 구성할 수 있게
됩니다:

```python
from dotenv import load_dotenv

load_dotenv()  # reads variables from a .env file and sets them in os.environ

# Code of your application, which uses environment variables (e.g. from `os.environ` or
# `os.getenv`) as if they came from the actual environment.
```

기본적으로 `load_dotenv()`는 다음을 수행합니다:

- Python 스크립트와 같은 디렉터리(또는 디렉터리 트리의 상위)에서 `.env` 파일을 찾습니다.
- 각 키-값 쌍을 읽어 `os.environ`에 추가합니다.
- 기존 환경 변수를 **재정의하지 않습니다**(`override=False`). 기존 변수를 재정의하려면 `override=True`를 전달하세요.

개발 환경을 구성하려면 프로젝트의 루트 디렉터리에 `.env`를
추가하세요:

```
.
├── .env
└── foo.py
```

python-dotenv가 지원하는 `.env` 파일의 구문은 Bash의 구문과
비슷합니다:

```bash
# Development settings
DOMAIN=example.org
ADMIN_EMAIL=admin@${DOMAIN}
ROOT_URL=${DOMAIN}/app
```

값에 변수를 사용한다면 `${DOMAIN}`처럼 `{`와 `}`로 감싸야 합니다.
`$DOMAIN`처럼 감싸지 않은 변수는 확장되지 않습니다.

특히 비밀번호 같은 시크릿이 포함되어 있다면 `.env`를 `.gitignore`에 추가하는 것이
좋습니다.

`.env` 파일에 작성할 수 있는 내용에 대한 자세한 정보는 아래의 "[파일 형식](#file-format)" 섹션을 참조하세요.

## 기타 사용 사례

### 환경을 변경하지 않고 구성 불러오기

`dotenv_values` 함수는 `load_dotenv`와 거의 같은 방식으로 동작하지만, 환경을 건드리지 않고
`.env` 파일에서 구문 분석한 값이 담긴 `dict`를 반환하기만
합니다.

```python
from dotenv import dotenv_values

config = dotenv_values(".env")  # config = {"USER": "foo", "EMAIL": "foo@example.org"}
```

이를 통해 특히 고급 구성 관리가 가능합니다:

```python
import os
from dotenv import dotenv_values

config = {
    **dotenv_values(".env.shared"),  # load shared development variables
    **dotenv_values(".env.secret"),  # load sensitive variables
    **os.environ,  # override loaded values with environment variables
}
```

### 구성을 스트림으로 구문 분석하기

`load_dotenv`와 `dotenv_values`는 `stream` 인자를 통해 [스트림][python_streams]을 받습니다.
따라서 파일 시스템 이외의 소스(예: 네트워크)에서 변수를 불러올 수
있습니다.

```python
from io import StringIO

from dotenv import load_dotenv

config = StringIO("USER=foo\nEMAIL=foo@example.org")
load_dotenv(stream=config)
```

### IPython에서 .env 파일 불러오기

IPython에서 dotenv를 사용할 수 있습니다. 기본적으로 `find_dotenv`를 사용하여
`.env` 파일을 검색합니다:

```python
%load_ext dotenv
%dotenv
```

경로를 지정할 수도 있습니다:

```python
%dotenv relative/or/absolute/path/to/.env
```

선택적 플래그:

- `-o`: 기존 변수를 재정의합니다.
- `-v`: 더 자세한 정보를 출력합니다.

### load_dotenv 비활성화하기

`PYTHON_DOTENV_DISABLED=1`을 설정하면 `load_dotenv()`가 .env 파일이나 스트림을 불러오지 않게
됩니다. 서드 파티 패키지의 호출을 수정할 수 없거나 프로덕션 환경에서
유용합니다.

## 명령줄 인터페이스

CLI 인터페이스 `dotenv`도 포함되어 있어, `.env` 파일을 직접 열지 않고도 조작할 수
있습니다.

```shell
$ pip install "python-dotenv[cli]"
$ dotenv set USER foo
$ dotenv set EMAIL foo@example.org
$ dotenv list
USER=foo
EMAIL=foo@example.org
$ dotenv list --format=json
{
  "USER": "foo",
  "EMAIL": "foo@example.org"
}
$ dotenv run -- python foo.py
```

옵션과 하위 명령에 대한 자세한 정보를 보려면 `dotenv --help`를 실행하세요.

## 파일 형식

이 형식은 공식적으로 명세되어 있지 않으며 시간이 지나면서 계속 개선되고 있습니다. 그렇지만
`.env` 파일은 대체로 Bash 파일처럼 보여야 합니다. Unix 시스템에서는 FIFO(명명된 파이프)에서
읽는 것도 지원됩니다.

키는 따옴표가 없거나 작은따옴표로 감쌀 수 있습니다. 값은 따옴표가 없거나 작은따옴표 또는
큰따옴표로 감쌀 수 있습니다. 키, 등호, 값의 앞뒤 공백은 무시됩니다. 값 뒤에는 주석이 올 수 있습니다.
줄은 `export` 지시문으로 시작할 수 있으며, 이는 해석에 영향을 주지
않습니다.

허용되는 이스케이프 시퀀스:

- 작은따옴표로 감싼 값: `\\`, `\'`
- 큰따옴표로 감싼 값: `\\`, `\'`, `\"`, `\a`, `\b`, `\f`, `\n`, `\r`, `\t`, `\v`

### 여러 줄 값

작은따옴표나 큰따옴표로 감싼 값은 여러 줄에 걸쳐 있을 수 있습니다. 다음 예제들은
동등합니다:

```bash
FOO="first line
second line"
```

```bash
FOO="first line\nsecond line"
```

### 값이 없는 변수

변수에는 값이 없을 수 있습니다:

```bash
FOO
```

그러면 `dotenv_values`는 해당 변수 이름을 값 `None`과 연결합니다(예: `{"FOO": None}`).
반면 `load_dotenv`는 그러한 변수를 단순히
무시합니다.

이를 `FOO=`와 혼동해서는 안 됩니다. 이 경우 변수는 빈 문자열과
연결됩니다.

### 변수 확장

python-dotenv는 POSIX 변수 확장을 사용하여 변수를 보간할 수 있습니다.

`load_dotenv(override=True)` 또는 `dotenv_values()`를 사용하면, 변수의 값은 다음 목록에 정의된
값 중 첫 번째 값입니다:

- `.env` 파일에 있는 해당 변수의 값.
- 환경에 있는 해당 변수의 값.
- 제공된 경우 기본값.
- 빈 문자열.

`load_dotenv(override=False)`를 사용하면, 변수의 값은 다음 목록에 정의된 값 중
첫 번째 값입니다:

- 환경에 있는 해당 변수의 값.
- `.env` 파일에 있는 해당 변수의 값.
- 제공된 경우 기본값.
- 빈 문자열.

## 관련 프로젝트

- [environs](https://github.com/sloria/environs)
- [Honcho](https://github.com/nickstenning/honcho)
- [dump-env](https://github.com/sobolevn/dump-env)
- [dynaconf](https://github.com/dynaconf/dynaconf)
- [parse_it](https://github.com/naorlivne/parse_it)
- [django-dotenv](https://github.com/jpadilla/django-dotenv)
- [django-environ](https://github.com/joke2k/django-environ)
- [python-decouple](https://github.com/HBNetwork/python-decouple)
- [django-configuration](https://github.com/jezdez/django-configurations)

## 감사의 말

이 프로젝트는 현재 [Saurabh Kumar][saurabh-homepage]와 [Bertrand Bonnefoy-Claudet][gh-bbc2]가
유지 관리하고 있으며, 이 [멋진 분들][contributors]의 지원이 없었다면
불가능했을 것입니다.

[gh-bbc2]: https://github.com/bbc2
[saurabh-homepage]: https://saurabh-kumar.com
[pypi_link]: https://badge.fury.io/py/python-dotenv
[pypi_badge]: https://badge.fury.io/py/python-dotenv.svg
[python_streams]: https://docs.python.org/3/library/io.html
[contributors]: https://github.com/theskumar/python-dotenv/graphs/contributors
[build_status_link]: https://github.com/theskumar/python-dotenv/actions/workflows/test.yml
[build_status_badge]: https://github.com/theskumar/python-dotenv/actions/workflows/test.yml/badge.svg
