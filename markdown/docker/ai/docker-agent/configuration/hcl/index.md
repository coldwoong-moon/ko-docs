<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/hcl/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# HCL 구성

*YAML 대신 HCL로 Docker Agent 구성을 작성합니다. 같은 Docker Agent 스키마와 유효성 검사 규칙에 매핑됩니다.*

`docker-agent`는 `.yaml` 또는 `.yml` 파일을 지원하는 모든 곳에서 `.hcl` 구성 파일을 지원합니다. 레이블이 지정된 블록, 적은 문장 부호, 긴 프롬프트를 위한 heredoc을 선호한다면 HCL이 유용합니다.

!!! tip "Tip"

    **같은 구성 모델, 다른 구문**

    YAML과 HCL은 같은 Docker Agent 구성 모델을 나타내는 두 가지 구문일 뿐입니다. Docker Agent는 내부적으로 HCL을 동등한 YAML 구조로 변환한 다음 일반적인 스키마 유효성 검사 및 로드 파이프라인을 실행합니다.

## 최소 예제

```hcl
#!/usr/bin/env docker agent run

agent "root" {
  model       = "openai/gpt-5"
  description = "A helpful assistant"
  instruction = <<-EOT
  You are a helpful assistant.
  EOT

  toolset "think" {}
}
```

YAML 구성과 똑같이 실행합니다.

```bash
$ docker agent run agent.hcl
$ docker agent run --exec agent.hcl "Summarize this repository"
$ docker agent serve api ./agents/   # directories may mix .yaml, .yml, and .hcl files
```

!!! tip "Tip"

    **함께 보기**

    HCL은 구문을 바꿀 뿐 필드의 의미는 바꾸지 않습니다. 각 필드의 기능은 [에이전트 구성](../agents/index.md), [모델 구성](../models/index.md), [도구 구성](../tools/index.md)을 참고하세요.

## YAML과 HCL 비교

다음 두 구성은 동등합니다.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5

agents:
  root:
    model: claude
    description: Coding assistant
    instruction: You help with software development.
    toolsets:
      - type: filesystem
      - type: shell
```

```hcl
model "claude" {
  provider = "anthropic"
  model    = "claude-sonnet-4-5"
}

agent "root" {
  model       = "claude"
  description = "Coding assistant"
  instruction = "You help with software development."

  toolset "filesystem" {}
  toolset "shell" {}
}
```

## 핵심 규칙

HCL은 몇 가지 간단한 매핑 규칙을 따릅니다.

| HCL 구문 | YAML 형태 |
| --- | --- |
| `agent "root" { ... }` | `agents.root` |
| `model "claude" { ... }` | `models.claude` |
| `provider "team" { ... }` | `providers.team` |
| `mcp "github" { ... }` | `mcps.github` |
| `rag "docs" { ... }` | `rag.docs` |
| 에이전트 안의 `command "fix" { ... }` | `commands.fix` |
| `toolset "shell" {}` | `type: shell`을 가진 `toolsets`의 목록 항목 |
| `metadata { ... }`, `permissions { ... }` | 같은 최상위 이름을 가진 단일 블록 |

### 최상위 키 맵은 레이블이 지정된 블록이 됨

YAML에서는 여러 섹션이 이름을 키로 하는 맵입니다. HCL에서는 이러한 섹션이 레이블이 지정된 블록이 됩니다.

```hcl
model "claude" {
  provider = "anthropic"
  model    = "claude-sonnet-4-5"
}

agent "root" {
  model       = "claude"
  description = "Primary assistant"
  instruction = "You are helpful."
}
```

지원되는 최상위 레이블 지정 블록은 다음과 같습니다.

- `agent`
- `model`
- `provider`
- `mcp`
- `rag`
- `command`
- `toolsets`
- `budgets`
- `flavors`

지원되는 최상위 단일 블록은 다음과 같습니다.

- `metadata`
- `permissions`
- `runtime`
- `budget`

### 도구 세트는 블록 레이블을 `type`으로 사용

HCL에서는 `type: ...`으로 목록 항목을 작성하는 대신 레이블이 도구 타입이 되는 `toolset` 블록을 사용합니다.

```hcl
agent "root" {
  model       = "openai/gpt-5"
  description = "Dev assistant"
  instruction = "You can inspect and modify code."

  toolset "filesystem" {}

  toolset "mcp" {
    ref = "docker:github-official"
  }
}
```

### 명령도 레이블이 지정된 블록을 사용

각 명령이 자체 블록을 가지므로 에이전트 명령은 HCL로 작성하는 편이 더 깔끔한 경우가 많습니다.

```hcl
agent "root" {
  model       = "openai/gpt-5"
  description = "Build helper"
  instruction = "You help with builds."

  command "fix-lint" {
    description = "Fix lint issues"
    instruction = "Run the linter, then fix any problems."
  }
}
```

## 문자열과 heredoc

짧은 값에는 따옴표로 묶은 문자열을, 긴 프롬프트, 환영 메시지, 포함된 JSON에는 heredoc을 사용합니다.

```hcl
agent "root" {
  model       = "openai/gpt-5"
  description = "Friendly assistant"

  instruction = <<-EOT
  You are a helpful assistant.

  Keep answers concise and practical.
  EOT
}
```

### 리터럴 `${...}` 이스케이프하기

HCL은 문자열과 heredoc 안의 `${...}`를 템플릿 보간으로 취급합니다. 프롬프트에 리터럴 텍스트 `${...}`가 필요하면 `$${...}`로 이스케이프하세요.

이는 Docker Agent 템플릿 스니펫을 의도적으로 보여 주는 명령 프롬프트에서 중요합니다.

```hcl
command "fix-lint" {
  instruction = <<-EOT
  Run the linter and inspect the result:

  $${shell({cmd: "task lint"})}
  EOT
}
```

모델은 리터럴 텍스트 `${shell({cmd: "task lint"})}`를 받습니다.

## `file()`로 파일 로드하기

`file()` 함수는 UTF-8 텍스트 파일을 읽어 내용을 문자열로 반환합니다. 상대 경로는 HCL 구성 파일의 디렉터리를 기준으로 확인되며, 읽기는 해당 디렉터리로 제한됩니다.

이렇게 하면 긴 프롬프트를 구성 밖에 둘 수 있습니다.

```hcl
agent "root" {
  model       = "openai/gpt-5"
  description = "Coding assistant"
  instruction = file("prompts/coding.md")
}
```

인수가 하나이면 파일 내용이 작성된 그대로 반환됩니다. 파일 안의 모든 `${...}`는 리터럴로 유지되므로 `${shell({cmd: "..."})}` 같은 런타임 스니펫이 변경 없이 그대로 전달됩니다.

### 파일을 템플릿으로 렌더링하기

두 번째 인수로 객체를 전달하면 파일을 HCL 템플릿으로 렌더링합니다. 각 키는 파일 안에서 사용할 수 있는 변수가 됩니다.

```hcl
agent "reviewer" {
  model       = "openai/gpt-5"
  description = "Go reviewer"
  instruction = file("prompts/reviewer.md", {
    language   = "Go"
    strictness = "high"
  })
}

agent "py_reviewer" {
  model       = "openai/gpt-5"
  description = "Python reviewer"
  instruction = file("prompts/reviewer.md", {
    language   = "Python"
    strictness = "relaxed"
  })
}
```

`prompts/reviewer.md`의 내용은 다음과 같습니다.

```markdown
You review ${language} code with ${strictness} strictness.
```

템플릿은 `%{ for }` 및 `%{ if }` 지시문을 포함한 전체 HCL 템플릿 구문을 지원합니다.

```markdown
Rules:
%{ for rule in rules ~}
- ${rule}
%{ endfor ~}
```

두 가지를 유의하세요.

- 객체에 없는 변수를 참조하면 오류가 발생합니다.
- 템플릿 안에서는 어떤 함수도 사용할 수 없으므로 템플릿이 `file()`을 다시 호출할 수 없습니다. 템플릿으로 렌더링되는 파일에 리터럴 `${...}`가 필요하면 파일 안에서 `$${...}`로 이스케이프하세요.

## 반복된 블록은 목록이 됨

일부 YAML 섹션은 목록입니다. HCL에서는 이러한 섹션을 반복된 블록으로 작성합니다.

예를 들어 모델 라우팅 규칙은 반복된 `routing { ... }` 블록이 됩니다.

```hcl
model "smart_router" {
  provider = "openai"
  model    = "gpt-5"

  routing {
    model    = "anthropic/claude-sonnet-4-5"
    examples = [
      "Write a detailed technical document",
      "Review this code for security issues",
    ]
  }

  routing {
    model    = "openai/gpt-5"
    examples = [
      "Generate some creative ideas",
      "Help me brainstorm",
    ]
  }
}
```

RAG `strategy` 블록과 훅 이벤트 항목 같은 다른 목록 형태의 섹션에도 같은 개념이 적용됩니다.

## Terraform과의 중요한 차이점

Docker Agent는 HCL을 Terraform이 아니라 구성 구문으로 사용합니다.

- 모듈, `locals`, `variable` 블록이 없습니다.
- 표현식에서 사용할 수 있는 함수는 [`file()`](#loading-files-with-file)뿐입니다. Terraform의 함수 라이브러리(변수 객체를 사용하는 `file()`이 대체하는 `templatefile()` 포함)는 사용할 수 없습니다.
- 문자열, 숫자, 불리언, 목록, 객체, 중첩 블록 같은 일반적인 리터럴 값을 우선 사용하세요.
- 변환 후 결과는 동등한 YAML 구성과 똑같이 유효성 검사를 받습니다.

Terraform을 이미 알고 있다면 Docker Agent HCL을 기존 구성 스키마 위에 얹은 얇은 블록 기반 구문이라고 생각하면 됩니다.

## 예제

저장소에 있는 다음 실제 구성을 참고하세요.

- [`examples/pirate.hcl`](https://github.com/docker/docker-agent/blob/main/examples/pirate.hcl)
- [`examples/gopher.hcl`](https://github.com/docker/docker-agent/blob/main/examples/gopher.hcl)
- [`examples/instructions_from_file.hcl`](https://github.com/docker/docker-agent/blob/main/examples/instructions_from_file.hcl)
