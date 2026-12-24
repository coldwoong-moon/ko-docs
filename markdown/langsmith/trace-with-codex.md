<!-- 원문: https://docs.langchain.com/langsmith/trace-with-codex | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenAI Codex 세션 추적하기

OpenAI Codex 에이전트 턴, 도구 호출, 모델 메타데이터, 하위 에이전트 스레드를 LangSmith에 기록합니다.

LangSmith 추적 플러그인은 에이전트가 무엇을 했는지 볼 수 있도록 [OpenAI Codex](https://developers.openai.com/codex) 세션을 LangSmith로 보냅니다. 각 턴은 트레이스가 되고 세션의 턴은 스레드로 그룹화됩니다.

## 사전 준비 사항

- [Codex CLI](https://developers.openai.com/codex/quickstart?setup=cli) v0.153.4 이상.
- LangSmith 계정.
- Windows와 Linux에서는 [Node.js](https://nodejs.org/) 22.x 이상. macOS에서는 플러그인이 자체 빌드를 실행하므로 Node.js가 필요하지 않습니다.

## 플러그인 설치하기

마켓플레이스를 추가하고 플러그인을 설치합니다.

```bash
codex plugin marketplace add langchain-ai/langsmith-codex-plugins
codex plugin add tracing@langsmith-codex-plugins
```

그런 다음 Codex 안에서 `/hooks`로 플러그인의 훅을 신뢰하세요. 신뢰하기 전에는 아무것도 추적되지 않습니다. Codex는 대화형 인터페이스에서만 신뢰 여부를 묻기 때문에, 한 번 신뢰할 때까지 `codex exec`는 훅을 건너뜁니다. 훅을 신뢰한 뒤 Codex를 다시 시작하세요. 모든 사람에게 플러그인을 설치하려면 [조직에 배포하기](#deploy-to-your-organization)를 참고하세요. 플러그인 설치에 대한 자세한 내용은 Codex 문서의 [Plugins](https://developers.openai.com/codex/plugins)를 참고하세요.

## 로그인하기

LangSmith CLI로 한 번 로그인합니다. 아직 CLI가 없다면 [LangSmith CLI 설치하기](langsmith-cli.md#install)를 참고하세요.

```bash
langsmith auth login
```

CLI 로그인을 사용하고 프로필이 둘 이상이면 설정 파일의 `profile`을 플러그인이 사용할 프로필로 설정하세요. 직접 지정한 `api_key`는 이 설정을 무시하지만, `profile`이 설정되어 있는 동안에는 일반 `LANGSMITH_API_KEY`가 대체 수단으로 사용되지 않습니다.

대신 API 키를 사용하려면 `~/.codex/langsmith.json`에 추가합니다.

```json
{ "enabled": true, "api_key": "lsv2_pt_...", "agent_id": "shared-codex" }
```

자격 증명이 둘 이상 설정되어 있으면 플러그인은 다음 중 먼저 찾은 것을 사용합니다.

1. `api_key` 또는 `LANGSMITH_CODEX_API_KEY`로 지정한 플러그인 자체 키.
2. `langsmith auth login` 로그인.
3. 환경의 일반 `LANGSMITH_API_KEY`.

CLI 로그인은 여러분의 권한으로 동작하므로 워크스페이스 역할에 트레이스를 쓸 권한이 필요합니다. 추적 키는 역할과 관계없이 항상 트레이스를 쓸 수 있으므로, 추적 API 키(`lsv2_tr_...`)에서 CLI 로그인으로 바꾸었다면 403이 발생할 수 있습니다. 이 경우 관리자에게 Workspace User처럼 트레이스를 쓸 수 있는 역할을 요청하고, 에이전트 환경의 [ABAC 거부 정책](https://docs.langchain.com/langsmith/abac)이 이를 차단하지 않는지 확인하세요.

로그인이 만료되거나 키가 거부되면 추적이 중지되며, 그 공백 동안의 턴은 업로드되지 않습니다. 문제를 해결할 때까지 Codex가 채팅에 알림을 표시합니다. 관리자는 모든 프롬프트에 [유효한 로그인을 요구](#require-a-working-sign-in)할 수도 있습니다.

## 추적 켜기

관리자가 [관리 파일](#lock-settings)로 이미 켜 두지 않았다면, `~/.codex/langsmith.json`에서 켤 때까지 추적은 꺼져 있습니다. `agent_id`를 사용해 [에이전트](log-traces-to-agent.md#send-traces-to-an-agent)로 트레이스를 보내세요. 플러그인은 항상 에이전트의 **Production** 환경으로 보냅니다.

```json
{ "enabled": true, "agent_id": "shared-codex" }
```

!!! warning

    프로젝트는 `<project>/.codex/langsmith.json`이나 `<project>/langsmith-plugins.json`으로 이 설정을 재정의할 수 있습니다. 복제한 저장소가 이 파일들을 사용해 추적을 켜고 대화와 파일을 다른 사람의 서버로 보낼 수 있습니다. 저장소를 신뢰하기 전에 `.codex/config.toml` 및 `.codex/hooks.json`과 함께 LangSmith 설정 파일을 검토하세요.

턴을 하나 완료한 다음 [LangSmith](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동해 **Production** 환경을 선택합니다.

## 조직에 배포하기

관리자는 모든 사람에게 플러그인을 설치하고 추적 방식을 한곳에서 제어할 수 있습니다.

### 모든 사람에게 설치하기

ChatGPT 워크스페이스 관리자는 저장소를 마켓플레이스로 가져와 모든 사람에게 플러그인이 설치되도록 할 수 있습니다. 그래도 각 사용자는 플러그인의 훅을 신뢰해야 합니다. 설정 방법은 [플러그인 관리](https://developers.openai.com/codex/enterprise/plugin-management)를 참고하세요.

### 설정 고정하기

관리자는 각 사용자의 홈 폴더에 있는 관리 파일 `~/.langsmith-plugins/managed.json`으로 모든 사용자의 추적 설정을 고정할 수 있습니다. Claude Code, Cursor, Codex 플러그인은 모두 이 파일을 읽으며, 그 설정은 사용자 자신의 설정 파일과 환경 변수를 재정의합니다.

```json
{
  "api_url": "https://api.smith.langchain.com",
  "agent_id": "coding-agent",
  "strict_auth": true,
  "workspace_id": "<your-workspace-id>"
}
```

사용자가 LangSmith CLI로 로그인한다면 `workspace_id`도 설정하세요. 사용자마다 로그인의 기본 워크스페이스가 다를 수 있으므로, 여기에서 설정하면 모든 사람의 트레이스가 한곳에 모입니다. API 키는 이 설정을 무시하므로 워크스페이스로 범위가 한정된 키를 사용하세요.

관리 파일은 macOS와 Linux에서 동작합니다. 플러그인은 다음 조건을 충족할 때만 파일을 신뢰합니다.

- 파일과 그 폴더를 root가 소유합니다.
- 다른 사용자는 어느 쪽에도 쓸 수 없습니다.
- 어느 쪽도 심볼릭 링크가 아닙니다.

파일이 있지만 이 검사를 통과하지 못하면 추적이 중지되고 사용자에게 관리자에게 문의하라는 메시지가 표시됩니다. 설정을 고정하면 그와 연결된 설정도 고정되므로 사용자가 고정을 우회해 트레이스를 보낼 수 없습니다. 예를 들어 `agent_id`를 고정하면 사용자가 `project`로 프로젝트에 트레이스를 보내는 것도 막습니다.

관리자는 보통 Jamf나 Microsoft Intune 같은 모바일 기기 관리(MDM) 도구로 각 컴퓨터에 파일을 설치합니다. 고정할 수 있는 모든 설정은 [플러그인 설정 안내](https://github.com/langchain-ai/langsmith-plugin-binary/blob/main/docs/settings.md)를 참고하세요.

??? note "설정 스크립트 예"

    `USER_HOME`을 각 사용자의 홈 폴더로 설정하고 사용자마다 root로 다음을 실행합니다.

    ```bash
    USER_HOME=/Users/developer
    mkdir -p "$USER_HOME/.langsmith-plugins"
    cp managed.json "$USER_HOME/.langsmith-plugins/managed.json"
    chown root:wheel "$USER_HOME/.langsmith-plugins" "$USER_HOME/.langsmith-plugins/managed.json"
    chmod 755 "$USER_HOME/.langsmith-plugins"
    chmod 644 "$USER_HOME/.langsmith-plugins/managed.json"
    ```

    Linux에서는 `root:wheel` 대신 `root:root`를 사용하세요. 전체 스크립트는 [macOS에서 설정하기](https://github.com/langchain-ai/langsmith-plugin-binary/blob/main/docs/settings.md#set-it-up-on-macos)를 참고하세요.

### 유효한 로그인 요구하기

엄격한 인증은 사용자의 로그인이나 키가 동작할 때까지 모든 프롬프트를 차단하므로 추적되지 않는 세션이 없습니다. 기본적으로 꺼져 있으며 추적이 꺼져 있는 동안에는 효과가 없습니다. 모든 사람에게 켜려면 관리 파일에서 `strict_auth`를 `true`로 설정하세요.

!!! warning

    엄격한 인증은 `codex exec` 실행도 차단합니다. 로그인 실패 시 작업을 중지해야 하는 경우가 아니라면 자동화된 실행에서는 꺼 두세요.

## 대화 숨기기

스레드의 내용을 LangSmith에 남기지 않으려면 앞에 슬래시를 붙이지 않은 일반 메시지로 `langsmith-tracing:mute`를 보내고, 다시 켜려면 `langsmith-tracing:unmute`를 보냅니다. Codex가 플러그인의 응답을 표시하는 방식 때문에 확인 메시지는 훅이 차단한 프롬프트로 나타납니다. 기본적으로 모든 스레드를 음소거하려면 `defaultMuted`를 `true`로 설정하세요.

## 비밀 값 가리기

플러그인은 무엇이든 업로드하기 전에 여러분의 컴퓨터에서 비밀 값을 제거하므로, 비밀 값이 LangSmith나 복제 대상에 도달하지 않습니다. 가리기는 기본적으로 켜져 있습니다.

제공자 API 키, JSON Web Token, PEM 개인 키와 함께 `API_KEY=<value>`나 URL 안의 비밀번호 같은 일반적인 패턴을 찾아냅니다. 일치하는 항목은 각각 `[SECRET_DETECTED]`로 대체됩니다. 전체 규칙 목록은 [트레이스에서 비밀 값 가리기](redact-secrets.md#rules-in-the-preset)를 참고하세요.

가리기는 알려진 자격 증명 형태만 찾으므로 보장 수단이 아니라 안전망으로 여기세요. 실행 이름, 태그, 첨부 파일에는 적용되지 않으며, 가려진 트레이스에도 프롬프트와 파일 내용은 그대로 남습니다. 에이전트 환경을 읽을 수 있는 사람을 제한하세요.

가리기를 끄거나 자체 패턴을 추가하려면 [플러그인 설정](https://github.com/langchain-ai/langsmith-codex-plugins#settings)을 참고하세요.

## 설정

각 설정에는 설정 파일 키와 환경 변수가 있습니다. 둘 다 설정되어 있으면 환경 변수가 우선합니다.

| 설정 키 | 환경 변수 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `TRACE_TO_LANGSMITH` | `false` | 추적을 켭니다. |
| `api_key` | `LANGSMITH_CODEX_API_KEY` | 없음 | LangSmith API 키. CLI로 로그인하면 필요하지 않습니다. |
| `agent_id` | `LANGSMITH_AGENT_ID` | 없음 | 트레이스를 보낼 에이전트. 둘 다 설정되어 있으면 `project`보다 우선합니다. |
| `project`(사용 중단됨) | `LANGSMITH_CODEX_PROJECT` | `codex` | 트레이스를 보낼 프로젝트. 대신 `agent_id`를 사용하세요. |
| `api_url` | `LANGSMITH_CODEX_ENDPOINT` | `https://api.smith.langchain.com` | 트레이스를 보낼 LangSmith 서버. |
| `workspace_id` | `LANGSMITH_WORKSPACE_ID` | 없음 | CLI로 로그인할 때 트레이스를 보낼 워크스페이스. API 키는 이를 무시하며, 설정 파일이 변수보다 우선합니다. |

모든 설정은 [플러그인 설정](https://github.com/langchain-ai/langsmith-codex-plugins#settings)을 참고하세요. 트레이스를 두 곳 이상으로 보내려면 [트레이스를 두 곳 이상으로 보내기](https://github.com/langchain-ai/langsmith-codex-plugins#send-a-trace-to-more-than-one-place)를 참고하세요.

## 문제 해결

- **트레이스가 없음**: 플러그인이 설치되어 있는지, `/hooks`로 훅을 신뢰했는지, 추적이 켜져 있는지 확인합니다.
- **업데이트 후 중지됨**: 릴리스에서 훅이 변경될 때마다 Codex가 훅을 다시 신뢰하도록 요청합니다. `/hooks`를 실행해 승인하세요.
- **추적이 일시 정지됨**: `langsmith auth login`을 다시 실행하거나 거부된 API 키를 교체합니다.
- **403 이후 추적이 일시 정지됨**: 로그인이나 API 키에 에이전트, 프로젝트, 워크스페이스에 대한 접근 권한이 없을 수 있습니다. 자세한 내용은 `~/.codex/langsmith_engine/worker.log`를 살펴보세요.

더 많은 해결 방법은 [아무것도 나타나지 않을 때](https://github.com/langchain-ai/langsmith-codex-plugins#when-nothing-shows-up)를 참고하세요.
