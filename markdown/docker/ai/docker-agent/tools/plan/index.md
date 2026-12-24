<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/plan/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Plan 도구

_다중 에이전트 협업을 위한 공유 영구 스크래치패드입니다._

## 개요

plan 도구는 이름이 있는 문서로 이루어진 공유 영구 스크래치패드를 에이전트에 제공합니다. 다중 에이전트 구성에서 `plan` 도구 세트를 로드하는 모든 에이전트는 같은 계획을 읽고 쓸 수 있으며, 이 계획은 세션이 바뀌어도 유지됩니다. 따라서 작업을 구상하는 계획 에이전트와 이를 사용하는 하나 이상의 실행 에이전트를 별도의 도구 연결 없이 손쉽게 구성할 수 있습니다.

계획은 Docker Agent 데이터 디렉터리(기본값 `~/.cagent/plans/`)에 JSON 파일로 저장됩니다. 프로세스를 공유하는 에이전트는 하나의 뮤텍스로 직렬화되며, 모든 쓰기와 삭제는 추가로 계획 디렉터리의 센티널 파일에 권고 잠금을 겁니다. 따라서 *서로 다른* Docker Agent 프로세스의 쓰기 작업도 직렬화됩니다. 동시 편집이 서로를 조용히 덮어쓰는 일은 없으며, 오래된 리비전은 항상 확정적인 버전 충돌로 실패합니다. 쓰기는 원자적(임시 파일 + 이름 변경)이므로 읽는 쪽에서 일부만 기록된 내용을 보는 일은 없습니다.

## 구성

```yaml
toolsets:
  - type: plan
```

추가 옵션은 필요 없습니다. 도구 세트에 `type: plan`을 포함한 모든 에이전트가 같은 계획을 공유합니다.

## 사용 가능한 도구

| 도구                    | 설명                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| `write_plan`            | 이름으로 공유 계획을 만들거나 업데이트합니다. 계획 내용 전체를 교체하므로, 유지할 내용이 있다면 먼저 읽으세요. 쓸 때마다 리비전 번호가 올라갑니다. |
| `read_plan`             | 이름으로 공유 계획을 읽습니다. 제목, 내용, 작성자, 상태, 리비전 번호, 마지막 업데이트 타임스탬프를 포함합니다. |
| `list_plans`            | 모든 공유 계획을 이름, 제목, 작성자, 상태, 리비전, 마지막 업데이트 타임스탬프와 함께 나열합니다. |
| `delete_plan`           | 이름으로 공유 계획을 삭제합니다.                                                                  |
| `update_plan_from_file` | 새 내용을 인라인이 아닌 디스크의 파일에서 가져와 계획을 만들거나 업데이트합니다. `export_plan_to_file`과 함께 사용하면 본문 전체를 다시 보내지 않고 큰 계획을 편집할 수 있습니다. |
| `export_plan_to_file`   | 계획의 내용을 파일에 씁니다. 내용은 디스크에 저장되며 도구 출력으로 반환되지 **않으므로**, 계획을 파일로 만드는 데 토큰이 들지 않습니다. |
| `set_plan_status`       | 본문을 다시 쓰지 않고 계획의 자유 형식 상태를 설정합니다. 계획이 이미 존재해야 합니다. |
| `get_plan_status`       | 본문을 가져오지 않고 계획의 상태와 현재 리비전을 읽습니다.                           |

### 파일 기반 리비전으로 저렴하게 편집하기

리비전마다 계획 전체를 다시 보내면 비용이 많이 듭니다. 파일 기반 도구를 사용하면 에이전트가 본문에 대한 입력 토큰 비용 없이 계획을 편집할 수 있습니다.

1. `export_plan_to_file`이 현재 계획 내용을 지정한 경로에 씁니다. 내용은 디스크에 저장되며 반환되지 **않습니다**.
2. 에이전트가 파일 시스템 도구로 그 파일을 직접 편집합니다.
3. `update_plan_from_file`이 파일의 새 내용을 다음 리비전으로 커밋합니다.

### 자유 형식 상태

각 계획은 자유 형식의 `status` 문자열을 가집니다. 정해진 어휘는 없으므로 시스템 프롬프트에서 직접 정의하세요(예: `idle`, `in-progress`, `blocked`, `done`, `canceled`). `get_plan_status`와 `set_plan_status`를 사용하면 본문과 독립적으로 상태를 읽고 쓸 수 있으며, `write_plan`과 `update_plan_from_file`에 `status`를 전달할 수도 있습니다. TUI는 계획 제목 옆에 상태를 표시합니다.

### 낙관적 잠금

여러 세션이 같은 계획을 편집하면 동시 쓰기가 서로를 조용히 덮어쓸 수 있습니다. 읽을 때마다 `revision` 번호가 반환되며, 마지막으로 읽은 값을 `write_plan`, `update_plan_from_file`, `set_plan_status`, `delete_plan`에 `last_known_revision`으로 전달하세요. 그 사이에 계획이 변경되었다면(현재 리비전이 더 이상 일치하지 않으면) 쓰기는 버전 충돌 오류로 거부되며, 호출자는 계획을 다시 읽고 재시도해야 합니다. 리비전 확인과 쓰기는 저장소의 프로세스 간 파일 잠금 아래에서 이루어지므로, 경쟁하는 쓰기 작업이 다른 Docker Agent 프로세스에서 실행되더라도 충돌이 안정적으로 감지됩니다. 조건 없이 쓰려면 `last_known_revision`을 생략하세요(마지막에 쓴 쪽이 우선합니다).

### 계획 이름

계획 이름은 `[a-z0-9][a-z0-9_-]*` 패턴(소문자, 숫자, `-`, `_`)과 일치해야 합니다. 이는 구조적으로 강제되므로 서로 다른 두 입력이 같은 파일로 합쳐질 수 없고, 경로 탐색 공격은 설계상 불가능합니다.

### 계획 필드

각 계획 문서에는 다음이 포함됩니다.

| 필드       | 설명                                                      |
| ---------- | --------------------------------------------------------- |
| `name`     | 계획의 고유한 슬러그 이름                                 |
| `title`    | 사람이 읽기 쉬운 짧은 제목(선택 사항)                     |
| `content`  | Markdown 또는 자유 형식의 계획 전체 텍스트                |
| `author`   | 계획을 마지막으로 쓴 주체를 식별하는 자유 형식 레이블     |
| `status`   | 자유 형식의 수명 주기 레이블(선택 사항). 예: `in-progress` |
| `revision` | 쓸 때마다 올라가는 단조 증가 버전 카운터                  |
| `updatedAt`| 마지막 쓰기의 ISO 8601 타임스탬프                         |

## 예

두 에이전트가 공유 계획으로 협업합니다. architect가 초안을 작성하고 builder가 이를 다듬습니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Coordinator
    instruction: |
      Route work between the architect and the builder.
    handoffs: [architect, builder]

  architect:
    model: anthropic/claude-sonnet-4-5
    description: Drafts high-level plans
    instruction: |
      Use list_plans and read_plan to inspect existing plans, then write_plan
      to create or revise one. Always read before writing. When done, hand off
      to the builder.
    toolsets:
      - type: plan
    handoffs: [builder]

  builder:
    model: openai/gpt-4o
    description: Adds implementation steps to plans
    instruction: |
      Read the architect's plan with read_plan, then use write_plan to append
      concrete implementation steps. Always read before writing. When done,
      hand off back to root.
    toolsets:
      - type: plan
    handoffs: [root]
```

작동하는 전체 예시는 [`examples/shared_plan.yaml`](https://github.com/docker/docker-agent/blob/main/examples/shared_plan.yaml)을 참고하세요.

## 오류 처리

- `read_plan`은 계획이 존재하지 않을 때 다른 I/O 오류와 구별되는 "찾을 수 없음" 오류를 반환하므로, 호출자는 "계획이 없음"과 "계획을 읽을 수 없음"을 구분할 수 있습니다.
- `list_plans`는 손상된 항목을 건너뛰지만 `warnings` 필드로 보고하므로, 에이전트가 잘못된 상태를 감지하고 복구할 수 있습니다(예: `delete_plan` 호출).
- `delete_plan`은 손상된 계획을 제거하여 잘못된 상태에서 복구할 수 있습니다.

## 호스트에서 계획 관리하기

세션 외부에서도 [`docker agent plans`](../../features/cli/index.md#docker-agent-plans) 명령 그룹으로 공유 계획을 확인하고 관리할 수 있습니다. 나열, 가져오기, 만들기, 업데이트, 상태 설정, 내보내기, 삭제를 지원하며, 도구와 동일한 낙관적 잠금 방식을 따릅니다(`--expected-version`은 쓰기를 보호하며 오래된 버전은 종료 코드 3으로 실패합니다. `--force`는 조건 없이 씁니다).

```bash
$ docker agent plans list
$ docker agent plans get release > plan.md
$ docker agent plans update release --file ./plan.md --expected-version 1
```

### TUI의 `/plans` 브라우저

전체 화면 TUI에서 `/plans` 슬래시 명령(<kbd>Ctrl</kbd>+<kbd>K</kbd> 명령 팔레트에도 있음)은 에이전트가 사용하는 것과 같은 저장소를 대상으로 계획 브라우저를 엽니다. 따라서 같은 프로세스의 에이전트가 변경한 내용이 즉시 나타납니다. 목록에는 모든 공유 계획의 범위, 이름, 상태, 버전, 마지막 업데이트 시각, 제목이 표시됩니다.

키 바인딩은 다음과 같습니다.

| 키 | 동작 |
| --- | ------ |
| <kbd>↑</kbd>/<kbd>↓</kbd>, 마우스 | 탐색합니다. <kbd>Enter</kbd>를 누르거나 두 번 클릭하면 전체 메타데이터와 스크롤 가능한 Markdown 내용이 있는 상세 보기가 열립니다 |
| <kbd>/</kbd> | 이름, 제목, 상태, 범위로 필터링합니다(<kbd>Esc</kbd>로 필터 모드 종료) |
| <kbd>r</kbd> | 브라우저 또는 상세 보기에서 다른 프로세스의 변경 사항을 포함하여 저장소의 내용을 새로 고칩니다 |
| <kbd>x</kbd> | 선택한 계획을 세션 작업 디렉터리의 `<name>.md`로 내보냅니다. 기존 파일은 절대 덮어쓰지 않으며, 대신 내보내기가 실패하고 알림이 표시됩니다 |
| <kbd>s</kbd> | 작은 입력 대화 상자에서 계획의 자유 형식 상태를 설정합니다 |
| <kbd>e</kbd> | `$VISUAL`/`$EDITOR`에서 계획 내용을 편집합니다 |
| <kbd>n</kbd> | 새 계획을 만듭니다. 이름을 정한 뒤 `$VISUAL`/`$EDITOR`에서 내용의 초안을 작성합니다(초안이 비어 있으면 중단됨) |
| <kbd>d</kbd> | 계획 이름과 버전을 보여 주는 확인을 거쳐 계획을 삭제합니다 |
| <kbd>Esc</kbd> | 상세 보기 / 브라우저를 닫습니다 |

모든 변경은 화면에 표시된 버전으로 보호됩니다(`last_known_revision`과 동일한 낙관적 잠금). 그 사이에 에이전트가 계획을 변경했다면 쓰기가 거부되고, 알림에 현재 버전이 표시되며, 더 새로운 내용은 그대로 유지된 채 브라우저로 다시 읽어 들입니다. 편집 중이던 초안은 임시 파일에 보관되므로 아무것도 잃지 않습니다. 또한 브라우저는 같은 프로세스의 에이전트가 계획을 쓰거나 상태를 바꾸거나 삭제할 때 실시간으로 새로 고쳐집니다. 다른 프로세스의 변경 사항은 명시적으로 새로 고쳐야 하며, 자동 폴링이나 파일 감시 기능은 없습니다. 오버레이가 없는 lean TUI에서는 `/plans`를 사용할 수 없습니다.

### 선택적 Plans 사이드바

`/settings` → **Appearance** → **Sidebar sections**에서 **Plans**를 활성화하면 공유 계획을 채팅 옆에 계속 표시할 수 있습니다. 기본적으로 꺼져 있으며, 에이전트 YAML과는 별개로 전역 사용자 기본 설정으로 저장됩니다.

```yaml
# ~/.config/cagent/config.yaml
settings:
  layout:
    show_plans: true
```

전체 크기의 왼쪽/오른쪽 사이드바에는 공유 계획이 최근 업데이트 순으로 최대 다섯 개 나열되며(타임스탬프를 알 수 없는 계획은 마지막, 동률이면 이름순), 브라우저를 여는 **All plans**도 표시됩니다. 자유 형식 상태는 활성/완료 분류 없이 표시됩니다. 계획 행을 한 번 왼쪽 클릭하면 표시된 리비전이 `$VISUAL`/`$EDITOR`에서 바로 열립니다. 오래된 리비전은 거부되고 더 새로운 내용이 보존됩니다. 편집은 문서만 변경할 뿐, 계획을 승인하거나 그 단계를 실행하거나 도구의 쓰기를 인가하지 않습니다.

위쪽/아래쪽 레이아웃과 좁거나 접힌 사이드바 영역에서는 개별 행 대신 간결한 `Plans (N) - open /plans` 개수와 브라우저 바로 가기가 표시됩니다. 현재 프로세스의 계획 이벤트와 로컬 편집은 공유 메타데이터를 새로 고칩니다. 다른 프로세스의 변경 사항은 사이드바의 **Refresh plans** 동작을 사용하거나 브라우저/상세 보기에서 <kbd>r</kbd>을 누르세요. 이 섹션은 lean 모드와 `--sidebar=false`에서는 숨겨집니다. 섹션이 꺼져 있어도 전체 TUI에서는 `/plans`와 명령 팔레트를 계속 사용할 수 있습니다. 자세한 내용은 [Plans 사이드바](../../features/tui/index.md#plans-sidebar)를 참고하세요.

!!! tip "Tip"

    **Plan, Todo, Tasks 비교**

    여러 에이전트가 협업하는 공유 자유 형식 문서(설계 문서, 요구 사항, 작업 항목)에는 **plan**을 사용하세요. 세션 내의 가벼운 작업 목록에는 [todo](../todo/index.md)를 사용하세요. 우선순위와 의존성이 있는 구조화된 영구 작업 데이터베이스에는 [tasks](../tasks/index.md)를 사용하세요.
