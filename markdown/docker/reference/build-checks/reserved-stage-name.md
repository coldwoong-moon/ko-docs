<!-- 원문: https://docs.docker.com/reference/build-checks/reserved-stage-name/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ReservedStageName

## 출력

```text
'scratch' is reserved and should not be used as a stage name
```

## 설명

다단계 빌드에서 예약어를 단계 이름으로 사용해서는 안 됩니다. 예약어는 다음과 같습니다.

- `context`
- `scratch`

## 예제

❌ 나쁨: `scratch`와 `context`는 예약된 이름입니다.

```dockerfile
FROM alpine AS scratch
FROM alpine AS context
```

✅ 좋음: 단계 이름 `builder`는 예약되어 있지 않습니다.

```dockerfile
FROM alpine AS builder
```
