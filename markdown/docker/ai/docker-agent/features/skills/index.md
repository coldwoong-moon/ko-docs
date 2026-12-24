<!-- 원문: https://docs.docker.com/ai/docker-agent/features/skills/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스킬

_스킬은 작업이 스킬의 설명과 일치할 때 에이전트가 필요에 따라 로드할 수 있는 전문 지침을 제공합니다._

## 스킬의 작동 방식

1. Docker Agent가 표준 디렉터리에서 `SKILL.md` 파일을 검색합니다.
2. 스킬 메타데이터(이름, 설명)가 에이전트의 시스템 프롬프트에 주입됩니다.
3. 사용자 요청이 스킬과 일치하면 에이전트가 전체 지침을 읽습니다.
4. 에이전트가 스킬의 상세 지침을 따라 작업을 완료합니다.

## 스킬 활성화하기

```yaml
agents:
  root:
    model: openai/gpt-4o
    instruction: You are a helpful assistant.
    skills: true
```

!!! tip "Tip"

    스킬은 여러 프로젝트에 적용되는 팀 고유의 워크플로(PR 리뷰, 배포, 코딩 표준)를 담아 두기에 알맞습니다.

## 스킬 필터링하기

`skills` 필드는 목록도 받으므로, 발견된 모든 스킬을 노출하는 대신 에이전트를 특정 스킬 집합으로 제한할 수 있습니다. 목록 항목은 자동으로 분류됩니다.

- `"local"` 또는 `http://` / `https://` URL → 스킬을 로드할 **소스**
- 그 밖의 문자열 → 포함할 스킬의 **이름**

이름만 지정하면 기본적으로 로컬 소스를 사용합니다.

```yaml
agents:
  # Load every discovered local skill (same as `skills: true`).
  full:
    skills: true

  # Load local skills, but only expose "commit" and "poem".
  scoped:
    skills:
      - commit
      - poem

  # Combine an explicit source with a name filter.
  remote_filtered:
    skills:
      - https://skills.example.com
      - commit

  # Disable skills entirely.
  none:
    skills: false
```

발견된 어떤 스킬과도 일치하지 않는 이름은 시작할 때 경고로 기록되지만, 그 외에는 무시됩니다.

## GitHub 스킬 소스

Git이나 외부 스킬 CLI를 설치하지 않고 공개 GitHub 저장소에서 스킬을 직접 로드합니다.

```yaml
agents:
  root:
    model: openai/gpt-4o-mini
    skills:
      - local
      - https://github.com/docker/skills
    toolsets:
      - type: filesystem
      - type: shell
```

저장소 URL은 기본 브랜치를 사용합니다. 브랜치, 태그, 커밋 SHA 또는 하위 디렉터리를 선택하려면 GitHub 트리 URL이나 쿼리 매개변수를 사용하세요.

```yaml
skills:
  - https://github.com/docker/skills/tree/main/skills
  # Alternative examples (use one source, not all of them):
  # - https://github.com/docker/skills?ref=v0.3.0
  # - https://github.com/docker/skills?ref=<full-40-character-commit-sha>
  # - https://github.com/owner/repo?ref=feature%2Fskills&path=skills
```

트리 URL은 `/tree/` 뒤의 첫 번째 세그먼트를 리비전으로, 나머지를 디렉터리로 취급합니다. 이름에 `/`가 들어 있는 브랜치나 태그에는 `?ref=...&path=...`를 사용하거나, 슬래시를 `%2F`로 URL 이스케이프하세요. 짧은 커밋 해시는 API를 통해 해석됩니다. 변경되지 않도록 고정하려면 40자 전체 SHA를 사용하세요.

디렉터리를 선택하지 않으면 `skills/**/SKILL.md`, `.agents/skills/**/SKILL.md`, 루트 `SKILL.md` 순서로 확인하며, 스킬이 들어 있는 첫 번째 레이아웃을 사용합니다. 명시적으로 지정한 디렉터리는 폴백 없이 재귀적으로 검색합니다. 지원 파일을 포함한 스킬 디렉터리 전체가 캐시됩니다.

### 인증과 캐싱

**github.com의 공개 저장소**만 지원합니다. 선택 사항인 `GITHUB_TOKEN`은 OS 환경 변수, 환경 파일, 시크릿을 포함하여 구성된 환경 제공자에서 가져옵니다. 이 토큰은 GitHub API 속도 제한을 높여 줍니다. 필수가 아니고 입력을 요청하지도 않으며, 비공개 저장소를 사용할 수 있게 하지도 않습니다. 토큰은 `api.github.com`으로만 전송되고 아카이브 호스트로는 절대 전송되지 않습니다.

기본 브랜치, 이름이 지정된 브랜치, 태그는 커밋 SHA로 해석되어 **5분** 동안 캐시됩니다. 다운로드한 스냅샷은 변경할 수 없으며 저장소, SHA, 디렉터리별로 캐시됩니다. 캐시가 준비된 상태의 로드는 네트워크 요청을 하지 않습니다. 5분이 지나면 변경될 수 있는 리비전을 다시 확인합니다. 전체 SHA 소스는 일단 캐시되면 더 이상 네트워크 요청이 필요하지 않습니다. 모든 파일은 같은 커밋에서 가져옵니다.

아카이브는 `codeload.github.com`에서 가져옵니다. 다운로드는 압축 상태 32 MiB, 압축 해제 상태 128 MiB, 선택된 파일 4,096개로 제한되며, 스킬 파일당 1 MiB, 선택된 콘텐츠 전체 32 MiB의 제한이 있습니다. 실패한 다운로드는 부분 스냅샷을 게시하지 않으며, 소스 실패는 로드 시점 경고로 표시됩니다. 만료된 변경 가능 리비전은 네트워크 오류가 발생해도 아무 알림 없이 재사용되지 않습니다.

### 신뢰와 샌드박스 동작

캐시된 GitHub 스킬은 계속 **원격**으로 취급되므로, 포함된 `` !`command` `` 표현식은 확장되지 않습니다. 원격 프런트매터의 `model`과 `toolsets` 재정의는 무시됩니다. 포크 스킬은 부모의 모델과 도구를 상속하며, `allowed-tools`로 상속된 도구를 제한할 수 있습니다. 선택된 스킬 디렉터리 안의 심볼릭 링크와 기타 일반 파일이 아닌 항목은 거부되고, Git 서브모듈은 가져오지 않습니다.

샌드박스 모드에서 GitHub 소스는 로컬 스킬로 스테이징되지 않고 VM 안에서 가져옵니다. `api.github.com`과 `codeload.github.com`에 대한 네트워크 접근을 허용하고, 선택적 토큰이 있다면 샌드박스의 환경 제공자를 통해 사용할 수 있게 하세요.

전체 구성은 [`examples/skills_github.yaml`](https://github.com/docker/docker-agent/blob/main/examples/skills_github.yaml)을 참고하세요.

## 인라인 스킬

파일과 URL에서 스킬을 로드하는 대신(또는 그와 함께) 에이전트 구성에 스킬을 직접 정의할 수 있습니다. 인라인 스킬은 `skills` 목록의 매핑 항목이며, 위의 문자열 항목과 자유롭게 섞어 쓸 수 있습니다.

```yaml
agents:
  root:
    model: openai/gpt-4o
    instruction: You are a helpful assistant.
    skills:
      - name: changelog
        description: Write a concise changelog entry from a diff or description.
        instructions: |
          Produce a single changelog entry in Keep a Changelog style.
          Pick the right category (Added, Changed, Fixed, Removed) and write
          one imperative sentence summarising the user-visible change.

      # A fork-mode inline skill runs in an isolated sub-agent.
      - name: triage
        description: Triage a bug report in an isolated context.
        context: fork
        instructions: |
          Restate the problem, list likely root causes most-probable-first,
          and propose the smallest reproduction and next concrete action.

      # Inline skills mix freely with sources and name filters.
      - local
    toolsets:
      - type: filesystem
```

인라인 스킬은 본문을 구성 자체에 담고 있으므로 `SKILL.md` 파일이 필요 없고 파일 시스템 소스도 요구하지 않습니다. 인라인 스킬은 **항상 노출됩니다**. 이름 필터는 파일 및 URL 기반 스킬에만 적용됩니다. 또한 인라인 스킬은 이름이 같은 발견된 스킬보다 **우선합니다**. 구성은 명시적인 반면, 로컬 스킬은 [검색 경로](#search-paths)에 우연히 놓여 있는 것에서 가져오기 때문입니다. 가려진 스킬은 제외되고 시작할 때 경고가 기록됩니다. 인라인 스킬은 에이전트 YAML 안에 담겨 이동하므로 키트 스테이징 없이 `--sandbox` 모드에서도 작동하며, `share push`로 에이전트와 함께 공유할 수 있습니다.

### 인라인 스킬 필드

| 필드            | 필수     | 설명                                                                       |
| --------------- | -------- | -------------------------------------------------------------------------- |
| `name`          | 예       | `read_skill` / `run_skill`과 `/<name>` 명령에서 사용하는 스킬 식별자. 공백을 포함할 수 없음 |
| `description`   | 예       | 스킬 매칭을 위해 에이전트에 표시되는 짧은 설명                             |
| `instructions`  | 예       | 스킬 본문(`SKILL.md`에서 프런트매터 아래에 들어갈 내용)                    |
| `context`       | 아니요   | 스킬을 격리된 하위 에이전트로 실행하려면 `fork`로 설정                     |
| `model`         | 아니요   | 포크 모드 스킬을 실행하는 동안 사용할 모델 재정의                          |
| `allowed_tools` | 아니요   | 포크 모드 스킬에서 하위 세션을 이름이 항목과 일치하는(glob 또는 정확히 일치) 부모 도구로 제한. [포크 스킬의 도구 범위 지정하기](#scoping-a-fork-skills-tools)를 참고하세요. |
| `toolsets`      | 아니요   | 포크 모드 스킬에서 상속된 도구에 더해 하위 세션에 노출할 최상위 [`toolsets`](../../configuration/overview/index.md#reusable-toolsets-toolsets)의 이름. |

!!! note "Note"

    **인라인 스킬과 파일 기반 스킬 비교**

    인라인 스킬은 SKILL.md 형식 중 YAML에 담을 수 있는 부분을 지원합니다. 지원 파일을 번들로 포함할 수 없으므로(`read_skill_file` 없음), 번들 리소스가 필요한 스킬에는 대신 `SKILL.md` 디렉터리를 사용하세요. [포함된 명령](#embedded-commands)은 지원합니다.

## SKILL.md 형식

```yaml
---
name: create-dockerfile
description: Create optimized Dockerfiles for applications
license: Apache-2.0
metadata:
  author: my-org
  version: "1.0"
---

# Creating Dockerfiles

When asked to create a Dockerfile:

1. Analyze the application type and language
2. Use multi-stage builds for compiled languages
3. Minimize image size by using slim base images
4. Follow security best practices (non-root user, etc.)
```

### 프런트매터 필드

| 필드             | 필수     | 설명                                                                        |
| ---------------- | -------- | --------------------------------------------------------------------------- |
| `name`           | 예       | 고유한 스킬 식별자                                                          |
| `description`    | 예       | 스킬 매칭을 위해 에이전트에 표시되는 짧은 설명                              |
| `context`        | 아니요   | 스킬을 격리된 하위 에이전트로 실행하려면 `fork`로 설정(아래 참고)           |
| `model`          | 아니요   | 스킬을 하위 에이전트로 실행하는 동안 사용할 모델 재정의(포크 전용)          |
| `allowed-tools`  | 아니요   | 포크 모드 스킬에서 하위 세션을 이름이 항목과 일치하는 부모 도구로 제한(YAML 목록 또는 쉼표로 구분된 문자열). [포크 스킬의 도구 범위 지정하기](#scoping-a-fork-skills-tools)를 참고하세요. |
| `toolsets`       | 아니요   | 포크 모드 스킬에서 하위 세션에 노출할 최상위 [`toolsets`](../../configuration/overview/index.md#reusable-toolsets-toolsets)의 이름(YAML 목록 또는 쉼표로 구분된 문자열). |
| `license`        | 아니요   | 라이선스 식별자(예: `Apache-2.0`)                                           |
| `compatibility`  | 아니요   | 자유 형식의 호환성 참고 사항                                                |
| `metadata`       | 아니요   | 임의의 키-값 쌍(예: `author`, `version`)                                    |

### 포함된 명령

로컬 스킬은 `SKILL.md` 파일에서 로드했든 에이전트 구성에 [인라인으로 정의](#inline-skills)했든 `` !`command` `` 구문으로 명령의 출력을 본문에 주입할 수 있습니다.

```markdown
Current branch: !`git branch --show-current`
```

이 명령은 사용자의 컴퓨터에서 실행됩니다. 따라서 에이전트가 `read_skill`이나 `run_skill`을 통해 로드한 명령은 `shell` 도구 호출로 내보내지며, 실행되기 전에 분류, 권한 규칙, 안전 모드로 이루어진 일반 승인 정책을 거칩니다. 실제로는 정책이 이미 명령을 허용하지 않는 한(`allow` 규칙, 자율 모드, 또는 균형 모드에서의 읽기 전용 명령) 확인 프롬프트가 표시된다는 뜻입니다. 명령을 거부하면 그 자리에 오류 메모가 남고, 스킬의 나머지 부분은 그대로 로드됩니다.

본문을 네트워크를 통해 제3자로부터 가져오는 원격 스킬에서는 확장을 완전히 건너뜁니다. 스킬을 `/<name>`으로 직접 호출할 때도 건너뜁니다. 입력 해석에는 승인 프롬프트를 담당할 부모 도구 호출이 없으므로, 명령은 알림 없이 실행되는 대신 건너뛴 것으로 보고됩니다.

!!! warning "Warning"

    인라인 스킬의 명령은 에이전트 구성 자체에서 나오므로, 직접 작성하지 않은 에이전트 YAML(예: `docker-agent run myorg/agent:tag`로 레지스트리에서 가져온 것)에도 이러한 명령이 들어 있을 수 있습니다. 그 구성은 에이전트의 지침, 도구 세트, `permissions` 규칙도 결정하므로, 제3자의 에이전트 구성은 신뢰할 수 없는 다른 코드와 똑같이 취급하고 실행하기 전에 읽어 보세요.

## 지원 파일

스킬은 참고 자료, 스크립트, 기타 리소스를 자체 디렉터리에 번들로 포함할 수 있습니다. `read_skill_file` 도구는 해당 스킬 디렉터리를 기준으로 한 상대 경로를 사용하여 필요할 때 이를 읽습니다. 절대 경로와 `..`가 포함된 경로는 거부됩니다. 스킬 디렉터리 안의 파일이나 디렉터리를 가리키는 상대 심볼릭 링크는 허용됩니다. 디렉터리를 벗어나는 심볼릭 링크와 모든 절대 심볼릭 링크(내부 대상을 가리키는 것도 포함)는 거부됩니다. 이 경계는 지원 파일 읽기에 적용되며, 임의의 파일 시스템 도구나 명령에는 적용되지 않습니다.

## 스킬을 하위 에이전트로 실행하기

기본적으로 에이전트가 스킬을 호출하면 지침을 자신의 대화에 인라인으로 읽어 들입니다. 복잡한 여러 단계의 스킬에서는 에이전트의 컨텍스트 윈도를 크게 소모하고 중간 도구 호출로 부모 대화를 어지럽힐 수 있습니다.

SKILL.md 프런트매터에 `context: fork`를 추가하면 에이전트가 스킬을 대신 **격리된 하위 에이전트**에서 실행합니다.

```yaml
---
name: bump-go-dependencies
description: Update Go module dependencies one by one
context: fork
---

# Bump Dependencies

1. List outdated deps
2. Update each one, run tests, commit or revert
3. Produce a summary table
```

에이전트가 `context: fork` 스킬과 일치하는 작업을 만나면 `read_skill` 대신 `run_skill` 도구를 사용합니다. 이 도구는 다음과 같이 작동합니다.

- **자식 세션 생성**: 스킬 콘텐츠를 시스템 프롬프트로, 호출자의 작업을 사용자 메시지로 사용합니다.
- **컨텍스트 윈도 격리**: 하위 에이전트가 자체 대화 기록을 가지므로 긴 도구 호출 연쇄가 부모의 토큰 예산을 잠식하지 않습니다.
- **결과 접기**: 하위 에이전트의 최종 답변만 도구 결과로 부모에게 반환됩니다.
- **부모의 모델과 도구 상속**: 하위 에이전트는 부모 에이전트가 사용할 수 있는 모든 도구를 사용할 수 있습니다(`allowed_tools` / `toolsets`로 범위를 지정하세요. [포크 스킬의 도구 범위 지정하기](#scoping-a-fork-skills-tools) 참고).

!!! tip "Tip"

    **context: fork를 사용할 때**

    단계가 많거나, 도구를 많이 사용하거나, 주 대화를 어지럽히지 않아야 하는 스킬에는 `context: fork`를 사용하세요. 의존성 버전 올리기, 대규모 리팩터링, 코드 생성 파이프라인이 그 예입니다.

### 포크 스킬의 모델 재정의하기

포크 스킬은 프런트매터에 `model` 필드를 선언하여 하위 세션이 지속되는 동안 부모 에이전트와 다른 모델을 사용할 수 있습니다. 더 빠르거나, 더 저렴하거나, 더 전문화된 모델이 스킬을 가장 잘 처리할 때 유용합니다. 예를 들어 리팩터링에는 강력한 추론 모델을, 일상적인 관리 작업에는 빠른 모델을 쓸 수 있습니다. 재정의는 스킬이 실행되는 동안에만 적용되며 부모 에이전트는 자신의 모델을 유지합니다.

`model` 값에는 에이전트 구성의 이름이 지정된 모델이나 인라인 `provider/model` 참조를 사용할 수 있습니다(에이전트 구성의 다른 부분과 같은 쉼표로 구분된 합금(alloy) 구문도 사용 가능).

```yaml
---
name: bump-go-dependencies
description: Update Go module dependencies one by one
context: fork
model: openai/gpt-4o-mini
---

# Bump Dependencies

1. ...
```

모델 참조를 해석할 수 없으면(알 수 없는 이름, 누락된 자격 증명, 모델 전환이 구성되지 않은 런타임 등) 스킬은 에이전트의 현재 활성 모델(구성된 기본값 또는 사용자가 이전에 모델 선택기로 설정한 재정의)로 폴백하고 경고가 기록됩니다.

스킬이 완료되면 에이전트의 이전 모델이 복원됩니다. 단, 그 사이에 다른 주체가 모델을 변경하지 않은 경우에만 그렇습니다. 포크 스킬이 실행되는 동안 사용자가 TUI 모델 선택기로 모델을 전환하면 그 선택이 유지됩니다(지연된 복원은 아무 작업도 하지 않게 됨).

### 포크 스킬의 도구 범위 지정하기

기본적으로 포크 스킬은 부모 에이전트의 도구 세트 전체를 상속합니다. 두 가지 선택적 필드로 하위 세션이 사용할 수 있는 항목의 범위를 지정할 수 있습니다. 둘 다 **포크 모드 스킬에만** 적용되며, 스킬이 인라인이든 `SKILL.md` 파일에서 로드되었든 똑같이 작동합니다.

`allowed_tools`(프런트매터: `allowed-tools`)는 상속된 도구에 대한 **허용 목록**입니다. 이름이 항목과 일치하는 도구만 유지되고 나머지는 모두 하위 세션에서 숨겨집니다. 항목은 glob 패턴(예: `read_*`)을 지원하며, 그 외에는 정확히 일치해야 합니다. 이는 Claude Code와 호환되는 `allowed-tools` 필드이며, 이제 단순히 기록되는 데 그치지 않고 포크 스킬에 강제됩니다.

`toolsets`는 재사용 가능한 [최상위 도구 세트](../../configuration/overview/index.md#reusable-toolsets-toolsets)를 이름으로 참조합니다. 참조된 도구 세트는 상속된 도구에 **더해** 하위 세션에 노출되며, `allowed_tools` 필터를 우회합니다(스킬이 명시적으로 요청했기 때문입니다).

```yaml
toolsets:
  web:
    type: fetch

agents:
  root:
    model: openai/gpt-4o
    instruction: You are a helpful assistant.
    toolsets:
      - type: filesystem
      - type: shell
    skills:
      # Inherits the parent tools but is restricted to read-only filesystem
      # access while it runs — shell and write tools are hidden.
      - name: audit
        description: Review the repository layout without modifying anything.
        context: fork
        allowed_tools:
          - read_file
          - list_directory
          - directory_tree
        instructions: Inspect the repository structure and summarise it.

      # Brings in the top-level `web` toolset on top of the parent's tools.
      - name: research
        description: Research a topic using web fetches in an isolated context.
        context: fork
        toolsets:
          - web
        instructions: Research the requested topic and summarise with links.
```

`SKILL.md` 파일에서 이에 해당하는 구성은 프런트매터 목록을 사용합니다.

```yaml
---
name: research
description: Research a topic using web fetches
context: fork
allowed-tools:
  - fetch
toolsets:
  - web
---
```

!!! note "Note"

    **포크 전용**

    포크가 아닌 스킬에 설정하면 두 필드 모두 구성 유효성 검사에서 거부되며, 최상위 도구 세트로 해석되지 않는 `toolsets` 항목은 로드 시점 오류입니다.

## 검색 경로

스킬은 다음 위치에서 발견됩니다(뒤의 항목이 앞의 항목을 재정의함).

### 전역

| 경로                | 검색 유형                               |
| ------------------- | --------------------------------------- |
| `~/.codex/skills/`  | 재귀적(모든 하위 디렉터리 검색)         |
| `~/.claude/skills/` | 평면적(직속 하위 항목만)                |
| `~/.agents/skills/` | 재귀적(모든 하위 디렉터리 검색)         |

### 프로젝트(git 루트부터 현재 디렉터리까지)

| 경로              | 검색 유형                                  |
| ----------------- | ------------------------------------------ |
| `.claude/skills/` | 평면적(cwd만)                              |
| `.github/skills/` | 평면적(git 루트부터 cwd까지 각 디렉터리)   |
| `.agents/skills/` | 평면적(git 루트부터 cwd까지 각 디렉터리)   |

## 스킬 호출하기

스킬은 여러 방법으로 호출할 수 있습니다.

- **자동:** 에이전트가 요청이 스킬의 설명과 일치하는지 감지하여 자동으로 로드합니다.
- **명시적:** 프롬프트에서 스킬 이름을 언급합니다: "create-dockerfile 스킬을 사용해서..."
- **슬래시 명령:** `/{skill-name}`을 사용하여 스킬을 직접 호출합니다.

```bash
# In the TUI, invoke skill directly:
/create-dockerfile

# Or mention it in your message:
"Create a dockerfile for my Python app (use the create-dockerfile skill)"
```

## 우선순위

여러 스킬의 이름이 같으면 다음과 같이 처리됩니다.

1. 전역 스킬이 먼저 로드됩니다.
2. 그다음 프로젝트 스킬이 git 루트에서 현재 디렉터리 방향으로 로드됩니다.
3. 현재 디렉터리에 가까운 스킬이 더 멀리 있는 스킬을 재정의합니다.
4. 같은 디렉터리 수준에서는 `.agents/skills/`가 `.github/skills/`를 재정의합니다.
5. [인라인 스킬](#inline-skills)은 이름이 같은 발견된 스킬을 모두 재정의합니다.

## 샌드박스 모드의 스킬

[`--sandbox`](../../configuration/sandbox/index.md)로 에이전트를 실행하면 샌드박스 VM은 호스트의 스킬 디렉터리에 접근할 수 없는 자체 파일 시스템을 갖습니다. Docker Agent는 [자동 키트](../../configuration/sandbox/index.md#auto-kit)를 통해 이를 투명하게 처리합니다. 발견된 모든 로컬 스킬은 호스트에서 에이전트별 키트로 스테이징되고, 최선 노력 방식의 시크릿 삭제([자동 키트](../../configuration/sandbox/index.md#secret-redaction) 문서 참고)를 거친 다음, 샌드박스에 읽기 전용으로 바인드 마운트됩니다. 따라서 에이전트는 VM 안에서도 호스트에서와 같은 스킬을 봅니다. 별도의 구성은 필요하지 않습니다. 호스트 스킬 없이 샌드박스를 실행하려는 경우에만 `--no-kit`을 사용하세요.

## 스킬 만들기

```bash
# Create the skill directory
$ mkdir -p ~/.agents/skills/create-dockerfile

# Write the SKILL.md file
$ cat > ~/.agents/skills/create-dockerfile/SKILL.md << 'EOF'
---
name: create-dockerfile
description: Create optimized Dockerfiles for applications
---

# Creating Dockerfiles

When asked to create a Dockerfile:

1. Analyze the application type and language
2. Use multi-stage builds for compiled languages
3. Use slim base images to minimize size
4. Run as non-root user for security
EOF
```

스킬은 스킬이 활성화된 모든 에이전트에서 자동으로 사용할 수 있습니다(`skills: true` 또는 해당 이름을 대상으로 하는 목록. [스킬 필터링하기](#filtering-skills) 참고).

!!! note "Note"

    **함께 보기**

    스킬은 [에이전트 구성](../../configuration/agents/index.md)에서 `skills` 속성(불리언 또는 목록)으로 활성화합니다. 도구 기반 기능은 [도구](../../concepts/tools/index.md)를 참고하세요.

    예제 구성: [`examples/skills_inline.yaml`](https://github.com/docker/docker-agent/blob/main/examples/skills_inline.yaml)(인라인 스킬 정의), [`examples/skills_fork_toolsets.yaml`](https://github.com/docker/docker-agent/blob/main/examples/skills_fork_toolsets.yaml)(포크 스킬의 도구 범위 지정), [`examples/skills_filter.yaml`](https://github.com/docker/docker-agent/blob/main/examples/skills_filter.yaml)(로드할 스킬 필터링).

### 스킬 콘텐츠 검사하기

포크된 스킬, 슬래시 명령, 지원 파일 읽기를 포함하여, 명령 확장이나 전달 전에 안전하지 않은 스킬 텍스트를 거부하려면 [`skill_content_guard`](../../configuration/hooks/index.md#skill-content-guard)를 구성하세요. 모델 심사자는 내장된 `guard_decision` 스키마를 사용하며, 실패하면 모든 안전 모드에서 로드를 거부합니다. 이 기능은 스킬 로더의 읽기를 검사할 뿐 임의의 파일 시스템 접근이나 스킬 메타데이터는 검사하지 않으며, 도구 권한이나 샌드박싱을 대체하지 않습니다.

포크된 스킬 안의 핸드오프는 해당 포크 안에 머뭅니다. 명시적인 `handoff`와 구성된 `force_handoff`는 부모 대화의 활성 에이전트를 변경하지 않고 다른 에이전트를 선택할 수 있습니다. 백그라운드 세션은 계속 고정되어 있으며 명시적인 핸드오프를 거부합니다.
