<!-- 원문: https://docs.docker.com/reference/build-checks/invalid-default-arg-in-from/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# InvalidDefaultArgInFrom

## 출력

```text
Using the global ARGs with default values should produce a valid build.
```

## 설명

이미지 참조에 사용하는 `ARG`는 빌드 인수를 사용하지 않을 때도 유효해야 합니다. 유효한 빌드를 만들기 위해 `--build-arg`를 사용해야만 해서는 안 됩니다.

## 예제

❌ 나쁨: 이미지 참조가 유효하기 위해 ARG가 설정되어 있는 것에 의존하지 마세요.

```dockerfile
ARG TAG
FROM busybox:${TAG}
```

✅ 좋음: ARG의 기본값을 포함합니다.

```dockerfile
ARG TAG=latest
FROM busybox:${TAG}
```

✅ 좋음: 비어 있어도 이미지가 유효하다면 ARG가 비어 있어도 됩니다.

```dockerfile
ARG VARIANT
FROM busybox:stable${VARIANT}
```

✅ 좋음: 빌드 인수가 없으면 기본값을 사용합니다.

```dockerfile
ARG TAG
FROM alpine:${TAG:-3.14}
```
