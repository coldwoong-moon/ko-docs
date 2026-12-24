<!-- 원문: https://docs.docker.com/reference/build-checks/maintainer-deprecated/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MaintainerDeprecated

## 출력

```text
MAINTAINER instruction is deprecated in favor of using label
```

## 설명

과거에 Dockerfile의 작성자를 지정하는 데 사용하던 `MAINTAINER` 지시어는 더 이상 사용되지 않습니다. 이미지의 작성자 메타데이터를 설정하려면 `org.opencontainers.image.authors` [OCI 레이블](https://github.com/opencontainers/image-spec/blob/main/annotations.md#pre-defined-annotation-keys)을 사용하세요.

## 예제

❌ 나쁨: `MAINTAINER` 지시어를 사용하지 마세요.

```dockerfile
MAINTAINER moby@example.com
```

✅ 좋음: `org.opencontainers.image.authors` 레이블로 작성자를 지정합니다.

```dockerfile
LABEL org.opencontainers.image.authors="moby@example.com"
```
