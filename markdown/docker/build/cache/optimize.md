<!-- 원문: https://docs.docker.com/build/cache/optimize/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드에서 캐시 사용 최적화하기

Docker로 빌드할 때 지시어와 그 지시어가 의존하는 파일이 이전 빌드 이후 바뀌지 않았으면 빌드 캐시의 레이어를 재사용합니다. 캐시의 레이어를 재사용하면 Docker가 레이어를 다시 빌드하지 않아도 되므로 빌드 과정이 빨라집니다.

빌드 캐싱을 최적화하고 빌드 과정을 빠르게 하는 데 사용할 수 있는 몇 가지 기법은 다음과 같습니다.

- [레이어 순서 정하기](#order-your-layers): Dockerfile의 명령을 논리적인 순서로 배치하면 불필요한 캐시 무효화를 피하는 데 도움이 됩니다.
- [컨텍스트를 작게 유지하기](#keep-the-context-small): 컨텍스트는 빌드 지시어를 처리하기 위해 빌더로 보내는 파일과 디렉터리의 집합입니다. 컨텍스트를 가능한 한 작게 유지하면 빌더로 보내야 하는 데이터의 양이 줄고 캐시가 무효화될 가능성도 줄어듭니다.
- [바인드 마운트 사용하기](#use-bind-mounts): 바인드 마운트를 사용하면 호스트 머신의 파일이나 디렉터리를 빌드 컨테이너에 마운트할 수 있습니다. 바인드 마운트는 빌드 과정을 느리게 할 수 있는 불필요한 레이어를 이미지에 만들지 않는 데 도움이 됩니다.
- [캐시 마운트 사용하기](#use-cache-mounts): 캐시 마운트를 사용하면 빌드 중에 사용할 영속적인 패키지 캐시를 지정할 수 있습니다. 영속적인 캐시는 빌드 단계, 특히 패키지 관리자로 패키지를 설치하는 단계를 빠르게 하는 데 도움이 됩니다. 패키지의 영속적인 캐시가 있으면 레이어를 다시 빌드하더라도 새 패키지나 바뀐 패키지만 내려받습니다.
- [외부 캐시 사용하기](#use-an-external-cache): 외부 캐시를 사용하면 빌드 캐시를 원격 위치에 저장할 수 있습니다. 외부 캐시 이미지는 여러 빌드 사이에서, 그리고 서로 다른 환경에서 공유할 수 있습니다.

## 레이어 순서 정하기

Dockerfile의 명령을 논리적인 순서로 배치하는 것이 좋은 출발점입니다. 변경이 생기면 뒤따르는 단계를 다시 빌드해야 하므로, 비용이 큰 단계는 Dockerfile의 앞부분에 두도록 하세요. 자주 바뀌는 단계는 Dockerfile의 끝부분에 두어, 바뀌지 않은 레이어까지 다시 빌드하는 일을 피해야 합니다.

다음 예를 살펴보세요. 현재 디렉터리의 소스 파일로 JavaScript 빌드를 실행하는 Dockerfile 조각입니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node
WORKDIR /app
COPY . .          # Copy over all files in the current directory
RUN npm install   # Install dependencies
RUN npm build     # Run build
```

이 Dockerfile은 다소 비효율적입니다. 마지막 빌드 이후 의존성이 바뀌지 않았더라도 어떤 파일이든 업데이트하면 Docker 이미지를 빌드할 때마다 모든 의존성을 다시 설치합니다.

대신 `COPY` 명령을 둘로 나눌 수 있습니다. 먼저 패키지 관리 파일(여기서는 `package.json`과 `yarn.lock`)을 복사합니다. 그런 다음 의존성을 설치합니다. 마지막으로 자주 바뀌는 프로젝트 소스 코드를 복사합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM node
WORKDIR /app
COPY package.json yarn.lock .    # Copy package management files
RUN npm install                  # Install dependencies
COPY . .                         # Copy over project files
RUN npm build                    # Run build
```

Dockerfile의 앞쪽 레이어에서 의존성을 설치하면 프로젝트 파일이 바뀌어도 해당 레이어를 다시 빌드할 필요가 없습니다.

## 컨텍스트를 작게 유지하기

컨텍스트에 불필요한 파일이 포함되지 않게 하는 가장 쉬운 방법은 빌드 컨텍스트의 루트에 `.dockerignore` 파일을 만드는 것입니다. `.dockerignore` 파일은 `.gitignore` 파일과 비슷하게 동작하며, 빌드 컨텍스트에서 파일과 디렉터리를 제외할 수 있게 해 줍니다.

다음은 `node_modules` 디렉터리와, `tmp`로 시작하는 모든 파일과 디렉터리를 제외하는 `.dockerignore` 파일의 예입니다.

```plaintext title=".dockerignore"
node_modules
tmp*
```

`.dockerignore` 파일에 지정한 무시 규칙은 하위 디렉터리를 포함해 빌드 컨텍스트 전체에 적용됩니다. 즉 다소 거친 단위의 메커니즘이지만, 임시 파일, 로그 파일, 빌드 아티팩트처럼 빌드 컨텍스트에 필요 없다는 것을 아는 파일과 디렉터리를 제외하기에는 좋은 방법입니다.

## 바인드 마운트 사용하기

`docker run`이나 Docker Compose로 컨테이너를 실행할 때 쓰는 바인드 마운트에 익숙할 것입니다. 바인드 마운트를 사용하면 호스트 머신의 파일이나 디렉터리를 컨테이너에 마운트할 수 있습니다.

```bash
# bind mount using the -v flag
docker run -v $(pwd):/path/in/container image-name
# bind mount using the --mount flag
docker run --mount=type=bind,src=.,dst=/path/in/container image-name
```

빌드에서 바인드 마운트를 사용하려면 Dockerfile의 `RUN` 지시어에 `--mount` 플래그를 사용합니다.

```dockerfile
FROM golang:latest
WORKDIR /build
RUN --mount=type=bind,target=. go build -o /app/hello
```

이 예에서는 `go build` 명령이 실행되기 전에 현재 디렉터리가 빌드 컨테이너의 `/build`에 마운트됩니다. 빌드 출력은 마운트 지점 밖에 있는 `/app/hello`에 기록됩니다. 이 구분은 중요합니다. 마운트는 기본적으로 읽기 전용이므로 빌드 출력은 바인드 마운트 타깃의 밖에 써야 합니다. 소스 코드는 해당 `RUN` 지시어가 실행되는 동안 빌드 컨테이너에서 사용할 수 있습니다. 지시어 실행이 끝나면 마운트된 파일은 최종 이미지에도 빌드 캐시에도 남지 않습니다. `go build` 명령의 출력만 남습니다.

Dockerfile의 `COPY`와 `ADD` 지시어를 사용하면 빌드 컨텍스트의 파일을 빌드 컨테이너로 복사할 수 있습니다. 바인드 마운트를 사용하면 캐시에 불필요한 레이어를 추가하지 않으므로 빌드 캐시 최적화에 도움이 됩니다. 빌드 컨텍스트가 큰 편이고 아티팩트를 생성하는 데만 사용된다면, 바인드 마운트로 아티팩트 생성에 필요한 소스 코드를 빌드에 일시적으로 마운트하는 편이 낫습니다. `COPY`로 파일을 빌드 컨테이너에 추가하면, 최종 이미지에서 사용되지 않는 파일이라도 BuildKit이 모두 캐시에 포함합니다.

빌드에서 바인드 마운트를 사용할 때 알아 두어야 할 점이 몇 가지 있습니다.

- 바인드 마운트는 기본적으로 읽기 전용입니다. 마운트된 디렉터리에 써야 한다면 `rw` 옵션을 지정해야 합니다. 하지만 `rw` 옵션을 사용해도 변경 사항은 최종 이미지나 빌드 캐시에 남지 않습니다. 파일 쓰기는 `RUN` 지시어가 실행되는 동안 유지되고 지시어가 끝나면 버려집니다.
- 마운트된 파일은 최종 이미지에 남지 않습니다. `RUN` 지시어의 출력만 최종 이미지에 남습니다. 빌드 컨텍스트의 파일을 최종 이미지에 포함해야 한다면 `COPY`나 `ADD` 지시어를 사용해야 합니다.
- 타깃 디렉터리가 비어 있지 않으면 타깃 디렉터리의 내용이 마운트된 파일에 가려집니다. 원래 내용은 `RUN` 지시어가 끝나면 복원됩니다.

    ??? note "예"

        예를 들어 `Dockerfile`만 들어 있는 빌드 컨텍스트가 있다고 합시다.

        ```plaintext
        .
        └── Dockerfile
        ```

        그리고 현재 디렉터리를 빌드 컨테이너에 마운트하는 Dockerfile이 있다고 합시다.

        ```dockerfile
        FROM alpine:latest
        WORKDIR /work
        RUN touch foo.txt
        RUN --mount=type=bind,target=. ls
        RUN ls
        ```

        바인드 마운트를 사용한 첫 번째 `ls` 명령은 마운트된 디렉터리의 내용을 보여 줍니다. 두 번째 `ls`는 원래 빌드 컨텍스트의 내용을 나열합니다.

        ```plaintext title="Build log"
        #8 [stage-0 3/5] RUN touch foo.txt
        #8 DONE 0.1s

        #9 [stage-0 4/5] RUN --mount=target=. ls -1
        #9 0.040 Dockerfile
        #9 DONE 0.0s

        #10 [stage-0 5/5] RUN ls -1
        #10 0.046 foo.txt
        #10 DONE 0.1s
        ```

## 캐시 마운트 사용하기

Docker의 일반적인 캐시 레이어는 지시어와 그 지시어가 의존하는 파일이 정확히 일치하는 것에 해당합니다. 레이어를 빌드한 뒤 지시어나 의존하는 파일이 바뀌면 레이어가 무효화되고 빌드 과정에서 레이어를 다시 빌드해야 합니다.

캐시 마운트는 빌드 중에 사용할 영속적인 캐시 위치를 지정하는 방법입니다. 캐시는 빌드를 거치며 누적되므로 캐시를 여러 번 읽고 쓸 수 있습니다. 이런 영속적인 캐싱이 있으면 레이어를 다시 빌드해야 하더라도 새 패키지나 바뀐 패키지만 내려받습니다. 바뀌지 않은 패키지는 캐시 마운트에서 재사용됩니다.

빌드에서 캐시 마운트를 사용하려면 Dockerfile의 `RUN` 지시어에 `--mount` 플래그를 사용합니다.

```dockerfile
FROM node:latest
WORKDIR /app
RUN --mount=type=cache,target=/root/.npm npm install
```

이 예에서 `npm install` 명령은 npm 캐시의 기본 위치인 `/root/.npm` 디렉터리에 캐시 마운트를 사용합니다. 캐시 마운트는 여러 빌드에 걸쳐 유지되므로 레이어를 다시 빌드하게 되더라도 새 패키지나 바뀐 패키지만 내려받습니다. 캐시의 변경 사항은 여러 빌드에 걸쳐 유지되며, 캐시는 여러 빌드 사이에서 공유됩니다.

캐시 마운트를 지정하는 방법은 사용하는 빌드 도구에 따라 다릅니다. 캐시 마운트를 지정하는 방법을 잘 모르겠다면 사용 중인 빌드 도구의 문서를 참고하세요. 몇 가지 예는 다음과 같습니다.

=== "Go"

    ```dockerfile
    RUN --mount=type=cache,target=/go/pkg/mod \
        --mount=type=cache,target=/root/.cache/go-build \
        go build -o /app/hello
    ```

=== "Apt"

    ```dockerfile
    RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
      --mount=type=cache,target=/var/lib/apt,sharing=locked \
      apt update && apt-get --no-install-recommends install -y gcc
    ```

=== "Python"

    ```dockerfile
    RUN --mount=type=cache,target=/root/.cache/pip \
        pip install -r requirements.txt
    ```

=== "Ruby"

    ```dockerfile
    RUN --mount=type=cache,target=/root/.gem \
        bundle install
    ```

=== "Rust"

    ```dockerfile
    RUN --mount=type=cache,target=/app/target/ \
        --mount=type=cache,target=/var/cache/cargo \
        CARGO_HOME=/var/cache/cargo cargo build
    ```

    이 캐시 마운트는 단일 `CARGO_HOME`을 사용하므로 동시 빌드가 Cargo의 캐시 잠금을 통해 접근을 조율합니다. `CARGO_HOME`을 설정하면 Cargo가 전역 구성과 자격 증명을 찾는 위치도 바뀝니다. 프로젝트 수준의 `.cargo/config.toml` 파일은 영향을 받지 않습니다.

=== ".NET"

    ```dockerfile
    RUN --mount=type=cache,target=/root/.nuget/packages \
        dotnet restore
    ```

=== "PHP"

    ```dockerfile
    RUN --mount=type=cache,target=/tmp/cache \
        composer install
    ```

올바른 캐시 마운트 옵션을 사용하고 있는지 확인하려면 사용 중인 빌드 도구의 문서를 읽는 것이 중요합니다. 패키지 관리자마다 캐시를 사용하는 방식에 대한 요구 사항이 다르며, 잘못된 옵션을 사용하면 예기치 않은 동작이 발생할 수 있습니다. 예를 들어 Apt는 데이터에 독점적으로 접근해야 하므로, 캐시에 `sharing=locked` 옵션을 사용해 같은 캐시 마운트를 사용하는 병렬 빌드가 같은 캐시 파일에 동시에 접근하지 않고 서로를 기다리게 합니다.

## 외부 캐시 사용하기

빌드의 기본 캐시 저장소는 사용 중인 빌더(BuildKit 인스턴스)의 내부에 있습니다. 각 빌더는 자체 캐시 저장소를 사용합니다. 다른 빌더로 전환하면 빌더 사이에 캐시가 공유되지 않습니다. 외부 캐시를 사용하면 캐시 데이터를 푸시하고 풀할 원격 위치를 정의할 수 있습니다.

외부 캐시는 빌더가 일시적인 경우가 많고 빌드 시간이 귀중한 CI/CD 파이프라인에서 특히 유용합니다. 빌드 사이에 캐시를 재사용하면 빌드 과정을 크게 앞당기고 비용을 줄일 수 있습니다. 로컬 개발 환경에서도 같은 캐시를 활용할 수 있습니다.

외부 캐시를 사용하려면 `docker buildx build` 명령에 `--cache-to`와 `--cache-from` 옵션을 지정합니다.

- `--cache-to`는 지정한 위치로 빌드 캐시를 내보냅니다.
- `--cache-from`은 빌드에 사용할 원격 캐시를 지정합니다.

다음 예는 `docker/build-push-action`을 사용하는 GitHub Actions 워크플로를 설정하고 빌드 캐시 레이어를 OCI 레지스트리 이미지로 푸시하는 방법을 보여 줍니다.

```yaml title=".github/workflows/ci.yml"
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Login to Docker Hub
        uses: docker/login-action@v4
        with:
          username: ${{ vars.DOCKERHUB_USERNAME }}
          password: ${{ secrets.DOCKERHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4

      - name: Build and push
        uses: docker/build-push-action@v7
        with:
          push: true
          tags: user/app:latest
          cache-from: type=registry,ref=user/app:buildcache
          cache-to: type=registry,ref=user/app:buildcache,mode=max
```

이 설정은 BuildKit이 `user/app:buildcache` 이미지에서 캐시를 찾게 합니다. 빌드가 끝나면 새 빌드 캐시가 같은 이미지로 푸시되어 이전 캐시를 덮어씁니다.

이 캐시는 로컬에서도 사용할 수 있습니다. 로컬 빌드에서 캐시를 가져오려면 `docker buildx build` 명령에 `--cache-from` 옵션을 사용합니다.

```console
$ docker buildx build --cache-from type=registry,ref=user/app:buildcache .
```

## 요약

빌드에서 캐시 사용을 최적화하면 빌드 과정이 크게 빨라질 수 있습니다. 빌드 컨텍스트를 작게 유지하고 바인드 마운트, 캐시 마운트, 외부 캐시를 사용하는 것은 모두 빌드 캐시를 최대한 활용하고 빌드 과정을 앞당기기 위해 사용할 수 있는 기법입니다.

이 가이드에서 다룬 개념에 대한 자세한 내용은 다음을 참고하세요.

- [.dockerignore 파일](../concepts/context.md#dockerignore-files)
- [캐시 무효화](invalidation.md)
- [캐시 마운트](../../reference/dockerfile.md#run---mounttypecache)
- [캐시 백엔드 유형](backends/index.md)
- [빌드 모범 사례](../building/best-practices.md)
