<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/up/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose up

| 설명 | 컨테이너 생성 및 시작 |
| - | - |
| **사용법** | `docker compose up [OPTIONS] [SERVICE...]` |

## 설명

서비스의 컨테이너를 빌드하고, (다시) 생성하고, 시작하고, 연결합니다.

연결된 서비스가 이미 실행 중이 아니라면 이 명령은 연결된 서비스도 시작합니다.

`docker compose up` 명령은 각 컨테이너의 출력을 집계합니다(`docker compose logs --follow`와 같습니다). 선택적으로 `--attach` 플래그를 사용하여 연결할 서비스의 일부를 선택하거나, `--no-attach`를 사용하여 일부 서비스를 제외함으로써 출력이 많은 서비스 때문에 출력이 넘쳐 나는 것을 방지할 수 있습니다.

명령이 종료되면 모든 컨테이너가 중지됩니다. `docker compose up --detach`를 실행하면 컨테이너를 백그라운드에서 시작하고 계속 실행되도록 둡니다. `--wait`를 사용하면 서비스가 실행 중이거나 정상 상태가 되었을 때 명령이 종료되며, 서비스는 계속 실행됩니다.

서비스에 기존 컨테이너가 있고 컨테이너 생성 후 서비스의 구성이나 이미지가 변경된 경우, `docker compose up`은 컨테이너를 중지하고 다시 생성하여 변경 사항을 반영합니다(마운트된 볼륨은 유지됩니다). Compose가 변경 사항을 반영하지 않도록 하려면 `--no-recreate` 플래그를 사용합니다.

Compose가 모든 컨테이너를 강제로 중지하고 다시 생성하도록 하려면 `--force-recreate` 플래그를 사용합니다.

프로세스에 오류가 발생하면 이 명령의 종료 코드는 `1`입니다.
`SIGINT`(ctrl + C) 또는 `SIGTERM`을 사용하여 프로세스가 중단되면 컨테이너가 중지되고 종료 코드는 `0`입니다.

### pre-start 훅 실패

`pre_start` 수명 주기 훅이 0이 아닌 코드로 종료되면 Compose는 서비스 시작을 중단하고, 무엇이 잘못되었는지 검사할 수 있도록 훅의 컨테이너를 유지합니다.

```console
$ docker ps -a --filter label=com.docker.compose.hook=pre_start
$ docker logs <container-id>
```

다음 `compose up`에서는 같은 서비스에 대해 유지된 훅 컨테이너가 훅이 다시 실행되기 전에 자동으로 정리됩니다. `compose down`을 실행해도 제거됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--abort-on-container-exit` |  | 컨테이너가 하나라도 중지되면 모든 컨테이너를 중지합니다. -d와 함께 사용할 수 없음 |
| `--abort-on-container-failure` |  | 컨테이너가 하나라도 실패로 종료되면 모든 컨테이너를 중지합니다. -d와 함께 사용할 수 없음 |
| `--always-recreate-deps` |  | 의존하는 컨테이너를 다시 생성합니다. --no-recreate와 함께 사용할 수 없습니다. |
| `--attach` |  | 연결을 지정한 서비스로 제한합니다. --attach-dependencies와 함께 사용할 수 없습니다. |
| `--attach-dependencies` |  | 의존하는 서비스의 로그 출력에 자동으로 연결 |
| `--build` |  | 컨테이너를 시작하기 전에 이미지 빌드 |
| `-d, --detach` |  | 분리 모드: 백그라운드에서 컨테이너 실행 |
| `--exit-code-from` |  | 선택한 서비스 컨테이너의 종료 코드를 반환합니다. --abort-on-container-exit가 적용됨 |
| `--force-recreate` |  | 구성과 이미지가 변경되지 않았더라도 컨테이너를 다시 생성 |
| `--menu` |  | 연결 모드로 실행할 때 대화형 단축키를 활성화합니다. --detach와 함께 사용할 수 없습니다. COMPOSE_MENU 환경 변수를 설정하여 활성화/비활성화할 수도 있습니다. |
| `--no-attach` |  | 지정한 서비스에 연결(로그 스트리밍)하지 않음 |
| `--no-build` |  | 정책에 해당하더라도 이미지를 빌드하지 않음 |
| `--no-color` |  | 단색 출력 생성 |
| `--no-deps` |  | 연결된 서비스를 시작하지 않음 |
| `--no-log-prefix` |  | 로그에 접두사를 출력하지 않음 |
| `--no-recreate` |  | 컨테이너가 이미 있으면 다시 생성하지 않습니다. --force-recreate와 함께 사용할 수 없습니다. |
| `--no-start` |  | 서비스를 생성한 후 시작하지 않음 |
| `--pull` | `policy` | 실행하기 전에 이미지 풀("always"\|"missing"\|"never") |
| `--quiet-build` |  | 빌드 출력 숨기기 |
| `--quiet-pull` |  | 진행 상황 정보를 출력하지 않고 풀 |
| `--remove-orphans` |  | Compose 파일에 정의되지 않은 서비스의 컨테이너 제거 |
| `-V, --renew-anon-volumes` |  | 이전 컨테이너에서 데이터를 가져오는 대신 익명 볼륨을 다시 생성 |
| `--scale` |  | SERVICE를 NUM개의 인스턴스로 스케일링합니다. Compose 파일에 `scale` 설정이 있으면 이를 재정의합니다. |
| `-t, --timeout` |  | 연결되어 있거나 컨테이너가 이미 실행 중일 때 컨테이너 종료에 이 타임아웃(초)을 사용 |
| `--timestamps` |  | 타임스탬프 표시 |
| `--wait` |  | 서비스가 running\|healthy 상태가 될 때까지 기다리며, --detach를 설정하지 않으면 로그를 스트리밍 |
| `--wait-timeout` |  | 프로젝트가 running\|healthy 상태가 될 때까지 기다리는 최대 시간(초) |
| `-w, --watch` |  | 소스 코드를 감시하고 파일이 업데이트되면 컨테이너를 재빌드/새로 고침합니다. |
| `-y, --yes` |  | 모든 확인 메시지에 "yes"로 응답한 것으로 간주하고 비대화형으로 실행 |
