<!-- 원문: https://docs.langchain.com/langsmith/coding-agent-metadata-contract | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코딩 에이전트 메타데이터 계약

코딩 에이전트가 LangSmith로 실행을 보낼 때 내보내야 하는 트레이스 메타데이터를 표준화하는 메타데이터 스키마입니다.

이 스키마는 코딩 에이전트가 LangSmith 실행에 첨부하는 메타데이터의 공식 기준이 되는 계약입니다. 모든 실행에 필요한 필드, 런타임이 제공할 수 있을 때 기대되는 필드, 특정 실행 유형에만 적용되는 필드를 정의합니다.

코딩 에이전트 통합은 이 스키마를 사용해 트레이스가 일관된 구조를 갖추고, 쿼리할 수 있고, LangSmith의 관측성 및 필터링 기능과 호환되도록 합니다.

## 지원되는 통합

다음 통합이 이 스키마를 구현합니다.

| 통합 | `ls_integration` 값 |
|---|---|
| [Claude Code](trace-claude-code.md) | `claude-code` |
| [OpenAI Codex](https://docs.langchain.com/langsmith/trace-with-codex) | `openai-codex` |
| [Deep Agents](trace-deep-agents.md) | `deepagents-code` |
| [Cursor](https://docs.langchain.com/langsmith/trace-with-cursor) | `cursor` |
| [Pi](https://docs.langchain.com/langsmith/trace-with-pi) | `pi` |
| [Opencode](https://docs.langchain.com/langsmith/trace-with-opencode) | `opencode` |
| [GitHub Copilot](https://docs.langchain.com/langsmith/trace-with-vscode-copilot) | `copilot` |

## 전역 식별 블록

모든 실행 유형은 메타데이터에 다음 식별 필드를 포함해야 합니다.

| 필드 | 설명 |
|---|---|
| `ls_agent_type` | 에이전트 안에서 실행의 유형. `"root"`, `"subagent"`, `"middleware"`, `"compaction"` 중 하나여야 합니다. |
| `ls_agent_purpose` | 에이전트의 상위 수준 목적. 예: `"coding"`. |
| `ls_integration` | 실행을 내보내는 통합의 식별자([지원되는 통합](#supported-integrations) 참고). |
| `ls_agent_runtime` | 사람이 읽을 수 있는 런타임 이름. 예: `"Claude Code 1.0.28"`. |
| `thread_id` | 대화 스레드의 안정적인 식별자. LangSmith의 Threads 보기에서 관련 실행을 그룹화하는 데 사용됩니다. |
| `ls_trace_schema_version` | 현재 `"coding-agent-v1"`. |

## 가용성 등급

이 스키마의 필드는 세 가지 가용성 등급 중 하나로 표시됩니다.

| 등급 | 의미 |
|---|---|
| **always** | 모든 실행에 있어야 합니다. |
| **where_known** | 런타임이 값을 노출할 수 있으면 항상 필요합니다. 런타임이 정보를 정말로 제공할 수 없을 때만 생략하세요. |
| **contextual** | 선택적 메타데이터. 해당하지 않으면 생략하세요. |

## 실행 유형

이 스키마는 다섯 가지 실행 유형을 구분합니다. 일부 필드는 실행 유형의 일부에만 적용됩니다.

| 실행 유형 | 설명 |
|---|---|
| `root` | 전체 에이전트 턴이나 세션을 나타내는 최상위 실행. |
| `llm` | 턴 안의 언어 모델 호출. |
| `tool` | 턴 안의 도구 호출. |
| `subagent` | 중첩되거나 위임된 에이전트 실행. |
| `interrupted` | 완료되기 전에 중단된 실행. |

## 실행 유형별 필수 필드

### 모든 실행 유형

[전역 식별 블록](#global-identity-block) 필드는 모든 실행 유형에 **항상** 필요합니다.

모든 실행 유형에 추가로 필요한 필드는 다음과 같습니다.

| 필드 | 등급 | 설명 |
|---|---|---|
| `ls_agent_version` | `where_known` | 에이전트 런타임의 버전 문자열. 예: `"1.0.28"`. |
| `ls_git_repo` | `where_known` | 저장소 이름. 예: `"langchain-ai/langsmith-sdk"`. |
| `ls_git_repo_url` | `where_known` | 저장소의 원격 URL. |
| `ls_repo_provider` | `where_known` | 저장소의 호스트. 예: `"github"`. |
| `ls_git_branch` | `where_known` | 편집 중인 저장소의 활성 Git 브랜치. |
| `ls_git_commit_hash` | `where_known` | 현재 Git 커밋의 전체 SHA. |
| `working_directory` | `where_known` | 작업 디렉터리의 절대 경로. |

Claude Code, Codex, Cursor 플러그인은 기존 필터가 계속 동작하도록 각 Git 필드를 이전 이름(`git_branch`, `git_commit_sha` 등)으로도 보냅니다. LangSmith는 Local 하니스의 Copilot 트레이스에 대해서도 같은 처리를 합니다.

### `llm` 실행

| 필드 | 등급 | 설명 |
|---|---|---|
| `ls_model_name` | `where_known` | 모델 식별자. 예: `"claude-opus-5-5"`. |
| `ls_provider` | `where_known` | 모델 제공자. 예: `"anthropic"`. |

### `tool` 실행

| 필드 | 등급 | 설명 |
|---|---|---|
| `ls_tool_name` | `always` | 호출된 도구의 이름. 예: `"bash"` 또는 `"computer"`. |

### `subagent` 실행

| 필드 | 등급 | 설명 |
|---|---|---|
| `ls_subagent_id` | `always` | 서브에이전트의 안정적인 식별자. |
| `ls_subagent_type` | `always` | 서브에이전트의 유형이나 역할. 예: `"researcher"`. |

### `interrupted` 실행

중단된 실행에는 `root` 실행과 같은 필드가 있습니다. 실행 유형 자체가 비정상 종료 상태를 알리므로 필수 필드가 추가되지 않습니다.

## 관련 문서

- [메타데이터 매개변수 레퍼런스](ls-metadata-parameters.md): LangSmith 실행에서 일반적으로 사용되는 `ls_` 접두사 필드.
- [메타데이터와 태그 추가하기](add-metadata-tags.md): LangSmith SDK를 사용해 트레이스에 메타데이터를 첨부하는 방법.
