<!-- 원문: https://docs.docker.com/reference/compose-file/jobs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 작업

**제공 상태:** 실험적<br>
**요구 사항:** Docker Compose 5.8.0 이상, Docker Engine [29.10.0](https://docs.docker.com/engine/release-notes/29/#29100) 이상 with the [jobs extension](../../engine/daemon/jobs.md#turn-on-the-jobs-extension) turned on

!!! important "Important"

    작업은 실험적 기능이며 Docker Engine에서 [작업 확장](../../engine/daemon/jobs.md#turn-on-the-jobs-extension)을 켜야 합니다.

최상위 `jobs` 요소는 데이터베이스 마이그레이션과 백업처럼 완료될 때까지 실행되는 컨테이너를 선언합니다. 작업은 `docker compose run`으로 시작할 때, cron 일정에 따라, 또는 두 방식 모두로 실행됩니다. Docker Engine은 작업을 실행할 때마다 상태와 종료 코드를 기록합니다.

`jobs`는 키가 작업 이름이고 값이 작업 정의인 맵입니다. 작업 이름에는 문자, 숫자, `.`, `_`, `-`를 사용할 수 있습니다.

작업과 서비스는 하나의 네임스페이스를 공유합니다. 하나의 이름이 서비스와 작업 모두에 속할 수 없으므로 이름은 항상 단일 요소를 가리킵니다. 예를 들어 `depends_on` 항목이나 `docker compose run`의 대상으로 사용할 때 그렇습니다. 서비스와 작업의 이름이 같으면 Compose가 오류를 반환합니다.

서비스, 작업, 초기화 컨테이너는 많은 속성을 공유합니다. 각 속성은 다음 페이지 가운데 한 곳에 한 번만 문서화되어 있습니다.

| 페이지 | 서비스 | 작업 | `pre_start` 초기화 컨테이너 |
| ---- | :------: | :--: | :-------------------------: |
| [컨테이너 명세](container-spec.md) | ✓ | ✓ | ✓ |
| [워크로드 명세](workload-spec.md) | ✓ | ✓ | |
| [서비스](services.md) | ✓ | | |
| [작업](#) | | ✓ | |

- 컨테이너 명세는 `image`, `command`, `environment` 같은 단일 컨테이너의 속성을 다룹니다.
- 워크로드 명세는 Compose가 서비스나 작업일 수 있는 워크로드를 빌드하고, 노출하고, 상태를 확인하는 방법과 특정 실행에 포함되는지 여부를 다룹니다. `build`, `ports`, `healthcheck`, `profiles` 같은 속성을 사용합니다.

일부 속성은 공유되지만 서비스와 작업에서 다르게 동작합니다. [`depends_on`](workload-spec.md#depends_on)과 [`extends`](workload-spec.md#extends)가 그렇습니다. 워크로드 명세에서 각각의 차이를 설명합니다.

## 예

다음 예는 수동 작업과 예약된 작업을 선언합니다. Docker Engine은 5분마다 `sync`를 실행하고, 다음 실행을 시작하기 전에 진행 중인 실행이 끝나기를 기다리며, 중지되어 있는 동안 놓친 실행은 건너뜁니다.

```yaml
jobs:
  migrate:
    image: example/migrations
    triggers:
      manual: true

  sync:
    image: example/sync
    triggers:
      schedule:
        - cron: "*/5 * * * *"
          concurrency: queue
          missed_fires: skip
```

## 속성

### `triggers`

`triggers`는 작업이 언제 실행되는지 정의합니다. 필수이며 `manual`이나 `schedule`을 설정해야 합니다.

#### `manual`

`triggers.manual`은 `docker compose run`으로 작업을 시작할 수 있는지 설정합니다. 불리언 값입니다.

- 설정하지 않음: 작업을 수동으로 시작할 수 있습니다. 기본값입니다.
- `true`: 수동 호출이 작업의 트리거입니다. 일정이 없는 작업에 사용하세요. `manual: true`와 `schedule`을 함께 사용하면 작업이 두 개의 트리거를 선언하게 되므로 Compose가 거부합니다.
- `false`: 작업을 수동으로 시작할 수 없습니다. 다른 작업이 이 작업에 의존하는 경우를 포함해 `docker compose run`이 실패합니다. `schedule`과 함께 사용하세요. 그렇지 않으면 작업이 절대 실행되지 않습니다.

```yaml
jobs:
  rotate-logs:
    image: example/rotate
    triggers:
      manual: false
      schedule:
        - cron: "0 0 1 * *"
```

#### `schedule`

`triggers.schedule`은 Docker Engine이 작업을 실행하는 일정의 목록입니다. Compose는 작업마다 항목 하나를 지원합니다. 항목은 문자열로 작성한 cron 표현식이거나 다음에 설명하는 속성이 있는 매핑입니다.

다음 두 작업의 일정은 같습니다.

```yaml
jobs:
  short-syntax:
    image: example/job
    triggers:
      schedule:
        - "*/10 * * * *"

  long-syntax:
    image: example/job
    triggers:
      schedule:
        - cron: "*/10 * * * *"
```

예약된 작업의 수동 실행은 추가 실행입니다. 다음 예약 실행의 시각은 바뀌지 않습니다.

Docker Engine은 `docker compose up`이 작업을 등록할 때 cron 표현식을 파싱하므로, 유효하지 않은 표현식은 Compose가 파일을 로드할 때가 아니라 그때 실패합니다. 두 번째 항목도 같은 시점에 실패합니다.

##### `cron`

`cron`은 필수입니다. 공백으로 구분된 분, 시, 일, 월, 요일의 다섯 필드가 있는 crontab 표현식입니다.

| 필드         | 허용되는 값                   |
| ------------ | ----------------------------- |
| 분           | 0-59                          |
| 시           | 0-23                          |
| 일           | 1-31                          |
| 월           | 1-12                          |
| 요일         | 0-7(0과 7은 일요일)           |

각 필드는 숫자, `1,15` 같은 목록, `1-5` 같은 범위, `*/10`이나 `0-30/10` 같은 간격을 받습니다. `mon`이나 `jan` 같은 이름과 `@daily` 같은 단축 표기는 지원되지 않습니다. 일과 요일이 모두 제한되어 있으면 둘 중 하나라도 일치하는 날에 작업이 실행됩니다.

##### `timezone`

`timezone`은 Docker Engine이 `cron`을 평가하는 데 사용하는 IANA 시간대 이름입니다. 예를 들면 `Europe/Paris`입니다. 설정하지 않으면 Docker Engine은 UTC를 사용합니다.

##### `concurrency`

`concurrency`는 작업의 이전 실행이 아직 진행 중일 때 일정이 실행되면 어떻게 할지 설정합니다. 값은 다음 가운데 하나입니다.

- `forbid`는 새 실행을 건너뜁니다. 기본값입니다.
- `queue`는 현재 실행이 끝나기를 기다린 다음 새 실행 하나를 시작합니다.

##### `missed_fires`

`missed_fires`는 Docker Engine이 중지되어 있는 동안 예정되었던 실행을 어떻게 할지 설정합니다. 값은 다음 가운데 하나입니다.

- `one`은 Docker Engine이 다시 시작될 때 보충 실행을 한 번 시작합니다. 기본값입니다.
- `skip`은 놓친 실행을 버립니다.

## 추가 자료

- 단계별 안내는 [Compose에서 작업 실행하기](../../compose/how-tos/jobs.md)를 참고하세요.
- Docker Engine에서 작업을 켜려면 [Docker Engine에서 작업 관리하기](../../engine/daemon/jobs.md)를 참고하세요.
- 작업이 프로파일과 상호 작용하는 방식은 [프로파일](workload-spec.md#profiles)을 참고하세요.
