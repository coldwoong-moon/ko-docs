<!-- 원문: https://docs.docker.com/build/concepts/context/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 컨텍스트

`docker build`와 `docker buildx build` 명령은 [Dockerfile](../../reference/dockerfile.md)과 컨텍스트로 Docker 이미지를 빌드합니다.

## 빌드 컨텍스트란?

빌드 컨텍스트는 빌드가 접근할 수 있는 파일의 집합입니다. 빌드 명령에 전달하는 위치 인수는 빌드에 사용할 컨텍스트를 지정합니다.

```console
$ docker build [OPTIONS] PATH | URL | -
                         ^^^^^^^^^^^^^^
```

다음 가운데 어느 것이든 빌드의 컨텍스트로 전달할 수 있습니다.

- 로컬 디렉터리의 상대 경로나 절대 경로
- Git 저장소, tarball, 일반 텍스트 파일의 원격 URL
- 표준 입력을 통해 `docker build` 명령으로 파이프한 일반 텍스트 파일이나 tarball

### 파일 시스템 컨텍스트

빌드 컨텍스트가 로컬 디렉터리, 원격 Git 저장소, tar 파일이면 그것이 빌드 중에 빌더가 접근할 수 있는 파일의 집합이 됩니다. `COPY`와 `ADD` 같은 빌드 지시어는 컨텍스트에 있는 어떤 파일과 디렉터리든 참조할 수 있습니다.

파일 시스템 빌드 컨텍스트는 재귀적으로 처리됩니다.

- 로컬 디렉터리나 tarball을 지정하면 모든 하위 디렉터리가 포함됩니다.
- 원격 Git 저장소를 지정하면 저장소와 모든 서브모듈이 포함됩니다.

빌드에 사용할 수 있는 여러 유형의 파일 시스템 컨텍스트에 대한 자세한 내용은 다음을 참고하세요.

- [로컬 파일](#local-context)
- [Git 저장소](#git-repositories)
- [원격 tarball](#remote-tarballs)

### 텍스트 파일 컨텍스트

빌드 컨텍스트가 일반 텍스트 파일이면 빌더는 그 파일을 Dockerfile로 해석합니다. 이 방식에서는 빌드가 파일 시스템 컨텍스트를 사용하지 않습니다.

자세한 내용은 [빈 빌드 컨텍스트](#empty-context)를 참고하세요.

## 로컬 컨텍스트

로컬 빌드 컨텍스트를 사용하려면 `docker build` 명령에 상대 파일 경로나 절대 파일 경로를 지정합니다. 다음 예는 현재 디렉터리(`.`)를 빌드 컨텍스트로 사용하는 빌드 명령입니다.

```console
$ docker build .
...
#16 [internal] load build context
#16 sha256:23ca2f94460dcbaf5b3c3edbaaa933281a4e0ea3d92fe295193e4df44dc68f85
#16 transferring context: 13.16MB 2.2s done
...
```

이렇게 하면 빌더가 현재 작업 디렉터리의 파일과 디렉터리를 사용할 수 있습니다. 빌더는 필요한 파일을 필요한 시점에 빌드 컨텍스트에서 로드합니다.

tarball 내용을 `docker build` 명령으로 파이프해 로컬 tarball을 빌드 컨텍스트로 사용할 수도 있습니다. [Tarball](#local-tarballs)을 참고하세요.

### 로컬 디렉터리

다음과 같은 디렉터리 구조가 있다고 합시다.

```text
.
├── index.ts
├── src/
├── Dockerfile
├── package.json
└── package-lock.json
```

이 디렉터리를 컨텍스트로 전달하면 Dockerfile 지시어에서 이 파일들을 참조하고 빌드에 포함할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node:latest
WORKDIR /src
COPY package.json package-lock.json .
RUN npm ci
COPY index.ts src .
```

```console
$ docker build .
```

### 표준 입력의 Dockerfile을 사용하는 로컬 컨텍스트

로컬 파일 시스템의 파일을 사용하면서 Dockerfile은 표준 입력에서 받아 이미지를 빌드하려면 다음 문법을 사용합니다.

```console
$ docker build -f- <PATH>
```

이 문법은 -f(또는 --file) 옵션으로 사용할 Dockerfile을 지정하고, 파일 이름으로 하이픈(-)을 사용해 표준 입력에서 Dockerfile을 읽도록 Docker에 지시합니다.

다음 예는 현재 디렉터리(.)를 빌드 컨텍스트로 사용하고, here-document를 사용해 표준 입력으로 전달한 Dockerfile로 이미지를 빌드합니다.

```bash
# create a directory to work in
mkdir example
cd example

# create an example file
touch somefile.txt

# build an image using the current directory as context
# and a Dockerfile passed through stdin
docker build -t myimage:latest -f- . <<EOF
FROM busybox
COPY somefile.txt ./
RUN cat /somefile.txt
EOF
```

### 로컬 tarball

tarball을 빌드 명령으로 파이프하면 빌드는 tarball의 내용을 파일 시스템 컨텍스트로 사용합니다.

예를 들어 다음과 같은 프로젝트 디렉터리가 있다고 합시다.

```text
.
├── Dockerfile
├── Makefile
├── README.md
├── main.c
├── scripts
├── src
└── test.Dockerfile
```

디렉터리의 tarball을 만들어 빌드로 파이프하면 컨텍스트로 사용할 수 있습니다.

```console
$ tar czf foo.tar.gz *
$ docker build - < foo.tar.gz
```

빌드는 tarball 컨텍스트에서 Dockerfile을 찾습니다. `--file` 플래그를 사용하면 tarball의 루트를 기준으로 Dockerfile의 이름과 위치를 지정할 수 있습니다. 다음 명령은 tarball 안의 `test.Dockerfile`을 사용해 빌드합니다.

```console
$ docker build --file test.Dockerfile - < foo.tar.gz
```

## 원격 컨텍스트

원격 Git 저장소, tarball, 일반 텍스트 파일의 주소를 빌드 컨텍스트로 지정할 수 있습니다.

- Git 저장소의 경우 빌더가 저장소를 자동으로 클론합니다. [Git 저장소](#git-repositories)를 참고하세요.
- tarball의 경우 빌더가 tarball을 내려받아 내용을 추출합니다. [Tarball](#remote-tarballs)을 참고하세요.

원격 tarball이 텍스트 파일이면 빌더는 [파일 시스템 컨텍스트](#filesystem-contexts)를 받지 않고, 대신 원격 파일이 Dockerfile이라고 가정합니다. [빈 빌드 컨텍스트](#empty-context)를 참고하세요.

### Git 저장소

Git 저장소의 위치를 가리키는 URL을 `docker build`에 인수로 전달하면 빌더는 그 저장소를 빌드 컨텍스트로 사용합니다.

빌더는 저장소를 얕은 클론으로 가져오며, 전체 이력이 아니라 HEAD 커밋만 내려받습니다.

빌더는 저장소와 그 안의 모든 서브모듈을 재귀적으로 클론합니다.

```console
$ docker build https://github.com/user/myrepo.git
```

기본적으로 빌더는 지정한 저장소의 기본 브랜치에 있는 최신 커밋을 클론합니다.

#### URL 프래그먼트

Git 저장소 주소에 URL 프래그먼트를 덧붙이면 빌더가 저장소의 특정 브랜치, 태그, 하위 디렉터리를 클론하게 할 수 있습니다.

URL 프래그먼트의 형식은 `#ref:dir`이며, 각 부분의 의미는 다음과 같습니다.

- `ref`는 브랜치 이름, 태그, 커밋 해시입니다.
- `dir`은 저장소 안의 하위 디렉터리입니다.

예를 들어 다음 명령은 `container` 브랜치와 그 브랜치의 `docker` 하위 디렉터리를 빌드 컨텍스트로 사용합니다.

```console
$ docker build https://github.com/user/myrepo.git#container:docker
```

다음 표는 유효한 모든 접미사와 그에 해당하는 빌드 컨텍스트를 나타냅니다.

| 빌드 문법 접미사            | 사용되는 커밋                   | 사용되는 빌드 컨텍스트 |
| ------------------------------ | ----------------------------- | ------------------ |
| `myrepo.git`                   | `refs/heads/<default branch>` | `/`                |
| `myrepo.git#mytag`             | `refs/tags/mytag`             | `/`                |
| `myrepo.git#mybranch`          | `refs/heads/mybranch`         | `/`                |
| `myrepo.git#pull/42/head`      | `refs/pull/42/head`           | `/`                |
| `myrepo.git#:myfolder`         | `refs/heads/<default branch>` | `/myfolder`        |
| `myrepo.git#master:myfolder`   | `refs/heads/master`           | `/myfolder`        |
| `myrepo.git#mytag:myfolder`    | `refs/tags/mytag`             | `/myfolder`        |
| `myrepo.git#mybranch:myfolder` | `refs/heads/mybranch`         | `/myfolder`        |

URL 프래그먼트에서 커밋 해시를 `ref`로 사용할 때는 40자로 된 커밋의 전체 SHA-1 해시를 사용합니다. 7자로 줄인 해시 같은 짧은 해시는 지원되지 않습니다.

```bash
# ✅ The following works:
docker build github.com/docker/buildx#d4f088e689b41353d74f1a0bfcd6d7c0b213aed2
# ❌ The following doesn't work because the commit hash is truncated:
docker build github.com/docker/buildx#d4f088e
```

#### URL 쿼리

**요구 사항:** Docker Buildx [0.28.0](https://github.com/docker/buildx/releases/tag/v0.28.0) 이상, Dockerfile [1.18.0](https://github.com/moby/buildkit/releases/tag/dockerfile%2F1.18.0) 이상, Docker Desktop [4.46.0](https://docs.docker.com/desktop/release-notes/#4460) 이상

URL 쿼리는 더 구조적이며 [URL 프래그먼트](#url-fragments)보다 권장됩니다.

```console
$ docker buildx build 'https://github.com/user/myrepo.git?branch=container&subdir=docker'
```

| 빌드 문법 접미사                          | 사용되는 커밋                   | 사용되는 빌드 컨텍스트 |
| -------------------------------------------- | ----------------------------- | ------------------ |
| `myrepo.git`                                 | `refs/heads/<default branch>` | `/`                |
| `myrepo.git?tag=mytag`                       | `refs/tags/mytag`             | `/`                |
| `myrepo.git?branch=mybranch`                 | `refs/heads/mybranch`         | `/`                |
| `myrepo.git?ref=pull/42/head`                | `refs/pull/42/head`           | `/`                |
| `myrepo.git?subdir=myfolder`                 | `refs/heads/<default branch>` | `/myfolder`        |
| `myrepo.git?branch=master&subdir=myfolder`   | `refs/heads/master`           | `/myfolder`        |
| `myrepo.git?tag=mytag&subdir=myfolder`       | `refs/tags/mytag`             | `/myfolder`        |
| `myrepo.git?branch=mybranch&subdir=myfolder` | `refs/heads/mybranch`         | `/myfolder`        |

참조가 예상한 커밋으로 해석되는지 확인하기 위해, `tag`, `branch`, `ref` 쿼리와 함께 커밋 해시를 `checksum`(별칭 `commit`) 쿼리로 지정할 수 있습니다.

```console
$ docker buildx build 'https://github.com/moby/buildkit.git?tag=v0.21.1&checksum=66735c67'
```

일치하지 않으면 빌드가 실패합니다.

```console
$ docker buildx build 'https://github.com/user/myrepo.git?tag=v0.1.0&commit=deadbeef'
...
#3 [internal] load git source https://github.com/user/myrepo.git?tag=v0.1.0-rc1&commit=deadbeef
#3 0.484 bb41e835b6c3523c7c45b248cf4b45e7f862bc42       refs/tags/v0.1.0
#3 ERROR: expected checksum to match deadbeef, got bb41e835b6c3523c7c45b248cf4b45e7f862bc42
```

!!! note "Note"

    `checksum`(별칭 `commit`) 쿼리에서는 짧은 커밋 해시가 지원되지만, `ref`에서는 커밋의 전체 해시만 지원됩니다.

BuildKit 데몬이나 Dockerfile 프런트엔드가 URL 쿼리를 지원하지 않으면 `BUILDX_SEND_GIT_QUERY_AS_INPUT=1`을 설정해 Buildx가 쿼리를 해석하게 합니다. 이렇게 하면 컨텍스트의 출처(provenance) 표현이 바뀝니다. [호환성 설정](../building/variables.md#buildx_send_git_query_as_input)을 참고하세요.

#### `.git` 디렉터리 유지

기본적으로 BuildKit은 Git 컨텍스트를 사용할 때 `.git` 디렉터리를 유지하지 않습니다. [`BUILDKIT_CONTEXT_KEEP_GIT_DIR` 빌드 인수](../../reference/dockerfile.md#buildkit-built-in-build-args)를 설정하면 BuildKit이 이 디렉터리를 유지하도록 구성할 수 있습니다. 빌드 중에 Git 정보를 가져오려 할 때 유용합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
WORKDIR /src
RUN --mount=target=. \
  make REVISION=$(git rev-parse HEAD) build
```

```console
$ docker build \
  --build-arg BUILDKIT_CONTEXT_KEEP_GIT_DIR=1
  https://github.com/user/myrepo.git#main
```

#### 비공개 저장소

비공개 저장소인 Git 컨텍스트를 지정하면 필요한 인증 자격 증명을 빌더에 제공해야 합니다. SSH 인증이나 토큰 기반 인증을 사용할 수 있습니다.

지정한 Git 컨텍스트가 SSH 주소나 Git 주소이면 Buildx가 자동으로 SSH 자격 증명을 감지해 사용합니다. 기본적으로 `$SSH_AUTH_SOCK`을 사용합니다. 사용할 SSH 자격 증명은 [`--ssh` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#ssh)로 구성할 수 있습니다.

```console
$ docker buildx build --ssh default git@github.com:user/private.git
```

대신 토큰 기반 인증을 사용하려면 [`--secret` 플래그](https://docs.docker.com/reference/cli/docker/buildx/build/#secret)로 토큰을 전달합니다.

```console
$ GIT_AUTH_TOKEN=<token> docker buildx build \
  --secret id=GIT_AUTH_TOKEN \
  https://github.com/user/private.git
```

!!! note "Note"

    시크릿에 `--build-arg`를 사용하지 마세요.

### 표준 입력의 Dockerfile을 사용하는 원격 컨텍스트

원격 URL의 파일을 사용하면서 Dockerfile은 표준 입력에서 받아 이미지를 빌드하려면 다음 문법을 사용합니다.

```console
$ docker build -f- <URL>
```

이 문법은 -f(또는 --file) 옵션으로 사용할 Dockerfile을 지정하고, 파일 이름으로 하이픈(-)을 사용해 표준 입력에서 Dockerfile을 읽도록 Docker에 지시합니다.

Dockerfile이 없는 저장소로 이미지를 빌드하려는 상황에 유용합니다. 저장소의 포크를 직접 유지 관리하지 않고 사용자 지정 Dockerfile로 빌드하려 할 때도 유용합니다.

다음 예는 표준 입력의 Dockerfile로 이미지를 빌드하고, GitHub의 [hello-world](https://github.com/docker-library/hello-world) 저장소에 있는 `hello.c` 파일을 추가합니다.

```bash
docker build -t myimage:latest -f- https://github.com/docker-library/hello-world.git <<EOF
FROM busybox
COPY hello.c ./
EOF
```

### 원격 tarball

원격 tarball의 URL을 전달하면 URL 자체가 빌더로 전송됩니다.

```console
$ docker build http://server/context.tar.gz
#1 [internal] load remote build context
#1 DONE 0.2s

#2 copy /context /
#2 DONE 0.1s
...
```

내려받기 작업은 BuildKit 데몬이 실행 중인 호스트에서 수행됩니다. 원격 Docker 컨텍스트나 원격 빌더를 사용한다면 빌드 명령을 실행한 머신과 같은 머신이 아닐 수도 있다는 점에 유의하세요. BuildKit은 `context.tar.gz`를 가져와 빌드 컨텍스트로 사용합니다. tarball 컨텍스트는 표준 `tar` Unix 형식을 따르는 tar 아카이브여야 하며 `xz`, `bzip2`, `gzip`, `identity`(압축 없음) 형식 가운데 하나로 압축할 수 있습니다.

## 빈 컨텍스트

텍스트 파일을 빌드 컨텍스트로 사용하면 빌더는 그 파일을 Dockerfile로 해석합니다. 텍스트 파일을 컨텍스트로 사용한다는 것은 빌드에 파일 시스템 컨텍스트가 없다는 뜻입니다.

Dockerfile이 로컬 파일에 의존하지 않으면 빈 빌드 컨텍스트로 빌드할 수 있습니다.

### 컨텍스트 없이 빌드하는 방법

표준 입력 스트림을 사용하거나 원격 텍스트 파일의 URL을 가리켜 텍스트 파일을 전달할 수 있습니다.

=== "Unix pipe"

    ```console
    $ docker build - < Dockerfile
    ```

=== "PowerShell"

    ```powershell
    Get-Content Dockerfile | docker build -
    ```

=== "Heredocs"

    ```bash
    docker build -t myimage:latest - <<EOF
    FROM busybox
    RUN echo "hello world"
    EOF
    ```

=== "Remote file"

    ```console
    $ docker build https://raw.githubusercontent.com/dvdksn/clockbox/main/Dockerfile
    ```

파일 시스템 컨텍스트 없이 빌드하면 `COPY` 같은 Dockerfile 지시어는 로컬 파일을 참조할 수 없습니다.

```console
$ ls
main.c
$ docker build -<<< $'FROM scratch\nCOPY main.c .'
[+] Building 0.0s (4/4) FINISHED
 => [internal] load build definition from Dockerfile       0.0s
 => => transferring dockerfile: 64B                        0.0s
 => [internal] load .dockerignore                          0.0s
 => => transferring context: 2B                            0.0s
 => [internal] load build context                          0.0s
 => => transferring context: 2B                            0.0s
 => ERROR [1/1] COPY main.c .                              0.0s
------
 > [1/1] COPY main.c .:
------
Dockerfile:2
--------------------
   1 |     FROM scratch
   2 | >>> COPY main.c .
   3 |
--------------------
ERROR: failed to solve: failed to compute cache key: failed to calculate checksum of ref 7ab2bb61-0c28-432e-abf5-a4c3440bc6b6::4lgfpdf54n5uqxnv9v6ymg7ih: "/main.c": not found
```

## .dockerignore 파일

`.dockerignore` 파일을 사용하면 빌드 컨텍스트에서 파일이나 디렉터리를 제외할 수 있습니다.

```text
# .dockerignore
node_modules
bar
```

이렇게 하면 원하지 않는 파일과 디렉터리를 빌더로 보내지 않게 되어 빌드 속도가 개선되며, 원격 빌더를 사용할 때 특히 그렇습니다.

### 파일 이름과 위치

빌드 명령을 실행하면 빌드 클라이언트는 컨텍스트의 루트 디렉터리에서 `.dockerignore`라는 파일을 찾습니다. 이 파일이 있으면 파일 안의 패턴과 일치하는 파일과 디렉터리를 빌드 컨텍스트에서 제거한 뒤 빌더로 보냅니다.

여러 Dockerfile을 사용한다면 Dockerfile마다 다른 ignore 파일을 사용할 수 있습니다. 이렇게 하려면 ignore 파일에 특별한 이름 규칙을 사용합니다. 다음 예와 같이 ignore 파일을 Dockerfile과 같은 디렉터리에 두고, ignore 파일 이름 앞에 Dockerfile의 이름을 붙입니다.

```text
.
├── index.ts
├── src/
├── docker
│   ├── build.Dockerfile
│   ├── build.Dockerfile.dockerignore
│   ├── lint.Dockerfile
│   ├── lint.Dockerfile.dockerignore
│   ├── test.Dockerfile
│   └── test.Dockerfile.dockerignore
├── package.json
└── package-lock.json
```

둘 다 있으면 Dockerfile 전용 ignore 파일이 빌드 컨텍스트 루트의 `.dockerignore` 파일보다 우선합니다.

### 문법

`.dockerignore` 파일은 Unix 셸의 파일 글롭과 비슷한 패턴을 줄바꿈으로 구분한 목록입니다. ignore 패턴의 앞뒤 슬래시는 무시됩니다. 다음 패턴은 모두 빌드 컨텍스트 루트 아래의 하위 디렉터리 `foo`에 있는 `bar`라는 파일이나 디렉터리를 제외합니다.

- `/foo/bar/`
- `/foo/bar`
- `foo/bar/`
- `foo/bar`

`.dockerignore` 파일의 줄이 첫 번째 열에서 `#`으로 시작하면 그 줄은 주석으로 간주되어 CLI가 해석하기 전에 무시됩니다.

```gitignore
#/this/is/a/comment
```

`.dockerignore` 패턴 일치 로직의 정확한 세부 사항을 알고 싶다면 소스 코드가 있는 GitHub의 [moby/patternmatcher 저장소](https://github.com/moby/patternmatcher/tree/main/ignorefile)를 확인하세요.

#### 일치

다음 코드 조각은 `.dockerignore` 파일의 예입니다.

```text
# comment
*/temp*
*/*/temp*
temp?
```

이 파일은 다음과 같은 빌드 동작을 일으킵니다.

| 규칙 | 동작 |
| :--- | :--- |
| `# comment` | 무시됩니다. |
| `*/temp*` | 루트의 바로 아래 하위 디렉터리에서 이름이 `temp`로 시작하는 파일과 디렉터리를 제외합니다. 예를 들어 일반 파일 `/somedir/temporary.txt`가 제외되고 디렉터리 `/somedir/temp`도 제외됩니다. |
| `*/*/temp*` | 루트에서 두 단계 아래에 있는 하위 디렉터리에서 `temp`로 시작하는 파일과 디렉터리를 제외합니다. 예를 들어 `/somedir/subdir/temporary.txt`가 제외됩니다. |
| `temp?` | 루트 디렉터리에서 이름이 `temp`에 한 글자를 더한 파일과 디렉터리를 제외합니다. 예를 들어 `/tempa`와 `/tempb`가 제외됩니다. |

일치 여부는 Go의 [`filepath.Match` 함수](https://golang.org/pkg/path/filepath#Match) 규칙으로 판단합니다. 전처리 단계에서는 Go의 [`filepath.Clean` 함수](https://golang.org/pkg/path/filepath/#Clean)를 사용해 공백을 잘라 내고 `.`과 `..`을 제거합니다. 전처리 뒤에 비어 있는 줄은 무시됩니다.

!!! note "Note"

    역사적인 이유로 `.` 패턴은 무시됩니다.

Go의 `filepath.Match` 규칙 외에도 Docker는 (0개를 포함해) 임의 개수의 디렉터리와 일치하는 특수 와일드카드 문자열 `**`를 지원합니다. 예를 들어 `**/*.go`는 빌드 컨텍스트 어디에 있든 `.go`로 끝나는 모든 파일을 제외합니다.

`.dockerignore` 파일로 `Dockerfile`과 `.dockerignore` 파일을 제외할 수 있습니다. 이 파일들은 빌드를 실행하는 데 필요하므로 여전히 빌더로 전송됩니다. 하지만 `ADD`, `COPY`, 바인드 마운트로 이 파일들을 이미지에 복사할 수는 없습니다.

#### 부정 일치

줄 앞에 `!`(느낌표)를 붙이면 제외 규칙에 예외를 만들 수 있습니다. 다음은 이 메커니즘을 사용하는 `.dockerignore` 파일의 예입니다.

```text
*.md
!README.md
```

`README.md`를 *제외하고* 컨텍스트 디렉터리 바로 아래에 있는 모든 마크다운 파일이 컨텍스트에서 제외됩니다. 하위 디렉터리에 있는 마크다운 파일은 여전히 포함된다는 점에 유의하세요.

`!` 예외 규칙의 위치는 동작에 영향을 줍니다. 특정 파일과 일치하는 `.dockerignore`의 마지막 줄이 그 파일의 포함 여부를 결정합니다. 다음 예를 살펴보세요.

```text
*.md
!README*.md
README-secret.md
```

`README-secret.md`를 제외한 README 파일 외에는 어떤 마크다운 파일도 컨텍스트에 포함되지 않습니다.

이번에는 다음 예를 살펴보세요.

```text
*.md
README-secret.md
!README*.md
```

모든 README 파일이 포함됩니다. `!README*.md`가 `README-secret.md`와 일치하고 마지막에 나오므로 가운데 줄은 효과가 없습니다.

## 이름 있는 컨텍스트

기본 빌드 컨텍스트(`docker build` 명령의 위치 인수) 외에도, 이름 있는 컨텍스트를 빌드에 추가로 전달할 수 있습니다.

이름 있는 컨텍스트는 `--build-context` 플래그 뒤에 이름-값 쌍을 써서 지정합니다. 이렇게 하면 빌드 중에 여러 소스의 파일과 디렉터리를 포함하면서도 논리적으로 분리해 둘 수 있습니다.

```console
$ docker build --build-context docs=./docs .
```

이 예에서는 다음과 같습니다.

- 이름 있는 컨텍스트 `docs`는 `./docs` 디렉터리를 가리킵니다.
- 기본 컨텍스트(`.`)는 현재 작업 디렉터리를 가리킵니다.

### Dockerfile에서 이름 있는 컨텍스트 사용하기

Dockerfile 지시어는 이름 있는 컨텍스트를 다단계 빌드의 단계처럼 참조할 수 있습니다.

예를 들어 다음 Dockerfile은 아래와 같이 동작합니다.

1. `COPY` 지시어를 사용해 기본 컨텍스트의 파일을 현재 빌드 단계로 복사합니다.
2. 이름 있는 컨텍스트의 파일을 바인드 마운트해 빌드의 일부로 처리합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM buildbase
WORKDIR /app

# Copy all files from the default context into /app/src in the build container
COPY . /app/src
RUN make bin

# Mount the files from the named "docs" context to build the documentation
RUN --mount=from=docs,target=/app/docs \
    make manpages
```

### 이름 있는 컨텍스트의 사용 사례

이름 있는 컨텍스트를 사용하면 Docker 이미지를 더 유연하고 효율적으로 빌드할 수 있습니다. 이름 있는 컨텍스트가 유용한 몇 가지 시나리오는 다음과 같습니다.

#### 예: 로컬 소스와 원격 소스 결합하기

서로 다른 유형의 소스에 대해 별도의 이름 있는 컨텍스트를 정의할 수 있습니다. 예를 들어 애플리케이션 소스 코드는 로컬에 있지만 배포 스크립트는 Git 저장소에 저장된 프로젝트를 생각해 보세요.

```console
$ docker build --build-context scripts=https://github.com/user/deployment-scripts.git .
```

Dockerfile에서는 이 컨텍스트들을 독립적으로 사용할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine:latest

# Copy application code from the main context
COPY . /opt/app

# Run deployment scripts using the remote "scripts" context
RUN --mount=from=scripts,target=/scripts /scripts/main.sh
```

#### 예: 사용자 지정 의존성을 사용하는 동적 빌드

일부 시나리오에서는 외부 소스의 구성 파일이나 의존성을 빌드에 동적으로 주입해야 할 수 있습니다. 이름 있는 컨텍스트를 사용하면 기본 빌드 컨텍스트를 수정하지 않고 서로 다른 구성을 마운트할 수 있어 이 작업이 간단해집니다.

```console
$ docker build --build-context config=./configs/prod .
```

Dockerfile 예:

```dockerfile
# syntax=docker/dockerfile:1
FROM nginx:alpine

# Use the "config" context for environment-specific configurations
COPY --from=config nginx.conf /etc/nginx/nginx.conf
```

#### 예: 이미지 고정 또는 재정의하기

Dockerfile에서 이미지를 참조하는 것과 같은 방식으로 이름 있는 컨텍스트를 참조할 수 있습니다. 즉 이름 있는 컨텍스트로 재정의해 Dockerfile의 이미지 참조를 바꿀 수 있습니다. 예를 들어 다음과 같은 Dockerfile이 있다고 합시다.

```dockerfile
FROM alpine:3.23
```

Dockerfile을 바꾸지 않고 이미지 참조가 다른 버전으로 해석되게 하려면 같은 이름의 컨텍스트를 빌드에 전달하면 됩니다. 예를 들면 다음과 같습니다.

```console
docker buildx build --build-context alpine:3.23=docker-image://alpine:edge .
```

`docker-image://` 접두사는 컨텍스트를 이미지 참조로 표시합니다. 참조는 로컬 이미지일 수도 있고 레지스트리에 있는 이미지일 수도 있습니다.

### Bake에서 이름 있는 컨텍스트 사용하기

[Bake](../bake/index.md)는 `docker build`에 내장된 도구로, 구성 파일로 빌드 구성을 관리할 수 있게 해 줍니다. Bake는 이름 있는 컨텍스트를 완전히 지원합니다.

Bake 파일에서 이름 있는 컨텍스트를 정의하려면 다음과 같이 합니다.

```hcl title="docker-bake.hcl"
target "app" {
  contexts = {
    docs = "./docs"
  }
}
```

이는 다음 CLI 호출과 같습니다.

```console
$ docker build --build-context docs=./docs .
```

#### 이름 있는 컨텍스트로 타깃 연결하기

Bake는 복잡한 빌드를 관리하기 쉽게 할 뿐 아니라, CLI에서 `docker build`로 할 수 있는 일에 더해 추가 기능도 제공합니다. 이름 있는 컨텍스트를 사용하면 한 타깃이 다른 타깃에 의존하고 그 위에 빌드되는 빌드 파이프라인을 만들 수 있습니다. 예를 들어 다음과 같은 Dockerfile 두 개로 구성된 Docker 빌드가 있다고 합시다.

- `base.Dockerfile`: 베이스 이미지를 빌드합니다.
- `app.Dockerfile`: 애플리케이션 이미지를 빌드합니다.

`app.Dockerfile`은 `base.Dockerfile`이 만든 이미지를 베이스 이미지로 사용합니다.

```dockerfile title="app.Dockerfile"
FROM mybaseimage
```

보통은 베이스 이미지를 먼저 빌드한 다음, Docker Engine의 로컬 이미지 저장소에 로드하거나 레지스트리로 푸시해야 합니다. Bake를 사용하면 다른 타깃을 직접 참조해 `app` 타깃과 `base` 타깃 사이에 의존 관계를 만들 수 있습니다.

```hcl title="docker-bake.hcl"
target "base" {
  dockerfile = "base.Dockerfile"
}

target "app" {
  dockerfile = "app.Dockerfile"
  contexts = {
    # the target: prefix indicates that 'base' is a Bake target
    mybaseimage = "target:base"
  }
}
```

이 구성에서는 `app.Dockerfile`의 `mybaseimage` 참조가 `base` 타깃을 빌드한 결과를 사용합니다. `app` 타깃을 빌드하면 필요한 경우 `mybaseimage`도 다시 빌드합니다.

```console
$ docker buildx bake app
```

### 더 읽을거리

이름 있는 컨텍스트 사용에 대한 자세한 내용은 다음을 참고하세요.

- [`--build-context` CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/#build-context)
- [추가 컨텍스트와 함께 Bake 사용하기](../bake/contexts.md)
