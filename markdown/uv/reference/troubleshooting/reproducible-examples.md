<!-- 원문: https://docs.astral.sh/uv/reference/troubleshooting/reproducible-examples/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 재현 가능한 예제

## 재현 가능한 예제가 중요한 이유

최소한의 재현 가능한 예제(MRE)는 버그를 수정하는 데 필수적입니다. 문제를 재현하는 데 사용할 수 있는 예제가 없으면 유지
관리자는 문제를 디버그하거나 수정되었는지 테스트할 수 없습니다. 예제가 최소한이 아니라면, 즉 이슈와 관련 없는 내용이 많이
포함되어 있다면 유지 관리자가 문제의 근본 원인을 파악하는 데 훨씬 오래 걸릴 수 있습니다.

## 재현 가능한 예제를 작성하는 방법

재현 가능한 예제를 작성할 때의 목표는 다른 사람이 예제를 재현하는 데 필요한 모든 맥락을 제공하는 것입니다. 여기에는
다음이 포함됩니다:

- 사용 중인 플랫폼(예: 운영 체제와 아키텍처)
- 관련 시스템 상태(예: 명시적으로 설정한 환경 변수)
- uv의 버전
- 관련된 다른 도구의 버전
- 관련 파일(`uv.lock`, `pyproject.toml` 등)
- 실행할 명령

재현 예제를 최소한으로 만들려면 가능한 한 많은 의존성, 설정, 파일을 제거하세요. 공유하기 전에 반드시 재현 예제를
테스트하세요. 재현 예제의 상세 로그를 포함하는 것을 권장합니다. 사용자의 머신에서는 로그가 중요한 부분에서 다를 수
있습니다. 로그가 매우 길면 [Gist](https://gist.github.com)를 사용하는 것이 도움이 될 수 있습니다.

아래에서는 재현 가능한 예제를 만들고 공유하기 위한 몇 가지 구체적인
[전략](#strategies-for-reproducible-examples)을 다룹니다.

!!! tip

    [Stack Overflow](https://stackoverflow.com/help/minimal-reproducible-example)에 MRE 작성의 기본 사항에 대한 훌륭한
    가이드가 있습니다.

## 재현 가능한 예제를 위한 전략

### Docker 이미지

Docker 이미지는 완전히 자체 완결적이므로, Docker 이미지를 작성하는 것이 재현 가능한 예제를 공유하는 가장 좋은 방법인
경우가 많습니다. 즉, 재현하는 사람의 시스템 상태가 문제에 영향을 주지 않습니다.

!!! note

    Docker 이미지를 사용하는 것은 이슈를 Linux에서 재현할 수 있는 경우에만 가능합니다. macOS를 사용한다면 먼저 Linux에서도
    이슈가 발생하는지 확인하세요. 일부 버그는 운영 체제에만 해당합니다. Docker로 Windows 컨테이너를 실행하는 것도 가능하지만
    일반적이지는 않습니다. 이러한 종류의 버그는 대신 [스크립트](#script)로 보고해야 합니다.

uv로 Docker MRE를 작성할 때는 [uv의 Docker 이미지](../../guides/integration/docker.md#available-images) 중 하나로
시작하는 것이 가장 좋습니다. 이때 반드시 uv의 특정 버전으로 고정하세요.

```Dockerfile
FROM ghcr.io/astral-sh/uv:0.14.0-debian-slim
```

Docker 이미지는 시스템과 격리되어 있지만, 빌드는 기본적으로 시스템의 아키텍처를 사용합니다. 재현 예제를 공유할 때
플랫폼을 명시적으로 설정하면 재현하는 사람이 예상된 동작을 얻도록 할 수 있습니다. uv는 `linux/amd64`(예: Intel 또는
AMD)와 `linux/arm64`(예: Apple M 시리즈 또는 ARM)용 이미지를 게시합니다.

```Dockerfile
FROM --platform=linux/amd64 ghcr.io/astral-sh/uv:0.14.0-debian-slim
```

Docker 이미지는 명령으로 구성할 수 있는 이슈를 재현하는 데 가장 적합합니다. 예:

```Dockerfile
FROM --platform=linux/amd64 ghcr.io/astral-sh/uv:0.14.0-debian-slim

RUN uv init /mre
WORKDIR /mre
RUN uv add pydantic
RUN uv sync
RUN uv run -v python -c "import pydantic"
```

하지만 이미지에 파일을 인라인으로 쓸 수도 있습니다:

```Dockerfile
FROM --platform=linux/amd64 ghcr.io/astral-sh/uv:0.14.0-debian-slim

COPY <<EOF /mre/pyproject.toml
[project]
name = "example"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
requires-python = ">=3.12"
dependencies = ["pydantic"]
EOF

WORKDIR /mre
RUN uv lock
```

많은 파일을 써야 한다면 [Git 저장소](#git-repository)를 만들어 게시하는 것이 더 좋습니다. 이러한 방법을 결합하여
저장소에 `Dockerfile`을 포함할 수 있습니다.

Docker 재현 예제를 공유할 때는 빌드 로그를 포함하면 도움이 됩니다. 캐싱과 화려한 출력을 비활성화하면 빌드 단계의 출력을
더 많이 볼 수 있습니다:

```console
docker build . --progress plain --no-cache
```

### 스크립트

[컨테이너](#docker-image)에서 재현할 수 없는 플랫폼별 버그를 보고할 때는 버그를 재현하는 데 사용할 수 있는 명령을
보여주는 스크립트를 포함하는 것이 모범 사례입니다. 예:

```bash
uv init
uv add pydantic
uv sync
uv run -v python -c "import pydantic"
```

재현 예제에 많은 파일이 필요하다면 [Git 저장소](#git-repository)를 사용하여 공유하세요.

스크립트 외에도 실패의 _상세_ 로그(즉, `-v` 플래그를 사용한 로그)와 전체 오류 메시지를 포함하세요.

스크립트가 외부 상태에 의존할 때는 반드시 그 정보를 공유하세요. 예를 들어 Windows에서 스크립트를 작성했고, `choco`로
설치한 Python 버전을 사용하며, PowerShell 6.2에서 실행된다면 보고서에 이를 포함해 주세요.

### Git 저장소

Git 저장소 재현 예제를 공유할 때는 문제를 재현하는 [스크립트](#script)나, 더 좋게는
[Dockerfile](#docker-image)을 포함하세요. 스크립트의 첫 단계는 저장소를 복제하고 특정 커밋을 체크아웃하는 것이어야
합니다:

```console
$ git clone https://github.com/<user>/<project>.git
$ cd <project>
$ git checkout <commit>
$ <commands to produce error>
```

[GitHub UI](https://github.com/new)나 `gh` CLI로 새 저장소를 빠르게 만들 수 있습니다:

```console
$ gh repo create uv-mre-1234 --clone
```

재현 예제에 Git 저장소를 사용할 때는 문제를 재현하는 데 필요하지 않은 파일이나 설정을 제외하여 내용을 _최소화_ 하는 것을
잊지 마세요.
