<!-- 원문: https://docs.docker.com/reference/build-checks/no-empty-continuation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NoEmptyContinuation

## 출력

```text
Empty continuation line found in: RUN apk add     gnupg     curl
```

## 설명

빈 연속(`/`) 줄에 대한 지원은 더 이상 권장되지 않으며 Dockerfile 문법의 향후 버전에서 오류를 발생시킵니다.

빈 연속 줄은 줄바꿈 이스케이프 다음에 오는 빈 줄입니다.

```dockerfile
FROM alpine
RUN apk add \

    gnupg \

    curl
```

이런 빈 줄에 대한 지원은 더 이상 권장되지 않으며, 향후 BuildKit 릴리스에서 이 문법에 대한 지원이 완전히 제거되어 빌드가 실패하게 됩니다. 향후 오류를 피하려면 빈 줄을 제거하거나 주석을 추가하세요. 주석이 있는 줄은 빈 줄로 간주되지 않습니다.

## 예제

❌ 나쁨: `EXPOSE`와 80 사이에 빈 연속 줄이 있습니다.

```dockerfile
FROM alpine
EXPOSE \

80
```

✅ 좋음: 주석은 빈 줄로 간주되지 않습니다.

```dockerfile
FROM alpine
EXPOSE \
# Port
80
```
