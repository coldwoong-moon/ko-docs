<!-- 원문: https://docs.docker.com/ai/docker-agent/features/snapshots/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스냅샷

_shadow-git 스냅샷은 턴 경계에서 작업 공간을 캡처하므로, 실제 git 히스토리를 건드리지 않고 에이전트가 변경한 내용을 검토하고 되돌릴 수 있습니다._

## 개요

스냅샷을 활성화하면 Docker Agent가 에이전트 실행 중에 작업 디렉터리의 상태를 기록합니다. 각 체크포인트는 Docker Agent 데이터 디렉터리 아래의 **shadow git 저장소**에 저장되며, 프로젝트 자체의 `.git`과는 완전히 분리되어 있습니다. 이를 통해 다음 작업을 할 수 있습니다.

- 특정 턴에서 에이전트가 정확히 어떤 파일을 변경했는지 **검토**합니다.
- `/undo`로 가장 최근 변경을 **실행 취소**합니다.
- 작업 공간을 이전의 어떤 체크포인트로든, 또는 에이전트 실행 전 상태까지 **재설정**합니다.

스냅샷은 디스크의 파일만 변경합니다. 저장소에 커밋을 쓰거나 `HEAD`를 옮기지 않으며, `git log`나 `git status`에도 나타나지 않습니다.

!!! note "Note"

    **Git 저장소 전용**

    스냅샷 메커니즘은 git 워크트리 밖에서는 아무 동작도 하지 않습니다. 어떤 파일이 프로젝트에 속하는지 범위를 정하고 저장소의 무시 규칙을 미러링하려면 git 저장소가 필요합니다.

## 스냅샷 활성화하기

가장 간단한 방법은 사용자 구성에서 모든 에이전트에 대해 스냅샷을 전역으로 활성화하는 것입니다.

```yaml
# ~/.config/cagent/config.yaml
settings:
  snapshot: true
```

자동 스냅샷을 끈 상태로 두려면 `snapshot`을 생략하거나 `false`로 설정하세요.

전역으로 활성화하는 대신 [`snapshot` 내장 훅](../../configuration/hooks/index.md#available-built-ins)을 단일 에이전트에 연결할 수도 있습니다.

```yaml
hooks:
  turn_start:
    - type: builtin
      command: snapshot
  turn_end:
    - type: builtin
      command: snapshot
  session_end:
    - type: builtin
      command: snapshot
```

수동으로 구성한 스냅샷 훅은 `settings.snapshot`이 설정되지 않은 경우에도 항상 실행됩니다. 전체 구성은 [`examples/snapshot_hooks.yaml`](https://github.com/docker/docker-agent/blob/main/examples/snapshot_hooks.yaml)을 참고하세요.

## TUI에서 스냅샷 사용하기

스냅샷이 활성화되면 [TUI](../tui/index.md)가 두 가지 슬래시 명령을 노출합니다.

- **`/undo`**는 가장 최근 스냅샷에서 파일을 복원합니다(한 단계 뒤로).
- **`/snapshots`**는 캡처된 모든 스냅샷과 각 스냅샷의 파일 수를 나열하는 대화 상자를 엽니다. <kbd>↑</kbd>/<kbd>↓</kbd>(또는 <kbd>j</kbd>/<kbd>k</kbd>)로 항목을 강조 표시한 뒤 <kbd>r</kbd>을 누르면 작업 공간이 그 시점으로 재설정됩니다. `<original>`을 선택하면 모든 스냅샷을 되돌려 작업 공간을 에이전트 실행 전 상태로 복구합니다. <kbd>Esc</kbd>는 아무것도 변경하지 않고 대화 상자를 닫습니다.

두 명령 모두 세션 대화 기록에서 메시지를 제거하지 않으며 디스크의 파일만 변경합니다. 스냅샷이 꺼져 있으면 두 명령(및 해당하는 명령 팔레트 항목)이 모두 숨겨집니다.

## 작동 방식

- **shadow 저장소.** 워크트리에서 처음 스냅샷을 만들 때 Docker Agent는 데이터 디렉터리 아래(기본값 `~/.cagent/snapshot/...`)에 워크트리 경로의 해시를 키로 하는 별도의 shadow git 디렉터리를 초기화합니다. shadow 저장소에는 트리 객체만 저장되며, 커밋을 쓰거나 원본 저장소의 `.git`을 변경하지 않습니다.
- **무시 규칙이 미러링됩니다.** 매번 캡처하기 전에 원본 저장소의 `.gitignore`와 `info/exclude` 규칙이 shadow 저장소로 미러링되므로, 무시된 파일은 스냅샷에 나타나지 않습니다.
- **큰 파일은 건너뜁니다.** shadow 저장소를 작게 유지하기 위해 새로 추가된 2 MiB보다 큰 파일은 스냅샷에서 제외됩니다.
- **변경이 있을 때만 체크포인트를 만듭니다.** 파일이 실제로 변경된 경우에만 체크포인트가 기록되므로, 마지막에 아무 변경 없는 모델 응답이 있어도 의미 있는 마지막 스냅샷이 가려지지 않습니다.
- **작업 디렉터리로 범위가 제한됩니다.** 스냅샷 작업은 워크트리 안에서 에이전트의 작업 디렉터리로 범위가 제한되므로, 하위 디렉터리의 에이전트는 그 디렉터리 아래의 파일만 캡처하고 복원합니다.
- **가비지 컬렉션.** `snapshot`을 `session_end`에 연결하거나 전역으로 활성화하면 shadow 저장소에 `git gc`가 실행되어, 참조되지 않는 오래된 객체가 시간이 지나면서 정리됩니다.

## 함께 보기

- [훅](../../configuration/hooks/index.md): `snapshot` 내장 훅과 이 훅을 실행할 수 있는 이벤트입니다.
- [터미널 UI](../tui/index.md): `/undo`와 `/snapshots` 명령입니다.
- [`examples/snapshot_hooks.yaml`](https://github.com/docker/docker-agent/blob/main/examples/snapshot_hooks.yaml): 전체 스냅샷 훅 구성입니다.
