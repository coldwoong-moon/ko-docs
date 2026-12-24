<!-- 원문: https://docs.astral.sh/uv/guides/integration/fastapi/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# FastAPI와 함께 uv 사용하기

[FastAPI](https://github.com/fastapi/fastapi)는 현대적인 고성능 Python 웹 프레임워크입니다. uv를 사용하여
의존성 설치, 환경 관리, FastAPI 애플리케이션 실행 등 FastAPI 프로젝트를 관리할 수 있습니다.

!!! note

    이 가이드의 소스 코드는 [uv-fastapi-example](https://github.com/astral-sh/uv-fastapi-example) 저장소에서
    볼 수 있습니다.

## 기존 FastAPI 프로젝트 마이그레이션하기

예를 들어 [FastAPI 문서](https://fastapi.tiangolo.com/tutorial/bigger-applications/)에 정의된 다음 구조의
샘플 애플리케이션을 살펴보겠습니다:

```plaintext
project
└── app
    ├── __init__.py
    ├── main.py
    ├── dependencies.py
    ├── routers
    │   ├── __init__.py
    │   ├── items.py
    │   └── users.py
    └── internal
        ├── __init__.py
        └── admin.py
```

이 애플리케이션에서 uv를 사용하려면 `project` 디렉터리 안에서 다음을 실행하세요:

```console
$ uv init --no-package
```

이렇게 하면
[플랫 구조의 패키징되지 않은 프로젝트](../../concepts/projects/init.md#creating-a-project-without-a-build-system)용
`pyproject.toml` 파일이 만들어집니다.

그런 다음 FastAPI에 대한 의존성을 추가합니다:

```console
$ uv add fastapi --extra standard
```

이제 다음 구조가 되어야 합니다:

```plaintext
project
├── pyproject.toml
└── app
    ├── __init__.py
    ├── main.py
    ├── dependencies.py
    ├── routers
    │   ├── __init__.py
    │   ├── items.py
    │   └── users.py
    └── internal
        ├── __init__.py
        └── admin.py
```

그리고 `pyproject.toml` 파일의 내용은 다음과 비슷해야 합니다:

```toml title="pyproject.toml"
[project]
name = "uv-fastapi-example"
version = "0.1.0"
description = "FastAPI project"
readme = "README.md"
requires-python = ">=3.12"
dependencies = [
    "fastapi[standard]",
]
```

이제 다음과 같이 FastAPI 애플리케이션을 실행할 수 있습니다:

```console
$ uv run fastapi dev
```

`uv run`은 프로젝트의 의존성을 자동으로 해결하고 고정하며(즉, `pyproject.toml` 옆에 `uv.lock`을 만듦), 가상
환경을 만들고, 그 환경에서 명령을 실행합니다.

웹 브라우저에서 http://127.0.0.1:8000/?token=jessica 를 열어 앱을 테스트하세요.

## 배포

Docker로 FastAPI 애플리케이션을 배포하려면 다음 `Dockerfile`을 사용할 수 있습니다:

```dockerfile title="Dockerfile"
FROM python:3.12-slim

# Install uv.
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Copy the application into the container.
COPY . /app

# Install the application dependencies.
WORKDIR /app
RUN uv sync --frozen --no-cache

# Run the application.
CMD ["/app/.venv/bin/fastapi", "run", "app/main.py", "--port", "80", "--host", "0.0.0.0"]
```

다음과 같이 Docker 이미지를 빌드합니다:

```console
$ docker build -t fastapi-app .
```

다음과 같이 Docker 컨테이너를 로컬에서 실행합니다:

```console
$ docker run -p 8000:80 fastapi-app
```

브라우저에서 http://127.0.0.1:8000/?token=jessica 로 이동하여 앱이 올바르게 실행되는지 확인하세요.

!!! tip

    Docker에서 uv를 사용하는 방법은 [Docker 가이드](docker.md)를 참조하세요.
