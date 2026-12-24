<!-- 원문: https://docs.docker.com/reference/build-checks/multiple-instructions-disallowed/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MultipleInstructionsDisallowed

## 출력

```text
Multiple CMD instructions should not be used in the same stage because only the last one will be used
```

## 설명

Dockerfile에 `CMD`, `HEALTHCHECK`, `ENTRYPOINT` 지시어가 여러 개 있으면 마지막에 나온 것만 사용됩니다. 이미지에는 `CMD`, `HEALTHCHECK`, `ENTRYPOINT`가 각각 하나만 있을 수 있습니다.

## 예제

❌ 나쁨: 지시어가 중복되었습니다.

```dockerfile
FROM alpine
ENTRYPOINT ["echo", "Hello, Norway!"]
ENTRYPOINT ["echo", "Hello, Sweden!"]
# Only "Hello, Sweden!" will be printed
```

✅ 좋음: `ENTRYPOINT` 지시어가 하나뿐입니다.

```dockerfile
FROM alpine
ENTRYPOINT ["echo", "Hello, Norway!\nHello, Sweden!"]
```

일반적인 최상위 `CMD`와 `HEALTHCHECK` 지시어를 위한 별도의 `CMD`를 모두 사용할 수 있습니다.

✅ 좋음: 최상위 `CMD` 지시어가 하나뿐입니다.

```dockerfile
FROM python:alpine
RUN apk add curl
HEALTHCHECK --interval=1s --timeout=3s \
  CMD ["curl", "-f", "http://localhost:8080"]
CMD ["python", "-m", "http.server", "8080"]
```
