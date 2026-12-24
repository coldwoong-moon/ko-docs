<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/git/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Git 도구

_작업 중인 git 저장소를 읽기 전용으로 검사합니다._

## 개요

git 도구 세트는 에이전트에 작업 저장소에 대한 구조화된 **읽기 전용** 접근을 제공합니다. 상태, 히스토리, 브랜치, 커밋의 변경 사항, 줄 단위 작성자 정보를 확인할 수 있습니다. go-git으로 구현되어 **`git` 바이너리가 필요 없습니다**.

`shell` 도구로 `git`을 실행하는 것과 비교하면, git 도구 세트는 모델이 안정적으로 읽을 수 있는 깔끔하고 구조화된 출력을 반환하고, **설계상 안전하며**(어떤 명령도 저장소를 수정할 수 없음), `shell`이 비활성화되어 있거나 `git` 바이너리가 설치되어 있지 않아도 작동합니다.

!!! note "Note"

    git 도구 세트는 읽기 전용입니다. 스테이징, 커밋, 체크아웃을 하려면 [`shell`](../shell/index.md) 도구를 사용하세요.

## 구성

```yaml
toolsets:
  - type: git
```

구성 옵션이 없습니다. 저장소는 에이전트의 작업 디렉터리에서 열리며, 하위 디렉터리에서도 저장소 루트로 해석됩니다.

!!! warning "Warning"

    **저장소는 상위 디렉터리를 거슬러 올라가며 찾습니다.** 작업 디렉터리 자체는 저장소가 아니지만 상위 디렉터리가 저장소인 경우(예: dotfiles로 추적하는 홈 디렉터리) 도구 세트는 그 상위 디렉터리로 해석되며, `git_show` / `git_blame`이 전체 히스토리와 파일 내용을 노출할 수 있습니다. filesystem 도구 세트의 허용/거부 목록은 여기에 적용되지 **않습니다**. 주변 저장소를 읽어도 안전한 곳에서만 이 도구 세트를 활성화하세요.

!!! note "Note"

    **성능.** go-git은 순수 Go로 작성되어 대규모 저장소에서는 속도가 떨어집니다. `git_status`는 전체 워크트리의 해시를 다시 계산하고, `git_blame`의 비용은 히스토리 깊이와 파일 크기의 곱에 비례합니다. 400줄 출력 제한은 전체 계산이 끝난 *후에* 적용되므로 큰 파일의 blame 비용을 줄여 주지 않습니다.

## 도구

| 도구 | 설명 |
| --- | --- |
| `git_status` | 현재 브랜치와 변경된 파일(스테이징됨 / 스테이징되지 않음 / 추적되지 않음). |
| `git_log` | 최근 커밋(해시, 날짜, 작성자, 제목). |
| `git_branches` | 로컬 브랜치. 현재 브랜치는 `*`로 표시. |
| `git_show` | 커밋의 메타데이터, 메시지, 변경된 파일과 +/- 줄 수. |
| `git_blame` | 파일의 줄별 작성자 정보. |

### `git_log`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `limit` | 아니요 | 반환할 최대 커밋 수(기본값 20). |
| `path` | 아니요 | 이 경로를 변경한 커밋만 표시. |

### `git_show`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `ref` | 아니요 | 표시할 커밋 해시 또는 리비전(기본값 HEAD). |

### `git_blame`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `path` | 예 | blame을 수행할 파일 경로(저장소 루트 기준 상대 경로). |
| `rev` | 아니요 | blame의 기준이 되는 커밋 또는 리비전(기본값 HEAD). |

## 예

```yaml
agents:
  root:
    model: openai/gpt-5-mini
    description: A code review assistant
    instruction: |
      Review the working changes: check git_status, then git_show the latest
      commit, and summarize what changed.
    toolsets:
      - type: git
      - type: filesystem
```

`git_status` 출력 예시:

```text
On branch master
1 changed file(s) [XY = staged/worktree; M=modified A=added D=deleted R=renamed ?=untracked]:
   M main.go
```

!!! tip "Tip"

    **사용 시기**

    편집하기 전, 최근 히스토리를 검토할 때, 특정 줄을 마지막으로 수정한 사람을 찾을 때처럼 에이전트에 저장소 컨텍스트가 필요하지만 쓰기 가능한 `shell`은 노출하고 싶지 않을 때 git 도구 세트를 사용하세요.
