<!-- 원문: https://docs.astral.sh/uv/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# uv

Rust로 작성된 매우 빠른 Python 패키지 및 프로젝트 매니저입니다.

<p align="center">
  <img alt="벤치마크 결과를 보여주는 막대그래프." src="https://github.com/astral-sh/uv/assets/1309177/629e59c0-9c6e-4013-9ad4-adb2bcf5080d#only-light">
</p>

<p align="center">
  <img alt="벤치마크 결과를 보여주는 막대그래프." src="https://github.com/astral-sh/uv/assets/1309177/03aa9163-1c79-4a87-a31d-7a9311ed9310#only-dark">
</p>

<p align="center">
  <i>따뜻한 캐시(warm cache)로 <a href="https://trio.readthedocs.io/">Trio</a>의 의존성을 설치하는 모습.</i>
</p>

## 주요 특징

- `pip`, `pip-tools`, `pipx`, `poetry`, `pyenv`, `twine`, `virtualenv` 등을 대체하는 하나의
  도구입니다.
- `pip`보다 [10~100배 빠릅니다](https://github.com/astral-sh/uv/blob/main/BENCHMARKS.md).
- [범용 lockfile](concepts/projects/layout.md#the-lockfile)과 함께
  [포괄적인 프로젝트 관리](#projects)를 제공합니다.
- [인라인 의존성 메타데이터](guides/scripts.md#declaring-script-dependencies)를 지원하며
  [스크립트를 실행합니다](#scripts).
- Python 버전을 [설치하고 관리합니다](#python-versions).
- Python 패키지로 배포된 도구를 [실행하고 설치합니다](#tools).
- 익숙한 CLI로 성능을 높일 수 있는 [pip 호환 인터페이스](#the-pip-interface)를 포함합니다.
- 확장 가능한 프로젝트를 위해 Cargo 방식의 [워크스페이스](concepts/projects/workspaces.md)를
  지원합니다.
- 의존성 중복을 제거하는 [전역 캐시](concepts/cache.md)로 디스크 공간을 효율적으로 사용합니다.
- Rust나 Python 없이 `curl` 또는 `pip`으로 설치할 수 있습니다.
- macOS, Linux, Windows를 지원합니다.

uv는 [Ruff](https://github.com/astral-sh/ruff)를 만든 [Astral](https://astral.sh)이
지원합니다.

## 설치

공식 독립 실행형 설치 프로그램으로 uv를 설치하세요:

=== "macOS 및 Linux"

    ```console
    $ curl -LsSf https://astral.sh/uv/install.sh | sh
    ```

=== "Windows"

    ```pwsh-session
    PS> powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
    ```

그런 다음 [첫 단계](getting-started/first-steps.md)를 확인하거나, 간단한 개요를 계속 읽어 보세요.

!!! tip

    uv는 pip, Homebrew 등으로도 설치할 수 있습니다. 모든 방법은
    [설치 페이지](getting-started/installation.md)를 참조하세요.

## 프로젝트

uv는 `rye`나 `poetry`와 비슷하게 프로젝트의 의존성과 환경을 관리하며, lockfile, 워크스페이스
등을 지원합니다:

```console
$ uv init example
Initialized project `example` at `/home/user/example`

$ cd example

$ uv add ruff
Creating virtual environment at: .venv
Resolved 2 packages in 170ms
   Built example @ file:///home/user/example
Prepared 2 packages in 627ms
Installed 2 packages in 1ms
 + example==0.1.0 (from file:///home/user/example)
 + ruff==0.5.4

$ uv run ruff check
All checks passed!

$ uv lock
Resolved 2 packages in 0.33ms

$ uv sync
Resolved 2 packages in 0.70ms
Checked 1 package in 0.02ms
```

시작하려면 [프로젝트 가이드](guides/projects.md)를 참조하세요.

uv는 uv로 관리하지 않는 프로젝트라도 빌드하고 게시할 수 있습니다. 자세한 내용은
[패키징 가이드](guides/package.md)를 참조하세요.

## 스크립트

uv는 단일 파일 스크립트의 의존성과 환경을 관리합니다.

새 스크립트를 만들고 의존성을 선언하는 인라인 메타데이터를 추가합니다:

```console
$ echo 'import requests; print(requests.get("https://astral.sh"))' > example.py

$ uv add --script example.py requests
Updated `example.py`
```

그런 다음 격리된 가상 환경에서 스크립트를 실행합니다:

```console
$ uv run example.py
Reading inline script metadata from: example.py
Installed 5 packages in 12ms
<Response [200]>
```

시작하려면 [스크립트 가이드](guides/scripts.md)를 참조하세요.

## 도구

uv는 `pipx`와 비슷하게 Python 패키지가 제공하는 명령줄 도구를 실행하고 설치합니다.

`uvx`(`uv tool run`의 별칭)를 사용하여 임시 환경에서 도구를 실행합니다:

```console
$ uvx pycowsay 'hello world!'
Resolved 1 package in 167ms
Installed 1 package in 9ms
 + pycowsay==0.0.0.2
  """

  ------------
< hello world! >
  ------------
   \   ^__^
    \  (oo)\_______
       (__)\       )\/\
           ||----w |
           ||     ||
```

`uv tool install`로 도구를 설치합니다:

```console
$ uv tool install ruff
Resolved 1 package in 6ms
Installed 1 package in 2ms
 + ruff==0.5.4
Installed 1 executable: ruff

$ ruff --version
ruff 0.5.4
```

시작하려면 [도구 가이드](guides/tools.md)를 참조하세요.

## Python 버전

uv는 Python을 설치하고 버전 사이를 빠르게 전환할 수 있게 합니다.

여러 Python 버전을 설치합니다:

```console
$ uv python install 3.10 3.11 3.12
Searching for Python versions matching: Python 3.10
Searching for Python versions matching: Python 3.11
Searching for Python versions matching: Python 3.12
Installed 3 versions in 3.42s
 + cpython-3.10.14-macos-aarch64-none
 + cpython-3.11.9-macos-aarch64-none
 + cpython-3.12.4-macos-aarch64-none
```

필요에 따라 Python 버전을 다운로드합니다:

```console
$ uv venv --python 3.12.0
Using CPython 3.12.0
Creating virtual environment at: .venv
Activate with: source .venv/bin/activate

$ uv run --python pypy@3.8 -- python
Python 3.8.16 (a9dbdca6fc3286b0addd2240f11d97d8e8de187a, Dec 29 2022, 11:45:30)
[PyPy 7.3.11 with GCC Apple LLVM 13.1.6 (clang-1316.0.21.2.5)] on darwin
Type "help", "copyright", "credits" or "license" for more information.
>>>>
```

현재 디렉터리에서 특정 Python 버전을 사용합니다:

```console
$ uv python pin 3.11
Pinned `.python-version` to `3.11`
```

시작하려면 [Python 설치 가이드](guides/install-python.md)를 참조하세요.

## pip 인터페이스

uv는 자주 쓰는 `pip`, `pip-tools`, `virtualenv` 명령을 그대로 대체할 수 있는 기능을 제공합니다.

uv는 의존성 버전 재정의, 플랫폼 독립적 해결, 재현 가능한 해결, 대체 해결 전략 등의 고급 기능으로 이들의
인터페이스를 확장합니다.

`uv pip` 인터페이스를 사용하면 기존 워크플로를 바꾸지 않고 uv로 마이그레이션하면서 10~100배의 속도
향상을 경험할 수 있습니다.

요구 사항을 플랫폼 독립적인 요구 사항 파일로 컴파일합니다:

```console
$ uv pip compile requirements.in \
   --universal \
   --output-file requirements.txt
Resolved 43 packages in 12ms
```

가상 환경을 만듭니다:

```console
$ uv venv
Using CPython 3.12.3
Creating virtual environment at: .venv
Activate with: source .venv/bin/activate
```

고정된 요구 사항을 설치합니다:

```console
$ uv pip sync requirements.txt
Resolved 43 packages in 11ms
Installed 43 packages in 208ms
 + babel==2.15.0
 + black==24.4.2
 + certifi==2024.7.4
 ...
```

시작하려면 [pip 인터페이스 문서](pip/index.md)를 참조하세요.

## 더 알아보기

[첫 단계](getting-started/first-steps.md)를 확인하거나 바로 [가이드](guides/index.md)로 이동하여
uv를 사용해 보세요.
