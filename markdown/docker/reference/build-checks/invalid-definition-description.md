<!-- 원문: https://docs.docker.com/reference/build-checks/invalid-definition-description/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# InvalidDefinitionDescription

!!! note "Note"

    이 검사는 실험적이며 기본적으로 활성화되어 있지 않습니다. 활성화하려면 [실험적 검사](../../build/checks.md#experimental-checks)를 참고하세요.

## 출력

```text
Comment for build stage or argument should follow the format: `# <arg/stage name> <description>`. If this is not intended to be a description comment, add an empty line or comment between the instruction and the comment.
```

## 설명

`docker build` 명령의 [`--call=outline`](https://docs.docker.com/reference/cli/docker/buildx/build/#call-outline)과 [`--call=targets`](https://docs.docker.com/reference/cli/docker/buildx/build/#call-outline) 플래그는 빌드 타깃과 인수의 설명을 출력합니다. 설명은 `FROM`이나 `ARG` 지시어 바로 앞에 오고 빌드 단계나 인수의 이름으로 시작하는 [Dockerfile 주석](https://docs.docker.com/reference/cli/docker/buildx/build/#descriptions)에서 생성됩니다. 예를 들면 다음과 같습니다.

```dockerfile
# build-cli builds the CLI binary
FROM alpine AS build-cli
# VERSION controls the version of the program
ARG VERSION=1
```

앞에 오는 주석이 설명을 의도한 것이 아니라면 지시어와 앞의 주석 사이에 빈 줄이나 주석을 추가하세요.

## 예제

❌ 나쁨: `FROM` 명령 앞줄에 설명이 아닌 주석이 있습니다.

```dockerfile
# a non-descriptive comment
FROM scratch AS base

# another non-descriptive comment
ARG VERSION=1
```

✅ 좋음: 빈 줄이 설명이 아닌 주석을 분리합니다.

```dockerfile
# a non-descriptive comment

FROM scratch AS base

# another non-descriptive comment

ARG VERSION=1
```

✅ 좋음: `ARG` 키와 단계를 설명하는 주석이 명령 바로 앞에 있습니다.

```dockerfile
# base is a stage for compiling source
FROM scratch AS base
# VERSION This is the version number.
ARG VERSION=1
```
