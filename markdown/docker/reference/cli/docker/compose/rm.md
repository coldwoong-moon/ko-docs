<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/rm/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose rm

| 설명 | 중지된 서비스 컨테이너 제거 |
| - | - |
| **사용법** | `docker compose rm [OPTIONS] [SERVICE...]` |

## 설명

중지된 서비스 컨테이너를 제거합니다.

기본적으로 컨테이너에 연결된 익명 볼륨은 제거되지 않습니다. `-v`로 이를 재정의할 수 있습니다. 모든 볼륨을 나열하려면 `docker volume ls`를 사용합니다.

볼륨에 없는 데이터는 모두 손실됩니다.

옵션 없이 명령을 실행하면 `docker compose run`으로 생성된 일회성 컨테이너도 제거됩니다.

```console
$ docker compose rm
Going to remove djangoquickstart_web_run_1
Are you sure? [yN] y
Removing djangoquickstart_web_run_1 ... done
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 제거 확인을 요청하지 않음 |
| `-s, --stop` |  | 필요한 경우 제거하기 전에 컨테이너 중지 |
| `-v, --volumes` |  | 컨테이너에 연결된 익명 볼륨 제거 |
