<!-- 원문: https://docs.docker.com/reference/build-checks/from-as-casing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FromAsCasing

## 출력

```text
'as' and 'FROM' keywords' casing do not match
```

## 설명

Dockerfile 키워드는 대문자나 소문자 모두 가능하지만, 가독성을 위해 대소문자 스타일을 섞는 것은 권장하지 않습니다. 이 규칙은 단계 이름을 선언하는 `AS` 키워드가 있는 `FROM` 지시어에서 대소문자 스타일이 섞인 위반을 보고합니다.

## 예제

❌ 나쁨: `FROM`은 대문자이고 `AS`는 소문자입니다.

```dockerfile
FROM debian:latest as builder
```

✅ 좋음: `FROM`과 `AS`가 모두 대문자입니다.

```dockerfile
FROM debian:latest AS deb-builder
```

✅ 좋음: `FROM`과 `AS`가 모두 소문자입니다.

```dockerfile
from debian:latest as deb-builder
```

## 관련 오류

- [`FileConsistentCommandCasing`](consistent-instruction-casing.md)
