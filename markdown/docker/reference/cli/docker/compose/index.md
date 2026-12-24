<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose

| 설명 | Docker Compose |
| - | - |
| **사용법** | `docker compose` |

## 설명

Docker로 다중 컨테이너 애플리케이션을 정의하고 실행합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--all-resources` |  | 서비스가 사용하지 않는 리소스까지 모든 리소스 포함 |
| `--ansi` | `auto` | ANSI 제어 문자를 출력할 시점 제어("never"\|"always"\|"auto") |
| `--compatibility` |  | 하위 호환 모드로 compose 실행 |
| `--dry-run` |  | dry run 모드로 명령 실행 |
| `--env-file` |  | 대체 환경 파일 지정 |
| `-f, --file` |  | Compose 구성 파일 |
| `--parallel` | `-1` | 최대 병렬 처리 수준 제어, 무제한은 -1 |
| `--profile` |  | 활성화할 프로필 지정 |
| `--progress` |  | 진행 상황 출력 유형 설정(auto, tty, plain, json, quiet) |
| `--project-directory` |  | 대체 작업 디렉터리 지정<br>(기본값: 첫 번째로 지정한 Compose 파일의 경로) |
| `-p, --project-name` |  | 프로젝트 이름 |

## 예제

### `-f`를 사용하여 하나 이상의 Compose 파일 이름과 경로 지정 {#use--f-to-specify-the-name-and-path-of-one-or-more-compose-files}

`-f` 플래그를 사용하여 Compose [구성 파일](../../../compose-file/index.md)의 위치를 지정합니다.

#### 여러 Compose 파일 지정

여러 개의 `-f` 구성 파일을 제공할 수 있습니다. 여러 파일을 제공하면 Compose는 이를 단일 구성으로 결합합니다. Compose는 파일을 제공한 순서대로 구성을 만듭니다. 뒤에 오는 파일은 앞선 파일을 재정의하고 내용을 추가합니다.

예를 들어 다음 명령줄을 살펴보세요.

```console
$ docker compose -f compose.yaml -f compose.admin.yaml run backup_db
```

`compose.yaml` 파일이 `webapp` 서비스를 지정할 수 있습니다.

```yaml
services:
  webapp:
    image: examples/web
    ports:
      - "8000:8000"
    volumes:
      - "/data"
```

`compose.admin.yaml`에도 같은 서비스가 지정되어 있으면 일치하는 필드는 이전 파일을 재정의합니다. 새 값은 `webapp` 서비스 구성에 추가됩니다.

```yaml
services:
  webapp:
    build: .
    environment:
      - DEBUG=1
```

여러 Compose 파일을 사용하는 경우 파일의 모든 경로는 `-f`로 지정한 첫 번째 구성 파일을 기준으로 합니다. `--project-directory` 옵션을 사용하여 이 기준 경로를 재정의할 수 있습니다.

표준 입력에서 구성을 읽으려면 `-f`에 파일 이름으로 `-`(대시)를 사용합니다. 표준 입력을 사용하면 구성의 모든 경로는 현재 작업 디렉터리를 기준으로 합니다.

`-f` 플래그는 선택 사항입니다. 명령줄에 이 플래그를 제공하지 않으면 Compose는 작업 디렉터리와 그 부모 디렉터리를 순회하며 `compose.yaml` 또는 `docker-compose.yaml` 파일을 찾습니다.

#### 단일 Compose 파일의 경로 지정

명령줄에서 `-f` 플래그를 사용하거나 셸 또는 환경 파일에서 `COMPOSE_FILE` 환경 변수를 설정하여, 현재 디렉터리에 있지 않은 Compose 파일의 경로를 지정할 수 있습니다.

명령줄에서 `-f` 옵션을 사용하는 예로, Compose Rails 샘플을 실행 중이고 `sandbox/rails`라는 디렉터리에 `compose.yaml` 파일이 있다고 가정해 보겠습니다. 다음과 같이 `-f` 플래그를 사용하면 `docker compose pull` 같은 명령으로 어디에서든 db 서비스의 postgres 이미지를 가져올 수 있습니다.

```console
$ docker compose -f ~/sandbox/rails/compose.yaml pull db
```

#### OCI로 게시된 아티팩트 사용

`oci://` 접두사와 함께 `-f` 플래그를 사용하여 OCI 레지스트리에 게시된 Compose 파일을 참조할 수 있습니다. 이를 통해 Compose 구성을 OCI 아티팩트로 배포하고 버전을 관리할 수 있습니다.

OCI 레지스트리의 Compose 파일을 사용하려면 다음과 같이 합니다.

```console
$ docker compose -f oci://registry.example.com/my-compose-project:latest up
```

OCI 아티팩트를 로컬 파일과 결합할 수도 있습니다.

```console
$ docker compose -f oci://registry.example.com/my-compose-project:v1.0 -f compose.override.yaml up
```

OCI 아티팩트에는 유효한 Compose 파일이 포함되어 있어야 합니다. `docker compose publish` 명령을 사용하여 Compose 파일을 OCI 레지스트리에 게시할 수 있습니다.

#### git 저장소 사용

`-f` 플래그를 사용하여 git 저장소의 Compose 파일을 참조할 수 있습니다. Compose는 다양한 git URL 형식을 지원합니다.

HTTPS 사용:

```console
$ docker compose -f https://github.com/user/repo.git up
```

SSH 사용:

```console
$ docker compose -f git@github.com:user/repo.git up
```

특정 브랜치, 태그 또는 커밋을 지정할 수 있습니다.

```console
$ docker compose -f https://github.com/user/repo.git@main up
$ docker compose -f https://github.com/user/repo.git@v1.0.0 up
$ docker compose -f https://github.com/user/repo.git@abc123 up
```

저장소 안의 하위 디렉터리를 지정할 수도 있습니다.

```console
$ docker compose -f https://github.com/user/repo.git#main:path/to/compose.yaml up
```

git 리소스를 사용하면 Compose는 저장소를 클론하고 지정한 Compose 파일을 사용합니다. git 리소스를 로컬 파일과 결합할 수 있습니다.

```console
$ docker compose -f https://github.com/user/repo.git -f compose.override.yaml up
```

### `-p`를 사용하여 프로젝트 이름 지정 {#use--p-to-specify-a-project-name}

각 구성에는 프로젝트 이름이 있습니다. Compose는 다음 메커니즘을 사용하여 프로젝트 이름을 설정하며, 우선순위 순서는 다음과 같습니다.

- `-p` 명령줄 플래그
- `COMPOSE_PROJECT_NAME` 환경 변수
- 구성 파일의 최상위 `name:` 변수(또는 `-f`로 지정한 일련의
    구성 파일 중 마지막 `name:`)
- 구성 파일(또는 `-f`로 지정한 첫 번째 구성 파일)이 있는
    프로젝트 디렉터리의 `basename`
- 구성 파일을 지정하지 않은 경우 현재 디렉터리의 `basename`
    프로젝트 이름은 소문자, 십진 숫자, 대시, 밑줄만 포함해야 하며,
    소문자 또는 십진 숫자로 시작해야 합니다. 프로젝트
    디렉터리나 현재 디렉터리의 `basename`이 이 제약 조건을 위반하면
    다른 메커니즘 중 하나를 사용해야 합니다.

```console
$ docker compose -p my_project ps -a
NAME                 SERVICE    STATUS     PORTS
my_project_demo_1    demo       running

$ docker compose -p my_project logs
demo_1  | PING localhost (127.0.0.1): 56 data bytes
demo_1  | 64 bytes from 127.0.0.1: seq=0 ttl=64 time=0.095 ms
```

### 프로필을 사용하여 선택적 서비스 활성화

`--profile`을 사용하여 하나 이상의 활성 프로필을 지정합니다.
`docker compose --profile frontend up`을 호출하면 `frontend` 프로필이 있는 서비스와 프로필이 지정되지 않은 서비스가 시작됩니다.
여러 프로필을 활성화할 수도 있습니다. 예를 들어 `docker compose --profile frontend --profile debug up`을 사용하면 `frontend`와 `debug` 프로필이 활성화됩니다.

프로필은 `COMPOSE_PROFILES` 환경 변수로도 설정할 수 있습니다.

### 병렬 처리 구성

`--parallel`을 사용하여 동시 엔진 호출 또는 빌드의 최대 병렬 처리 수준을 지정합니다. `docker compose --parallel 1 pull`을 호출하면 Compose 파일에 정의된 풀 가능한 이미지를 한 번에 하나씩 풀합니다.

빌드 동시성을 제한하려면 Buildx 0.38.0 이상이 필요합니다. 서비스가 `additional_contexts`(`service:`)로 연결된 경우 Buildx는 빌드할 이미지 수보다 낮은 제한을 거부하므로, Compose는 경고를 표시하고 이를 무시합니다.

병렬 처리는 `COMPOSE_PARALLEL_LIMIT` 환경 변수로도 설정할 수 있습니다.

### 환경 변수 설정

`-f`, `-p`, `--profiles` 플래그를 비롯한 다양한 docker compose 옵션에 대해 환경 변수를 설정할 수 있습니다.

`COMPOSE_FILE` 환경 변수를 설정하는 것은 `-f` 플래그를 전달하는 것과 같고, `COMPOSE_PROJECT_NAME` 환경 변수는 `-p` 플래그와 같은 역할을 하며, `COMPOSE_PROFILES` 환경 변수는 `--profiles` 플래그와 같고, `COMPOSE_PARALLEL_LIMIT`은 `--parallel` 플래그와 같은 역할을 합니다.

명령줄에 플래그가 명시적으로 설정되어 있으면 연결된 환경 변수는 무시됩니다.

`COMPOSE_IGNORE_ORPHANS` 환경 변수를 `true`로 설정하면 docker compose가 프로젝트의 고아 컨테이너를 감지하지 않습니다.

`COMPOSE_MENU` 환경 변수를 `false`로 설정하면 연결 모드에서 `docker compose up`을 실행할 때 도우미 메뉴가 비활성화됩니다. 또는 `docker compose up --menu=false`를 실행하여 도우미 메뉴를 비활성화할 수도 있습니다.

### dry run 모드를 사용하여 명령 테스트

애플리케이션 스택 상태를 변경하지 않고 명령을 테스트하려면 `--dry-run` 플래그를 사용합니다. dry run 모드는 명령을 실행할 때 Compose가 적용하는 모든 단계를 보여 줍니다. 예를 들면 다음과 같습니다.

```console
$ docker compose --dry-run up --build -d
[+] Pulling 1/1
 ✔ DRY-RUN MODE -  db Pulled                                                                                                                                                                                                               0.9s
[+] Running 10/8
 ✔ DRY-RUN MODE -    build service backend                                                                                                                                                                                                 0.0s
 ✔ DRY-RUN MODE -  ==> ==> writing image dryRun-754a08ddf8bcb1cf22f310f09206dd783d42f7dd                                                                                                                                                   0.0s
 ✔ DRY-RUN MODE -  ==> ==> naming to nginx-golang-mysql-backend                                                                                                                                                                            0.0s
 ✔ DRY-RUN MODE -  Network nginx-golang-mysql_default                                    Created                                                                                                                                           0.0s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-db-1                                     Created                                                                                                                                           0.0s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-backend-1                                Created                                                                                                                                           0.0s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-proxy-1                                  Created                                                                                                                                           0.0s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-db-1                                     Healthy                                                                                                                                           0.5s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-backend-1                                Started                                                                                                                                           0.0s
 ✔ DRY-RUN MODE -  Container nginx-golang-mysql-proxy-1                                  Started                                     Started
```

위 예제에서 첫 번째 단계는 `db` 서비스에 정의된 이미지를 풀하는 것이고, 그다음 `backend` 서비스를 빌드하는 것임을 알 수 있습니다.
이어서 컨테이너가 생성됩니다. `db` 서비스가 시작되고, `backend`와 `proxy`는 `db` 서비스가 정상 상태(healthy)가 될 때까지 기다린 후 시작됩니다.

dry run 모드는 거의 모든 명령에서 작동합니다. 예를 들어 `ps`, `ls`, `logs`처럼 Compose 스택의 상태를 변경하지 않는 명령에는 dry run 모드를 사용할 수 없습니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker compose attach`](attach.md) | 로컬 표준 입력, 출력, 오류 스트림을 서비스의 실행 중인 컨테이너에 연결 |
| [`docker compose bridge`](bridge/index.md) | compose 파일을 다른 모델로 변환 |
| [`docker compose build`](build.md) | 서비스 빌드 또는 재빌드 |
| [`docker compose commit`](commit.md) | 서비스 컨테이너의 변경 사항에서 새 이미지 생성 |
| [`docker compose config`](config.md) | compose 파일을 파싱하고 해석하여 정규 형식으로 렌더링 |
| [`docker compose convert`](convert.md) | compose 파일을 플랫폼의 정규 형식으로 변환 |
| [`docker compose cp`](cp.md) | 서비스 컨테이너와 로컬 파일 시스템 간에 파일/폴더 복사 |
| [`docker compose create`](create.md) | 서비스의 컨테이너 생성 |
| [`docker compose down`](down.md) | 컨테이너, 네트워크 중지 및 제거 |
| [`docker compose events`](events.md) | 컨테이너에서 실시간 이벤트 수신 |
| [`docker compose exec`](exec.md) | 실행 중인 컨테이너에서 명령 실행 |
| [`docker compose export`](export.md) | 서비스 컨테이너의 파일 시스템을 tar 아카이브로 내보내기 |
| [`docker compose images`](images.md) | 생성된 컨테이너가 사용하는 이미지 목록 표시 |
| [`docker compose kill`](kill.md) | 서비스 컨테이너 강제 중지 |
| [`docker compose logs`](logs.md) | 컨테이너의 출력 보기 |
| [`docker compose ls`](ls.md) | 실행 중인 compose 프로젝트 목록 표시 |
| [`docker compose pause`](pause.md) | 서비스 일시 중지 |
| [`docker compose port`](port.md) | 서비스의 포트 매핑 목록 표시 또는 특정 매핑의 공개 포트 출력 |
| [`docker compose ps`](ps.md) | 컨테이너 목록 표시 |
| [`docker compose publish`](publish.md) | compose 애플리케이션 게시 |
| [`docker compose pull`](pull.md) | 서비스 이미지 풀 |
| [`docker compose push`](push.md) | 서비스 이미지 푸시 |
| [`docker compose restart`](restart.md) | 서비스 컨테이너 재시작 |
| [`docker compose rm`](rm.md) | 중지된 서비스 컨테이너 제거 |
| [`docker compose run`](run.md) | 서비스에서 일회성 명령 실행 |
| [`docker compose scale`](scale.md) | 서비스 스케일링 |
| [`docker compose start`](start.md) | 서비스 시작 |
| [`docker compose stats`](stats.md) | 컨테이너 리소스 사용량 통계의 라이브 스트림 표시 |
| [`docker compose stop`](stop.md) | 서비스 중지 |
| [`docker compose top`](top.md) | 실행 중인 프로세스 표시 |
| [`docker compose unpause`](unpause.md) | 서비스 일시 중지 해제 |
| [`docker compose up`](up.md) | 컨테이너 생성 및 시작 |
| [`docker compose version`](version.md) | Docker Compose 버전 정보 표시 |
| [`docker compose volumes`](volumes.md) | 볼륨 목록 표시 |
| [`docker compose wait`](wait.md) | 모든(또는 지정한) 서비스의 컨테이너가 중지될 때까지 대기합니다. |
| [`docker compose watch`](watch.md) | 서비스의 빌드 컨텍스트를 감시하고 파일이 업데이트되면 컨테이너 재빌드/새로 고침 |
