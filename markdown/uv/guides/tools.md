<!-- 원문: https://docs.astral.sh/uv/guides/tools/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# 도구 사용하기

많은 Python 패키지가 도구로 사용할 수 있는 애플리케이션을 제공합니다. uv는 도구를 쉽게 호출하고 설치할 수
있도록 특별히 지원합니다.

## 도구 실행하기

`uvx` 명령은 도구를 설치하지 않고 호출합니다.

예를 들어 `ruff`를 실행하려면 다음과 같이 합니다:

```console
$ uvx ruff
```

!!! note

    이는 다음과 정확히 같습니다:

    ```console
    $ uv tool run ruff
    ```

    `uvx`는 편의를 위해 제공되는 별칭입니다.

도구 이름 뒤에 인자를 지정할 수 있습니다:

```console
$ uvx pycowsay hello from uv

  -------------
< hello from uv >
  -------------
   \   ^__^
    \  (oo)\_______
       (__)\       )\/\
           ||----w |
           ||     ||

```

`uvx`를 사용하면 도구는 임시로 만든 격리된 환경에 설치됩니다.

!!! note

    [_프로젝트_](../concepts/projects/index.md)에서 도구를 실행하고 있고 그 도구에 프로젝트 설치가 필요하다면(예:
    `pytest`나 `mypy`를 사용할 때), `uvx` 대신 [`uv run`](projects.md#running-commands)을 사용하는 것이
    좋습니다. 그러지 않으면 도구가 프로젝트와 격리된 가상 환경에서 실행됩니다.

    프로젝트가 플랫 구조라면(예: 모듈에 `src` 디렉터리를 사용하지 않는 경우) 프로젝트 자체를 설치할 필요가 없으므로
    `uvx`를 사용해도 됩니다. 이 경우 `uv run`은 프로젝트의 의존성에서 도구의 버전을 고정하려는 때에만 이점이
    있습니다.

## 패키지 이름이 다른 명령

`uvx ruff`를 호출하면 uv는 `ruff` 명령을 제공하는 `ruff` 패키지를 설치합니다. 하지만 패키지와 명령의 이름이
다른 경우도 있습니다.

`--from` 옵션을 사용하면 특정 패키지의 명령을 호출할 수 있습니다. 예를 들어 `httpie`가 제공하는 `http`는 다음과
같습니다:

```console
$ uvx --from httpie http
```

## 특정 버전 요청하기

특정 버전의 도구를 실행하려면 `command@<version>`을 사용하세요:

```console
$ uvx ruff@0.3.0 check
```

최신 버전의 도구를 실행하려면 `command@latest`를 사용하세요:

```console
$ uvx ruff@latest check
```

위와 같이 `--from` 옵션으로 패키지 버전을 지정할 수도 있습니다:

```console
$ uvx --from 'ruff==0.3.0' ruff check
```

또는 버전 범위로 제한할 수 있습니다:

```console
$ uvx --from 'ruff>0.2.0,<0.3.0' ruff check
```

`@` 구문은 정확한 버전 외에는 사용할 수 없습니다.

## extra 요청하기

`--from` 옵션을 사용하여 extra가 포함된 도구를 실행할 수 있습니다:

```console
$ uvx --from 'mypy[faster-cache,reports]' mypy --xml-report mypy_report
```

버전 선택과 함께 사용할 수도 있습니다:

```console
$ uvx --from 'mypy[faster-cache,reports]==1.13.0' mypy --xml-report mypy_report
```

## 다른 소스 요청하기

`--from` 옵션을 사용하여 대체 소스에서 설치할 수도 있습니다.

예를 들어 git에서 가져오려면 다음과 같이 합니다:

```console
$ uvx --from git+https://github.com/httpie/cli httpie
```

이름을 지정한 브랜치의 최신 커밋을 가져올 수도 있습니다:

```console
$ uvx --from git+https://github.com/httpie/cli@master httpie
```

또는 특정 태그를 가져올 수 있습니다:

```console
$ uvx --from git+https://github.com/httpie/cli@3.2.4 httpie
```

특정 커밋도 가져올 수 있습니다:

```console
$ uvx --from git+https://github.com/httpie/cli@2843b87 httpie
```

또는 [Git LFS](https://git-lfs.com) 지원과 함께 가져올 수 있습니다:

```console
$ uvx --lfs --from git+https://github.com/astral-sh/lfs-cowsay lfs-cowsay
```

## 플러그인이 있는 명령

추가 의존성을 포함할 수 있습니다. 예를 들어 `mkdocs`를 실행할 때 `mkdocs-material`을 포함하려면 다음과 같이
합니다:

```console
$ uvx --with mkdocs-material mkdocs --help
```

## 도구 설치하기

도구를 자주 사용한다면 `uvx`를 반복해서 호출하는 대신, 지속되는 환경에 설치하고 `PATH`에 추가하는 것이
유용합니다.

!!! tip

    `uvx`는 `uv tool run`의 편리한 별칭입니다. 도구를 다루는 다른 모든 명령에는 전체 접두사 `uv tool`이
    필요합니다.

`ruff`를 설치하려면 다음과 같이 합니다:

```console
$ uv tool install ruff
```

도구를 설치하면 실행 파일이 `PATH`에 있는 `bin` 디렉터리에 놓이므로 uv 없이 도구를 실행할 수 있습니다.
디렉터리가 `PATH`에 없으면 경고가 표시되며, `uv tool update-shell`을 사용하여 `PATH`에 추가할 수 있습니다.

`ruff`를 설치하면 사용할 수 있어야 합니다:

```console
$ ruff --version
```

`uv pip install`과 달리, 도구를 설치해도 그 모듈을 현재 환경에서 사용할 수 있게 되지는 않습니다. 예를 들어
다음 명령은 실패합니다:

```console
$ python -c "import ruff"
```

이러한 격리는 도구, 스크립트, 프로젝트의 의존성 사이에 상호 작용과 충돌을 줄이는 데 중요합니다.

`uvx`와 달리 `uv tool install`은 _패키지_ 단위로 작동하며, 도구가 제공하는 모든 실행 파일을 설치합니다.

예를 들어 다음은 `http`, `https`, `httpie` 실행 파일을 설치합니다:

```console
$ uv tool install httpie
```

또한 `--from` 없이 패키지 버전을 포함할 수 있습니다:

```console
$ uv tool install 'httpie>0.1.0'
```

패키지 소스도 마찬가지입니다:

```console
$ uv tool install git+https://github.com/httpie/cli
```

또는 [Git LFS](https://git-lfs.com)를 사용하는 패키지 소스는 다음과 같습니다:

```console
$ uv tool install --lfs git+https://github.com/astral-sh/lfs-cowsay
```

`uvx`와 마찬가지로 설치할 때 추가 패키지를 포함할 수 있습니다:

```console
$ uv tool install mkdocs --with mkdocs-material
```

`--with-executables-from` 플래그를 사용하면 관련된 여러 실행 파일을 같은 도구 환경에 함께 설치할 수
있습니다. 예를 들어 다음은 `ansible`의 실행 파일과 함께 `ansible-core`와 `ansible-lint`가 제공하는 실행
파일을 설치합니다:

```console
$ uv tool install --with-executables-from ansible-core,ansible-lint ansible
```

## 도구 업그레이드하기

도구를 업그레이드하려면 `uv tool upgrade`를 사용하세요:

```console
$ uv tool upgrade ruff
```

도구를 업그레이드할 때는 설치할 때 지정한 버전 제약 조건을 따릅니다. 예를 들어
`uv tool install "ruff>=0.3,<0.4"`를 실행한 다음 `uv tool upgrade ruff`를 실행하면 Ruff를
`>=0.3,<0.4` 범위의 최신 버전으로 업그레이드합니다.

버전 제약 조건을 바꾸려면 `uv tool install`로 도구를 다시 설치하세요:

```console
$ uv tool install "ruff>=0.4"
```

모든 도구를 업그레이드하려면 다음과 같이 합니다:

```console
$ uv tool upgrade --all
```

## Python 버전 요청하기

기본적으로 uv는 도구를 실행, 설치, 업그레이드할 때 기본 Python 인터프리터(처음 찾은 것)를 사용합니다.
`--python` 옵션으로 사용할 Python 인터프리터를 지정할 수 있습니다.

예를 들어 도구를 실행할 때 특정 Python 버전을 요청하려면 다음과 같이 합니다:

```console
$ uvx --python 3.10 ruff
```

또는 도구를 설치할 때는 다음과 같이 합니다:

```console
$ uv tool install --python 3.10 ruff
```

또는 도구를 업그레이드할 때는 다음과 같이 합니다:

```console
$ uv tool upgrade --python 3.10 ruff
```

Python 버전을 요청하는 방법은 [Python 버전](../concepts/python-versions.md#requesting-a-version) 개념
페이지를 참조하세요.

## 레거시 Windows 스크립트

도구는
[레거시 setuptools 스크립트](https://packaging.python.org/en/latest/guides/distributing-packages-using-setuptools/#scripts)
실행도 지원합니다. 이러한 스크립트는 설치하면 `$(uv tool dir)\<tool-name>\Scripts`에서 사용할 수 있습니다.

현재는 확장자가 `.ps1`, `.cmd`, `.bat`인 레거시 스크립트만 지원합니다.

예를 들어 명령 프롬프트 스크립트를 실행하려면 다음과 같이 합니다:

```console
$ uv tool run --from nuitka==2.6.7 nuitka.cmd --version
```

또한 확장자를 지정할 필요가 없습니다. `uvx`가 `.ps1`, `.cmd`, `.bat` 순서로 끝나는 파일을 자동으로 찾아
실행합니다.

```console
$ uv tool run --from nuitka==2.6.7 nuitka --version
```

## 다음 단계

uv로 도구를 관리하는 방법을 더 알아보려면 [도구 개념](../concepts/tools.md) 페이지와
[명령 레퍼런스](https://docs.astral.sh/uv/reference/cli/#uv-tool)를 참조하세요.

또는 계속 읽어 [프로젝트에서 작업](projects.md)하는 방법을 알아보세요.
