<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/exec/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose exec

| 설명 | 실행 중인 컨테이너에서 명령 실행 |
| - | - |
| **사용법** | `docker compose exec [OPTIONS] SERVICE COMMAND [ARGS...]` |

## 설명

Compose 서비스를 대상으로 하는 `docker exec`에 해당합니다.

이 하위 명령을 사용하면 서비스에서 임의의 명령을 실행할 수 있습니다. 명령은 기본적으로 TTY를 할당하므로 `docker compose exec web sh` 같은 명령을 사용하여 대화형 프롬프트를 얻을 수 있습니다.

기본적으로 Compose는 대화형 모드로 컨테이너에 들어가고 TTY를 할당하지만, 이에 해당하는 `docker exec` 명령에서 같은 동작을 얻으려면 `--interactive --tty` 플래그를 전달해야 합니다. Compose도 명령 간의 원활한 마이그레이션을 위해 이 두 플래그를 지원하지만, 기본적으로는 아무 효과가 없습니다. 그래도 `interactive`를 사용하여 대화형 모드를 강제로 비활성화할 수 있으며(`--interactive=false`), 보통 스크립트 안에서 `docker compose exec` 명령을 사용할 때 쓰입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-d, --detach` |  | 분리 모드: 백그라운드에서 명령 실행 |
| `-e, --env` |  | 환경 변수 설정 |
| `--index` |  | 서비스에 레플리카가 여러 개인 경우 컨테이너의 인덱스 |
| `-T, --no-tty` | `true` | 의사 TTY 할당을 비활성화합니다. 기본적으로 'docker compose exec'는 TTY를 할당합니다. |
| `--privileged` |  | 프로세스에 확장된 권한 부여 |
| `-u, --user` |  | 이 사용자로 명령 실행 |
| `-w, --workdir` |  | 이 명령의 작업 디렉터리 경로 |
