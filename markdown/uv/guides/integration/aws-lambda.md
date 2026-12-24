<!-- 원문: https://docs.astral.sh/uv/guides/integration/aws-lambda/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# AWS Lambda와 함께 uv 사용하기

[AWS Lambda](https://aws.amazon.com/lambda/)는 서버를 프로비저닝하거나 관리하지 않고 코드를 실행할 수 있는
서버리스 컴퓨팅 서비스입니다.

AWS Lambda와 함께 uv를 사용하여 Python 의존성을 관리하고, 배포 패키지를 빌드하고, Lambda 함수를 배포할 수
있습니다.

!!! tip

    uv로 AWS Lambda에 애플리케이션을 배포하는 모범 사례의 예는
    [`uv-aws-lambda-example`](https://github.com/astral-sh/uv-aws-lambda-example) 프로젝트에서 확인하세요.

## 시작하기

먼저 다음과 같은 구조의 최소한의 FastAPI 애플리케이션이 있다고 가정합니다:

```plaintext
project
├── pyproject.toml
└── app
    ├── __init__.py
    └── main.py
```

여기서 `pyproject.toml`의 내용은 다음과 같습니다:

```toml title="pyproject.toml"
[project]
name = "uv-aws-lambda-example"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = [
    # FastAPI is a modern web framework for building APIs with Python.
    "fastapi",
    # Mangum is a library that adapts ASGI applications to AWS Lambda and API Gateway.
    "mangum",
]

[dependency-groups]
dev = [
    # In development mode, include the FastAPI development server.
    "fastapi[standard]>=0.115",
]
```

그리고 `main.py` 파일의 내용은 다음과 같습니다:

```python title="app/main.py"
import logging

from fastapi import FastAPI
from mangum import Mangum

logger = logging.getLogger()
logger.setLevel(logging.INFO)

app = FastAPI()
handler = Mangum(app)


@app.get("/")
async def root() -> str:
    return "Hello, world!"
```

다음과 같이 이 애플리케이션을 로컬에서 실행할 수 있습니다:

```console
$ uv run fastapi dev
```

이제 웹 브라우저에서 http://127.0.0.1:8000/ 을 열면 "Hello, world!"가 표시됩니다.

## Docker 이미지 배포하기

AWS Lambda에 배포하려면 애플리케이션 코드와 의존성을 하나의 출력 디렉터리에 포함하는 컨테이너 이미지를 빌드해야
합니다.

최종 이미지가 가능한 한 작고 캐시하기 좋도록 [Docker 가이드](docker.md)에서 설명한 원칙(특히 멀티 스테이지
빌드)을 따르겠습니다.

첫 번째 스테이지에서는 모든 애플리케이션 코드와 의존성으로 하나의 디렉터리를 채웁니다. 두 번째 스테이지에서는 빌드
도구와 그 밖의 불필요한 파일을 제외하고 이 디렉터리를 최종 이미지에 복사합니다.

```dockerfile title="Dockerfile"
FROM ghcr.io/astral-sh/uv:0.14.0 AS uv

# First, bundle the dependencies into the task root.
FROM public.ecr.aws/lambda/python:3.13 AS builder

# Enable bytecode compilation, to improve cold-start performance.
ENV UV_COMPILE_BYTECODE=1

# Disable installer metadata, to create a deterministic layer.
ENV UV_NO_INSTALLER_METADATA=1

# Enable copy mode to support bind mount caching.
ENV UV_LINK_MODE=copy

# Bundle the dependencies into the Lambda task root via `uv pip install --target`.
#
# Omit any local packages (`--no-emit-workspace`) and development dependencies (`--no-dev`).
# This keeps the layer cached across changes to the application code or `pyproject.toml`, as long as
# `uv.lock` is unchanged.
RUN --mount=from=uv,source=/uv,target=/bin/uv \
    --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv export --frozen --no-emit-workspace --no-dev --no-editable -o requirements.txt && \
    uv pip install -r requirements.txt --target "${LAMBDA_TASK_ROOT}"

FROM public.ecr.aws/lambda/python:3.13

# Copy the runtime dependencies from the builder stage.
COPY --from=builder ${LAMBDA_TASK_ROOT} ${LAMBDA_TASK_ROOT}

# Copy the application code.
COPY ./app ${LAMBDA_TASK_ROOT}/app

# Set the AWS Lambda handler.
CMD ["app.main.handler"]
```

!!! tip

    ARM 기반 AWS Lambda 런타임에 배포하려면 `public.ecr.aws/lambda/python:3.13`을
    `public.ecr.aws/lambda/python:3.13-arm64`로 바꾸세요.

예를 들어 다음과 같이 이미지를 빌드할 수 있습니다:

```console
$ uv lock
$ docker build -t fastapi-app .
```

이 Dockerfile 구조의 핵심 이점은 다음과 같습니다:

1. **최소한의 이미지 크기.** 멀티 스테이지 빌드를 사용하면 최종 이미지에 애플리케이션 코드와 의존성만 포함되게 할 수
   있습니다. 예를 들어 uv 바이너리 자체는 최종 이미지에 포함되지 않습니다.
2. **최대한의 캐시 재사용.** 애플리케이션 의존성을 애플리케이션 코드와 별도로 설치하면, 의존성이 바뀔 때만 Docker
   레이어 캐시가 무효화되게 할 수 있습니다.

구체적으로, 애플리케이션 소스 코드를 수정한 뒤 이미지를 다시 빌드하면 캐시된 레이어를 재사용할 수 있으므로 빌드가
밀리초 단위로 끝납니다:

```console
 => [internal] load build definition from Dockerfile                                                                 0.0s
 => => transferring dockerfile: 1.31kB                                                                               0.0s
 => [internal] load metadata for public.ecr.aws/lambda/python:3.13                                                   0.3s
 => [internal] load metadata for ghcr.io/astral-sh/uv:latest                                                         0.3s
 => [internal] load .dockerignore                                                                                    0.0s
 => => transferring context: 106B                                                                                    0.0s
 => [uv 1/1] FROM ghcr.io/astral-sh/uv:latest@sha256:ea61e006cfec0e8d81fae901ad703e09d2c6cf1aa58abcb6507d124b50286f  0.0s
 => [builder 1/2] FROM public.ecr.aws/lambda/python:3.13@sha256:f5b51b377b80bd303fe8055084e2763336ea8920d12955b23ef  0.0s
 => [internal] load build context                                                                                    0.0s
 => => transferring context: 185B                                                                                    0.0s
 => CACHED [builder 2/2] RUN --mount=from=uv,source=/uv,target=/bin/uv     --mount=type=cache,target=/root/.cache/u  0.0s
 => CACHED [stage-2 2/3] COPY --from=builder /var/task /var/task                                                     0.0s
 => CACHED [stage-2 3/3] COPY ./app /var/task                                                                        0.0s
 => exporting to image                                                                                               0.0s
 => => exporting layers                                                                                              0.0s
 => => writing image sha256:6f8f9ef715a7cda466b677a9df4046ebbb90c8e88595242ade3b4771f547652d                         0.0
```

빌드한 뒤에는 예를 들어 다음과 같이 이미지를
[Elastic Container Registry(ECR)](https://aws.amazon.com/ecr/)에 푸시할 수 있습니다:

```console
$ aws ecr get-login-password --region region | docker login --username AWS --password-stdin aws_account_id.dkr.ecr.region.amazonaws.com
$ docker tag fastapi-app:latest aws_account_id.dkr.ecr.region.amazonaws.com/fastapi-app:latest
$ docker push aws_account_id.dkr.ecr.region.amazonaws.com/fastapi-app:latest
```

마지막으로 AWS Management Console이나 AWS CLI를 사용하여 이미지를 AWS Lambda에 배포할 수 있습니다. 예:

```console
$ aws lambda create-function \
   --function-name myFunction \
   --package-type Image \
   --code ImageUri=aws_account_id.dkr.ecr.region.amazonaws.com/fastapi-app:latest \
   --role arn:aws:iam::111122223333:role/my-lambda-role
```

여기서
[실행 역할](https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html#permissions-executionrole-api)은
다음과 같이 만듭니다:

```console
$ aws iam create-role \
   --role-name my-lambda-role \
   --assume-role-policy-document '{"Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Principal": {"Service": "lambda.amazonaws.com"}, "Action": "sts:AssumeRole"}]}'
```

또는 다음과 같이 기존 함수를 업데이트합니다:

```console
$ aws lambda update-function-code \
   --function-name myFunction \
   --image-uri aws_account_id.dkr.ecr.region.amazonaws.com/fastapi-app:latest \
   --publish
```

Lambda를 테스트하려면 AWS Management Console이나 AWS CLI로 호출하면 됩니다. 예:

```console
$ aws lambda invoke \
   --function-name myFunction \
   --payload file://event.json \
   --cli-binary-format raw-in-base64-out \
   response.json
{
  "StatusCode": 200,
  "ExecutedVersion": "$LATEST"
}
```

여기서 `event.json`은 Lambda 함수에 전달할 이벤트 페이로드를 담고 있습니다:

```json title="event.json"
{
  "httpMethod": "GET",
  "path": "/",
  "requestContext": {},
  "version": "1.0"
}
```

그리고 `response.json`은 Lambda 함수의 응답을 담고 있습니다:

```json title="response.json"
{
  "statusCode": 200,
  "headers": {
    "content-length": "14",
    "content-type": "application/json"
  },
  "multiValueHeaders": {},
  "body": "\"Hello, world!\"",
  "isBase64Encoded": false
}
```

자세한 내용은
[AWS Lambda 문서](https://docs.aws.amazon.com/lambda/latest/dg/python-image.html)를 참조하세요.

### 워크스페이스 지원

프로젝트에 ([워크스페이스](../../concepts/projects/workspaces.md) 등을 통한) 로컬 의존성이 있다면 이 역시 배포
패키지에 포함해야 합니다.

먼저 로컬에서 개발한 `library`라는 라이브러리에 대한 의존성을 포함하도록 위 예제를 확장하겠습니다.

우선 라이브러리 자체를 만듭니다:

```console
$ uv init --lib library
$ uv add ./library
```

`project` 디렉터리 안에서 `uv init`을 실행하면 `project`가 자동으로 워크스페이스로 변환되고 `library`가
워크스페이스 멤버로 추가됩니다:

```toml title="pyproject.toml"
[project]
name = "uv-aws-lambda-example"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = [
    # FastAPI is a modern web framework for building APIs with Python.
    "fastapi",
    # A local library.
    "library",
    # Mangum is a library that adapts ASGI applications to AWS Lambda and API Gateway.
    "mangum",
]

[dependency-groups]
dev = [
    # In development mode, include the FastAPI development server.
    "fastapi[standard]",
]

[tool.uv.workspace]
members = ["library"]

[tool.uv.sources]
lib = { workspace = true }
```

기본적으로 `uv init --lib`는 `hello` 함수를 내보내는 패키지를 만듭니다. 이 함수를 호출하도록 애플리케이션 소스
코드를 수정하겠습니다:

```python title="app/main.py"
import logging

from fastapi import FastAPI
from mangum import Mangum

from library import hello

logger = logging.getLogger()
logger.setLevel(logging.INFO)

app = FastAPI()
handler = Mangum(app)


@app.get("/")
async def root() -> str:
    return hello()
```

다음과 같이 수정된 애플리케이션을 로컬에서 실행할 수 있습니다:

```console
$ uv run fastapi dev
```

그리고 웹 브라우저에서 http://127.0.0.1:8000/ 을 열면 ("Hello, World!" 대신) "Hello from library!"가 표시되는지
확인합니다.

마지막으로 배포 패키지에 로컬 라이브러리를 포함하도록 Dockerfile을 업데이트합니다:

```dockerfile title="Dockerfile"
FROM ghcr.io/astral-sh/uv:0.14.0 AS uv

# First, bundle the dependencies into the task root.
FROM public.ecr.aws/lambda/python:3.13 AS builder

# Enable bytecode compilation, to improve cold-start performance.
ENV UV_COMPILE_BYTECODE=1

# Disable installer metadata, to create a deterministic layer.
ENV UV_NO_INSTALLER_METADATA=1

# Enable copy mode to support bind mount caching.
ENV UV_LINK_MODE=copy

# Bundle the dependencies into the Lambda task root via `uv pip install --target`.
#
# Omit any local packages (`--no-emit-workspace`) and development dependencies (`--no-dev`).
# This keeps the layer cached across changes to the application code or `pyproject.toml`, as long as
# `uv.lock` is unchanged.
RUN --mount=from=uv,source=/uv,target=/bin/uv \
    --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    uv export --frozen --no-emit-workspace --no-dev --no-editable -o requirements.txt && \
    uv pip install -r requirements.txt --target "${LAMBDA_TASK_ROOT}"

# If you have a workspace, copy it over and install it too.
#
# By omitting `--no-emit-workspace`, `library` will be copied into the task root. Using a separate
# `RUN` command ensures that all third-party dependencies are cached separately and remain
# robust to changes in the workspace.
RUN --mount=from=uv,source=/uv,target=/bin/uv \
    --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    --mount=type=bind,source=library,target=library \
    uv export --frozen --no-dev --no-editable -o requirements.txt && \
    uv pip install -r requirements.txt --target "${LAMBDA_TASK_ROOT}"

FROM public.ecr.aws/lambda/python:3.13

# Copy the runtime dependencies from the builder stage.
COPY --from=builder ${LAMBDA_TASK_ROOT} ${LAMBDA_TASK_ROOT}

# Copy the application code.
COPY ./app ${LAMBDA_TASK_ROOT}/app

# Set the AWS Lambda handler.
CMD ["app.main.handler"]
```

!!! tip

    ARM 기반 AWS Lambda 런타임에 배포하려면 `public.ecr.aws/lambda/python:3.13`을
    `public.ecr.aws/lambda/python:3.13-arm64`로 바꾸세요.

이제 앞에서와 같이 업데이트된 이미지를 빌드하고 배포할 수 있습니다.

## zip 아카이브 배포하기

AWS Lambda는 zip 아카이브를 통한 배포도 지원합니다. 간단한 애플리케이션에서는 zip 아카이브가 Docker 이미지보다 더
간단하고 효율적인 배포 방법일 수 있습니다. 하지만 zip 아카이브의 크기는
[250 MB](https://docs.aws.amazon.com/lambda/latest/dg/python-package.html#python-package-create-update)로
제한됩니다.

FastAPI 예제로 돌아가면, 다음과 같이 AWS Lambda용 로컬 디렉터리에 애플리케이션 의존성을 번들할 수 있습니다:

```console
$ uv export --frozen --no-dev --no-editable -o requirements.txt
$ uv pip install \
   --no-installer-metadata \
   --no-compile-bytecode \
   --python-platform x86_64-manylinux2014 \
   --python 3.13 \
   --target packages \
   -r requirements.txt
```

!!! tip

    ARM 기반 AWS Lambda 런타임에 배포하려면 `x86_64-manylinux2014`를 `aarch64-manylinux2014`로 바꾸세요.

[AWS Lambda 문서](https://docs.aws.amazon.com/lambda/latest/dg/python-package.html)에 따라 다음과 같이 이러한
의존성을 zip으로 묶을 수 있습니다:

```console
$ cd packages
$ zip -r ../package.zip .
$ cd ..
```

마지막으로 zip 아카이브에 애플리케이션 코드를 추가할 수 있습니다:

```console
$ zip -r package.zip app
```

이제 AWS Management Console이나 AWS CLI를 통해 zip 아카이브를 AWS Lambda에 배포할 수 있습니다. 예:

```console
$ aws lambda create-function \
   --function-name myFunction \
   --runtime python3.13 \
   --zip-file fileb://package.zip \
   --handler app.main.handler \
   --role arn:aws:iam::111122223333:role/service-role/my-lambda-role
```

여기서
[실행 역할](https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html#permissions-executionrole-api)은
다음과 같이 만듭니다:

```console
$ aws iam create-role \
   --role-name my-lambda-role \
   --assume-role-policy-document '{"Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Principal": {"Service": "lambda.amazonaws.com"}, "Action": "sts:AssumeRole"}]}'
```

또는 다음과 같이 기존 함수를 업데이트합니다:

```console
$ aws lambda update-function-code \
   --function-name myFunction \
   --zip-file fileb://package.zip
```

!!! note

    기본적으로 AWS Management Console은 Lambda 진입점이 `lambda_function.lambda_handler`라고 가정합니다. 애플리케이션이
    다른 진입점을 사용한다면 AWS Management Console에서 수정해야 합니다. 예를 들어 위의 FastAPI 애플리케이션은
    `app.main.handler`를 사용합니다.

Lambda를 테스트하려면 AWS Management Console이나 AWS CLI로 호출하면 됩니다. 예:

```console
$ aws lambda invoke \
   --function-name myFunction \
   --payload file://event.json \
   --cli-binary-format raw-in-base64-out \
   response.json
{
  "StatusCode": 200,
  "ExecutedVersion": "$LATEST"
}
```

여기서 `event.json`은 Lambda 함수에 전달할 이벤트 페이로드를 담고 있습니다:

```json title="event.json"
{
  "httpMethod": "GET",
  "path": "/",
  "requestContext": {},
  "version": "1.0"
}
```

그리고 `response.json`은 Lambda 함수의 응답을 담고 있습니다:

```json title="response.json"
{
  "statusCode": 200,
  "headers": {
    "content-length": "14",
    "content-type": "application/json"
  },
  "multiValueHeaders": {},
  "body": "\"Hello, world!\"",
  "isBase64Encoded": false
}
```

### Lambda 레이어 사용하기

AWS Lambda는 zip 아카이브를 사용할 때 여러 개로 구성된
[Lambda 레이어](https://docs.aws.amazon.com/lambda/latest/dg/python-layers.html)의 배포도 지원합니다. 이러한 레이어는
개념적으로 Docker 이미지의 레이어와 비슷하며, 애플리케이션 코드와 의존성을 분리할 수 있게 해 줍니다.

특히 애플리케이션 의존성용 Lambda 레이어를 만들어 애플리케이션 코드 자체와 별도로 Lambda 함수에 연결할 수 있습니다.
이렇게 설정하면 여러 배포에서 의존성 레이어를 재사용할 수 있으므로 애플리케이션을 업데이트할 때 콜드 스타트 성능이
개선될 수 있습니다.

Lambda 레이어를 만들려면 비슷한 단계를 따르되, 애플리케이션 코드용과 애플리케이션 의존성용으로 두 개의 별도 zip
아카이브를 만듭니다.

먼저 의존성 레이어를 만듭니다. Lambda 레이어는 약간 다른 구조를 따라야 하므로 `--target` 대신 `--prefix`를
사용합니다:

```console
$ uv export --frozen --no-dev --no-editable -o requirements.txt
$ uv pip install \
   --no-installer-metadata \
   --no-compile-bytecode \
   --python-platform x86_64-manylinux2014 \
   --python 3.13 \
   --prefix packages \
   -r requirements.txt
```

그런 다음 Lambda 레이어에 필요한 레이아웃에 맞춰 의존성을 zip으로 묶습니다:

```console
$ mkdir python
$ cp -r packages/lib python/
$ zip -r layer_content.zip python
```

!!! tip

    결정론적인 zip 아카이브를 생성하려면 `zip`에 `-X` 플래그를 전달하여 확장 속성과 파일 시스템 메타데이터를 제외하는
    것을 고려하세요.

그리고 Lambda 레이어를 게시합니다:

```console
$ aws lambda publish-layer-version --layer-name dependencies-layer \
   --zip-file fileb://layer_content.zip \
   --compatible-runtimes python3.13 \
   --compatible-architectures "x86_64"
```

그런 다음 앞의 예제에서와 같이 Lambda 함수를 만들되 의존성은 생략합니다:

```console
$ # Zip the application code.
$ zip -r app.zip app

$ # Create the Lambda function.
$ aws lambda create-function \
   --function-name myFunction \
   --runtime python3.13 \
   --zip-file fileb://app.zip \
   --handler app.main.handler \
   --role arn:aws:iam::111122223333:role/service-role/my-lambda-role
```

마지막으로 `publish-layer-version` 단계에서 반환된 ARN을 사용하여 의존성 레이어를 Lambda 함수에 연결합니다:

```console
$ aws lambda update-function-configuration --function-name myFunction \
    --cli-binary-format raw-in-base64-out \
    --layers "arn:aws:lambda:region:111122223333:layer:dependencies-layer:1"
```

애플리케이션 의존성이 바뀌면, 레이어를 다시 게시하고 Lambda 함수 구성을 업데이트하여 애플리케이션과 독립적으로
레이어를 업데이트할 수 있습니다:

```console
$ # Update the dependencies in the layer.
$ aws lambda publish-layer-version --layer-name dependencies-layer \
   --zip-file fileb://layer_content.zip \
   --compatible-runtimes python3.13 \
   --compatible-architectures "x86_64"

$ # Update the Lambda function configuration.
$ aws lambda update-function-configuration --function-name myFunction \
    --cli-binary-format raw-in-base64-out \
    --layers "arn:aws:lambda:region:111122223333:layer:dependencies-layer:2"
```
