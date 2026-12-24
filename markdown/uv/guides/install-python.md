<!-- 원문: https://docs.astral.sh/uv/guides/install-python/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Python 설치하기

시스템에 Python이 이미 설치되어 있으면 uv는 별도 구성 없이 이를
[감지하여 사용합니다](#using-existing-python-versions). 하지만 uv는 Python 버전을 설치하고 관리할 수도
있습니다. uv는 없는 Python 버전을 필요에 따라 [자동으로 설치](#automatic-python-downloads)하므로, 시작하기
위해 Python을 설치할 필요가 없습니다.

## 시작하기

최신 Python 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install
```

!!! note

    Python은 배포 가능한 공식 바이너리를 게시하지 않습니다. 그래서 uv는 Astral의
    [`python-build-standalone`](https://github.com/astral-sh/python-build-standalone) 프로젝트가
    제공하는 배포판을 사용합니다. 자세한 내용은
    [Python 배포판](../concepts/python-versions.md#managed-python-distributions) 문서를 참조하세요.

Python을 설치하면 `uv` 명령이 자동으로 사용합니다. uv는 설치된 버전을 `PATH`에도 추가합니다:

```console
$ python3.15
```

기본적으로 uv는 _버전이 붙은_ 실행 파일만 설치합니다. `python`과 `python3` 실행 파일을 설치하려면 실험적
옵션인 `--default`를 포함하세요:

```console
$ uv python install --default
```

!!! tip

    자세한 내용은
    [Python 실행 파일 설치](../concepts/python-versions.md#installing-python-executables) 문서를
    참조하세요.

## 특정 버전 설치하기

특정 Python 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install 3.12
```

여러 Python 버전을 설치하려면 다음과 같이 합니다:

```console
$ uv python install 3.11 3.12
```

PyPy와 같은 대체 Python 구현을 설치하려면 다음과 같이 합니다:

```console
$ uv python install pypy@3.10
```

자세한 내용은 [`python install`](../concepts/python-versions.md#installing-a-python-version) 문서를
참조하세요.

## Python 재설치하기

uv가 관리하는 Python 버전을 재설치하려면 `--reinstall`을 사용하세요. 예:

```console
$ uv python install --reinstall
```

이렇게 하면 이전에 설치한 모든 Python 버전이 재설치됩니다. Python 배포판은 계속 개선되고 있으므로, Python
버전이 바뀌지 않더라도 재설치하면 버그가 해결될 수 있습니다.

## 설치된 Python 보기

사용 가능한 Python 버전과 설치된 Python 버전을 보려면 다음과 같이 합니다:

```console
$ uv python list
```

자세한 내용은 [`python list`](../concepts/python-versions.md#viewing-available-python-versions)
문서를 참조하세요.

## Python 자동 다운로드

uv를 사용하기 위해 Python을 명시적으로 설치할 필요는 없습니다. 기본적으로 uv는 Python 버전이 필요할 때
자동으로 다운로드합니다. 예를 들어 다음은 Python 3.12가 설치되어 있지 않으면 다운로드합니다:

```console
$ uvx python@3.12 -c "print('hello world')"
```

특정 Python 버전을 요청하지 않더라도 uv는 필요하면 최신 버전을 다운로드합니다. 예를 들어 시스템에 Python
버전이 하나도 없다면, 다음은 새 가상 환경을 만들기 전에 Python을 설치합니다:

```console
$ uv venv
```

!!! tip

    Python이 다운로드되는 시점을 더 세밀하게 제어하고 싶다면 자동 다운로드를
    [쉽게 비활성화](../concepts/python-versions.md#disabling-automatic-python-downloads)할 수 있습니다.

<!-- TODO(zanieb): Restore when Python shim management is added
Note that when an automatic Python installation occurs, the `python` command will not be added to the shell. Use `uv python install-shim` to ensure the `python` shim is installed.
-->

## 기존 Python 버전 사용하기

시스템에 설치된 Python이 있으면 uv는 이를 사용합니다. 이 동작에는 구성이 필요 없습니다. 시스템 Python이 실행한
명령의 요구 사항을 만족하면 uv는 시스템 Python을 사용합니다. 자세한 내용은
[Python 탐색](../concepts/python-versions.md#discovery-of-python-versions) 문서를 참조하세요.

uv가 시스템 Python을 사용하도록 강제하려면 `--no-managed-python` 플래그를 지정하세요. 자세한 내용은
[Python 버전 선호도](../concepts/python-versions.md#requiring-or-disabling-managed-python-versions)
문서를 참조하세요.

## Python 버전 업그레이드하기

Python 버전을 지원되는 최신 패치 릴리스로 업그레이드하려면 다음과 같이 합니다:

```console
$ uv python upgrade 3.12
```

uv가 관리하는 모든 Python 버전을 업그레이드하려면 다음과 같이 합니다:

```console
$ uv python upgrade
```

자세한 내용은 [`python upgrade`](../concepts/python-versions.md#upgrading-python-versions) 문서를
참조하세요.

## 다음 단계

`uv python`에 대해 더 알아보려면 [Python 버전 개념](../concepts/python-versions.md) 페이지와
[명령 레퍼런스](https://docs.astral.sh/uv/reference/cli/#uv-python)를 참조하세요.

또는 계속 읽어 uv로 [스크립트를 실행](scripts.md)하고 Python을 호출하는 방법을 알아보세요.
