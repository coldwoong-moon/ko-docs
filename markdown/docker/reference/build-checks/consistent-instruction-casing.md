<!-- 원문: https://docs.docker.com/reference/build-checks/consistent-instruction-casing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ConsistentInstructionCasing

## 출력

```text
Command 'EntryPoint' should be consistently cased
```

## 설명

지시어 키워드는 일관된 대소문자(모두 소문자 또는 모두 대문자)를 사용해야 합니다. `PascalCase`나 `snakeCase`처럼 대문자와 소문자를 섞으면 가독성이 나빠집니다.

## 예제

❌ 나쁨: 대문자와 소문자를 섞지 마세요.

```dockerfile
From alpine
Run echo hello > /greeting.txt
EntRYpOiNT ["cat", "/greeting.txt"]
```

✅ 좋음: 모두 대문자입니다.

```dockerfile
FROM alpine
RUN echo hello > /greeting.txt
ENTRYPOINT ["cat", "/greeting.txt"]
```

✅ 좋음: 모두 소문자입니다.

```dockerfile
from alpine
run echo hello > /greeting.txt
entrypoint ["cat", "/greeting.txt"]
```
