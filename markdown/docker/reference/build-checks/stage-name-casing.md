<!-- 원문: https://docs.docker.com/reference/build-checks/stage-name-casing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# StageNameCasing

## 출력

```text
Stage name 'BuilderBase' should be lowercase
```

## 설명

Dockerfile 지시어 키워드와 식별자를 구분하기 쉽도록, 이 규칙은 다단계 Dockerfile의 단계 이름을 모두 소문자로 쓰도록 강제합니다.

## 예제

❌ 나쁨: 단계 이름에 대문자와 소문자를 섞었습니다.

```dockerfile
FROM alpine AS BuilderBase
```

✅ 좋음: 단계 이름이 모두 소문자입니다.

```dockerfile
FROM alpine AS builder-base
```
