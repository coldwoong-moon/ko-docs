<!-- 원문: https://docs.docker.com/reference/build-checks/redundant-target-platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RedundantTargetPlatform

## 출력

```text
Setting platform to predefined $TARGETPLATFORM in FROM is redundant as this is the default behavior
```

## 설명

베이스 이미지에 사용자 지정 플랫폼을 사용할 수 있습니다. 기본 플랫폼은 대상 출력과 같은 플랫폼이므로 플랫폼을 `$TARGETPLATFORM`으로 설정하는 것은 중복이며 불필요합니다.

## 예제

❌ 나쁨: `$TARGETPLATFORM`이 기본값이므로 이 `--platform` 사용은 중복입니다.

```dockerfile
FROM --platform=$TARGETPLATFORM alpine AS builder
RUN apk add --no-cache git
```

✅ 좋음: `--platform` 인수를 생략합니다.

```dockerfile
FROM alpine AS builder
RUN apk add --no-cache git
```
