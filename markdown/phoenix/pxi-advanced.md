<!-- 원문: https://arize.com/docs/phoenix/pxi-advanced | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# PXI 고급

스킬, 권한 모델, 터미널 클라이언트, 슬래시 명령, 모델 제공자, 설정.

[PXI](pxi.md) 빠른 시작 이후의 모든 내용입니다. 각 스킬이 하는 일, 대화, 터미널 클라이언트, 에이전트를 설정하고 제한하는 방법을 다룹니다.

## 할 수 있는 일

| PXI에 요청할 수 있는 일 | 요청 예 |
| --- | --- |
| 프롬프트 최적화 | *Tighten this prompt so it stops apologizing* |
| 평가자 작성 | *Write an evaluator that flags answers with no citation* |
| 실패에서 데이터셋 만들기 | *Add today's failing traces to a dataset called regressions* |
| 실험 실행과 비교 | *Rerun the last experiment and compare the scores* |
| 데이터 쿼리 | *Which projects had the most errors this week?* |

각 행은 **스킬**이 뒷받침합니다. 스킬은 하나의 Phoenix 워크플로를 위한 재사용 가능한 절차이며 PXI가 필요할 때 불러옵니다.

**GitHub 이슈 등록.** PXI가 실제 결함을 찾으면 [GitHub의 MCP 서버](https://github.com/github/github-mcp-server)를 통해 관련 트레이스를 링크한 이슈를 등록할 수 있습니다. **Settings → Assistant → Tools → GitHub**에서 **Issues read/write** 권한이 있는 [세분화된 토큰](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)을 추가하거나, 터미널에서는 `~/.px/settings.json`에 `githubPersonalAccessToken`을 설정하세요. 이슈는 승인 후 사용자 이름으로 등록됩니다.

## 대화

채팅은 서버에 저장되므로 다시 불러와도 대화가 유지되며, 패널과 `pxi` 클라이언트에서 같은 세션입니다. 패널 헤더에는 이어서 하거나, 이름을 바꾸거나, 삭제할 수 있는 지난 채팅이 나열됩니다. **임시** 채팅은 저장되지 않습니다. 모든 메시지에서 **Rewind**는 그 메시지와 이후의 모든 것을 버리고, **Branch**는 그 지점에서 새 채팅을 갈라 만듭니다.

보존은 **Settings → Assistant → Chats & data**에서 설정합니다. [에이전트 세션 보존](settings/data-retention.md#agent-session-retention)을 참고하세요. 세션은 `/v1/agent_sessions`에서도 제공됩니다. [Agent Sessions API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/agent-sessions/list-sessions)를 참고하세요.

## 터미널 클라이언트

Phoenix CLI와 함께 제공되며, 같은 서버 측 에이전트를 터미널에서 사용합니다. 자격 증명, 스킬, 권한은 서버에서 가져옵니다.

```bash
# run without installing
npx -y -p @arizeai/phoenix-cli pxi

# or install it globally
npm install -g @arizeai/phoenix-cli

# point it at your instance, and pick a model (defaults to claude-opus-5)
export PHOENIX_ENDPOINT=http://localhost:6006   # and PHOENIX_API_KEY if auth is on
pxi --provider OPENAI --model gpt-5.4
```

Phoenix **20.0.0 이상**과 설정된 모델 제공자가 필요합니다. `/`로 시작하는 줄은 로컬에서 처리됩니다. `/help`는 이를 나열하고 `/compact`는 이전 턴을 요약합니다. 모든 플래그와 명령은 [CLI 레퍼런스](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli#pxi)를 참고하세요.

## 설정

### 자체 모델 사용하기

PXI는 사용자의 모델 제공자와 API 키로 실행됩니다. 환경 변수나 Phoenix 비밀로 Anthropic, OpenAI, Google, AWS Bedrock의 자격 증명을 설정하거나 **Settings → AI Providers**에서 사용자 지정 제공자를 추가하세요.

### 권한과 승인

에이전트 지원은 선택 사항입니다.

- 배포별로(`PHOENIX_DISABLE_AGENT_ASSISTANT=true`), 인스턴스별로(**Settings → Assistant → Permissions**), 또는 브라우저별로(**Settings → Assistant → General**) **끌 수 있습니다**.
- **상태를 바꾸는 작업은 승인을 기다립니다.** 프롬프트 저장, 데이터셋 예제 쓰기, 평가자 제출은 수락할 수 있는 diff나 카드로 도착합니다. 읽기 전용 작업은 자유롭게 실행됩니다. **Bypass Approval**은 묻지 않고 편집을 적용하며 활성화된 동안 경고를 표시합니다.
- **웹 접근은 세션별이며**, 관리자가 허용한 경우에만 채팅 입력의 지구본 버튼으로 켤 수 있습니다.

### 개인정보와 추적

PXI는 Phoenix 프로세스 안에서 사용자의 데이터와 모델 키로 실행됩니다. Arize는 요청 경로에 없습니다.

- **Bash**는 네트워크가 없는 서버의 샌드박스 셸에서 실행됩니다. `PHOENIX_AGENTS_DISABLE_BASH=true`로 제거할 수 있습니다.
- **PXI는 사용자가 볼 수 있는 모든 것을 볼 수 있으므로** 민감한 데이터에는 신중하세요.
- **채팅을** `assistant_agent` 프로젝트에 **트레이스로 기록할 수 있습니다**. 기본적으로 꺼져 있으며 관리자가 **Settings → Assistant**에서 켭니다.
- **PXI는 실수합니다.** 출력을 제안으로 받아들이세요.

### 설정 레퍼런스

`DISABLE`과 `FORCE` 변수는 `true`를 받습니다. 나머지는 URL, 토큰, 이름을 받습니다.

| 변수 | 효과 |
| --- | --- |
| `PHOENIX_DISABLE_AGENT_ASSISTANT` | 배포에서 PXI를 끕니다. |
| `PHOENIX_ALLOW_EXTERNAL_RESOURCES` | `false`는 문서 조회, 웹 검색과 가져오기, GitHub 도구 등 모든 외부 접근을 차단합니다. |
| `PHOENIX_AGENTS_DISABLE_WEB_ACCESS` | 웹 검색이나 가져오기를 사용하지 않습니다. |
| `PHOENIX_AGENTS_DISABLE_BASH` | 서버 측 bash, 하위 에이전트, 터미널 에이전트를 사용하지 않습니다. |
| `PHOENIX_AGENTS_DISABLE_GITHUB` | GitHub 이슈 도구를 사용하지 않습니다. |
| `PHOENIX_AGENTS_ENABLE_MCP_CODE_MODE` | `false`는 PXI에 `search`와 샌드박스 `execute` 대신 읽기 전용 REST 엔드포인트마다 도구 하나를 제공합니다. `/mcp` 서버의 `PHOENIX_ENABLE_MCP_CODE_MODE`와는 독립적입니다. |
| `PHOENIX_AGENTS_GITHUB_MCP_URL` | 셀프 호스팅 GitHub MCP 서버 URL. |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | 모든 사용자를 위한 대체 GitHub 토큰. |
| `PHOENIX_AGENTS_FORCE_TRACING` | 모든 사용자의 채팅을 기록하고 내보냅니다. |
| `PHOENIX_AGENTS_COLLECTOR_ENDPOINT` | 내보낸 채팅 트레이스를 보낼 곳. |
| `PHOENIX_AGENTS_COLLECTOR_API_KEY` | 그 수집기의 키. |
| `PHOENIX_AGENTS_ASSISTANT_PROJECT_NAME` | 기록된 채팅의 프로젝트(기본값 `assistant_agent`). |
| `PHOENIX_SKILLS_PATHS` | 내장 스킬과 함께 제공되는 [자체 스킬](integrations/developer-tools/skills.md#add-your-own-skills)의 쉼표로 구분된 디렉터리. |

## 피드백

[GitHub](https://github.com/Arize-ai/phoenix)에서 이슈를 열거나 토론을 시작하세요.

## 다음 단계

- [추적 설정하기](get-started/get-started-tracing.md): 고객 지원 에이전트를 추적하고 첫 번째 트레이스를 Phoenix로 보냅니다.
