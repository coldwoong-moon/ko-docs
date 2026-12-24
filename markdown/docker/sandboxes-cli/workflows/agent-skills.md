<!-- 원문: https://docs.docker.com/sandboxes-cli/workflows/agent-skills/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 스킬 공유하기

공유 에이전트 스킬을 사용하면 Git 저장소에서 스킬을 설치하거나 호스트의 지원되는 에이전트에서 스킬을 가져와 로컬 샌드박스에서 사용할 수 있습니다. `sbx`는 설치된 스킬을 영구 저장소(store)에 보관합니다. 이 저장소는 샌드박스를 삭제해도 남아 있으며, 지원되는 에이전트를 실행하는 새 샌드박스와 기본적으로 공유됩니다.

!!! note "Note"

    공유 에이전트 스킬은 실험적 기능입니다.

## 저장소에서 스킬 추가하기

Git 저장소의 모든 스킬을 추가합니다.

```console
$ sbx skills add anthropics/skills
```

저장소에는 유효한 `SKILL.md` 파일이 하나 이상 있어야 합니다. GitHub `owner/repository` 약식 표기나 HTTPS 및 SSH URL을 포함한 Git URL을 사용할 수 있습니다.

특정 스킬을 추가하려면 이름마다 `--skill`을 사용하거나 쉼표로 구분된 목록을 전달합니다.

```console
$ sbx skills add https://github.com/anthropics/skills --skill frontend-design --skill pdf
```

같은 이름의 스킬이 이미 설치되어 있으면 `sbx`는 교체하기 전에 확인을 요청합니다. 확인 없이 기존 스킬을 교체하려면 `--force`를 사용합니다.

## 설치된 스킬 관리하기

공유 저장소의 스킬을 나열합니다.

```console
$ sbx skills ls
```

저장소(repository)에서 설치한 모든 스킬을 업데이트합니다.

```console
$ sbx skills update
```

특정 스킬을 업데이트하려면 이름을 하나 이상 전달합니다.

```console
$ sbx skills update frontend-design pdf
```

`sbx skills update`는 `sbx skills add`로 설치한 스킬만 새로 고칩니다. 호스트에서 가져온 스킬을 새로 고치려면 `sbx skills import`를 다시 실행합니다. `sbx skills update`로 관리하려면 대신 저장소(repository)에서 설치하세요.

설치된 스킬을 하나 이상 제거합니다.

```console
$ sbx skills rm frontend-design pdf
```

`sbx`는 실행 중인 에이전트가 사용하고 있을 수 있는 스킬을 제거하기 전에 확인을 요청합니다. 스크립트에서 확인을 건너뛰려면 `--force`를 사용합니다.

## 호스트에서 스킬 가져오기

`sbx`가 찾은 스킬을 복사하지 않고 미리 봅니다.

```console
$ sbx skills import --dry-run
```

미리보기는 다음 순서로 호스트 소스를 검색합니다. 표에는 지원되는 에이전트가 샌드박스 안에서 공유 저장소를 읽는 위치도 나와 있습니다.

| 에이전트 | 호스트 소스 | 샌드박스 마운트 대상 |
| ----------- | ------------------- | ----------------------------- |
| Codex 및 Devin | `~/.agents/skills` | `/home/agent/.agents/skills` |
| Claude Code | `~/.claude/skills`  | `/home/agent/.claude/skills`  |
| OpenCode | `~/.config/opencode/skills` | `/home/agent/.config/opencode/skills` |
| Copilot     | `~/.copilot/skills` | `/home/agent/.copilot/skills` |
| Cursor      | `~/.cursor/skills`  | `/home/agent/.cursor/skills`  |
| Droid       | `~/.factory/skills` | `/home/agent/.factory/skills` |

가져온 모든 스킬은 소스와 관계없이 같은 저장소에 들어갑니다. 둘 이상의 소스에 디렉터리 이름이 같은 스킬이 있으면 표에서 먼저 나오는 소스의 스킬이 우선하며 `sbx`가 나머지에 대해 경고합니다.

스킬을 공유 저장소로 복사합니다.

```console
$ sbx skills import
```

가져오기는 소스 최상위 수준의 심볼릭 링크를 통해 도달하는 디렉터리를 포함하여 각 스킬 디렉터리를 복사합니다. 스킬 디렉터리 안의 심볼릭 링크와 소스 디렉터리의 개별 파일은 건너뜁니다. 스킬이 링크된 파일에 의존한다면 가져오기 전에 해당 링크를 파일로 바꾸세요.

마지막 출력에는 공유 저장소 경로가 표시됩니다. 기본 위치는 다음과 같습니다.

| 플랫폼 | 공유 저장소 경로 |
| -------- | --------------------------------------------------------------------------- |
| macOS    | `~/Library/Application Support/com.docker.sandboxes/sandboxes/agent-skills` |
| Linux    | `~/.local/state/sandboxes/sandboxes/agent-skills`                           |
| Windows  | `%LOCALAPPDATA%\DockerSandboxes\sandboxes\state\agent-skills`               |

Linux에서 `XDG_STATE_HOME`이 설정되어 있고 일반 사용자로 실행하면 `sbx`는 `$XDG_STATE_HOME/sandboxes/sandboxes/agent-skills`를 사용합니다. Unix에서 root로 실행하면 `sbx`는 root의 등록된 홈 디렉터리 아래에 있는 기본 경로를 사용합니다. [root로 실행할 때의 스토리지 경로](../faq.md#which-storage-paths-are-used-when-running-as-root)를 참고하세요.

스킬이 이미 저장소에 있으면 `sbx`는 교체하기 전에 확인을 요청합니다. 확인 없이 기존 스킬을 교체하려면 `--force`를 사용합니다. 가져오기는 파일을 병합하지 않고 스킬 디렉터리 전체를 교체합니다. 호스트의 업데이트를 복사하려면 가져오기 명령을 다시 실행하세요. 가져오기가 저장소(repository)에서 설치한 스킬을 교체하면 `sbx`는 더 이상 그 스킬을 해당 저장소와 연결하지 않으므로 `sbx skills update`로 새로 고쳐지지 않습니다.

## 공유 저장소 동작

`sbx reset`을 실행하면 공유 저장소가 비워집니다.

지원되는 에이전트용으로 만든 샌드박스는 기본적으로 공유 저장소를 읽기 전용으로 마운트합니다. 이러한 샌드박스는 시작할 때마다 저장소의 내용을 마운트하므로 샌드박스를 만들기 전이나 후에 스킬을 설치할 수 있습니다.

샌드박스를 만들 때 접근 모드를 선택하려면 `sbx run` 또는 `sbx create`에 `--skills`를 사용합니다.

- `readonly`: 에이전트가 스킬을 읽을 수 있지만 수정할 수 없도록 저장소를 마운트합니다.
- `readwrite`: 에이전트가 공유 스킬을 읽고 수정할 수 있도록 저장소를 마운트합니다.
- `off`: 공유 저장소 마운트를 생략합니다.

예를 들어 공유 저장소 없이 샌드박스를 만들려면 다음과 같이 합니다.

```console
$ sbx run --skills=off claude
```

이후 만들 샌드박스의 기본값을 바꾸려면 [`skills.defaultMode`](../configuration/settings.md#skillsdefaultmode)를 `off`, `readonly`, `readwrite` 중 하나로 설정합니다.

```console
$ sbx settings set skills.defaultMode readonly
```

모드는 샌드박스를 만들 때만 적용됩니다. `sbx`를 업그레이드하거나 `skills.defaultMode`를 변경해도 기존 샌드박스 마운트는 바뀌지 않습니다. 모드를 바꾸려면 샌드박스를 제거하고 다시 만드세요. 공유 스킬 없이 만든 샌드박스도 저장소를 마운트하려면 다시 만들어야 합니다.

!!! warning "Warning"

    `readwrite` 접근 권한이 있는 샌드박스는 `readonly` 접근 권한이 있는 샌드박스를 포함하여 다른 샌드박스가 로드하는 스킬을 수정할 수 있습니다. 읽기 전용 접근은 해당 샌드박스의 쓰기를 막지만 저장소의 변경 사항으로부터 그 샌드박스를 격리하지는 않습니다. 저장소는 전용 샌드박스 상태이므로 이것만으로 수정된 스킬이 호스트에서 실행되지는 않습니다. 샌드박스를 이 공유 신뢰 경계 밖에 두려면 만들 때 `--skills=off`를 사용하세요.

일부 에이전트는 세션이 시작될 때 스킬을 검색합니다. 설치한 스킬이 기존 세션에 나타나지 않으면 다른 에이전트 세션을 시작하세요.
