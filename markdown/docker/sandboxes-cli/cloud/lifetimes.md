<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/lifetimes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 샌드박스 수명 관리하기

CLI로 클라우드 샌드박스를 만들면 종량제 컴퓨팅의 기본 TTL(time-to-live)은 1시간입니다. sbx +에 포함된 샌드박스에는 기본적으로 기한이 없습니다. 두 유형 모두 다른 수명을 선택할 수 있습니다.

샌드박스를 만들 때 `sbx --cloud create`, `run`, `env create` 또는 `env run`에 `--ttl`을 사용하세요. `run`에서는 `--new`를 사용하고 `--name`을 생략하거나 사용하지 않은 이름을 선택하세요. `env run`에서는 기존 샌드박스가 없는 환경을 선택하세요. [예약 실행](schedules.md)의 경우 일정에서 최대 실행 시간을 설정하세요.

## 기한 설정하기

`--ttl`로 기간을 전달하고 `--on-timeout`으로 기한이 되었을 때의 동작을 선택하세요. 예를 들어 2시간 후에 샌드박스를 중지하고 나중에 재개할 수 있도록 파일을 유지합니다.

```console
$ sbx --cloud create --name cloud-project --ttl 2h --on-timeout stop claude
```

| 타임아웃 동작 | 타이머가 만료될 때 일어나는 일 |
| --- | --- |
| `stop` | 샌드박스를 일시 중지하고 상태를 보존합니다. 샌드박스가 재개를 지원해야 합니다. |
| `delete` | 샌드박스와 그 파일 시스템을 제거합니다. |

볼륨이 연결되어 있지 않으면 샌드박스를 재개할 수 있는 경우 기본값은 `stop`이고, 그렇지 않으면 `delete`입니다. [영구 볼륨](usage.md#use-persistent-volumes)을 연결했고 나중에 샌드박스를 재개하려면 `--on-timeout stop`을 명시적으로 설정하세요.

CLI는 호환성을 위해 `--on-timeout restart`를 유지합니다. 샌드박스를 계속 실행하려면 대신 [`--ttl none`](#run-without-a-deadline)을 사용하세요.

## 기한 없이 실행하기

클라우드 샌드박스를 중지하거나 제거할 때까지 계속 실행하려면 `--ttl none`을 전달하세요. 이 옵션은 영구 볼륨이 있든 없든 사용할 수 있습니다.

```console
$ sbx --cloud create --name long-task --ttl none claude
```

에이전트가 유휴 상태여도 샌드박스가 실행되는 동안에는 종량제 컴퓨팅 요금이 계속 부과됩니다. [샌드박스를 중지했다가 나중에 재개](usage.md#stop-or-remove-a-sandbox)할 수 있습니다. 계속 사용할 수 있어야 하는 에이전트라면 [유지 관리 재시작](../../sandboxes/lifecycle.md#maintenance-restarts)에 대비하세요.

`--ttl none`은 `--on-timeout stop`을 선택합니다. `delete` 또는 `restart`와 함께 사용하면 오류를 반환합니다. CLI가 계정에서 `--ttl none`을 사용할 수 없다고 보고하면 Docker 지원팀에 문의하세요.

## 기한 확인 또는 연장하기

만료 시점을 확인하려면 샌드박스 이름이나 ID로 `sbx --cloud ttl`을 실행하세요.

```console
$ sbx --cloud ttl cloud-project
```

연장할 수 있는 실행 중인 샌드박스의 경우 서버가 최대 남은 시간을 설정합니다. 기한이 그 한도를 넘게 되는 연장은 거부합니다. 현재 기한에 30분을 추가하려면 다음을 실행하세요.

```console
$ sbx --cloud ttl +30m cloud-project
```

기한이 없는 샌드박스의 경우 명령이 `Sandbox has no deadline.`을 보고합니다. 샌드박스를 중지하면 `Sandbox is stopped and has no deadline.`을 보고합니다. `--json` 출력에서는 `no_deadline`이 `true`이고 `expires_at`이 비어 있습니다.

타이머가 있는 샌드박스의 경우 샌드박스가 중지된 동안 타이머가 일시 중지되고 재개하면 다시 시작됩니다. 중지된 동안 `--json`은 `stopped`와 `ttl_paused`를 `true`로 보고하고 만료 필드에 이전 기한을 유지합니다. 재개 중에는 `ttl_paused`만 `true`입니다.
