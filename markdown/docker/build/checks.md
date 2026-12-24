<!-- 원문: https://docs.docker.com/build/checks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 구성 검사하기

**제공 상태:** 베타<br>
**요구 사항:** Docker Buildx [0.15.0](https://github.com/docker/buildx/releases/tag/v0.15.0) 이상

빌드 검사는 Dockerfile 1.8에서 도입된 기능입니다. 빌드를 실행하기 전에 빌드 구성을 검증하고 일련의 검사를 수행할 수 있습니다. Dockerfile과 빌드 옵션에 대한 고급 형태의 린트, 또는 빌드의 드라이런 모드라고 생각하면 됩니다.

사용할 수 있는 검사 목록과 각각의 설명은 [빌드 검사 레퍼런스](../reference/build-checks/index.md)에서 찾을 수 있습니다.

## 빌드 검사의 동작 방식

일반적으로 빌드를 실행하면 Docker는 지정된 대로 Dockerfile과 빌드 옵션의 빌드 단계를 실행합니다. 빌드 검사를 사용하면 빌드 단계를 실행하는 대신 제공한 Dockerfile과 옵션을 확인하고 감지한 문제를 보고합니다.

빌드 검사는 다음과 같은 경우에 유용합니다.

- 빌드를 실행하기 전에 Dockerfile과 빌드 옵션 검증하기
- Dockerfile과 빌드 옵션이 최신 모범 사례를 따르는지 확인하기
- Dockerfile과 빌드 옵션의 잠재적인 문제나 안티패턴 식별하기

!!! tip "Tip"

    Visual Studio Code에서 Dockerfile의 린팅, 코드 탐색, 취약점 스캔을 개선하려면 [Docker DX](https://marketplace.visualstudio.com/items?itemName=docker.docker) 확장을 참고하세요.

## 검사와 함께 빌드하기

빌드 검사는 다음에서 지원됩니다.

- Buildx 버전 0.15.0 이상
- [docker/build-push-action](https://github.com/docker/build-push-action) 버전 6.6.0 이상
- [docker/bake-action](https://github.com/docker/bake-action) 버전 5.6.0 이상

빌드를 호출하면 기본적으로 검사가 실행되고 위반 사항이 빌드 출력에 표시됩니다. 예를 들어 다음 명령은 이미지를 빌드하면서 검사도 실행합니다.

```console
$ docker build .
[+] Building 3.5s (11/11) FINISHED
...

1 warning found (use --debug to expand):
  - Lint Rule 'JSONArgsRecommended': JSON arguments recommended for CMD to prevent unintended behavior related to OS signals (line 7)

```

이 예에서 빌드는 성공적으로 실행되었지만, `CMD` 지시어는 JSON 배열 문법을 사용해야 하므로 [JSONArgsRecommended](../reference/build-checks/json-args-recommended.md) 경고가 보고되었습니다.

GitHub Actions에서는 검사가 풀 리퀘스트의 diff 보기에 표시됩니다.

```yaml
name: Build and push Docker images
on:
  push:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Build and push
        uses: docker/build-push-action@v7
```

![GitHub Actions 빌드 검사 주석](../../../docker/build/images/gha-check-annotations.png)

### 더 자세한 출력

일반 `docker build`의 검사 경고는 규칙 이름, 메시지, Dockerfile에서 문제가 발생한 줄 번호가 포함된 간결한 메시지를 표시합니다. 검사에 대한 더 자세한 정보를 보려면 `--debug` 플래그를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker --debug build .
[+] Building 3.5s (11/11) FINISHED
...

 1 warning found:
 - JSONArgsRecommended: JSON arguments recommended for CMD to prevent unintended behavior related to OS signals (line 4)
JSON arguments recommended for ENTRYPOINT/CMD to prevent unintended behavior related to OS signals
More info: https://docs.docker.com/go/dockerfile/rule/json-args-recommended/
Dockerfile:4
--------------------
   2 |
   3 |     FROM alpine
   4 | >>> CMD echo "Hello, world!"
   5 |
--------------------

```

`--debug` 플래그를 사용하면 출력에 검사 문서로 연결되는 링크와 문제가 발견된 Dockerfile 부분이 포함됩니다.

## 빌드하지 않고 빌드 검사하기

실제로 빌드하지 않고 빌드 검사를 실행하려면 평소처럼 `docker build` 명령을 사용하되 `--check` 플래그를 추가합니다. 예를 들면 다음과 같습니다.

```console
$ docker build --check .
```

이 명령은 빌드 단계를 실행하는 대신 검사만 실행하고 발견한 문제를 보고합니다. 문제가 있으면 출력에 보고됩니다. 예를 들면 다음과 같습니다.

```text title="Output with --check"
[+] Building 1.5s (5/5) FINISHED
=> [internal] connecting to local controller
=> [internal] load build definition from Dockerfile
=> => transferring dockerfile: 253B
=> [internal] load metadata for docker.io/library/node:22
=> [auth] library/node:pull token for registry-1.docker.io
=> [internal] load .dockerignore
=> => transferring context: 50B
JSONArgsRecommended - https://docs.docker.com/go/dockerfile/rule/json-args-recommended/
JSON arguments recommended for ENTRYPOINT/CMD to prevent unintended behavior related to OS signals
Dockerfile:7
--------------------
5 |
6 |     COPY index.js .
7 | >>> CMD node index.js
8 |
--------------------
```

`--check`를 사용한 이 출력은 검사에 대한 [자세한 메시지](#more-verbose-output)를 보여 줍니다.

일반 빌드와 달리 `--check` 플래그를 사용할 때 위반 사항이 보고되면 명령이 0이 아닌 상태 코드로 종료됩니다.

## 검사 위반 시 빌드 실패시키기

빌드의 검사 위반은 기본적으로 종료 코드 0과 함께 경고로 보고됩니다. Dockerfile에서 `check=error=true` 지시자를 사용하면 위반이 보고될 때 빌드가 실패하도록 Docker를 구성할 수 있습니다. 그러면 빌드 검사를 실행한 뒤 실제 빌드가 실행되기 전에 빌드가 오류로 종료됩니다.

```dockerfile title="Dockerfile" hl_lines="2"
# syntax=docker/dockerfile:1
# check=error=true

FROM alpine
CMD echo "Hello, world!"
```

`# check=error=true` 지시자가 없으면 이 빌드는 종료 코드 0으로 완료됩니다. 하지만 지시자가 있으면 빌드 검사 위반으로 0이 아닌 종료 코드가 반환됩니다.

```console
$ docker build .
[+] Building 1.5s (5/5) FINISHED
...

 1 warning found (use --debug to expand):
 - JSONArgsRecommended: JSON arguments recommended for CMD to prevent unintended behavior related to OS signals (line 5)
Dockerfile:1
--------------------
   1 | >>> # syntax=docker/dockerfile:1
   2 |     # check=error=true
   3 |
--------------------
ERROR: lint violation found for rules: JSONArgsRecommended
$ echo $?
1
```

`BUILDKIT_DOCKERFILE_CHECK` 빌드 인수를 전달해 CLI에서 error 지시자를 설정할 수도 있습니다.

```console
$ docker build --check --build-arg "BUILDKIT_DOCKERFILE_CHECK=error=true" .
```

## 검사 건너뛰기

기본적으로 이미지를 빌드할 때 모든 검사가 실행됩니다. 특정 검사를 건너뛰려면 Dockerfile에서 `check=skip` 지시자를 사용할 수 있습니다. `skip` 매개변수는 건너뛰려는 검사 ID의 CSV 문자열을 받습니다. 예를 들면 다음과 같습니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=skip=JSONArgsRecommended,StageNameCasing

FROM alpine AS BASE_STAGE
CMD echo "Hello, world!"
```

이 Dockerfile을 빌드하면 검사 위반이 발생하지 않습니다.

건너뛰려는 검사 ID의 CSV 문자열과 함께 `BUILDKIT_DOCKERFILE_CHECK` 빌드 인수를 전달해 검사를 건너뛸 수도 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker build --check --build-arg "BUILDKIT_DOCKERFILE_CHECK=skip=JSONArgsRecommended,StageNameCasing" .
```

모든 검사를 건너뛰려면 `skip=all` 매개변수를 사용합니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=skip=all
```

## 검사 지시자의 error와 skip 매개변수 결합하기

특정 검사를 건너뛰면서 검사 위반 시 오류를 발생시키려면 Dockerfile의 `check` 지시자나 빌드 인수에 `skip`과 `error` 매개변수를 세미콜론(`;`)으로 구분해 모두 전달합니다. 예를 들면 다음과 같습니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=skip=JSONArgsRecommended,StageNameCasing;error=true
```

```console title="Build argument"
$ docker build --check --build-arg "BUILDKIT_DOCKERFILE_CHECK=skip=JSONArgsRecommended,StageNameCasing;error=true" .
```

## 실험적 검사

검사는 안정 버전으로 승격되기 전에 실험적 검사로 제공될 수 있습니다. 실험적 검사는 기본적으로 비활성화되어 있습니다. 사용할 수 있는 실험적 검사 목록은 [빌드 검사 레퍼런스](../reference/build-checks/index.md)를 참고하세요.

모든 실험적 검사를 활성화하려면 `BUILDKIT_DOCKERFILE_CHECK` 빌드 인수를 `experimental=all`로 설정합니다.

```console
$ docker build --check --build-arg "BUILDKIT_DOCKERFILE_CHECK=experimental=all" .
```

`check` 지시자를 사용해 Dockerfile에서 실험적 검사를 활성화할 수도 있습니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=experimental=all
```

실험적 검사를 선택적으로 활성화하려면 활성화하려는 검사 ID의 CSV 문자열을 Dockerfile의 `check` 지시자나 빌드 인수로 전달할 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=experimental=JSONArgsRecommended,StageNameCasing
```

`experimental` 지시자는 `skip` 지시자보다 우선합니다. 즉 설정한 `skip` 지시자와 관계없이 실험적 검사가 실행됩니다. 예를 들어 `skip=all`을 설정하고 실험적 검사를 활성화하면 실험적 검사는 여전히 실행됩니다.

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
# check=skip=all;experimental=all
```

## 더 읽을거리

빌드 검사 사용에 대한 자세한 내용은 다음을 참고하세요.

- [빌드 검사 레퍼런스](../reference/build-checks/index.md)
- [GitHub Actions로 빌드 구성 검증하기](ci/github-actions/checks.md)
