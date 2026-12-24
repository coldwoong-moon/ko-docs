<!-- 원문: https://docs.docker.com/reference/compose-file/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Build 명세

Build는 Compose에 소스에서 애플리케이션을 (다시) 빌드하는 방법을 알려 주고, Compose 파일 안에서 이식 가능한 방식으로 빌드 과정을 정의할 수 있게 합니다. `build`는 컨텍스트 경로를 정의하는 단일 문자열이나 상세한 빌드 정의로 지정할 수 있습니다.

`build`를 문자열로 지정하면 전체 경로를 Docker 컨텍스트로 사용해 Docker 빌드를 실행하며, 디렉터리의 루트에서 표준 `Dockerfile`을 찾습니다.

`build`를 상세한 구조로 지정하면 대체 `Dockerfile` 위치를 포함한 빌드 인수를 지정할 수 있습니다.

두 경우 모두 경로는 절대 경로나 상대 경로일 수 있습니다. 상대 경로이면 Compose 파일이 들어 있는 디렉터리를 기준으로 해석됩니다. 절대 경로이면 Compose 파일의 이식성이 없어지므로 Compose가 경고를 표시합니다.

## `build`와 `image` 사용하기

서비스에 `build` 하위 섹션과 `image` 속성이 모두 있으면 Compose는 [`pull_policy`](container-spec.md#pull_policy) 속성에 정의된 규칙을 따릅니다.

서비스 정의에 `pull_policy`가 없으면 Compose는 먼저 이미지를 가져오려고 시도하고, 레지스트리나 플랫폼 캐시에서 이미지를 찾을 수 없으면 소스에서 빌드합니다.

## 빌드한 이미지 게시하기

`build`를 지원하는 Compose는 빌드한 이미지를 레지스트리에 푸시하는 옵션을 제공합니다. 이때 `image` 속성이 없는 서비스 이미지는 푸시하지 않습니다. Compose는 이미지를 푸시하지 못하게 하는 누락된 `image` 속성에 대해 경고합니다.

## 설명을 위한 예

다음 예는 구체적인 샘플 애플리케이션으로 Compose Build 명세의 개념을 보여 줍니다. 이 샘플은 규범적이지 않습니다.

```yaml
services:
  frontend:
    image: example/webapp
    build: ./webapp

  backend:
    image: example/database
    build:
      context: backend
      dockerfile: ../backend.Dockerfile

  custom:
    build: ~/custom
```

소스에서 서비스 이미지를 빌드하는 데 사용하면 이 Compose 파일은 세 개의 Docker 이미지를 만듭니다.

- `example/webapp`: Compose 파일 폴더 안의 `webapp` 하위 디렉터리를 Docker 빌드 컨텍스트로 사용해 Docker 이미지를 빌드합니다. 이 폴더에 `Dockerfile`이 없으면 오류가 반환됩니다.
- `example/database`: Compose 파일 폴더 안의 `backend` 하위 디렉터리를 사용해 Docker 이미지를 빌드합니다. 빌드 단계를 정의하는 데 `backend.Dockerfile` 파일을 사용합니다. 이 파일은 컨텍스트 경로를 기준으로 찾으므로 `..`는 Compose 파일의 폴더로 해석되며, 따라서 `backend.Dockerfile`은 형제 파일입니다.
- 사용자의 `$HOME`을 Docker 컨텍스트로 사용해 `custom` 디렉터리로 Docker 이미지를 빌드합니다. Compose는 이미지를 빌드하는 데 사용한 이식할 수 없는 경로에 대해 경고를 표시합니다.

푸시하면 `example/webapp`과 `example/database` Docker 이미지가 모두 기본 레지스트리로 푸시됩니다. `custom` 서비스 이미지는 `image` 속성이 설정되어 있지 않으므로 건너뛰며, Compose는 이 누락된 속성에 대해 경고를 표시합니다.

## 속성

`build` 하위 섹션은 소스에서 Docker 이미지를 빌드하기 위해 Compose가 적용하는 구성 옵션을 정의합니다. `build`는 빌드 컨텍스트의 경로가 담긴 문자열이나 상세한 구조로 지정할 수 있습니다.

문자열 문법을 사용하면 빌드 컨텍스트만 다음 가운데 하나로 구성할 수 있습니다.

- Compose 파일의 폴더를 기준으로 한 상대 경로. 이 경로는 디렉터리여야 하며 `Dockerfile`이 들어 있어야 합니다.

    ```yml
    services:
      webapp:
        build: ./dir
    ```

- Git 저장소 URL. Git URL은 프래그먼트 섹션에서 콜론(`:`)으로 구분된 컨텍스트 구성을 받습니다. 첫 번째 부분은 Git이 체크아웃하는 참조를 나타내며 브랜치, 태그, 원격 참조일 수 있습니다. 두 번째 부분은 빌드 컨텍스트로 사용되는 저장소 안의 하위 디렉터리를 나타냅니다.

    ```yml
    services:
      webapp:
        build: https://github.com/mycompany/example.git#branch_or_tag:subdirectory
    ```

또는 `build`는 다음과 같이 정의된 필드가 있는 객체일 수 있습니다.

### `additional_contexts`

`additional_contexts`는 이미지를 빌드하는 동안 이미지 빌더가 사용해야 하는 이름 있는 컨텍스트의 목록을 정의합니다.

`additional_contexts`는 매핑이나 목록일 수 있습니다.

```yml
build:
  context: .
  additional_contexts:
    - resources=/path/to/resources
    - app=docker-image://my-app:latest
    - source=https://github.com/myuser/project.git
```

```yml
build:
  context: .
  additional_contexts:
    resources: /path/to/resources
    app: docker-image://my-app:latest
    source: https://github.com/myuser/project.git
```

목록으로 사용할 때 문법은 `NAME=VALUE` 형식을 따르며, `VALUE`는 문자열입니다. 그 이상의 검증은 이미지 빌더의 책임입니다(빌더마다 다릅니다). Compose는 [context](#context)와 마찬가지로 최소한 디렉터리의 절대 경로와 상대 경로, Git 저장소 URL을 지원합니다. 다른 종류의 컨텍스트는 `type://` 접두사와의 모호성을 피하기 위해 접두사를 붙여야 합니다.

이미지 빌더가 추가 컨텍스트를 지원하지 않으면 Compose가 경고하며, 사용되지 않은 컨텍스트를 나열할 수 있습니다.

사용 예는 [`docker buildx build --build-context`](https://github.com/docker/buildx/blob/master/docs/reference/buildx_build.md#-additional-build-contexts---build-context) 레퍼런스 문서를 참고하세요.

`additional_contexts`는 다른 서비스가 빌드한 이미지를 참조할 수도 있습니다. 이렇게 하면 다른 서비스 이미지를 베이스 이미지로 사용해 서비스 이미지를 빌드하고 서비스 이미지 간에 레이어를 공유할 수 있습니다.

```yaml
services:
  base:
    build:
      context: .
      dockerfile_inline: |
        FROM alpine
        RUN ...
  my-service:
    build:
      context: .
      dockerfile_inline: |
        FROM base # image built for service base
        RUN ...
      additional_contexts:
        base: service:base
```

### `args`

`args`는 빌드 인수, 즉 Dockerfile `ARG` 값을 정의합니다.

다음 Dockerfile을 예로 들겠습니다.

```Dockerfile
ARG GIT_COMMIT
RUN echo "Based on commit: $GIT_COMMIT"
```

Compose 파일의 `build` 키 아래에 `args`를 설정해 `GIT_COMMIT`을 정의할 수 있습니다. `args`는 매핑이나 목록으로 설정할 수 있습니다.

```yml
build:
  context: .
  args:
    GIT_COMMIT: cdc3b19
```

```yml
build:
  context: .
  args:
    - GIT_COMMIT=cdc3b19
```

빌드 인수를 지정할 때 값을 생략할 수 있습니다. 이 경우 빌드 시점의 값은 사용자 상호 작용으로 얻어야 하며, 그렇지 않으면 Docker 이미지를 빌드할 때 빌드 인수가 설정되지 않습니다.

```yml
args:
  - GIT_COMMIT
```

### `cache_from`

`cache_from`은 이미지 빌더가 캐시 해석에 사용해야 하는 소스의 목록을 정의합니다.

캐시 위치 문법은 전역 형식 `[NAME|type=TYPE[,KEY=VALUE]]`를 따릅니다. 단순한 `NAME`은 실제로 `type=registry,ref=NAME`의 단축 표기입니다.

Compose Build 구현은 사용자 지정 유형을 지원할 수 있으며, Compose 명세는 반드시 지원해야 하는 표준 유형을 정의합니다.

- `registry`: 키 `ref`로 설정한 OCI 이미지에서 빌드 캐시를 가져옵니다.

```yml
build:
  context: .
  cache_from:
    - alpine:latest
    - type=local,src=path/to/cache
    - type=gha
```

지원되지 않는 캐시는 무시되며 이미지 빌드를 막지 않습니다.

### `cache_to`

`cache_to`는 이후 빌드와 빌드 캐시를 공유하는 데 사용할 내보내기 위치의 목록을 정의합니다.

```yml
build:
  context: .
  cache_to:
    - user/app:cache
    - type=local,dest=path/to/cache
```

캐시 대상은 [`cache_from`](#cache_from)에 정의된 것과 같은 `type=TYPE[,KEY=VALUE]` 문법으로 정의합니다.

지원되지 않는 캐시는 무시되며 이미지 빌드를 막지 않습니다.

### `context`

`context`는 Dockerfile이 들어 있는 디렉터리의 경로나 Git 저장소의 URL을 정의합니다.

제공한 값이 상대 경로이면 프로젝트 디렉터리를 기준으로 해석됩니다. 빌드 컨텍스트를 정의하는 데 절대 경로를 사용하면 Compose 파일의 이식성이 없어지므로 Compose가 경고합니다.

```yml
build:
  context: ./dir
```

```yml
services:
  webapp:
    build: https://github.com/mycompany/webapp.git
```

명시적으로 설정하지 않으면 `context`의 기본값은 프로젝트 디렉터리(`.`)입니다.

### `dockerfile`

`dockerfile`은 대체 Dockerfile을 설정합니다. 상대 경로는 빌드 컨텍스트를 기준으로 해석됩니다. Dockerfile을 정의하는 데 절대 경로를 사용하면 Compose 파일의 이식성이 없어지므로 Compose가 경고합니다.

설정하면 `dockerfile_inline` 속성을 사용할 수 없으며, 둘 다 설정된 Compose 파일은 Compose가 거부합니다.

```yml
build:
  context: .
  dockerfile: webapp.Dockerfile
```

### `dockerfile_inline`

`dockerfile_inline`은 Dockerfile 내용을 Compose 파일의 인라인 문자열로 정의합니다. 설정하면 `dockerfile` 속성을 사용할 수 없으며, 둘 다 설정된 Compose 파일은 Compose가 거부합니다.

Dockerfile 내용을 정의할 때는 YAML 여러 줄 문자열 문법을 사용하는 것이 좋습니다.

```yml
build:
  context: .
  dockerfile_inline: |
    FROM baseimage
    RUN some command
```

### `entitlements`

`entitlements`는 빌드하는 동안 허용할 추가 특권 권한을 정의합니다.

```yaml
entitlements:
  - network.host
  - security.insecure
```

### `extra_hosts`

`extra_hosts`는 빌드 시점에 호스트 이름 매핑을 추가합니다. [`extra_hosts`](container-spec.md#extra_hosts)와 같은 문법을 사용합니다.

```yml
extra_hosts:
  - "somehost=162.242.195.82"
  - "otherhost=50.31.209.229"
  - "myhostv6=::1"
```

IPv6 주소는 대괄호로 묶을 수 있습니다. 예를 들면 다음과 같습니다.

```yml
extra_hosts:
  - "myhostv6=[::1]"
```

구분자는 `=`을 권장하지만 `:`도 사용할 수 있습니다. Docker Compose 버전 [2.24.1](https://github.com/docker/compose/releases/tag/v2.24.1)에서 도입되었습니다. 예를 들면 다음과 같습니다.

```yml
extra_hosts:
  - "somehost:162.242.195.82"
  - "myhostv6:::1"
```

Compose는 컨테이너의 네트워크 구성에 IP 주소와 호스트 이름이 있는 해당 항목을 만듭니다. 즉 Linux의 경우 `/etc/hosts`에 다음과 같은 줄이 추가됩니다.

```text
162.242.195.82  somehost
50.31.209.229   otherhost
::1             myhostv6
```

### `isolation`

`isolation`은 빌드의 컨테이너 격리 기술을 지정합니다. [isolation](container-spec.md#isolation)과 마찬가지로 지원되는 값은 플랫폼에 따라 다릅니다.

### `labels`

`labels`는 결과 이미지에 메타데이터를 추가합니다. `labels`는 배열이나 맵으로 설정할 수 있습니다.

레이블이 다른 소프트웨어와 충돌하지 않도록 역방향 DNS 표기법을 사용하는 것이 좋습니다.

```yml
build:
  context: .
  labels:
    com.example.description: "Accounting webapp"
    com.example.department: "Finance"
    com.example.label-with-empty-value: ""
```

```yml
build:
  context: .
  labels:
    - "com.example.description=Accounting webapp"
    - "com.example.department=Finance"
    - "com.example.label-with-empty-value"
```

### `network`

빌드하는 동안 `RUN` 지시어의 네트워킹 모드를 설정합니다. [`docker build --network`](https://docs.docker.com/reference/cli/docker/buildx/build/#network)와 같습니다. 최상위 [`networks`](networks.md) 키의 Compose 네트워크가 아닙니다.

값은 네트워크 이름이 아니라 모드(`default`, `none`, `host`)입니다.

```yaml
build:
  context: .
  network: host
```

빌드하는 동안 네트워킹을 비활성화하려면 `none`을 사용합니다.

```yaml
build:
  context: .
  network: none
```

### `no_cache`

`no_cache`는 이미지 빌더 캐시를 비활성화하고 모든 이미지 레이어를 소스에서 완전히 다시 빌드하도록 강제합니다. Dockerfile에 선언된 레이어에만 적용되며, 참조된 이미지는 레지스트리에서 태그가 업데이트되었더라도 로컬 이미지 저장소에서 가져올 수 있습니다([pull](#pull) 참고).

### `platforms`

`platforms`는 대상 [플랫폼](container-spec.md#platform)의 목록을 정의합니다.

```yml
build:
  context: "."
  platforms:
    - "linux/amd64"
    - "linux/arm64"
```

`platforms` 속성을 생략하면 Compose는 서비스의 플랫폼을 기본 빌드 대상 플랫폼 목록에 포함합니다.

`platforms` 속성을 정의하면 Compose는 서비스의 플랫폼을 포함합니다. 그렇지 않으면 사용자가 빌드한 이미지를 실행할 수 없습니다.

Compose는 다음 경우에 오류를 보고합니다.

- 목록에 여러 플랫폼이 있지만 구현이 다중 플랫폼 이미지를 저장할 수 없는 경우
- 목록에 지원되지 않는 플랫폼이 있는 경우

    ```yml
    build:
      context: "."
      platforms:
        - "linux/amd64"
        - "unsupported/unsupported"
    ```

- 목록이 비어 있지 않고 서비스의 플랫폼을 포함하지 않는 경우

    ```yml
    services:
      frontend:
        platform: "linux/amd64"
        build:
          context: "."
          platforms:
            - "linux/arm64"
    ```

### `privileged`

`privileged`는 상승된 권한으로 서비스 이미지를 빌드하도록 구성합니다. 지원 여부와 실제 영향은 플랫폼에 따라 다릅니다.

```yml
build:
  context: .
  privileged: true
```

### `provenance`

`provenance`는 게시된 이미지에 [출처 증명](https://slsa.dev/provenance/v0.2#schema)을 추가하도록 빌더를 구성합니다.

값은 출처 증명을 활성화/비활성화하는 불리언이거나 출처 구성을 설정하는 key=value 문자열일 수 있습니다. `mode` 매개변수를 설정해 출처 증명에 포함할 세부 정보의 수준을 선택하는 데 사용할 수 있습니다.

```yaml
build:
  context: .
  provenance: true
```

```yaml
build:
  context: .
  provenance: mode=max
```

### `pull`

`pull`은 참조된 이미지(Dockerfile의 `FROM` 지시어)를 로컬 이미지 저장소에서 이미 사용할 수 있더라도 이미지 빌더가 가져오게 합니다.

### `sbom`

`sbom`은 게시된 이미지에 [출처 증명](https://slsa.dev/provenance/v0.2#schema)을 추가하도록 빌더를 구성합니다. 값은 sbom 증명을 활성화/비활성화하는 불리언이거나 SBOM 생성기 구성을 설정하는 key=value 문자열일 수 있습니다. 이를 통해 대체 SBOM 생성기 이미지를 선택할 수 있습니다(<https://github.com/moby/buildkit/blob/master/docs/attestations/sbom-protocol.md> 참고).

```yaml
build:
  context: .
  sbom: true
```

```yaml
build:
  context: .
  sbom: generator=docker/scout-sbom-indexer:latest # Use an alternative SBOM generator
```

### `secrets`

`secrets`는 서비스 빌드별로 [secrets](container-spec.md#secrets)에 정의된 민감한 데이터에 대한 접근 권한을 부여합니다. 짧은 문법과 긴 문법의 두 가지 문법 변형을 지원합니다.

시크릿이 이 Compose 파일의 [`secrets`](secrets.md) 섹션에 정의되어 있지 않으면 Compose가 오류를 보고합니다.

#### 짧은 문법

짧은 문법 변형은 시크릿 이름만 지정합니다. 이렇게 하면 컨테이너에 시크릿에 대한 접근 권한이 부여되고 컨테이너 안의 `/run/secrets/<secret_name>`에 읽기 전용으로 마운트됩니다. 소스 이름과 대상 마운트 지점은 모두 시크릿 이름으로 설정됩니다.

다음 예는 짧은 문법을 사용해 `frontend` 서비스의 빌드에 `server-certificate` 시크릿에 대한 접근 권한을 부여합니다. `server-certificate`의 값은 `./server.cert` 파일의 내용으로 설정됩니다.

```yml
services:
  frontend:
    build:
      context: .
      secrets:
        - server-certificate
secrets:
  server-certificate:
    file: ./server.cert
```

#### 긴 문법

긴 문법을 사용하면 서비스의 컨테이너 안에 시크릿을 만드는 방식을 더 세밀하게 제어할 수 있습니다.

- `source`: 플랫폼에 있는 시크릿의 이름입니다.
- `target`: Dockerfile에 선언된 시크릿의 ID입니다. 지정하지 않으면 기본값은 `source`입니다.
- `uid`와 `gid`: 서비스의 태스크 컨테이너에서 `/run/secrets/` 안의 파일을 소유하는 숫자 uid 또는 gid입니다. 기본값은 `USER`입니다.
- `mode`: 서비스의 태스크 컨테이너에서 `/run/secrets/`에 마운트할 파일의 [권한](https://wintelguy.com/permissions-calc.pl)이며 8진수 표기법으로 지정합니다. 기본값은 누구나 읽을 수 있는 권한(모드 `0444`)입니다. 쓰기 비트를 설정하면 무시되어야 합니다. 실행 비트는 설정할 수 있습니다.

다음 예는 컨테이너 안에서 `server-certificate` 시크릿 파일의 이름을 `server.crt`로 설정하고, 모드를 `0440`(그룹 읽기 가능)으로 설정하고, 사용자와 그룹을 `103`으로 설정합니다. `server-certificate` 시크릿의 값은 조회를 통해 플랫폼이 제공하며, 시크릿의 수명 주기는 Compose가 직접 관리하지 않습니다.

```yml
services:
  frontend:
    build:
      context: .
      secrets:
        - source: server-certificate
          target: cert # secret ID in Dockerfile
          uid: "103"
          gid: "103"
          mode: 0440
secrets:
  server-certificate:
    external: true
```

```dockerfile
# Dockerfile
FROM nginx
RUN --mount=type=secret,id=cert,required=true,target=/root/cert ...
```

서비스 빌드에는 여러 시크릿에 대한 접근 권한을 부여할 수 있습니다. 같은 Compose 파일에서 시크릿의 긴 문법과 짧은 문법을 함께 사용할 수 있습니다. 최상위 `secrets`에 시크릿을 정의하는 것이 서비스 빌드에 접근 권한을 부여한다는 뜻은 아닙니다. 그런 권한 부여는 서비스 명세 안에서 [secrets](container-spec.md#secrets) 서비스 요소로 명시해야 합니다.

### `ssh`

`ssh`는 이미지를 빌드하는 동안(예: 비공개 저장소 복제) 이미지 빌더가 사용해야 하는 SSH 인증을 정의합니다.

`ssh` 속성 문법은 다음 가운데 하나일 수 있습니다.

- `default`: 빌더가 SSH 에이전트에 연결하게 합니다.
- `ID=path`: ID와 연결된 경로의 키/값 정의입니다. [PEM](https://en.wikipedia.org/wiki/Privacy-Enhanced_Mail) 파일이거나 ssh-agent 소켓의 경로일 수 있습니다.

```yaml
build:
  context: .
  ssh:
    - default # mount the default SSH agent
```

또는

```yaml
build:
  context: .
  ssh: ["default"] # mount the default SSH agent
```

로컬 SSH 키의 경로와 함께 사용자 지정 ID `myproject`를 사용하면 다음과 같습니다.

```yaml
build:
  context: .
  ssh:
    - myproject=~/.ssh/myproject.pem
```

그러면 이미지 빌더는 이를 사용해 빌드하는 동안 SSH 키를 마운트할 수 있습니다.

예를 들어 [SSH 마운트](https://github.com/moby/buildkit/blob/master/frontend/dockerfile/docs/reference.md#run---mounttypessh)를 사용해 ID로 설정한 SSH 키를 마운트하고 보안이 적용된 자원에 접근할 수 있습니다.

```console
RUN --mount=type=ssh,id=myproject git clone ...
```

### `shm_size`

`shm_size`는 Docker 이미지를 빌드하기 위해 할당하는 공유 메모리(Linux의 `/dev/shm` 파티션)의 크기를 설정합니다. 바이트 수를 나타내는 정수 값이나 [바이트 값](extension.md#specifying-byte-values)을 표현하는 문자열로 지정합니다.

```yml
build:
  context: .
  shm_size: "2gb"
```

```yaml
build:
  context: .
  shm_size: 10000000
```

### `tags`

`tags`는 빌드 이미지에 연결해야 하는 태그 매핑의 목록을 정의합니다. 이 목록은 `image` [서비스 섹션에 정의된 속성](container-spec.md#image)에 추가됩니다.

```yml
tags:
  - "myimage:mytag"
  - "registry/username/myrepos:my-other-tag"
```

### `target`

`target`은 다단계 `Dockerfile` 안에 정의된 빌드할 스테이지를 정의합니다.

```yml
build:
  context: .
  target: prod
```

### `ulimits`

`ulimits`는 컨테이너의 기본 `ulimits`를 재정의합니다. 단일 제한은 정수로, 소프트/하드 제한은 매핑으로 지정합니다.

```yml
services:
  frontend:
    build:
      context: .
      ulimits:
        nproc: 65535
        nofile:
          soft: 20000
          hard: 40000
```
