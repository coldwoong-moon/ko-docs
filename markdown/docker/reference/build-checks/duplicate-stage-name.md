<!-- 원문: https://docs.docker.com/reference/build-checks/duplicate-stage-name/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DuplicateStageName

## 출력

```text
Duplicate stage name 'foo-base', stage names should be unique
```

## 설명

같은 이름으로 여러 단계를 정의하면 빌더가 단계 이름 참조를 고유하게 해석할 수 없으므로 오류가 발생합니다.

## 예제

❌ 나쁨: `builder`가 단계 이름으로 두 번 선언되었습니다.

```dockerfile
FROM debian:latest AS builder
RUN apt-get update; apt-get install -y curl

FROM golang:latest AS builder
```

✅ 좋음: 단계에 고유한 이름이 있습니다.

```dockerfile
FROM debian:latest AS deb-builder
RUN apt-get update; apt-get install -y curl

FROM golang:latest AS go-builder
```
