<!-- 원문: https://docs.docker.com/engine/daemon/jobs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine에서 작업(job) 관리하기

**제공 상태:** 실험적<br>
**요구 사항:** Docker Engine 29.10.0 이상

작업(job)은 Docker 데몬이 요청에 따라 또는 cron 일정에 따라 실행하는 일회성 워크로드입니다. 데몬은 모든 실행의 기록을 유지하므로 컨테이너가 사라진 뒤에도 백업이나 마이그레이션이 성공했는지 확인할 수 있습니다. 데몬이 직접 일정을 평가하므로 연결된 클라이언트가 없어도 예약된 작업이 계속 실행됩니다.

Compose 파일의 최상위 [`jobs`](../../reference/compose-file/jobs.md) 요소로 작업을 선언합니다. Docker Compose는 `docker compose up`을 실행할 때 예약된 작업을 데몬에 등록하고, `docker compose run`을 실행할 때 수동 작업을 만듭니다.

이 페이지에서는 jobs 확장을 켜는 방법을 다룹니다. Compose 파일에서 작업을 선언하려면 [Compose에서 작업 실행하기](../../compose/how-tos/jobs.md)를 참고하세요.

!!! important "Important"

    작업은 실험적 기능입니다. 작업의 동작은 릴리스 간에 바뀔 수 있습니다.

    작업에는 Docker Engine [29.10.0](https://docs.docker.com/engine/release-notes/29/#29100) 이상(API 버전 1.57)이 필요합니다. Docker Engine은 작업을 기본적으로 꺼져 있는 확장으로 제공합니다. [켜기](#turn-on-the-jobs-extension) 전까지 `docker compose up`, `create`, `start`는 예약된 작업을 선언하는 프로젝트를 거부합니다.

## jobs 확장 켜기

!!! warning "Warning"

    데몬은 TCP와 TLS를 포함해 수신 대기하는 모든 주소에서 gRPC로 jobs API를 제공합니다. 인가 플러그인은 HTTP API에 대한 요청만 평가하므로 작업에는 적용되지 않습니다. 인가 플러그인에 의존한다면 확장을 켜기 전에 이 점을 고려하세요.

jobs 확장의 ID는 `org.mobyproject.jobs.v0`입니다. ID를 `dockerd`에 전달해 켭니다.

```console
$ dockerd --extension-enable org.mobyproject.jobs.v0
```

또는 [`daemon.json` 파일](index.md#configuration-file)의 `extensions.enable` 목록에 추가합니다.

```json
{
  "extensions": {
    "enable": ["org.mobyproject.jobs.v0"]
  }
}
```

목록을 변경한 뒤 데몬을 다시 시작합니다.

확장이 켜져 있는지 확인하려면 예약된 작업을 선언하는 프로젝트에서 `docker compose up`이나 `docker compose create`를 실행합니다. 확장이 꺼져 있으면 예약된 작업에 jobs 확장이 필요하다는 오류와 함께 명령이 실패합니다.

## 확장이 꺼져 있을 때 일어나는 일

확장이 꺼져 있으면 Docker Compose는 다음과 같이 동작합니다.

- `docker compose up`, `create`, `start`는 예약된 작업을 선언하는 프로젝트만 거부합니다. 수동 작업만 있는 프로젝트는 정상적으로 시작됩니다.
- `docker compose run <job>`은 작업을 일회성 서비스로 실행하는 방식으로 대체하고 경고를 출력합니다. Docker Engine은 이에 대한 실행 기록을 유지하지 않습니다.
- `docker compose down`은 작업을 무시합니다.

## 작업의 동작 방식

작업은 트리거가 있는 컨테이너 정의입니다. 트리거는 요청할 때만 작업이 실행되는 수동이거나 cron 일정입니다.

작업의 각 실행을 run이라고 합니다. run은 `pending`으로 시작해 `running`으로 바뀌고, `succeeded`, `failed`, `timed_out`, `cancelled`로 끝납니다. 데몬은 컨테이너를 만들기 전에 실행 기록을 씁니다. 종료 코드를 포함한 이 기록은 컨테이너를 제거하거나 데몬을 다시 시작해도 유지됩니다.

같은 이름과 정의로 작업을 다시 등록해도 아무것도 바뀌지 않습니다. 작업을 변경하려면 제거하고 다시 등록하세요.

다시 시작한 뒤 데몬은 진행 중이던 실행의 추적을 재개하고 다음 실행을 예약합니다. 각 일정의 `missed_fires` 설정은 데몬이 중지된 동안 예정되어 있던 작업을 실행할지 결정합니다. 일정 설정은 [Compose 파일 레퍼런스](../../reference/compose-file/jobs.md#schedule)를 참고하세요.

기본적으로 데몬은 작업마다 최대 10 000개의 실행 기록을 유지하고 가장 오래된 완료된 실행부터 제거합니다.

실행 컨테이너에는 `com.docker.job.id`와 `com.docker.job.run-id` 레이블이 있습니다. 표준 컨테이너 명령으로 작업 컨테이너를 찾을 때 사용하세요.

```console
$ docker ps --all --filter label=com.docker.job.id
```
