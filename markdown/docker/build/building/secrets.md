<!-- 원문: https://docs.docker.com/build/building/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 시크릿

빌드 시크릿은 비밀번호나 API 토큰처럼 애플리케이션의 빌드 과정에서 사용하는 모든 민감한 정보를 말합니다.

빌드 인수와 환경 변수는 최종 이미지에 남기 때문에 빌드에 시크릿을 전달하기에 적절하지 않습니다. 대신 시크릿을 빌드에 안전하게 노출하는 시크릿 마운트나 SSH 마운트를 사용해야 합니다.

## 빌드 시크릿의 유형

- [시크릿 마운트](#secret-mounts)는 빌드에 시크릿을 전달하기 위한 범용 마운트입니다. 시크릿 마운트는 빌드 클라이언트에서 시크릿을 받아, 해당 빌드 지시어가 실행되는 동안 빌드 컨테이너 안에서 일시적으로 사용할 수 있게 합니다. 예를 들어 빌드가 비공개 아티팩트 서버나 API와 통신해야 할 때 유용합니다.
- [SSH 마운트](#ssh-mounts)는 빌드 안에서 SSH 소켓이나 키를 사용할 수 있게 하는 특수 목적 마운트입니다. 빌드에서 비공개 Git 저장소를 가져와야 할 때 흔히 사용합니다.
- [원격 컨텍스트의 Git 인증](#git-authentication-for-remote-contexts)은 비공개 저장소인 원격 Git 컨텍스트로 빌드할 때 사용하는 미리 정의된 시크릿 집합입니다. 이 시크릿은 "사전(pre-flight)" 시크릿입니다. 빌드 지시어 안에서 사용되는 것이 아니라, 컨텍스트를 가져오는 데 필요한 자격 증명을 빌더에 제공하는 데 사용됩니다.

## 빌드 시크릿 사용하기

시크릿 마운트와 SSH 마운트에서 빌드 시크릿을 사용하는 과정은 두 단계입니다. 먼저 시크릿을 `docker build` 명령에 전달하고, 그다음 Dockerfile에서 시크릿을 사용해야 합니다.

빌드에 시크릿을 전달하려면 [`docker build --secret` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)나 [Bake](../bake/reference.md#targetsecret)의 동등한 옵션을 사용합니다.

=== "CLI"

    ```console
    $ docker build --secret id=aws,src=$HOME/.aws/credentials .
    ```

=== "Bake"

    ```hcl
    variable "HOME" {
      default = null
    }

    target "default" {
      secret = [
        "id=aws,src=${HOME}/.aws/credentials"
      ]
    }
    ```

빌드에서 시크릿을 사용하고 `RUN` 지시어가 접근할 수 있게 하려면 Dockerfile에서 [`--mount=type=secret`](../../reference/dockerfile.md#run---mounttypesecret) 플래그를 사용합니다.

```dockerfile
RUN --mount=type=secret,id=aws \
    AWS_SHARED_CREDENTIALS_FILE=/run/secrets/aws \
    aws s3 cp ...
```

## 시크릿 마운트

시크릿 마운트는 시크릿을 파일이나 환경 변수로 빌드 컨테이너에 노출합니다. 시크릿 마운트를 사용해 API 토큰, 비밀번호, SSH 키 같은 민감한 정보를 빌드에 전달할 수 있습니다.

### 소스

시크릿의 소스는 [파일](https://docs.docker.com/reference/cli/docker/buildx/build/#file)이나 [환경 변수](https://docs.docker.com/reference/cli/docker/buildx/build/#typeenv)일 수 있습니다. CLI나 Bake를 사용하면 유형이 자동으로 감지될 수 있습니다. `type=file`이나 `type=env`로 명시적으로 지정할 수도 있습니다.

다음 예는 환경 변수 `KUBECONFIG`를 시크릿 ID `kube`에, 빌드 컨테이너의 `/run/secrets/kube` 파일로 마운트합니다.

```console
$ docker build --secret id=kube,env=KUBECONFIG .
```

환경 변수의 시크릿을 사용할 때는 `env` 매개변수를 생략해 시크릿을 변수와 같은 이름의 파일에 바인딩할 수 있습니다. 다음 예에서는 `API_TOKEN` 변수의 값이 빌드 컨테이너의 `/run/secrets/API_TOKEN`에 마운트됩니다.

```console
$ docker build --secret id=API_TOKEN .
```

### 타깃

Dockerfile에서 시크릿을 사용할 때 시크릿은 기본적으로 파일로 마운트됩니다. 빌드 컨테이너 안에서 시크릿의 기본 파일 경로는 `/run/secrets/<id>`입니다. Dockerfile의 `RUN --mount` 플래그에 `target`과 `env` 옵션을 사용해 빌드 컨테이너에 시크릿을 마운트하는 방식을 사용자 지정할 수 있습니다.

다음 예는 시크릿 id `aws`를 받아 빌드 컨테이너의 `/run/secrets/aws` 파일로 마운트합니다.

```dockerfile
RUN --mount=type=secret,id=aws \
    AWS_SHARED_CREDENTIALS_FILE=/run/secrets/aws \
    aws s3 cp ...
```

시크릿을 다른 이름의 파일로 마운트하려면 `--mount` 플래그에 `target` 옵션을 사용합니다.

```dockerfile
RUN --mount=type=secret,id=aws,target=/root/.aws/credentials \
    aws s3 cp ...
```

시크릿을 파일 대신 환경 변수로 마운트하려면 `--mount` 플래그에 `env` 옵션을 사용합니다.

```dockerfile
RUN --mount=type=secret,id=aws-key-id,env=AWS_ACCESS_KEY_ID \
    --mount=type=secret,id=aws-secret-key,env=AWS_SECRET_ACCESS_KEY \
    --mount=type=secret,id=aws-session-token,env=AWS_SESSION_TOKEN \
    aws s3 cp ...
```

`target`과 `env` 옵션을 함께 사용해 시크릿을 파일과 환경 변수 둘 다로 마운트할 수도 있습니다.

## SSH 마운트

빌드에서 사용하려는 자격 증명이 SSH 에이전트 소켓이나 키라면 시크릿 마운트 대신 SSH 마운트를 사용할 수 있습니다. 비공개 Git 저장소를 클론하는 것이 SSH 마운트의 흔한 사용 사례입니다.

다음 예는 [Dockerfile SSH 마운트](../../reference/dockerfile.md#run---mounttypessh)를 사용해 비공개 GitHub 저장소를 클론합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ADD git@github.com:me/myprivaterepo.git /src/
```

빌드에 SSH 소켓을 전달하려면 [`docker build --ssh` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#ssh)나 [Bake](../bake/reference.md#targetssh)의 동등한 옵션을 사용합니다.

```console
$ docker buildx build --ssh default .
```

## 원격 컨텍스트의 Git 인증

BuildKit은 미리 정의된 빌드 시크릿 두 가지, `GIT_AUTH_TOKEN`과 `GIT_AUTH_HEADER`를 지원합니다. 다음을 포함해 원격 비공개 Git 저장소로 빌드할 때 이 시크릿으로 HTTP 인증 매개변수를 지정합니다.

- 비공개 Git 저장소를 빌드 컨텍스트로 사용해 빌드하기
- 빌드에서 `ADD`로 비공개 Git 저장소 가져오기

예를 들어 `https://github.com/example/todo-app.git`에 비공개 GitHub 저장소가 있고, 그 저장소를 빌드 컨텍스트로 사용해 빌드를 실행하려 한다고 합시다. 인증하지 않은 `docker build` 명령은 빌더에 저장소를 가져올 권한이 없으므로 실패합니다.

```console
$ docker build https://github.com/example/todo-app.git
[+] Building 0.4s (1/1) FINISHED
 => ERROR [internal] load git source https://github.com/example/todo-app.git
------
 > [internal] load git source https://github.com/example/todo-app.git:
0.313 fatal: could not read Username for 'https://github.com': terminal prompts disabled
------
```

빌더를 GitHub에 인증하려면 유효한 GitHub 액세스 토큰을 담도록 `GIT_AUTH_TOKEN` 환경 변수를 설정하고 빌드에 시크릿으로 전달합니다.

!!! note "Note"

    `GIT_AUTH_TOKEN`과 `GIT_AUTH_HEADER`는 GitLab의 `CI_JOB_TOKEN`과 호환되지 않습니다. GitLab CI 작업 토큰에는 사용자 이름이 `gitlab-ci-token`인 Basic 인증이 필요하지만, BuildKit은 항상 `x-access-token`을 Basic 인증의 사용자 이름으로 사용합니다. 대신 개인 액세스 토큰(Personal Access Token)을 사용하세요.

```console
$ GIT_AUTH_TOKEN=$(gh auth token) docker build \
  --secret id=GIT_AUTH_TOKEN \
  https://github.com/example/todo-app.git
```

`GIT_AUTH_TOKEN`은 빌드의 일부로 비공개 Git 저장소를 가져오는 `ADD`에도 동작합니다.

```dockerfile
FROM alpine
ADD https://github.com/example/todo-app.git /src
```

### HTTP 인증 방식

BuildKit은 두 가지 Git 인증 시크릿을 지원합니다.

- **`GIT_AUTH_TOKEN`**: 고정 사용자 이름 `x-access-token`으로 Basic 인증을 사용합니다(GitHub 방식 기본값).
- **`GIT_AUTH_HEADER`**: 제공한 인증 헤더 값을 그대로 사용합니다(모든 Git 제공자에서 동작).

#### GIT_AUTH_TOKEN 사용하기(예: GitHub)

`GIT_AUTH_TOKEN`을 사용하면 BuildKit은 `x-access-token`을 사용자로 해서 Basic 인증 헤더를 구성합니다.

```http
Authorization: Basic <base64("x-access-token:<GIT_AUTH_TOKEN>")>
```

이 방법은 GitHub처럼 `x-access-token` Basic 인증 패턴을 받아들이는 제공자에서 동작합니다. 사용 예는 다음과 같습니다.

```console
$ export GIT_AUTH_TOKEN=$(gh auth token)
$ docker build \
  --secret id=GIT_AUTH_TOKEN \
  https://github.com/example/todo-app.git
```

#### GIT_AUTH_HEADER 사용하기(사용자 지정 인증 헤더)

`GIT_AUTH_HEADER`를 사용하면 BuildKit은 제공한 값을 그대로 `Authorization` 헤더로 사용합니다.

```http
Authorization: <GIT_AUTH_HEADER>
```

GitLab CI/CD 토큰을 사용하는 예는 다음과 같습니다.

```console
$ export GIT_AUTH_HEADER="Basic $(echo -n "gitlab-ci-token:${CI_JOB_TOKEN}" | base64)"
$ docker build \
  --secret id=GIT_AUTH_HEADER \
  https://gitlab.com/example/todo-app.git
```

### 여러 호스트

`GIT_AUTH_TOKEN`과 `GIT_AUTH_HEADER` 시크릿은 호스트별로 설정할 수 있으므로 호스트 이름마다 다른 인증 매개변수를 사용할 수 있습니다. 호스트 이름을 지정하려면 시크릿 ID에 호스트 이름을 접미사로 덧붙입니다.

```console
$ export GITHUB_TOKEN=$(gh auth token)
$ export GITLAB_AUTH_HEADER="Basic $(echo -n "gitlab-ci-token:${CI_JOB_TOKEN}" | base64)"
$ docker build \
  --secret id=GIT_AUTH_TOKEN.github.com,env=GITHUB_TOKEN \
  --secret id=GIT_AUTH_HEADER.gitlab.com,env=GITLAB_AUTH_HEADER \
  https://github.com/example/todo-app.git
```

## `COPY`와 `ADD`의 HTTP 인증

`COPY`나 `ADD` 명령에서 시크릿을 사용하려면 지정한 호스트에 접근할 때 사용할 `HTTP_AUTH_TOKEN_<host>`나 `HTTP_AUTH_HEADER_<host>` 시크릿을 만듭니다. 예를 들어 `HTTP_AUTH_TOKEN_127.0.0.1=token`은 `127.0.0.1`로 보내는 요청에 `Authorization: Bearer token` 헤더를 추가합니다.

이 변수들은 [Git HTTP 인증 방식](#http-authentication-scheme) 처리와 같은 규칙을 따릅니다.
