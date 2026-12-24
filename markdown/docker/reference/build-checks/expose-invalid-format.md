<!-- 원문: https://docs.docker.com/reference/build-checks/expose-invalid-format/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ExposeInvalidFormat

## 출력

```text
EXPOSE instruction should not define an IP address or host-port mapping, found '127.0.0.1:80:80'
```

## 설명

Dockerfile의 [`EXPOSE`](../dockerfile.md#expose) 지시어는 컨테이너가 런타임에 수신 대기하는 포트를 나타내는 데 사용합니다. IP 주소나 호스트-포트 매핑은 `EXPOSE` 지시어의 의도된 용도가 아니므로 포함해서는 안 됩니다. 대신 포트 번호와 선택적으로 프로토콜(TCP 또는 UDP)만 지정해야 합니다.

!!! important "Important"

    이는 향후 릴리스에서 오류가 됩니다.

## 예제

❌ 나쁨: IP 주소와 호스트-포트 매핑을 사용했습니다.

```dockerfile
FROM alpine
EXPOSE 127.0.0.1:80:80
```

✅ 좋음: 포트 번호만 지정했습니다.

```dockerfile
FROM alpine
EXPOSE 80
```

❌ 나쁨: 호스트-포트 매핑을 사용했습니다.

```dockerfile
FROM alpine
EXPOSE 80:80
```

✅ 좋음: 포트 번호만 지정했습니다.

```dockerfile
FROM alpine
EXPOSE 80
```
