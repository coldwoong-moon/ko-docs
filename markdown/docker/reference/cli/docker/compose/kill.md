<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/kill/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose kill

| 설명 | 서비스 컨테이너 강제 중지 |
| - | - |
| **사용법** | `docker compose kill [OPTIONS] [SERVICE...]` |

## 설명

`SIGKILL` 시그널을 보내 실행 중인 컨테이너를 강제로 중지합니다. 선택적으로 시그널을 전달할 수 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker compose kill -s SIGINT
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--remove-orphans` |  | Compose 파일에 정의되지 않은 서비스의 컨테이너 제거 |
| `-s, --signal` | `SIGKILL` | 컨테이너에 보낼 SIGNAL |
