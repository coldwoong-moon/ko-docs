<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/background-jobs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Background Jobs 도구

_오래 실행되는 셸 명령을 실행하고 관리합니다._

## 개요

`background_jobs` 도구 세트는 로컬 서버, 파일 감시 프로세스, 긴 빌드, 테스트 모음처럼 에이전트가 다른 작업을 계속하는 동안 계속 실행되어야 하는 셸 명령을 시작합니다. 작업 ID를 즉시 반환하고, 작업당 최대 10 MB까지 결합된 stdout/stderr를 캡처하며, 에이전트 세션이 끝나면 실행 중인 모든 작업을 종료합니다.

짧은 동기 명령에는 [`shell`](../shell/index.md) 도구 세트를 사용하세요. 에이전트에 동기 명령과 오래 실행되는 프로세스가 모두 필요하면 두 도구 세트를 모두 추가하세요.

## 구성

```yaml
toolsets:
  - type: shell
  - type: background_jobs
```

### 옵션

| 속성           | 타입    | 설명                                                                                                                                                 |
| -------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `env`    | object  | 모든 백그라운드 작업 명령에 설정할 환경 변수입니다.                                                                                                 |
| `recall` | boolean | `run_background_job`이 `recall` 매개변수를 노출하도록 하여, 작업이 완료될 때 에이전트를 조종할 수 있게 합니다([백그라운드 작업 recall](#background-job-recall) 참고). 기본값은 `false`입니다. |

### 사용자 지정 환경 변수

```yaml
toolsets:
  - type: background_jobs
    env:
      MY_VAR: "value"
      PATH: "${env.PATH}:/custom/bin"
```

### 백그라운드 작업 recall

`run_background_job` 도구가 `recall` 불리언 매개변수를 노출하도록 하려면 `recall: true`로 설정하세요.

```yaml
toolsets:
  - type: background_jobs
    recall: true
```

에이전트가 `recall: true`로 백그라운드 작업을 시작하면, Docker Agent는 작업이 완료된 후 실행 중인 에이전트 루프로 스티어링 메시지를 보냅니다. 메시지에는 짧은 완료 문장과 작업 출력이 포함되므로 에이전트는 `view_background_job`을 폴링하지 않고도 반응할 수 있습니다.

완료 여부가 중요한 유한한 백그라운드 작업(예: 긴 빌드나 테스트 모음)에 recall을 사용하세요. 중지할 때까지 실행되어야 하는 서버와 감시 프로세스에는 사용하지 마세요. 전체 구성은 [`examples/shell_recall.yaml`](https://github.com/docker/docker-agent/blob/main/examples/shell_recall.yaml)을 참고하세요.

## 사용 가능한 도구

백그라운드 작업 도구 세트는 도구 다섯 개를 노출합니다.

| 도구 이름              | 설명                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `run_background_job`   | 명령을 비동기로 시작하고 작업 ID를 즉시 반환합니다. 서버, 감시 프로세스 등에 사용합니다.      |
| `list_background_jobs` | 모든 백그라운드 작업을 상태, 실행 시간, 메타데이터와 함께 나열합니다.                         |
| `view_background_job`  | ID로 지정한 백그라운드 작업의 버퍼링된 출력과 상태를 봅니다.                                  |
| `stop_background_job`  | 실행 중인 백그라운드 작업을 중지합니다. 자식 프로세스도 종료됩니다.                           |
| `wait_background_job`  | 작업이 완료될 때까지 대기한 다음 종료 코드와 출력을 반환합니다. 이미 완료된 작업에 사용해도 안전합니다. |

### `run_background_job` 매개변수

| 매개변수  | 타입    | 필수     | 설명                                                                                                                                        |
| --------- | ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `cmd`     | string  | ✓        | 백그라운드에서 실행할 셸 명령입니다.                                                                                                        |
| `cwd`     | string  | ✗        | 명령을 실행할 작업 디렉터리입니다(기본값: `.`).                                                                                             |
| `recall`  | boolean | ✗        | `background_jobs` 도구 세트에 `recall: true`가 있을 때만 사용할 수 있습니다. true이면 작업이 완료될 때 작업 출력이 담긴 스티어링 메시지를 보냅니다. |

`view_background_job`과 `stop_background_job`은 각각 `run_background_job` 또는 `list_background_jobs`가 반환한 필수 `job_id` 문자열 하나를 받습니다.

### `wait_background_job` 매개변수

| 매개변수  | 타입    | 필수     | 설명                                                                                                           |
| --------- | ------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `job_id`  | string  | ✓        | `run_background_job` 또는 `list_background_jobs`가 반환한 작업 ID입니다.                                       |
| `timeout` | integer | ✗        | 대기할 최대 시간(초)입니다(기본값: `60`). 제한에 도달했을 때 작업이 아직 실행 중이면 도구는 현재 출력을 알림과 함께 반환하고 작업은 백그라운드에서 계속됩니다. |

!!! warning "Warning"

    **안전**

    백그라운드 작업은 에이전트 프로세스와 같은 접근 권한으로 셸 명령을 실행합니다. 서버와 감시 프로세스가 더 이상 필요하지 않으면 중지하고, 추가 격리를 위해서는 [샌드박스 모드](../../configuration/sandbox/index.md)를 사용하세요.

### 명령 분류

`run_background_job`에 전달된 `cmd`는 `shell` 도구와 같은 [명령 분류](../shell/index.md#command-classification)를 거칩니다. `safe`, `destructive`(`blast_radius` 포함), `unknown` 중 하나의 레이블이 붙고, 세션의 [안전 모드](../../configuration/permissions/index.md#safety-modes)가 실행할지, 확인을 요청할지, 거부할지 결정합니다. 파괴적인 명령은 백그라운드에서 시작한다고 해서 확인 배지를 우회할 수 없습니다. 오래 실행되는 명령 대부분(`npm run dev`, `go run .`, `docker compose up`)은 `unknown`이며 `strict` / `balanced`에서 확인을 요청합니다.

대화형 "always allow" 결정은 명령의 첫 단어를 승인하며(예: `run_background_job:cmd=npm*`), 범위는 이 도구로 한정됩니다. 즉, 같은 명령을 `shell`로 실행하는 경우에는 적용되지 않으며, 그 반대도 마찬가지입니다.
