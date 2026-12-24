<!-- 원문: https://docs.astral.sh/uv/concepts/projects/run/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 프로젝트에서 명령 실행하기

프로젝트에서 작업할 때 프로젝트는 `.venv`의 가상 환경에 설치됩니다. 이 환경은 기본적으로 현재 셸과 격리되어 있으므로,
`python -c "import example"`처럼 프로젝트가 필요한 호출은 실패합니다. 대신 `uv run`을 사용하여 프로젝트 환경에서
명령을 실행하세요:

```console
$ uv run python -c "import example"
```

`run`을 사용하면 uv는 주어진 명령을 실행하기 전에 프로젝트 환경이 최신 상태인지 확인합니다.

주어진 명령은 프로젝트 환경에서 제공하는 것일 수도 있고 그 밖에 있는 것일 수도 있습니다. 예:

```console
$ # Presuming the project provides `example-cli`
$ uv run example-cli foo

$ # Running a `bash` script that requires the project to be available
$ uv run bash scripts/foo.sh
```

## 추가 의존성 요청하기

호출할 때마다 추가 의존성이나 다른 버전의 의존성을 요청할 수 있습니다.

`--with` 옵션을 사용하여 해당 호출에 의존성을 포함합니다. 예를 들어 다른 버전의 `httpx`를 요청하려면 다음과 같이
합니다:

```console
$ uv run --with httpx==0.26.0 python -c "import httpx; print(httpx.__version__)"
0.26.0
$ uv run --with httpx==0.25.0 python -c "import httpx; print(httpx.__version__)"
0.25.0
```

요청한 버전은 프로젝트의 요구 사항과 관계없이 적용됩니다. 예를 들어 프로젝트가 `httpx==0.24.0`을 요구하더라도 위의
출력은 같습니다.

## 스크립트 실행하기

인라인 메타데이터를 선언한 스크립트는 프로젝트와 격리된 환경에서 자동으로 실행됩니다. 자세한 내용은
[스크립트 가이드](../../guides/scripts.md#declaring-script-dependencies)를 참조하세요.

예를 들어 다음과 같은 스크립트가 있을 때:

```python title="example.py"
# /// script
# dependencies = [
#   "httpx",
# ]
# ///

import httpx

resp = httpx.get("https://peps.python.org/api/peps.json")
data = resp.json()
print([(k, v["title"]) for k, v in data.items()][:10])
```

`uv run example.py`를 호출하면 나열된 의존성만 사용하여 프로젝트와 _격리된_ 상태로 실행됩니다.

## Windows의 레거시 스크립트

[레거시 setuptools 스크립트](https://packaging.python.org/en/latest/guides/distributing-packages-using-setuptools/#scripts)가
지원됩니다. 이러한 유형의 스크립트는 setuptools가 `.venv\Scripts`에 설치하는 추가 파일입니다.

현재 확장자가 `.ps1`, `.cmd`, `.bat`인 레거시 스크립트만 지원됩니다.

예를 들어 명령 프롬프트 스크립트를 실행하려면 다음과 같이 합니다:

```console
$ uv run --with nuitka==2.6.7 -- nuitka.cmd --version
```

또한 확장자를 지정할 필요가 없습니다. `uv`가 실행 순서에 따라 `.ps1`, `.cmd`, `.bat`로 끝나는 파일을 자동으로
찾습니다.

```console
$ uv run --with nuitka==2.6.7 -- nuitka --version
```

## 시그널 처리

uv는 실패했을 때 더 나은 오류 메시지를 제공하기 위해, 생성된 명령에 프로세스의 제어권을 넘기지 않습니다. 따라서 uv는
요청된 명령이 실행되는 자식 프로세스에 일부 시그널을 전달할 책임이 있습니다.

Unix 시스템에서 uv는 (SIGKILL, SIGCHLD, SIGIO, SIGPOLL을 제외한) 대부분의 시그널을 자식 프로세스에 전달합니다.
터미널은 Ctrl-C를 누르면 포그라운드 프로세스 그룹에 SIGINT를 보내므로, uv는 SIGINT가 두 번 이상 전송되거나 자식
프로세스 그룹이 uv의 그룹과 다를 때만 SIGINT를 자식 프로세스에 전달합니다.

Windows에서 uv는 자식 프로세스가 처리할 수 있도록 Ctrl-C와 Ctrl-Break 이벤트를 무시합니다. uv는 자식 프로세스가
종료될 때까지 기다린 다음 그 종료 코드를 반환합니다.
