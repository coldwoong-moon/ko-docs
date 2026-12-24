<!-- 원문: https://uvicorn.dev/deployment/docker/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Dockerfile

**Docker**는 현대적인 애플리케이션 배포에 널리 쓰이는 선택지입니다. 하지만 좋은 Dockerfile을 처음부터 작성하기는 어려울 수 있습니다. 이 안내서는 대부분의 Python 프로젝트에 잘 맞는 **탄탄한 토대**를 제공합니다.

아래 예가 모든 사용 사례에 맞지는 않겠지만, 각자의 필요에 맞게 고쳐 쓸 수 있는 훌륭한 출발점이 됩니다.


## 빠른 시작

이 예에서는 [`docker`](https://docs.docker.com/get-docker/), [docker-compose](https://docs.docker.com/compose/install/), [`uv`](https://docs.astral.sh/uv/getting-started/installation/)를 설치해야 합니다.

그런 다음 `uv`로 새 프로젝트를 만들어 봅시다:

```bash
uv init app
```

그러면 기본 구조를 갖춘 새 프로젝트가 만들어집니다:

```bash
app/
├── main.py
├── pyproject.toml
└── README.md
```

`main.py`에 간단한 ASGI 애플리케이션을 만들어 봅시다:

```python title="main.py"
async def app(scope, receive, send):
    body = "Hello, world!"
    await send(
        {
            "type": "http.response.start",
            "status": 200,
            "headers": [
                [b"content-type", b"text/plain"],
                [b"content-length", len(body)],
            ],
        }
    )
    await send(
        {
            "type": "http.response.body",
            "body": body.encode("utf-8"),
        }
    )
```

의존성에 `uvicorn`을 포함해야 합니다:

```bash
uv add uvicorn
```

그러면 `uv.lock` 파일도 만들어집니다. :sunglasses:

??? tip "`uv.lock`이 무엇인가요?"

    `uv.lock`은 `uv` 전용 잠금 파일입니다. 잠금 파일은 `uv.lock` 파일이 만들어질 때 설치된 의존성의 정확한 버전을 담은 파일입니다.

    이를 통해 결정적인 빌드와 일관된 배포가 가능합니다.

모든 것이 동작하는지 확인하기 위해 애플리케이션을 실행해 봅시다:

```bash
uv run uvicorn main:app
```

다음과 같은 출력이 보여야 합니다:

```bash
INFO:     Started server process [62727]
INFO:     Waiting for application startup.
INFO:     ASGI 'lifespan' protocol appears unsupported.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

## Dockerfile

빌드 시간을 최적화하는 **캐시를 고려한 Dockerfile**을 만들겠습니다. 핵심 전략은 의존성을 먼저 설치한 다음 프로젝트 파일을 복사하는 것입니다. 이 방식은 Docker의 캐싱 메커니즘을 활용해 재빌드 속도를 크게 높입니다.

```dockerfile title="Dockerfile"
FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Change the working directory to the `app` directory
WORKDIR /app

# Install dependencies
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    uv sync --frozen --no-install-project

# Copy the project into the image
ADD . /app

# Sync the project
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen

# Run with uvicorn
CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

흔한 질문은 **"워커를 몇 개나 실행해야 하나요?"**입니다. 위 이미지는 Uvicorn 워커를 하나만 사용합니다. 권장하는 방식은 컨테이너 안의 프로세스 관리자에 의존하기보다 오케스트레이션 시스템이 배포된 컨테이너의 수를 관리하게 하는 것입니다.

이에 관한 자세한 내용은 Docker 문서의 [애플리케이션 분리하기](https://docs.docker.com/build/building/best-practices/#decouple-applications) 절에서 읽을 수 있습니다.

!!! warning "프로덕션에서는 root가 아닌 사용자를 만드세요!"
    프로덕션에서 실행할 때는 root가 아닌 사용자를 만들고 그 사용자로 컨테이너를 실행해야 합니다.

동작하는지 확인하기 위해 이미지를 빌드하고 실행해 봅시다:

```bash
docker build -t my-app .
docker run -p 8000:8000 my-app
```

Docker에서 uv를 사용하는 방법에 관한 자세한 내용은 [공식 uv Docker 통합 안내서](https://docs.astral.sh/uv/guides/integration/docker/)를 참고하세요.

## Docker Compose

개발 중에 실행할 때는 코드가 바뀌면 애플리케이션을 즉시 다시 로드하는 방법이 있으면 유용한 경우가 많습니다.

애플리케이션을 실행할 `docker-compose.yml` 파일을 만들어 봅시다:

```yaml title="docker-compose.yml"
services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - UVICORN_RELOAD=true
    volumes:
      - .:/app
    tty: true
```

`docker compose up`으로 애플리케이션을 실행할 수 있으며, 코드가 바뀌면 이미지를 자동으로 다시 빌드합니다.

이제 완전히 동작하는 개발 환경을 갖추었습니다! 🎉
