<!-- 원문: https://docs.astral.sh/uv/concepts/tools/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 도구

도구(tool)는 명령줄 인터페이스를 제공하는 Python 패키지입니다.

!!! note

    도구 인터페이스를 다루는 방법에 대한 소개는 [도구 가이드](../guides/tools.md)를 참조하세요. 이 문서에서는 도구
    관리의 세부 사항을 설명합니다.

## `uv tool` 인터페이스

uv에는 도구와 상호 작용하기 위한 전용 인터페이스가 포함되어 있습니다. `uv tool run`을 사용하면 도구를 설치하지 않고
호출할 수 있으며, 이 경우 도구의 의존성은 현재 프로젝트와 격리된 임시 가상 환경에 설치됩니다.

도구를 설치하지 않고 실행하는 일이 매우 흔하므로 `uv tool run`의 별칭으로 `uvx`가 제공됩니다. 두 명령은 완전히
동일합니다. 간결하게 표현하기 위해 문서에서는 대부분 `uv tool run` 대신 `uvx`를 사용합니다.

`uv tool install`로 도구를 설치할 수도 있으며, 이 경우 도구의 실행 파일을
[`PATH`에서 사용할 수 있습니다](#tool-executables). 이때도 격리된 가상 환경을 사용하지만, 명령이 완료되어도 제거되지
않습니다.

## 실행과 설치

대부분의 경우 도구를 설치하는 것보다 `uvx`로 실행하는 것이 더 적절합니다. 도구를 설치하는 것은 시스템의 다른
프로그램에서 도구를 사용할 수 있어야 할 때 유용합니다. 예를 들어 직접 제어하지 않는 스크립트가 도구를 요구하거나,
Docker 이미지에서 사용자가 도구를 사용할 수 있게 하려는 경우입니다.

## 도구 환경

`uvx`로 도구를 실행하면 가상 환경이 uv 캐시 디렉터리에 저장되며 일회용으로 취급됩니다. 즉, `uv cache clean`을
실행하면 환경이 삭제됩니다. 환경은 반복 호출의 오버헤드를 줄이기 위해서만 캐시됩니다. 환경이 제거되면 새 환경이
자동으로 만들어집니다.

`uv tool install`로 도구를 설치하면 [uv 도구 디렉터리](../reference/storage.md#tools)에 가상 환경이 만들어집니다. 이
환경은 도구를 제거하지 않는 한 제거되지 않습니다. 환경을 직접 삭제하면 도구를 실행할 수 없게 됩니다.

!!! important

    도구 환경은 직접 변경하도록 만들어지지 _않았습니다_. `pip` 작업 등으로 도구 환경을 직접 변경하지 않는 것을 강력히
    권장합니다.

## 도구 버전

특정 버전을 요청하지 않으면 `uv tool install`은 요청한 도구의 사용 가능한 최신 버전을 설치합니다. `uvx`는 _첫 번째
호출에서_ 요청한 도구의 사용 가능한 최신 버전을 사용합니다. 그 뒤로는 다른 버전을 요청하거나, 캐시를 정리하거나,
캐시를 새로 고치지 않는 한 `uvx`는 캐시된 버전의 도구를 사용합니다.

예를 들어 특정 버전의 Ruff를 실행하려면 다음과 같이 합니다:

```console
$ uvx ruff@0.6.0 --version
ruff 0.6.0
```

이후 `uvx`를 호출하면 캐시된 버전이 아니라 최신 버전을 사용합니다.

```console
$ uvx ruff --version
ruff 0.6.2
```

하지만 새 버전의 Ruff가 릴리스되더라도 캐시를 새로 고치지 않으면 사용되지 않습니다.

최신 버전의 Ruff를 요청하고 캐시를 새로 고치려면 `@latest` 접미사를 사용하세요:

```console
$ uvx ruff@latest --version
0.6.2
```

`uv tool install`로 도구를 설치하면 `uvx`는 기본적으로 설치된 버전을 사용합니다.

예를 들어 이전 버전의 Ruff를 설치한 뒤에는:

```console
$ uv tool install ruff==0.5.0
```

`ruff`와 `uvx ruff`의 버전이 같습니다:

```console
$ ruff --version
ruff 0.5.0
$ uvx ruff --version
ruff 0.5.0
```

하지만 최신 버전을 명시적으로 요청하여 설치된 버전을 무시할 수 있습니다. 예:

```console
$ uvx ruff@latest --version
0.6.2
```

또는 `--isolated` 플래그를 사용할 수 있습니다. 이 플래그는 캐시를 새로 고치지 않으면서 설치된 버전을 무시합니다:

```console
$ uvx --isolated ruff --version
0.6.2
```

`uv tool install`도 다음과 같이 `{package}@{version}`과 `{package}@latest` 지정자를 따릅니다:

```console
$ uv tool install ruff@latest
$ uv tool install ruff@0.6.0
```

## 도구 업그레이드하기

도구 환경은 `uv tool upgrade`로 업그레이드하거나, 이후의 `uv tool install` 작업으로 완전히 다시 만들 수 있습니다.

도구 환경의 모든 패키지를 업그레이드하려면 다음과 같이 합니다:

```console
$ uv tool upgrade black
```

도구 환경의 단일 패키지를 업그레이드하려면 다음과 같이 합니다:

```console
$ uv tool upgrade black --upgrade-package click
```

도구를 업그레이드할 때는 도구를 설치할 때 제공한 버전 제약 조건을 따릅니다. 예를 들어
`uv tool install "black>=23,<24"` 다음에 `uv tool upgrade black`을 실행하면 Black이 `>=23,<24` 범위의 최신
버전으로 업그레이드됩니다.

대신 버전 제약 조건을 교체하려면 `uv tool install`로 도구를 다시 설치하세요:

```console
$ uv tool install "black>=24"
```

도구를 업그레이드할 때는 `--prerelease` 같은 설정도 유지됩니다. 예를 들어
`uv tool install black --prerelease allow`를 실행하면 이후의 `uv tool upgrade black` 실행에서 사전 릴리스가
허용됩니다.

[프록시 인덱스](indexes.md#proxy-indexes)의 경우 `uv tool upgrade`는 현재 구성을 사용합니다. 인덱스의 유일한
프록시를 제거하면 uv는 그 인덱스를 직접 조회합니다.

!!! note

    도구를 업그레이드하면 실행 파일이 바뀌지 않았더라도 도구 실행 파일을 다시 설치합니다.

업그레이드하는 동안 패키지를 다시 설치하려면 `--reinstall`과 `--reinstall-package` 옵션을 사용하세요.

도구 환경의 모든 패키지를 다시 설치하려면 다음과 같이 합니다:

```console
$ uv tool upgrade black --reinstall
```

도구 환경의 단일 패키지를 다시 설치하려면 다음과 같이 합니다:

```console
$ uv tool upgrade black --reinstall-package click
```

## 추가 의존성 포함하기

도구를 실행할 때 추가 패키지를 포함할 수 있습니다:

```console
$ uvx --with <extra-package> <tool>
```

도구를 설치할 때도 마찬가지입니다:

```console
$ uv tool install --with <extra-package> <tool-package>
```

`--with` 옵션을 여러 번 제공하여 추가 패키지를 포함할 수 있습니다.

`--with` 옵션은 패키지 지정을 지원하므로 특정 버전을 요청할 수 있습니다:

```console
$ uvx --with <extra-package>==<version> <tool-package>
```

`--with` 옵션 대신 단축형 `-w`를 사용할 수 있습니다:

```console
$ uvx -w <extra-package> <tool-package>
```

요청한 버전이 도구 패키지의 요구 사항과 충돌하면 패키지 해결이 실패하고 명령에서 오류가 발생합니다.

## 추가 패키지의 실행 파일 설치하기

도구를 설치할 때 같은 도구 환경에 추가 패키지의 실행 파일을 포함하고 싶을 수 있습니다. 이는 함께 작동하는 관련 도구가
있거나, 의존성을 공유하는 여러 실행 파일을 설치하려는 경우에 유용합니다.

`--with-executables-from` 옵션을 사용하면 주 도구와 함께 실행 파일을 설치할 추가 패키지를 지정할 수 있습니다:

```console
$ uv tool install --with-executables-from <package1>,<package2> <tool-package>
```

예를 들어 `ansible-core`와 `ansible-lint`의 실행 파일과 함께 Ansible을 설치하려면 다음과 같이 합니다:

```console
$ uv tool install --with-executables-from ansible-core,ansible-lint ansible
```

이렇게 하면 `ansible`, `ansible-core`, `ansible-lint` 패키지의 모든 실행 파일이 같은 도구 환경에 설치되고, 모두
`PATH`에서 사용할 수 있게 됩니다.

`--with-executables-from` 옵션은 다른 설치 옵션과 함께 사용할 수 있습니다:

```console
$ uv tool install --with-executables-from ansible-core --with mkdocs-material ansible
```

`--with-executables-from`은 다음과 같은 점에서 `--with`와 다릅니다:

- `--with`는 추가 패키지를 의존성으로 포함하지만 실행 파일은 설치하지 않습니다
- `--with-executables-from`은 패키지를 의존성으로 포함하고 실행 파일도 설치합니다

## Python 버전

각 도구 환경은 특정 Python 버전에 연결됩니다. 이때 uv가 만드는 다른 가상 환경과 동일한 Python 버전
[탐색 로직](python-versions.md#discovery-of-python-versions)을 사용하지만, `.python-version` 파일이나
`pyproject.toml`의 `requires-python` 값처럼 전역이 아닌 Python 버전 요청은 무시합니다.

`--python` 옵션을 사용하여 특정 버전을 요청할 수 있습니다. 자세한 내용은
[Python 버전](python-versions.md) 문서를 참조하세요.

도구가 사용하는 Python 버전을 _제거하면_ 도구 환경이 손상되어 도구를 사용할 수 없게 될 수 있습니다.

## 도구 실행 파일

도구 실행 파일에는 Python 패키지가 제공하는 모든 콘솔 진입점, 스크립트 진입점, 바이너리 스크립트가 포함됩니다. 도구
실행 파일은 Unix에서는 [실행 파일 디렉터리](../reference/storage.md#tool-executables)에 심볼릭 링크로 연결되고
Windows에서는 복사됩니다.

!!! note

    도구 패키지의 의존성이 제공하는 실행 파일은 설치되지 않습니다.

셸에서 도구 실행 파일을 사용하려면 [실행 파일 디렉터리](../reference/storage.md#executable-directory)가 `PATH`
변수에 있어야 합니다. `PATH`에 없으면 경고가 표시됩니다. `uv tool update-shell` 명령을 사용하여 일반적인 셸 구성
파일의 `PATH`에 실행 파일 디렉터리를 추가할 수 있습니다.

### 실행 파일 덮어쓰기

도구를 설치할 때 이전에 uv가 설치하지 않은 실행 파일은 실행 파일 디렉터리에서 덮어쓰지 않습니다. 예를 들어 `pipx`로
도구를 설치한 적이 있다면 `uv tool install`은 실패합니다. `--force` 플래그를 사용하여 이 동작을 재정의할 수
있습니다.

## `uv run`과의 관계

`uv tool run <name>`(또는 `uvx <name>`) 호출은 다음과 거의 동등합니다:

```console
$ uv run --no-project --with <name> -- <name>
```

하지만 uv의 도구 인터페이스를 사용할 때는 몇 가지 주목할 만한 차이가 있습니다:

- `--with` 옵션이 필요하지 않습니다. 필요한 패키지는 명령 이름에서 추론됩니다.
- 임시 환경은 전용 위치에 캐시됩니다.
- `--no-project` 플래그가 필요하지 않습니다. 도구는 항상 프로젝트와 격리되어 실행됩니다.
- 도구가 이미 설치되어 있으면 `uv tool run`은 설치된 버전을 사용하지만 `uv run`은 사용하지 않습니다.

`pytest`나 `mypy`를 실행할 때처럼 도구를 프로젝트와 격리하지 않아야 한다면 `uv tool run` 대신 `uv run`을 사용해야
합니다.
