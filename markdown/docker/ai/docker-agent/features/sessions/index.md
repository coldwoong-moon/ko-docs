<!-- 원문: https://docs.docker.com/ai/docker-agent/features/sessions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 세션

_Docker Agent가 대화를 저장하고, 실행 간에 재개하고, 토큰 비용을 추적하는 방법을 설명합니다._

## 세션이란

`docker agent run`을 실행할 때마다 **세션**이 생성되거나 재개됩니다. 세션은 모든 메시지, 도구 호출, 하위 에이전트 실행, 비용을 포함하는 대화의 기록입니다. `/undo`, `/sessions`, `--session <id>`, 비용 추적은 세션이 있기에 가능합니다. 에이전트 자체는 실행 간에 상태를 유지하지 않지만 세션은 유지합니다.

세션은 내용이 생긴 뒤(첫 메시지가 추가된 뒤)에만 디스크에 저장되므로, 아무것도 보내지 않고 취소한 실행이 빈 세션을 남기는 일은 없습니다.

## 세션이 저장되는 위치

세션은 [데이터 디렉터리](../cli/index.md#global-flags)(기본값 `~/.cagent`) 아래의 SQLite 데이터베이스 `session.db`에 저장됩니다.

```bash
$ ls ~/.cagent/session.db
```

`-s`/`--session-db`로 위치를 재정의하거나, `--data-dir` 또는 `DOCKER_AGENT_DATA_DIR`로 데이터 디렉터리 자체를 재정의할 수 있습니다(`--data-dir`가 우선함).

```bash
# Use a project-local session database instead of the global one
$ docker agent run agent.yaml --session-db ./sessions.db

# Store sessions and prompt history under a custom data directory
$ DOCKER_AGENT_DATA_DIR=/path/to/data docker agent run agent.yaml
```

## 생성된 미디어 파일

일부 모델(예: Gemini 이미지 출력 모델)은 응답의 일부로 이미지를 생성할 수 있습니다. Docker Agent는 생성된 각 이미지를 세션의 작업 공간에 추적되지 않는 일반 파일로 저장합니다. 파일과 매니페스트 항목을 저장한 뒤에는 이식 가능한 사본을 `session.db`에 저장합니다. 따라서 작업 공간 파일이 편집, 이동, 삭제되었더라도 세션을 다시 열거나 옮겼을 때 원래 생성된 바이트를 렌더링할 수 있습니다. 이식 가능 사본을 쓰지 못하면 작업 공간 파일은 유지되고 턴에 경고가 표시됩니다. 일반적인 후속 턴에서는 바이트를 다시 보내지 않고 생성된 미디어 부분을 메타데이터 자리표시자로 바꿉니다. 사용자 첨부 파일에는 영향이 없으며, 파일을 명시적으로 첨부하거나 도구로 읽으면 그 내용이 모델로 전송될 수 있습니다. 작업 공간 파일은 자유롭게 편집, 커밋, 삭제할 수 있습니다.

기존 세션 데이터베이스는 더 새로운 Docker Agent가 열 때 제자리에서 업그레이드됩니다. 이제 데이터베이스에는 세션 레코드뿐만 아니라 이식 가능한 생성된 미디어의 바이트도 저장되므로, 오래된 바이너리는 업그레이드된 스키마를 이해하지 못할 수 있습니다. 새 버전이 연 데이터베이스를 이전 버전에서도 계속 읽을 수 있다고 가정하지 마세요. 이식 가능한 사본이 도입되기 전에 만들어진 세션은 매니페스트로 통제되는 작업 공간 파일을 통해 계속 렌더링됩니다. 작업 공간 밖의 파일에 대한 과거 매니페스트 항목은 거부됩니다. 기록되지 않은 경로는 절대 읽지 않습니다. 해석할 때마다 현재 매니페스트를 다시 확인하므로, 작업 공간 출처 정보가 캐시되어 있더라도 세션을 삭제하면 그 참조가 취소됩니다. 삭제되었거나, 심볼릭 링크로 대체되었거나, 유효하지 않게 되었거나, 읽을 수 없는 레거시 작업 공간 파일은 짧은 "unavailable" 문구로 표시됩니다. 매니페스트와 포함 여부 검사는 일반 파일 내용의 무결성을 검증하지 않으며, 내용은 변경되었을 수 있습니다. 생성된 미디어의 저장과 해석에는 바이트 제한이 없습니다. 세션을 삭제하면 저장된 생성 미디어 블롭도 삭제됩니다. 이름 지정, 충돌 처리, 렌더링에 관한 자세한 내용은 [생성된 미디어](../tui/index.md#generated-media)를 참고하세요.

## 세션 재개하기

새 대화를 시작하지 않고 이전 대화를 계속하려면 `--session <id>`를 전달하세요.

```bash
# Resume by explicit session ID
$ docker agent run agent.yaml --session 3f9c1e2a-...

# Resume the most recently created session
$ docker agent run agent.yaml --session -1

# Resume the session created before that one
$ docker agent run agent.yaml --session -2
```

`--session`은 두 종류의 참조를 받습니다.

- **상대 오프셋**(`-1`, `-2` 등): 세션은 **생성 시각**의 최신순으로 정렬됩니다. `-1`은 가장 최근에 *생성된* 세션, `-2`는 그 이전에 생성된 세션이며 이런 식으로 이어집니다. 이는 마지막 사용 순서가 아니라 생성 순서입니다. `--session <id>`로 오래된 세션을 재개해도 그 세션이 새로운 `-1`이 되지 않으며, 다음 `-1`은 여전히 가장 최근에 생성된 세션으로 해석됩니다. 일치하는 세션이 없는 상대 오프셋(예: 데이터베이스가 비어 있을 때의 `-1`)은 오류입니다.
- **명시적 ID**: 해당 ID의 세션이 이미 있으면 재개합니다. 아직 없으면 docker agent는 실패하지 않고 **그 ID로 세션을 만듭니다**. 따라서 감독 역할을 하는 프로그램(예: 보드나 스크립트)이 세션 ID를 미리 정해 두고 여러 실행에서 재사용할 수 있습니다. 첫 실행이 세션을 만들고 이후 실행은 이를 재개합니다.

## 읽기 전용 세션

새 메시지를 보내지 않고 세션을 보기만 하려면 `--session-read-only`를 추가하세요. 실수로 대화를 이어 가지 않고 과거 대화를 검토할 때 유용합니다.

```bash
$ docker agent run agent.yaml --session -1 --session-read-only
```

`--session-read-only`에는 TUI가 필요합니다. TUI가 없으면 표시할 것이 없으므로 `--exec`와 함께 사용할 수 없습니다.

## TUI에서 세션 찾아보기

`/sessions`를 입력하면 세션 브라우저가 열립니다. 과거 대화를 검색하고 필터링하며, 어떤 대화가 현재 작업 디렉터리("This workspace")에서 시작되었고 어떤 대화가 다른 곳("Other locations")에서 시작되었는지 확인하고, <kbd>Enter</kbd>로 복원할 수 있습니다. 세션을 복원하면 원래 작업 디렉터리에서 다시 열립니다. 세션 브라우저와 세션 제목의 전체 기능(별표 표시, 과거 메시지를 편집하여 분기하기 등)은 터미널 UI 문서의 [세션 관리](../tui/index.md#session-management)를 참고하세요.

### 탭

<kbd>Ctrl</kbd>+<kbd>T</kbd>는 현재 세션과 나란히 추가 에이전트 세션을 실행하는 새 탭을 엽니다. <kbd>Ctrl</kbd>+<kbd>N</kbd>/<kbd>Ctrl</kbd>+<kbd>P</kbd>는 탭 사이를 순환하고 <kbd>Ctrl</kbd>+<kbd>W</kbd>는 현재 탭을 닫습니다. 기본적으로 탭은 다음에 TUI를 시작할 때 복원되지 않습니다. 다음 실행에서 같은 탭(및 해당 세션)을 다시 열려면 사용자 구성에서 `restore_tabs: true`를 설정하세요.

```yaml
# ~/.config/cagent/config.yaml
settings:
  restore_tabs: true
```

## 세션 제목

Docker Agent는 에이전트 자체의 모델을 한 번 호출하여 첫 메시지로부터 각 세션의 짧은 제목을 자동 생성합니다. 대신 더 작고 저렴한 모델을 호출하게 하려면 모델 정의에 `title_model`을 지정하세요.

```yaml
# examples/title_model.yaml
models:
  primary:
    provider: anthropic
    model: claude-sonnet-4-5
    # Generate session titles with the cheaper Haiku model instead of Sonnet.
    title_model: fast
  fast:
    provider: anthropic
    model: claude-haiku-4-5

agents:
  root:
    model: primary
    description: An assistant that generates session titles with a cheaper model.
    instruction: You are a helpful assistant.
```

`title_model`을 생략하면 제목 생성에 에이전트 자체의 모델을 재사용합니다. TUI에서 `/title`로 제목을 설정하거나 다시 생성할 수 있습니다([세션 제목 편집](../tui/index.md#session-title-editing) 참고). 다시 생성할 때는 첫 메시지만이 아니라 지금까지 세션의 모든 사용자 메시지를 보냅니다. 세션을 전혀 시작하지 않고 명령줄에서 제목을 생성할 수도 있습니다.

```bash
$ docker agent debug title agent.yaml "How do I configure a fallback model?"
```

자세한 내용은 [`docker agent debug title`](../cli/index.md#docker-agent-debug)을 참고하세요.

## 사용량 및 비용 추적

추적되는 모든 모델 호출(기본 대화 턴과 압축 호출)은 세션의 누적 입력/출력 토큰 수와 비용을 업데이트합니다. TUI에서 `/cost`로 언제든지 확인할 수 있으며, 특정 모델의 호출을 집계하지 않으려면(예: 무료 로컬 모델) 모델별로 `track_usage: false`를 설정하여 추적을 비활성화하세요. 자동 세션 제목 생성처럼 런타임이 사용자를 대신해 수행하는 보조적인 일회성 호출은 모델을 직접 호출하며 이 합계에 포함되지 않습니다.

비용은 기본적으로 [models.dev](https://models.dev/) 가격 카탈로그를 바탕으로 계산합니다. 카탈로그에 없는 사용자 지정 엔드포인트, 비공개 배포, 협상된 기업 요금의 경우 모델의 `cost:` 블록으로 가격을 명시적으로 선언하세요.

```yaml
# examples/custom-pricing.yaml
models:
  internal-gpt:
    provider: internal-llm
    model: gpt-4o
    cost:
      input: 1.25 # USD per 1M input tokens
      output: 5.00 # USD per 1M output tokens
      cache_read: 0.125 # USD per 1M cached input tokens
      cache_write: 1.5625 # USD per 1M cache-write tokens
```

모든 값이 0인 `cost:` 표는 "가격이 지정되었으며 무료"라는 뜻입니다. 이는 `cost:`가 아예 없는 모델과 다르며, 그러한 모델은 카탈로그로 대체됩니다(카탈로그에 없는 모델에는 $0가 청구됨).

!!! note "Note"

    **비용은 절대 줄어들지 않습니다**

    세션의 누적 비용은 *추적되는* 모든 모델 호출, 즉 위에서 설명한 것과 같은 기본 대화 턴과 압축 호출이 끝날 때마다 업데이트되는 누계입니다. 대화를 압축하면(`/compact`로 수동으로 하거나 자동으로 수행. [에이전트 구성 레퍼런스](../../configuration/agents/index.md)에서 에이전트의 `session_compaction`/`compaction_threshold` 필드 참고) 모델로 다시 보내는 메시지 기록의 형태가 바뀌지만 이 누계는 절대 건드리지 않습니다. 자동 세션 제목 생성과 같은 보조적인 일회성 호출은 추적되지 않으며 이 합계에 반영되지 않습니다. `/cost`는 세션에서 추적된 호출이 지출한 모든 비용을 포함하지만, 런타임이 사용자를 대신해 수행하는 모든 모델 호출을 문자 그대로 포함하지는 않습니다.

## 워크트리에서 재개하기

`--worktree` 실행 중에 생성된 세션은 어떤 워크트리를 사용했는지 기억합니다. `--session`으로 재개하면 같은 워크트리 디렉터리와 브랜치에 자동으로 다시 연결되므로 `--worktree`를 다시 전달할 필요가 없습니다. 전체 워크트리 수명 주기는 CLI 레퍼런스의 [`--worktree`](../cli/index.md#docker-agent-run)를 참고하세요.
