<!-- 원문: https://docs.astral.sh/uv/pip/environments/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# Python 환경 사용하기

각 Python 설치본에는 Python을 사용할 때 활성화되는 환경이 있습니다. 환경에 패키지를 설치하면 Python 스크립트에서 그
모듈을 사용할 수 있습니다. 일반적으로 Python 설치본의 환경은 수정하지 않는 것이 모범 사례로 여겨집니다. 이는 특히
운영 체제와 함께 제공되어 패키지를 자체적으로 관리하는 경우가 많은 Python 설치본에서 중요합니다. 가상 환경은 패키지를
Python 설치본의 환경과 격리하는 가벼운 방법입니다. `pip`과 달리 uv는 기본적으로 가상 환경의 사용을 요구합니다.

## 가상 환경 만들기

uv는 가상 환경을 만드는 기능을 지원합니다. 예를 들어 `.venv`에 가상 환경을 만들려면 다음과 같이 합니다:

```console
$ uv venv
```

특정 이름이나 경로를 지정할 수 있습니다. 예를 들어 `my-name`에 가상 환경을 만들려면 다음과 같이 합니다:

```console
$ uv venv my-name
```

Python 버전을 요청할 수 있습니다. 예를 들어 Python 3.11로 가상 환경을 만들려면 다음과 같이 합니다:

```console
$ uv venv --python 3.11
```

이를 위해서는 요청한 Python 버전을 시스템에서 사용할 수 있어야 합니다. 하지만 사용할 수 없으면 uv가 Python을
다운로드합니다. 자세한 내용은 [Python 버전](../concepts/python-versions.md) 문서를 참조하세요.

## 가상 환경 사용하기

기본 가상 환경 이름을 사용하면 uv는 이후 호출에서 자동으로 가상 환경을 찾아 사용합니다.

```console
$ uv venv

$ # Install a package in the new virtual environment
$ uv pip install ruff
```

가상 환경을 "활성화"하여 그 패키지를 사용할 수 있게 할 수 있습니다:

=== "macOS 및 Linux"

    ```console
    $ source .venv/bin/activate
    ```

=== "Windows"

    ```pwsh-session
    PS> .venv\Scripts\activate
    ```

!!! note

    Unix의 기본 활성화 스크립트는 `sh`, `bash`, `zsh` 같은 POSIX 호환 셸용입니다. 널리 쓰이는 다른 셸을 위한 추가 활성화
    스크립트도 있습니다.

    === "fish"

        ```console
        $ source .venv/bin/activate.fish
        ```

    === "csh / tcsh"


        ```console
        $ source .venv/bin/activate.csh
        ```

    === "Nushell"

        ```console
        $ use .venv\Scripts\activate.nu
        ```

## 환경 비활성화하기

가상 환경을 종료하려면 `deactivate` 명령을 사용하세요:

```console
$ deactivate
```

## 임의의 Python 환경 사용하기

uv는 Python에 의존하지 않으므로 자신의 환경이 아닌 다른 가상 환경에도 설치할 수 있습니다. 예를 들어
`VIRTUAL_ENV=/path/to/venv`로 설정하면 uv가 어디에 설치되어 있든 `/path/to/venv`에 설치합니다. `VIRTUAL_ENV`가
[PEP 405를 준수하는](https://peps.python.org/pep-0405/#specification) 가상 환경이 **아닌** 디렉터리로 설정되어 있으면
무시됩니다.

uv는 `--python` 옵션으로 가상 환경이 아닌 환경을 포함하여 임의의 환경에도 설치할 수 있습니다. 예를 들어
`uv pip install --python /path/to/python`은 가상 환경인지 여부와 관계없이 `/path/to/python` 인터프리터에 연결된
환경에 설치합니다. `--python` 옵션은 가상 환경의 루트 디렉터리 경로도 받습니다.

편의를 위해 `uv pip install --system`은 시스템 Python 환경에 설치합니다. `--system`을 사용하는 것은
`uv pip install --python $(which python)`과 대략 동등하지만, 가상 환경에 연결된 실행 파일은 건너뜁니다. 일반적으로
의존성 관리에는 가상 환경을 사용하는 것을 권장하지만, 지속적 통합 환경과 컨테이너화된 환경에서는 `--system`이
적절합니다.

`--system` 플래그는 시스템 환경의 변경을 허용하는 데도 사용됩니다. 예를 들어 `--python` 인자로 Python 버전을
요청하면(예: `--python 3.12`) uv는 요청을 충족하는 인터프리터를 검색합니다. uv가 시스템 인터프리터(예:
`/usr/lib/python3.12`)를 찾으면, 가상 환경이 아닌 이 Python 환경의 수정을 허용하려면 `--system` 플래그가 필요합니다.
`--system` 플래그가 없으면 uv는 가상 환경에 있지 않은 모든 인터프리터를 무시합니다. 반대로 `--system` 플래그를
제공하면 uv는 가상 환경에 _있는_ 모든 인터프리터를 무시합니다.

여러 플랫폼과 배포판에서 시스템 Python에 설치하는 것은 어렵기로 악명이 높습니다. uv는 일반적인 경우를 지원하지만 모든
경우에 작동하지는 않습니다. 예를 들어 Python 3.10 이전의 Debian에서 시스템 Python에 설치하는 것은
[배포판이 (`sysconfig`는 제외하고) `distutils`에 적용한 패치](https://ffy00.github.io/blog/02-python-debian-and-the-install-locations/)
때문에 지원되지 않습니다. 항상 가상 환경을 사용하는 것을 권장하지만, uv는 이러한 비표준 환경에서는 가상 환경을
필수로 간주합니다.

uv가 (예를 들어 `pip`으로) Python 환경에 설치되어 있더라도 다른 환경을 수정하는 데 사용할 수 있습니다. 하지만
`python -m uv`로 호출하면 uv는 기본적으로 상위 인터프리터의 환경을 사용합니다. Python을 통해 uv를 호출하면 시작
오버헤드가 추가되므로 일반적인 용도로는 권장하지 않습니다.

uv 자체는 Python에 의존하지 않지만, (1) 환경에 의존성을 설치하고 (2) 소스 배포판을 빌드하기 위해 Python 환경을 찾아야
합니다.

## Python 환경 탐색

기본적으로 `uv pip install`과 `uv pip sync`처럼 환경을 수정하는 `uv pip` 명령은 다음 순서로 가장 먼저 찾은 가상
환경을 사용합니다.

1. `VIRTUAL_ENV`로 식별되는 활성 가상 환경.
2. `CONDA_PREFIX`로 식별되는 활성 Conda 환경. 단, 기본(base) 환경은 제외합니다.
3. 현재 디렉터리, 또는 이를 포함하는 가장 가까운 상위 디렉터리의 `.venv`.

uv가 가상 환경을 찾지 못하면 `uv venv`로 현재 디렉터리에 가상 환경을 만들 것을 제안합니다.

!!! note

    Conda는 셸을 열 때 기본(base) 환경을 자동으로 활성화할 수 있습니다. 의도치 않게 그곳에 패키지를 설치하지 않도록, uv는
    이를 시스템 Python 설치본으로 취급합니다.

    예를 들어 프로젝트에 `.venv`가 있고 Conda의 기본 환경만 활성화되어 있다고 가정해 보겠습니다. `uv pip install ruff`는
    `.venv`에 `ruff`를 설치하고, `uv pip install --system ruff`는 기본 환경에 설치합니다.

`--system` 플래그가 포함되면 uv는 가상 환경을 건너뛰고 설치된 Python 버전을 검색합니다. 마찬가지로
`uv pip compile`처럼 환경을 변경하지 않는 명령을 실행할 때 uv는 가상 환경을 _요구하지_ 않지만 Python 인터프리터는
여전히 필요합니다. 설치된 Python 버전의 탐색에 대한 자세한 내용은
[Python 탐색](../concepts/python-versions.md#discovery-of-python-versions) 문서를 참조하세요.
