<!-- 원문: https://docs.docker.com/reference/build-checks/expose-proto-casing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ExposeProtoCasing

## 출력

```text
Defined protocol '80/TcP' in EXPOSE instruction should be lowercase
```

## 설명

일관성과 가독성을 유지하려면 [`EXPOSE`](../dockerfile.md#expose) 지시어의 프로토콜 이름을 소문자로 지정해야 합니다. 이 규칙은 소문자가 아닌 프로토콜을 검사해 보고합니다.

## 예제

❌ 나쁨: 프로토콜이 소문자가 아닙니다.

```dockerfile
FROM alpine
EXPOSE 80/TcP
```

✅ 좋음: 프로토콜이 소문자입니다.

```dockerfile
FROM alpine
EXPOSE 80/tcp
```
