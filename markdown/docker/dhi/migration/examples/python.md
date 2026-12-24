<!-- 원문: https://docs.docker.com/dhi/migration/examples/python/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Python

이 예시는 Python 애플리케이션을 Docker Hardened Images로 마이그레이션하는 방법을 보여 줍니다.

다음 예시는 Docker Hardened Images로 마이그레이션하기 전과 후의 Dockerfile을 보여 줍니다. 각 예시에는 다섯 가지 변형이 있습니다.

- Before (Ubuntu): DHI로 마이그레이션하기 전의, Ubuntu 기반 이미지를 사용하는 샘플 Dockerfile
- Before (Wolfi): DHI로 마이그레이션하기 전의, Wolfi 배포판 이미지를 사용하는 샘플 Dockerfile
- Before (DOI): DHI로 마이그레이션하기 전의, Docker Official Images를 사용하는 샘플 Dockerfile
- After (multi-stage): 멀티 스테이지 빌드를 사용하여 DHI로 마이그레이션한 후의 샘플 Dockerfile(최소한의 안전한 이미지를 위해 권장)
- After (single-stage): 단일 스테이지 빌드를 사용하여 DHI로 마이그레이션한 후의 샘플 Dockerfile(더 단순하지만 이미지가 더 커지고 공격 표면도 더 넓어짐)

!!! note "Note"

    대부분의 사용 사례에는 멀티 스테이지 빌드를 권장합니다. 단일 스테이지 빌드는 단순함을 위해 지원되지만 크기와 보안 면에서 절충이 따릅니다.

    Docker Hardened Images를 풀하려면 먼저 `dhi.io`에 인증해야 합니다. Docker ID 자격 증명(Docker Hub에서 사용하는 것과 같은 사용자 이름과 비밀번호)을 사용하세요. Docker 계정이 없다면 무료로 [계정을 만드세요](../../../accounts/individual/create-account.md).

    `docker login dhi.io`를 실행하여 인증합니다.

=== "Before (Ubuntu)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM ubuntu:24.04 AS builder

    RUN apt-get update && apt-get install -y python3 python3-pip python3-venv --no-install-recommends && rm -rf /var/lib/apt/lists/*

    ENV LANG=C.UTF-8
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    WORKDIR /app

    RUN python3 -m venv /app/venv
    COPY requirements.txt .

    RUN pip install --no-cache-dir -r requirements.txt

    FROM ubuntu:24.04

    RUN apt-get update && apt-get install -y python3 --no-install-recommends && rm -rf /var/lib/apt/lists/*

    WORKDIR /app

    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    COPY app.py ./
    COPY --from=builder /app/venv /app/venv

    ENTRYPOINT [ "python3", "/app/app.py" ]
    ```

=== "Before (Wolfi)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM cgr.dev/chainguard/python:latest-dev AS builder

    ENV LANG=C.UTF-8
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    WORKDIR /app

    RUN python -m venv /app/venv
    COPY requirements.txt .

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache gcc musl-dev

    RUN pip install --no-cache-dir -r requirements.txt

    FROM cgr.dev/chainguard/python:latest

    WORKDIR /app

    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    COPY app.py ./
    COPY --from=builder /app/venv /app/venv

    ENTRYPOINT [ "python", "/app/app.py" ]
    ```

=== "Before (DOI)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM python:latest AS builder

    ENV LANG=C.UTF-8
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    WORKDIR /app

    RUN python -m venv /app/venv
    COPY requirements.txt .

    # Install any additional packages if needed using apt
    # RUN apt-get update && apt-get install -y gcc && rm -rf /var/lib/apt/lists/*

    RUN pip install --no-cache-dir -r requirements.txt

    FROM python:latest

    WORKDIR /app

    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    COPY app.py ./
    COPY --from=builder /app/venv /app/venv

    ENTRYPOINT [ "python", "/app/app.py" ]
    ```

=== "After (multi-stage)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    # === Build stage: Install dependencies and create virtual environment ===
    FROM dhi.io/python:3.13-alpine3.23-dev AS builder

    ENV LANG=C.UTF-8
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    WORKDIR /app

    RUN python -m venv /app/venv
    COPY requirements.txt .

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache gcc musl-dev

    RUN pip install --no-cache-dir -r requirements.txt

    # === Final stage: Create minimal runtime image ===
    FROM dhi.io/python:3.13-alpine3.23

    WORKDIR /app

    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    COPY app.py ./
    COPY --from=builder /app/venv /app/venv

    ENTRYPOINT [ "python", "/app/app.py" ]
    ```

=== "After (single-stage)"

    ```dockerfile
    #syntax=docker/dockerfile:1

    FROM dhi.io/python:3.13-alpine3.23-dev

    ENV LANG=C.UTF-8
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1
    ENV PATH="/app/venv/bin:$PATH"

    WORKDIR /app

    RUN python -m venv /app/venv
    COPY requirements.txt .

    # Install any additional packages if needed using apk
    # RUN apk add --no-cache gcc musl-dev

    RUN pip install --no-cache-dir -r requirements.txt

    COPY app.py ./

    ENTRYPOINT [ "python", "/app/app.py" ]
    ```
