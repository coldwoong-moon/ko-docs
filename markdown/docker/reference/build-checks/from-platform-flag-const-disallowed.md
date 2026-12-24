<!-- 원문: https://docs.docker.com/reference/build-checks/from-platform-flag-const-disallowed/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FromPlatformFlagConstDisallowed

## 출력

```text
FROM --platform flag should not use constant value "linux/amd64"
```

## 설명

Dockerfile `FROM` 지시어에 `--platform`을 지정하면 이미지가 하나의 대상 플랫폼에서만 빌드되도록 강제됩니다. 그러면 이 Dockerfile에서 다중 플랫폼 이미지를 빌드할 수 없으며 `--platform`에 지정한 것과 같은 플랫폼에서 빌드해야 합니다.

권장하는 방법은 다음과 같습니다.

* Dockerfile에서 `FROM --platform`을 생략하고 명령줄에서 `--platform` 인수를 사용합니다.
* `--platform` 인수에 `$BUILDPLATFORM`이나 다른 변수 조합을 사용합니다.
* 단계 이름에 플랫폼, OS, 아키텍처 이름을 포함해 플랫폼별 지시어만 들어 있음을 나타냅니다.

## 예제

❌ 나쁨: `--platform`에 상수 인수를 사용합니다.

```dockerfile
FROM --platform=linux/amd64 alpine AS base
RUN apk add --no-cache git
```

✅ 좋음: 기본 플랫폼을 사용합니다.

```dockerfile
FROM alpine AS base
RUN apk add --no-cache git
```

✅ 좋음: 메타 변수를 사용합니다.

```dockerfile
FROM --platform=${BUILDPLATFORM} alpine AS base
RUN apk add --no-cache git
```

✅ 좋음: 대상 아키텍처가 있는 다단계 빌드에서 사용합니다.

```dockerfile
FROM --platform=linux/amd64 alpine AS build_amd64
...

FROM --platform=linux/arm64 alpine AS build_arm64
...

FROM build_${TARGETARCH} AS build
...
```
