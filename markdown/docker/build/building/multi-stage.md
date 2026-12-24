<!-- 원문: https://docs.docker.com/build/building/multi-stage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 다단계 빌드

다단계 빌드는 읽기 쉽고 유지 관리하기 쉽게 유지하면서 Dockerfile을 최적화하느라 애써 본 사람이라면 누구에게나 유용합니다.

## 다단계 빌드 사용하기

다단계 빌드에서는 Dockerfile에 `FROM` 문을 여러 개 사용합니다. 각 `FROM` 지시어는 서로 다른 베이스를 사용할 수 있으며, 저마다 새로운 빌드 단계를 시작합니다. 한 단계에서 다른 단계로 아티팩트를 선택적으로 복사하고, 최종 이미지에 원하지 않는 것은 모두 남겨 둘 수 있습니다.

다음 Dockerfile에는 별개의 단계가 두 개 있습니다. 하나는 바이너리를 빌드하는 단계이고, 다른 하나는 첫 번째 단계의 바이너리를 다음 단계로 복사하는 단계입니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM golang:1.26
WORKDIR /src
COPY <<EOF ./main.go
package main

import "fmt"

func main() {
  fmt.Println("hello, world")
}
EOF
RUN go build -o /bin/hello ./main.go

FROM scratch
COPY --from=0 /bin/hello /bin/hello
CMD ["/bin/hello"]
```

Dockerfile 하나만 있으면 됩니다. 별도의 빌드 스크립트는 필요 없습니다. `docker build`만 실행하면 됩니다.

```console
$ docker build -t hello .
```

최종 결과는 바이너리만 들어 있는 아주 작은 프로덕션 이미지입니다. 애플리케이션을 빌드하는 데 필요한 빌드 도구는 결과 이미지에 하나도 포함되지 않습니다.

어떻게 동작할까요? 두 번째 `FROM` 지시어는 `scratch` 이미지를 베이스로 새 빌드 단계를 시작합니다. `COPY --from=0` 줄은 이전 단계에서 빌드한 아티팩트만 이 새로운 단계로 복사합니다. Go SDK와 중간 아티팩트는 남겨지고 최종 이미지에 저장되지 않습니다.

## 빌드 단계에 이름 붙이기

기본적으로 단계에는 이름이 없으며, 첫 번째 `FROM` 지시어를 0으로 시작하는 정수 번호로 참조합니다. 하지만 `FROM` 지시어에 `AS <NAME>`을 추가해 단계에 이름을 붙일 수 있습니다. 이 예제는 단계에 이름을 붙이고 `COPY` 지시어에서 그 이름을 사용해 앞의 예제를 개선합니다. 이렇게 하면 나중에 Dockerfile의 지시어 순서가 바뀌어도 `COPY`가 깨지지 않습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM golang:1.26 AS build
WORKDIR /src
COPY <<EOF /src/main.go
package main

import "fmt"

func main() {
  fmt.Println("hello, world")
}
EOF
RUN go build -o /bin/hello ./main.go

FROM scratch
COPY --from=build /bin/hello /bin/hello
CMD ["/bin/hello"]
```

## 특정 빌드 단계에서 멈추기

이미지를 빌드할 때 모든 단계를 포함해 Dockerfile 전체를 빌드할 필요는 없습니다. 타깃 빌드 단계를 지정할 수 있습니다. 다음 명령은 앞의 `Dockerfile`을 사용한다고 가정하지만 `build`라는 단계에서 멈춥니다.

```console
$ docker build --target build -t hello .
```

이 방법이 유용할 수 있는 몇 가지 시나리오는 다음과 같습니다.

- 특정 빌드 단계를 디버깅할 때
- 모든 디버깅 심벌이나 도구를 활성화한 `debug` 단계와 가벼운 `production` 단계를 사용할 때
- 앱에 테스트 데이터를 채우는 `testing` 단계를 사용하되, 프로덕션용 빌드에는 실제 데이터를 사용하는 다른 단계를 사용할 때

### 공유 베이스에서 타깃 단계 사용하기

내장 인수 `TARGETSTAGE`에는 요청한 타깃 단계의 이름이 들어 있습니다. `RUN` 지시어에서 사용하려면 단계 안에서 `ARG TARGETSTAGE`를 선언합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine AS base
ARG TARGETSTAGE
RUN echo "Building target: $TARGETSTAGE"

FROM base AS development

FROM base AS production
```

`--target development`로 빌드하면 베이스 단계가 실행될 때 `Building target: development`가 출력됩니다. 이 값은 공유 베이스 단계 안에서도 최종 타깃을 나타냅니다. `--target`이 없으면 마지막 단계의 이름을 사용하고, 그 단계에 이름이 없으면 `default`를 사용합니다.

## 외부 이미지를 단계로 사용하기

다단계 빌드를 사용할 때 Dockerfile의 앞부분에서 만든 단계에서만 복사할 수 있는 것은 아닙니다. `COPY --from` 지시어를 사용하면 로컬 이미지 이름, 로컬이나 Docker 레지스트리에 있는 태그, 태그 ID를 지정해 별도의 이미지에서 복사할 수 있습니다. Docker 클라이언트는 필요하면 이미지를 가져온 뒤 그 이미지에서 아티팩트를 복사합니다. 문법은 다음과 같습니다.

```dockerfile
COPY --from=nginx:latest /etc/nginx/nginx.conf /nginx.conf
```

## 이전 단계를 새 단계로 사용하기

`FROM` 지시어에서 이전 단계를 참조하면 그 단계가 끝난 지점에서 이어 갈 수 있습니다. 예를 들면 다음과 같습니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM alpine:latest AS builder
RUN apk --no-cache add build-base

FROM builder AS build1
COPY source1.cpp source.cpp
RUN g++ -o /binary source.cpp

FROM builder AS build2
COPY source2.cpp source.cpp
RUN g++ -o /binary source.cpp
```

## 레거시 빌더와 BuildKit의 차이

레거시 Docker Engine 빌더는 선택한 `--target`까지 이르는 Dockerfile의 모든 단계를 처리합니다. 선택한 타깃이 어떤 단계에 의존하지 않더라도 그 단계를 빌드합니다.

[BuildKit](../buildkit/index.md)은 타깃 단계가 의존하는 단계만 빌드합니다.

예를 들어 다음과 같은 Dockerfile이 있다고 합시다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu AS base
RUN echo "base"

FROM base AS stage1
RUN echo "stage1"

FROM base AS stage2
RUN echo "stage2"
```

[BuildKit이 활성화된](../buildkit/index.md#getting-started) 상태에서 이 Dockerfile의 `stage2` 타깃을 빌드하면 `base`와 `stage2`만 처리됩니다. `stage1`에는 의존하지 않으므로 건너뜁니다.

```console
$ DOCKER_BUILDKIT=1 docker build --no-cache -f Dockerfile --target stage2 .
[+] Building 0.4s (7/7) FINISHED                                                                    
 => [internal] load build definition from Dockerfile                                            0.0s
 => => transferring dockerfile: 36B                                                             0.0s
 => [internal] load .dockerignore                                                               0.0s
 => => transferring context: 2B                                                                 0.0s
 => [internal] load metadata for docker.io/library/ubuntu:latest                                0.0s
 => CACHED [base 1/2] FROM docker.io/library/ubuntu                                             0.0s
 => [base 2/2] RUN echo "base"                                                                  0.1s
 => [stage2 1/1] RUN echo "stage2"                                                              0.2s
 => exporting to image                                                                          0.0s
 => => exporting layers                                                                         0.0s
 => => writing image sha256:f55003b607cef37614f607f0728e6fd4d113a4bf7ef12210da338c716f2cfd15    0.0s
```

반면 BuildKit 없이 같은 타깃을 빌드하면 모든 단계가 처리됩니다.

```console
$ DOCKER_BUILDKIT=0 docker build --no-cache -f Dockerfile --target stage2 .
Sending build context to Docker daemon  219.1kB
Step 1/6 : FROM ubuntu AS base
 ---> a7870fd478f4
Step 2/6 : RUN echo "base"
 ---> Running in e850d0e42eca
base
Removing intermediate container e850d0e42eca
 ---> d9f69f23cac8
Step 3/6 : FROM base AS stage1
 ---> d9f69f23cac8
Step 4/6 : RUN echo "stage1"
 ---> Running in 758ba6c1a9a3
stage1
Removing intermediate container 758ba6c1a9a3
 ---> 396baa55b8c3
Step 5/6 : FROM base AS stage2
 ---> d9f69f23cac8
Step 6/6 : RUN echo "stage2"
 ---> Running in bbc025b93175
stage2
Removing intermediate container bbc025b93175
 ---> 09fc3770a9c4
Successfully built 09fc3770a9c4
```

`stage2`가 의존하지 않더라도 레거시 빌더는 `stage1`을 처리합니다.
