<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose run

| 설명 | 서비스에서 일회성 명령 실행 |
| - | - |
| **사용법** | `docker compose run [OPTIONS] SERVICE [COMMAND] [ARGS...]` |

## 설명

서비스에 대해 일회성 명령을 실행합니다.

다음 명령은 `web` 서비스를 시작하고 해당 명령으로 `bash`를 실행합니다.

```console
$ docker compose run web bash
```

run으로 사용하는 명령은 볼륨, 링크 및 기타 세부 사항을 포함하여 서비스의 구성으로 정의된 구성을 가진 새 컨테이너에서 시작됩니다. 그러나 두 가지 중요한 차이점이 있습니다.

첫째, `run`으로 전달한 명령은 서비스 구성에 정의된 명령을 재정의합니다. 예를 들어 `web` 서비스 구성이 `bash`로 시작되는 경우, `docker compose run web python app.py`는 이를 `python app.py`로 재정의합니다.

두 번째 차이점은 `docker compose run` 명령이 서비스 구성에 지정된 포트를 생성하지 않는다는 것입니다. 이렇게 하면 이미 열려 있는 포트와의 충돌이 방지됩니다. 서비스의 포트를 생성하고 호스트에 매핑하려면 `--service-ports`를 지정합니다.

```console
$ docker compose run --service-ports web python manage.py shell
```

또는 docker run을 사용할 때와 마찬가지로 `--publish` 또는 `-p` 옵션으로 포트 매핑을 수동으로 지정할 수 있습니다.

```console
$ docker compose run --publish 8080:80 -p 2022:22 -p 127.0.0.1:2021:21 web python manage.py shell
```

링크가 구성된 서비스를 시작하면 run 명령은 먼저 연결된 서비스가 실행 중인지 확인하고, 중지되어 있으면 서비스를 시작합니다. 연결된 모든 서비스가 실행되면 run은 전달받은 명령을 실행합니다. 예를 들어 다음을 실행할 수 있습니다.

```console
$ docker compose run db psql -h db -U docker
```

이는 연결된 `db` 컨테이너에 대한 대화형 PostgreSQL 셸을 엽니다.

run 명령이 연결된 컨테이너를 시작하지 않도록 하려면 `--no-deps` 플래그를 사용합니다.

```console
$ docker compose run --no-deps web python manage.py shell
```

컨테이너의 재시작 정책을 재정의하면서 실행 후 컨테이너를 제거하려면 `--rm` 플래그를 사용합니다.

```console
$ docker compose run --rm web python manage.py db upgrade
```

이는 데이터베이스 업그레이드 스크립트를 실행하고, 서비스 구성에 재시작 정책이 지정되어 있더라도 실행이 끝나면 컨테이너를 제거합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--build` |  | 컨테이너를 시작하기 전에 이미지 빌드 |
| `--cap-add` |  | Linux 커널 권한(capability) 추가 |
| `--cap-drop` |  | Linux 커널 권한(capability) 제거 |
| `-d, --detach` |  | 백그라운드에서 컨테이너를 실행하고 컨테이너 ID 출력 |
| `--entrypoint` |  | 이미지의 엔트리포인트 재정의 |
| `-e, --env` |  | 환경 변수 설정 |
| `--env-from-file` |  | 파일에서 환경 변수 설정 |
| `-i, --interactive` | `true` | 연결되지 않은 경우에도 STDIN을 열어 둠 |
| `-l, --label` |  | 레이블 추가 또는 재정의 |
| `--name` |  | 컨테이너에 이름 할당 |
| `--no-deps` |  | 연결된 서비스를 시작하지 않음 |
| `--no-recreate` |  | 의존하는 컨테이너가 이미 있으면 구성이 달라졌더라도 다시 생성하지 않음 |
| `-T, --no-tty` | `true` | 의사 TTY 할당 비활성화(기본값: 자동 감지) |
| `-p, --publish` |  | 컨테이너의 포트를 호스트에 게시 |
| `--pull` | `policy` | 실행하기 전에 이미지 풀("always"\|"missing"\|"never") |
| `-q, --quiet` |  | STDOUT에 아무것도 출력하지 않음 |
| `--quiet-build` |  | 빌드 과정의 진행 상황 출력 숨기기 |
| `--quiet-pull` |  | 진행 상황 정보를 출력하지 않고 풀 |
| `--remove-orphans` |  | Compose 파일에 정의되지 않은 서비스의 컨테이너 제거 |
| `--rm` |  | 컨테이너가 종료되면 자동으로 제거 |
| `-P, --service-ports` |  | 서비스의 모든 포트를 활성화하고 호스트에 매핑하여 명령 실행 |
| `--use-aliases` |  | 컨테이너가 연결되는 네트워크에서 서비스의 네트워크 useAliases 사용 |
| `-u, --user` |  | 지정한 사용자 이름 또는 uid로 실행 |
| `-v, --volume` |  | 볼륨 바인드 마운트 |
| `-w, --workdir` |  | 컨테이너 내부의 작업 디렉터리 |
