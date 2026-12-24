<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-connections | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 연결 관리하기

LangSmith Managed Agents가 런타임에 외부 서비스에 인증할 수 있도록 API 키와 OAuth 권한 부여를 저장합니다.

연결은 관리형 에이전트를 GitHub, Notion, Tavily 같은 외부 서비스에 잇습니다. 자격 증명은 LangSmith 워크스페이스에 있습니다. 런타임에 가져오려면 직접 작성한 도구나 MCP 서버 정의에서 `connections.get(...)`을 사용하세요.

연결을 사용하면 다음과 같은 일을 할 수 있습니다.

- **자격 증명을 프로젝트 밖에 두기**: `mda deploy`는 배포할 때마다 `.env` 값을 배포 시크릿으로 수집합니다. 연결 값은 대신 워크스페이스에 남습니다.
- **각 호출자에게 자신의 신원 부여하기**: 사용자 소유 연결은 요청한 사람의 자격 증명을 가져오므로, 에이전트가 그 사람의 문서를 읽고 그 사람의 이름으로 동작합니다. 환경 변수는 모두에게 하나의 값만 담습니다.
- **OAuth 배관 작업 건너뛰기**: LangSmith Managed Agents가 인가 왕복을 처리하므로 프로젝트에 콜백 라우트, 토큰 저장소, 동의 화면이 필요하지 않습니다. 이 흐름은 Managed Agent가 자동으로 처리합니다.
- **여러 에이전트에서 슬러그 하나 재사용하기**: 연결은 워크스페이스에 속하므로 여러 배포가 같은 슬러그를 확인할 수 있습니다. 각 배포는 그 슬러그 아래에 자체 자격 증명을 가집니다. 각 프로젝트 루트에서 `mda connections create <slug>`를 한 번씩 실행하세요. 배포의 값을 교체하면 다시 배포하지 않아도 다음 실행부터 적용됩니다.

여러 Managed Agents에서 사용할 자격 증명을 LangSmith에 저장하는 데는 명령 하나면 됩니다.

```bash
uv run mda connections create organization-tavily --secret-from-env TAVILY_API_KEY
```

읽는 데는 한 줄이면 됩니다.

```python
api_key = await connections.get("organization-tavily", {"type": "agent"})
```

이 페이지의 나머지 부분에서는 이 단계를 둘러싼 두 가지 선택, 즉 누가 자격 증명을 소유하는지와 서비스가 어떻게 인증하는지를 다룹니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 자격 증명 소유자 선택하기

모든 `connections.get(...)` 호출은 가져올 자격 증명을 누가 소유하는지 지정합니다.

| 소유자 | 가져오는 것 | 사용하는 경우 |
| --- | --- | --- |
| `agent` | 배포에 속하는 자격 증명 하나. 모든 호출자가 사용합니다. | 모든 호출자에게 같은 기능이 필요할 때. Tavily 웹 검색, 공유 지식 베이스, 팀 채널 하나에 게시하기 등입니다. |
| `user` | 호출한 사람 자신의 자격 증명. 각 사람이 자신의 계정을 인가합니다. | 에이전트가 요청한 사람으로서 동작할 때. 그 사람만 볼 수 있는 Notion 페이지 검색, 그 사람 이름으로 이슈 등록, 그 사람으로 이메일 보내기 등입니다. |

같은 에이전트의 두 호출자는 에이전트 소유 자격 증명을 공유하고, 사용자 소유 자격 증명은 각자 따로 가집니다.

![왼쪽은 에이전트 소유로, 두 호출자의 실행이 모두 공유된 팀 Tavily 키 하나를 가져옵니다. 오른쪽은 사용자 소유로, 각 실행이 그 호출자 자신의 Notion 토큰을 가져옵니다.](../../langsmith/img/mda-connections-owners-light.png.webp)

```python
tavily_key = await connections.get("organization-tavily", {"type": "agent"})
notion_token = await connections.get("engineering-notion", {"type": "user"})
```

`connections.get(...)`은 자격 증명 값을 문자열로 가져옵니다.

연결은 자격 증명을 슬러그 하나로 묶습니다. 연결은 소유자가 아니라 워크스페이스에 속합니다. 연결이 담는 각 자격 증명에는 자체 소유자가 있습니다. `--owner` 플래그는 없으며, 사용하는 [생성 모드](#choose-a-create-mode)가 소유자를 정합니다.

`connections.get(...)`은 소유자를 선택할 뿐 만들지 않습니다. 자체 자격 증명이 없는 소유자를 요청하면 `agent`에서는 실행이 실패하고, `user`에서는 [`credential_authorization_required` 인터럽트](#handle-the-authorization-interrupt)가 발생합니다. 같은 슬러그에 다른 소유자로 저장된 자격 증명은 이 조회를 충족하지 않습니다.

에이전트 소유 자격 증명은 프로젝트의 배포에 속하므로, [`mda deploy`](managed-agents-deploy.md)가 한 번 이상 성공한 뒤에 만드세요. 배포는 자신이 소유한 자격 증명만 읽습니다. 두 번째 배포에서 같은 슬러그를 확인하려면 그 프로젝트 루트에서 `mda connections create <slug>`를 다시 실행하세요. 기존 슬러그에서는 명령이 실패하지 않고 새 에이전트 소유 자격 증명을 연결합니다.

### 호출자 식별하기

사용자 소유 연결은 LangSmith Managed Agents가 실행에 붙이는 호출자 신원을 기준으로 확인됩니다. 그 신원이 어디에서 오는지는 에이전트가 호출되는 방식에 따라 다릅니다.

| 화면 | 호출자 신원 |
| --- | --- |
| [Slack 채널](managed-agents-channels-slack.md) | 메시지를 보낸 Slack 사용자. |
| LangSmith Studio | 로그인한 LangSmith 사용자. |
| SDK 클라이언트 또는 사용자 지정 프런트엔드 | 프로젝트의 [신원 선언](managed-agents-identity.md)이 인증하는 신원. |

기본 신원 선언은 LangSmith API 키를 검증합니다. 이 키는 개별 사람이 아니라 호출하는 클라이언트를 인증하므로, 키를 제시하는 모든 호출자가 같은 신원으로 확인됩니다. 로그인한 각 사람에게 자신의 자격 증명을 제공하려면 [Supabase 신원](managed-agents-identity.md#configure-identity-with-supabase)을 선언하세요.

코드는 `connections.get(...)`에 사용자 ID를 전달하지 않습니다. 런타임이 호출자를 확인하고 그 사람의 자격 증명을 반환합니다.

!!! note

    Slack과 Studio는 호출자를 위해 인가 왕복을 완료합니다. 사용자 지정 채널에 대한 정식 지원은 개발 중입니다. 지금 호출자 신원을 기준으로 사용자 지정 프런트엔드를 만들려면 [인가 인터럽트 처리하기](#handle-the-authorization-interrupt)를 참고하고 [LangChain 팀](https://forum.langchain.com/c/help/langsmith/)에 문의하세요.

## 생성 모드 선택하기

소유권은 에이전트가 자격 증명으로 무엇을 하는지 결정합니다. 생성 모드는 그 자격 증명이 워크스페이스에 어떻게 도달하는지 결정하며, 외부 서비스의 인증 방식에 따라 다릅니다.

| 모드 | 사용하는 경우 | 만드는 방법 | 자격 증명 소유자 |
| --- | --- | --- | --- |
| **불투명 시크릿** | 서비스가 고정된 API 키나 다른 정적 시크릿을 사용할 때. | `--secret-from-env`, `--secret-from-file`, stdin 또는 대화형 프롬프트 | 에이전트 |
| **일반 OAuth** | GitHub나 Google처럼 자체 OAuth 앱(BYOT)을 등록할 때. | 카탈로그의 `--oauth <service>`, 또는 사용자 지정 제공업체의 `--authorize-url`과 `--token-url` | 각 호출자, 또는 [`--authorize`](#authorize-an-agent-owned-oauth-account)나 [클라이언트 자격 증명](#create-a-client-credentials-connection)을 쓰는 에이전트 |
| **MCP OAuth** | MCP 서버가 OAuth를 알리고 클라이언트를 자동으로 등록할 때. | `--mcp <url>`, 또는 프로젝트가 그 사용자 소유 MCP 서버를 이미 선언했다면 슬러그만 | 각 호출자, 또는 [`--authorize`](#authorize-an-agent-owned-oauth-account)를 쓰는 에이전트 |

다음 의사 결정 트리는 서비스에 필요한 생성 모드를 고르고 그 모드가 지원하는 소유자를 보여 줍니다.

![생성 모드의 의사 결정 트리. 고정된 API 키는 공유되는 불투명 시크릿이 됩니다. 각 호출자로서 동작하는 에이전트는 OAuth MCP 서버이면 MCP OAuth, 그렇지 않으면 일반 OAuth가 되며 둘 다 호출자별입니다. 그렇지 않은 에이전트는 제공업체가 앱 자격 증명을 발급하면 클라이언트 자격 증명, 아니면 --authorize를 사용하는 OAuth가 되며 둘 다 공유됩니다.](../../langsmith/img/mda-connections-create-mode-light.png.webp)

예를 들면 다음과 같습니다.

```bash
# Opaque secret: store a fixed API key for the agent
uv run mda connections create organization-tavily --secret-from-env TAVILY_API_KEY

# General OAuth: register your own app, and let each caller authorize
uv run mda connections create frontend-github --oauth github \
  --client-id "********" --secret-from-env GITHUB_CLIENT_SECRET

# MCP OAuth: let the MCP server register a client for you
uv run mda connections create engineering-notion --mcp https://mcp.notion.com/mcp
```

한 명령에 여러 모드를 섞지 마세요. 예를 들어 `--mcp`는 `--oauth`, 사용자 지정 엔드포인트, `--client-id`, 시크릿 값과 함께 사용할 수 없습니다.

### 연결 이름 짓기

`mda connections create`의 첫 번째 인수는 슬러그입니다. 연결에 직접 붙이는 이름이며 코드가 `connections.get(...)`에 전달하는 이름입니다. 제공업체 이름이 아니며, 제공업체 이름은 `--oauth`에 넣습니다.

```bash
mda connections create frontend-github --oauth github
#                      ^ your slug      ^ catalog provider
```

슬러그는 워크스페이스 안에서 고유합니다. 소문자, 숫자, 연속되지 않는 하이픈을 사용하고, `organization-tavily`나 `engineering-notion`처럼 연결이 어느 계정을 가리키는지 알 수 있는 이름을 고르세요.

## 불투명 시크릿 만들기

에이전트를 위한 고정된 시크릿을 저장합니다. 값은 환경 변수, 파일, stdin 또는 프롬프트에서 읽습니다. 이 모드는 Tavily 검색 키처럼 사용자 지정 도구용 API 키에 적합합니다. CLI로 만든 불투명 시크릿은 에이전트가 소유합니다.

원본 값을 셸 환경이나 프로젝트 `.env` 파일에 넣은 다음 그 변수로 연결을 만드세요. 프로젝트 루트에서 명령을 실행합니다. CLI에는 LangSmith API 키와 워크스페이스 ID가 필요합니다.

```bash
uv run mda connections create organization-tavily --secret-from-env TAVILY_API_KEY
```

이 명령은 `TAVILY_API_KEY`의 값을 에이전트 소유 시크릿으로 저장합니다. 런타임 코드는 `connections.get(...)`으로 이를 가져옵니다.

값을 제공하는 다른 방법은 다음과 같습니다.

- **`--secret-from-file PATH`**: 시크릿만 들어 있는 파일에서 값 하나를 읽습니다.
- **stdin**: 값을 파이프나 리디렉션으로 전달합니다. 예: `printf '%s' "$ACME_API_KEY" | mda connections create acme-api`.
- **대화형 프롬프트**: TTY에서 값 플래그를 생략합니다. CLI가 입력을 숨기므로 시크릿이 화면이나 셸 기록에 나타나지 않습니다.

CLI로 만든 불투명 시크릿은 항상 에이전트가 소유합니다. 호출자별 자격 증명에는 [OAuth 연결](#create-a-general-oauth-connection)을 사용하세요.

개인 키를 재사용하지 말고 에이전트에 속하는 키를 발급하세요. 전용 키는 그 키를 공유하는 다른 것에 영향을 주지 않고 범위를 한정하고, 교체하고, 폐기할 수 있습니다.

### 사용자 지정 도구에서 불투명 시크릿 사용하기

다음 도구는 에이전트의 `organization-tavily` 연결을 가져와 Tavily API로 보냅니다.

```python title="tools/search_web.py"
import httpx
from langchain.tools import tool
from managed_deepagents import connections

@tool(parse_docstring=True)
async def search_web(query: str) -> str:
    """
    Search the web.

    Args:
        query: Search query.
    """
    api_key = await connections.get("organization-tavily", {"type": "agent"})
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            "https://api.tavily.com/search",
            json={"api_key": api_key, "query": query, "max_results": 5},
        )
        response.raise_for_status()
        return response.text
```

에이전트에 도구를 추가하려면 [사용자 지정 도구](managed-agents-tools.md)를 참고하세요.

## 일반 OAuth 연결 만들기

호출자가 에이전트에게 제공업체 API에 대한 접근을 허용할 수 있도록 자체 앱(BYOT) OAuth 클라이언트를 등록합니다. OAuth 앱 등록을 직접 소유하는 REST 또는 GraphQL API에 이 모드를 사용하세요. 클라이언트를 자동으로 탐색하고 등록하는 MCP 서버에는 대신 [MCP OAuth](#create-an-mcp-oauth-connection)를 사용하세요.

### OAuth 카탈로그 사용하기

모든 OAuth 제공업체에는 인가 URL, 토큰 URL, 토큰 엔드포인트 인증 방식, 인가 매개변수, 기본 스코프라는 같은 다섯 가지 설정이 필요합니다. 카탈로그 항목이 다섯 가지를 모두 제공하므로, `--oauth <service>`에 자체 클라이언트 ID와 시크릿을 더하면 구성이 끝납니다.

카탈로그가 사용할 수 있는 제공업체를 제한하는 것은 아닙니다. 카탈로그에 없는 서비스에는 [엔드포인트를 직접 전달](#register-a-provider-with-custom-endpoints)하세요.

다음으로 카탈로그를 나열합니다.

```bash
uv run mda connections catalog
```

이 명령은 각 서비스의 기본 스코프와 앱을 등록하는 페이지를 출력합니다. LangSmith를 호출하지 않으므로 워크스페이스 ID나 API 키가 필요하지 않습니다. 첫 번째 열의 값을 `--oauth`에 전달하세요.

| `--oauth` 값 | 앱 등록 | 기본 스코프 |
| --- | --- | --- |
| `atlassian` | [Atlassian](https://developer.atlassian.com/console/myapps/) | `read:me` `offline_access` |
| `bitbucket` | [Bitbucket](https://bitbucket.org/account/settings/app-auth/) | `account` |
| `box` | [Box](https://app.box.com/developers/console) | 없음 |
| `click-up` | [ClickUp](https://app.clickup.com/settings/apps) | 없음 |
| `discord` | [Discord](https://discord.com/developers/applications) | `identify` `email` |
| `dropbox` | [Dropbox](https://www.dropbox.com/developers/apps) | `account_info.read` |
| `facebook` | [Facebook](https://developers.facebook.com/apps/) | `email` `public_profile` |
| `figma` | [Figma](https://www.figma.com/developers/apps) | `current_user:read` |
| `github` | [GitHub](https://github.com/settings/developers) | `read:user` |
| `gitlab` | [GitLab](https://gitlab.com/-/user_settings/applications) | `read_user` |
| `google` | [Google](https://console.cloud.google.com/apis/credentials) | `openid` `https://www.googleapis.com/auth/userinfo.email` |
| `hubspot` | [HubSpot](https://developers.hubspot.com/) | `oauth` |
| `huggingface` | [Hugging Face](https://huggingface.co/settings/applications/new) | `openid` `profile` `email` |
| `linear` | [Linear](https://linear.app/settings/api/applications/new) | `read` |
| `linkedin` | [LinkedIn](https://www.linkedin.com/developers/apps) | `openid` `profile` `email` |
| `notion-api` | [Notion API](https://www.notion.so/my-integrations) | 없음 |
| `patreon` | [Patreon](https://www.patreon.com/portal/registration/register-clients) | `identity` `identity[email]` |
| `reddit` | [Reddit](https://www.reddit.com/prefs/apps) | `identity` |
| `salesforce` | [Salesforce](https://login.salesforce.com/) | `api` `refresh_token` |
| `slack` | [Slack](https://api.slack.com/apps) | `chat:write` |
| `spotify` | [Spotify](https://developer.spotify.com/dashboard) | `user-read-email` |
| `stripe-link` | [Stripe Link](https://docs.stripe.com/agentic-commerce/link-cli/oauth) | `payment_methods.agentic` `userinfo:read` |
| `twitch` | [Twitch](https://dev.twitch.tv/console/apps) | `user:read:email` |
| `x` | [X](https://developer.x.com/en/portal/dashboard) | `tweet.read` `users.read` `offline.access` |

기본 스코프가 없는 서비스에는 `--scope`가 필요합니다.

??? note "일부 서비스는 API와 MCP 서버에 별도의 OAuth 앱을 운영합니다"

    Notion이 그중 하나입니다. `--oauth notion-api`는 Notion의 REST API에 대한 앱을 등록하며, 그 앱은 Notion의 MCP 서버를 인가하지 않습니다. MCP 서버를 사용하려면 대신 [MCP OAuth 연결](#create-an-mcp-oauth-connection)을 만드세요. 서비스가 둘 다 제공하면 제공업체의 문서를 확인하세요.

GitHub에는 OAuth 클라이언트 ID와 클라이언트 시크릿이 필요합니다. `GITHUB_CLIENT_SECRET`을 설정한 다음 연결을 만드세요. `********`를 클라이언트 ID로 바꾸세요.

```bash
uv run mda connections create frontend-github \
  --oauth github \
  --client-id "********" \
  --secret-from-env GITHUB_CLIENT_SECRET
```

만들 때 CLI가 제공업체에 등록할 리디렉션 URI를 출력합니다. 호출자가 인가하기 전에 제공업체의 앱 설정 페이지에 그 URI를 등록하세요. URI는 LangSmith 호스트를 따르며, 예를 들어 프로덕션에서는 `https://api.smith.langchain.com/v1/agent-auth/oauth/callback`입니다. [BYOC](byoc.md)에서는 대신 데이터 플레인 엔드포인트를 따릅니다.

선택적 플래그는 다음과 같습니다.

- **`--scope SCOPE`**: 카탈로그 기본값을 대체합니다. 스코프마다 반복합니다.
- **`--allowed-scope SCOPE`**: 이후의 인가가 요청할 수 있는 상한입니다. 기본값은 `--scope` 값이며 모든 `--scope`를 포함해야 합니다.
- **`--authorization-param KEY=VALUE`**: 추가 인가 쿼리 매개변수입니다. 매개변수마다 반복합니다.
- **`--auth-method METHOD`**: 클라이언트가 토큰 엔드포인트에 인증하는 방식입니다. `client_secret_basic`, `client_secret_post`, 또는 공개 클라이언트의 경우 `none`입니다. 기본값은 카탈로그 서비스의 방식입니다.

### 사용자 지정 엔드포인트로 제공업체 등록하기

카탈로그에 없는 서비스에는 두 엔드포인트와 함께 클라이언트 ID와 스코프를 전달합니다.

```bash
uv run mda connections create acme \
  --authorize-url https://auth.acme.com/authorize \
  --token-url https://auth.acme.com/token \
  --client-id "********" \
  --secret-from-env ACME_CLIENT_SECRET \
  --scope read
```

대부분의 제공업체는 `scope` 매개변수가 없는 인가 요청을 거부합니다. 수동 등록에는 `--scope`를 전달하고, 카탈로그에 제공업체가 있으면 `--oauth <service>`를 사용하세요.

Stripe처럼 토큰 엔드포인트에서 사용자 지정 헤더를 요구하는 제공업체에는 `mda connections create`에 `--token-request-header KEY=VALUE`를 추가하세요. 헤더마다 플래그를 반복합니다. 이 옵션은 인가 코드와 클라이언트 자격 증명 그랜트를 모두 지원합니다. 헤더 값은 쓰기 전용입니다.

### 클라이언트 자격 증명 연결 만들기

OAuth 클라이언트 자격 증명 그랜트는 에이전트를 사람이 아니라 애플리케이션으로 인증합니다. `--grant-type client_credentials`를 전달하면 CLI가 연결을 만들면서 토큰을 요청합니다. 아무도 브라우저로 로그인하지 않으며, 어떤 호출자에게도 인가 메시지가 표시되지 않습니다.

제공업체가 머신 간(machine-to-machine) OAuth 자격 증명을 발급할 때 이 모드를 사용하세요. 제공업체의 API가 사람으로만 인증한다면 대신 [에이전트 소유 계정을 인가](#authorize-an-agent-owned-oauth-account)하세요.

클라이언트 자격 증명 연결에는 토큰 URL, 클라이언트 ID, 클라이언트 시크릿이 필요합니다. `ACME_CLIENT_SECRET`을 설정한 다음 연결을 만드세요. `********`를 클라이언트 ID로 바꾸세요.

```bash
uv run mda connections create acme-api \
  --grant-type client_credentials \
  --token-url https://auth.acme.com/oauth/token \
  --client-id "********" \
  --secret-from-env ACME_CLIENT_SECRET \
  --scope read
```

CLI는 슬러그, 그랜트 유형, 저장한 스코프를 출력합니다. 토큰이 그 프로젝트의 배포에 속하므로 프로젝트 디렉터리에서 실행하세요. 토큰 요청이 실패하면 CLI는 사용할 수 없는 연결을 남기지 않고 삭제합니다.

토큰 URL이 있는 카탈로그 항목에는 `--oauth <service>`도 동작합니다. 카탈로그의 기본 스코프와 인가 매개변수는 이 그랜트에 적용되지 않으므로, 스코프를 요구하는 제공업체에는 `--scope`를 전달하세요.

선택적 플래그는 다음과 같습니다.

- **`--scope SCOPE`**: 스코프를 요청합니다. 스코프마다 반복합니다.
- **`--auth-method METHOD`**: 클라이언트 시크릿을 `client_secret_basic` 또는 `client_secret_post`로 보냅니다. 기본값은 `client_secret_basic`입니다. 공개 클라이언트(`none`)는 이 그랜트를 사용할 수 없습니다.
- **`--token-param KEY=VALUE`**: `--token-param audience=https://api.acme.com`처럼 토큰 요청에 매개변수를 추가합니다. 매개변수마다 반복합니다. 그랜트가 `grant_type`, `client_id`, `client_secret`, `scope`를 직접 설정하므로 이 네 키는 거부됩니다.

이 그랜트는 인가 코드용 플래그인 `--authorize-url`, `--authorization-param`, `--allowed-scope`를 거부합니다.

클라이언트 자격 증명 연결은 항상 에이전트가 소유하므로 모든 호출자가 애플리케이션으로서 동작합니다. 런타임 코드는 다른 에이전트 소유 자격 증명과 같은 방식으로 이를 가져옵니다.

```python
access_token = await connections.get("acme-api", {"type": "agent"})
```

### 에이전트 소유 OAuth 계정 인가하기

제공업체가 Slack 봇 토큰, GitHub App 설치 토큰, Notion 내부 통합 토큰 같은 자체 애플리케이션 자격 증명을 발급한다면, 그 자격 증명을 [에이전트 소유 시크릿](#create-an-opaque-secret)으로 저장하는 방법을 우선하세요. 애플리케이션 자격 증명은 애플리케이션으로 범위가 한정되고, 독립적으로 폐기할 수 있으며, 어떤 사람의 계정에도 의존하지 않습니다. 제공업체가 OAuth를 통해 그 애플리케이션 신원을 발급한다면 [클라이언트 자격 증명 연결](#create-a-client-credentials-connection)을 만드세요.

제공업체가 애플리케이션 신원을 제공하지 않고 API가 사람으로만 인증할 때 `--authorize`를 사용하세요.

기본적으로 OAuth 연결은 런타임에 각 호출자에게서 권한 부여를 수집합니다. 직접 한 번 로그인해 배포용 권한 부여를 저장하려면 `--authorize`를 전달합니다. 그러면 모든 호출자가 그 하나의 계정으로 동작하고, 어떤 호출자에게도 인가 메시지가 표시되지 않습니다.

```bash
uv run mda connections create support-linear \
  --oauth linear \
  --client-id "********" \
  --secret-from-env LINEAR_CLIENT_SECRET \
  --scope read --scope write \
  --authorize
```

CLI는 로그인하는 계정에 대한 인가 흐름을 시작하고 그 결과로 얻은 권한 부여를 배포용으로 저장합니다. 런타임 코드는 이를 에이전트 소유 자격 증명으로 가져옵니다.

```python
access_token = await connections.get("support-linear", {"type": "agent"})
```

`--authorize`는 OAuth 연결에만 적용됩니다. `--oauth`, 사용자 지정 엔드포인트, `--mcp`와 함께 사용하세요. 권한 부여가 그 프로젝트의 배포에 속하므로 프로젝트 디렉터리에서 실행하세요.

모든 호출자가 자기 자신이 아니라 공유 계정 하나로 동작해야 할 때 에이전트 소유 OAuth 계정을 사용하세요. 질의응답 에이전트에 읽기 접근 권한을 부여하는 회사 Notion 계정이 한 예입니다.

!!! tip

    자신의 계정이 아니라 팀이 소유하는 전용 계정을 인가하세요. 로그인한 계정은 모든 호출자에 대해 에이전트가 취하는 모든 동작의 신원이 됩니다. 개인 계정을 사용하면 세 가지 대가가 따릅니다.

    - 에이전트가 그 제공업체에서 내가 가진 접근 권한을 모두 얻습니다.
    - 에이전트가 한 일이 제공업체의 감사 로그에 내 이름으로 표시됩니다.
    - 내 접근 권한이 바뀌면 에이전트가 동작을 멈춥니다.

    이렇게 부여한 권한은 전용 계정이더라도 인가한 계정에 계속 묶여 있습니다. 비밀번호 재설정, 세션 폐기, 계정 비활성화가 일어나면 권한 부여가 끝나므로, 그 계정을 프로덕션 인프라로 취급하세요.

    전용 계정에는 에이전트에 필요한 가장 좁은 `--scope` 값을 부여하세요. 이후의 인가가 요청할 수 있는 범위를 제한하려면 `--allowed-scope`를 설정하세요.

### 사용자 지정 도구에서 OAuth 토큰 접근하기

이 도구는 인증된 호출자의 GitHub 연결을 가져와 GitHub REST API를 호출합니다.

```python title="tools/get_github_user.py"
import httpx
from langchain.tools import tool
from managed_deepagents import connections

@tool
async def get_github_user() -> str:
    """Get the authenticated caller's GitHub login."""
    # Replace `frontend-github` with the name of your connection.
    access_token = await connections.get("frontend-github", {"type": "user"})
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(
            "https://api.github.com/user",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        response.raise_for_status()
        return response.json()["login"]
```

## MCP OAuth 연결 만들기

OAuth 클라이언트 등록을 지원하는 원격 MCP 서버의 경우, LangSmith Managed Agents가 서버의 OAuth 메타데이터를 탐색하고 클라이언트를 자동으로 등록합니다. 클라이언트 ID나 클라이언트 시크릿을 제공하지 않습니다.

### 먼저 MCP 서버 선언하기

`tools/mcp.py`에 서버를 추가하고 연결 슬러그를 참조합니다.

```python title="tools/mcp.py"
from managed_deepagents import connections, define_mcp

mcp = define_mcp(
    servers={
        "notion": {
            "transport": "http",
            "url": "https://mcp.notion.com/mcp",
            "connection": connections.get("engineering-notion", {"type": "user"}),
        },
    },
)
```

자세한 내용은 [MCP 서버에 연결하기](managed-agents-mcp-connectors.md)를 참고하세요.

### 프로젝트 선언으로 만들기

슬러그가 프로젝트의 사용자 소유 MCP 연결 정확히 하나와 일치하면 슬러그만으로 만드세요. CLI가 MCP 선언에서 서버 URL을 읽습니다.

```bash
uv run mda connections create engineering-notion
```

### 명시적인 MCP URL로 만들기

서버 URL을 명시적으로 지정하고 싶거나 슬러그가 아직 프로젝트에 선언되지 않았다면 `--mcp`를 전달합니다.

```bash
uv run mda connections create engineering-notion --mcp https://mcp.notion.com/mcp
```

`mcp.notion.com/mcp`처럼 스킴이 없는 값은 `https://mcp.notion.com/mcp`로 저장됩니다.

서버가 클라이언트를 자동으로 등록할 수 없으면 CLI가 이를 알리고 대신 일반 OAuth(`--oauth` 또는 수동 엔드포인트)를 안내합니다.

`mda deploy`는 없는 사용자 소유 MCP 연결에 같은 추론을 적용합니다. 기존 연결은 변경하지 않고, 고유한 누락 MCP 연결을 각각 OAuth 탐색으로 만들며, 탐색이나 등록을 사용할 수 없으면 배포 전에 실패합니다.

## 인가 인터럽트 처리하기

LangSmith Managed Agents가 OAuth 왕복을 대신 처리합니다. 프로젝트에 콜백 라우트, 토큰 저장소, 갱신 로직, 동의 화면이 필요하지 않습니다. 실행이 일시 중지되고, 호출자가 접근을 허용하고, 실행이 그 사람의 자격 증명으로 재개됩니다.

이미 서비스를 연결한 호출자는 바로 도구 호출로 갑니다. 권한을 부여하지 않은 호출자는 먼저 인가 왕복을 거친 다음 같은 도구 호출에 도달합니다.

![호출자가 메시지를 보내면 실행이 그 호출자가 Notion을 연결했는지 확인합니다. 연결한 호출자는 호출자의 토큰을 가져오는 도구로 바로 갑니다. 연결하지 않은 호출자는 실행이 일시 중지되고 연결 링크를 받습니다. 호출자가 Notion에 로그인하면 실행이 재개되고 도구가 같은 토큰을 가져옵니다.](../../langsmith/img/mda-connections-interrupt-light.png.webp)

첫 모델 턴 전에 Managed Agents는 실행에 필요한 모든 사용자 소유 연결을 확인합니다. 호출자에게 권한 부여가 하나 이상 없으면 자격 증명 게이트가 LangGraph 인터럽트 하나를 발생시킵니다. Slack과 LangSmith Studio는 호출자를 위해 이 인터럽트를 처리합니다. 사용자 지정 프런트엔드는 LangChain 프런트엔드 SDK에서 같은 페이로드를 읽고 호출자가 연결한 뒤 재개합니다.

사용자 소유 연결에는 인증된 호출자가 필요합니다. 익명 실행이나 에이전트 전용 실행은 자격 증명 게이트를 완료할 수 없습니다. 그 신원이 어디에서 오는지는 [호출자 식별하기](#identify-the-caller)를 참고하세요.

### 인터럽트 페이로드

`@langchain/react`의 [`useStream`](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop#setting-up-usestream)을 사용하면 대기 중인 인터럽트가 `stream.interrupt`에 있습니다. 자격 증명 게이트 페이로드는 `stream.interrupt.value`입니다.

OAuth 권한 부여가 없으면 `credentials`의 각 항목이 호출자가 동의를 완료하는 URL을 담습니다.

```json
{
  "type": "credential_authorization_required",
  "message": "Connect the following integrations to continue.",
  "credentials": [
    {
      "slug": "engineering-notion",
      "kind": "oauth2",
      "connect_url": "https://api.smith.langchain.com/v1/agent-auth/...",
      "auth_id": "sess_abc123"
    }
  ]
}
```

인터럽트 하나가 누락된 권한 부여를 모두 나열합니다. 재개하기 전에 각 항목을 처리하세요. `"kind": "secret"`인 항목은 OAuth 권한 부여가 아니라 사용자 소유 API 키를 나타냅니다. Slack과 Studio는 이를 수집하지 않습니다. 자세한 내용은 [현재 제한 사항 살펴보기](#review-current-limitations)를 참고하세요.

| 필드 | 존재하는 경우 | 의미 |
| --- | --- | --- |
| `type` | 항상 | 판별자. `credential_authorization_required`여야 합니다. |
| `message` | 항상 | 대기 중인 권한 부여 위에 표시할, 사람이 읽을 수 있는 요약. |
| `credentials` | 항상 | 누락된 권한 부여마다 항목 하나. |
| `credentials[].slug` | 항상 | 인가할 연결 슬러그. |
| `credentials[].kind` | 항상 | 비밀번호 형식의 API 키는 `secret`, OAuth는 `oauth2`. |
| `credentials[].connect_url` | `oauth2` | 호출자가 동의를 완료하는 HTTPS URL. |
| `credentials[].auth_id` | `oauth2` | 상태를 폴링하는 데 사용하는 인가 세션 ID. |

### UI에서 인터럽트 읽기

이 인터럽트를 렌더링하는 프런트엔드는 웹 애플리케이션이므로, 에이전트를 Python으로 작성했든 TypeScript로 작성했든 이 예제는 TypeScript입니다.

`stream.interrupt`에서 자격 증명 게이트 페이로드를 감지하고, 연결 카드를 렌더링한 다음, 모든 권한 부여가 저장된 뒤 `stream.respond`로 재개합니다.

```tsx
import { useStream } from "@langchain/react";

type CredentialAuthorizationRequired = {
  type: "credential_authorization_required";
  message?: string;
  credentials: Array<{
    slug: string;
    kind: "oauth2" | "secret";
    connect_url?: string;
    auth_id?: string;
  }>;
};

function isCredentialAuthorization(
  value: unknown
): value is CredentialAuthorizationRequired {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "credential_authorization_required"
  );
}

export function Chat() {
  const stream = useStream({
    apiUrl: "https://your-deployment.example",
    assistantId: "agent",
  });

  const payload = stream.interrupt?.value;
  const credentialAuth = isCredentialAuthorization(payload) ? payload : null;

  return (
    <div>
      {/* messages … */}
      {credentialAuth && (
        <ConnectCard
          payload={credentialAuth}
          onComplete={async (connectedSlugs) => {
            await stream.respond(
              {
                type: "credential_authorization_completed",
                connected_slugs: connectedSlugs,
              },
              { interruptId: stream.interrupt?.id }
            );
          }}
        />
      )}
    </div>
  );
}
```

일반적인 인터럽트 수명 주기(`stream.interrupt`, 재개, 체크포인트)는 [휴먼 인 더 루프](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop)를 참고하세요.

### OAuth 권한 부여 처리하기(`kind: "oauth2"`)

각 OAuth 항목에 대해 다음과 같이 합니다.

1. `slug`와 `connect_url`을 여는 연결 컨트롤을 표시합니다(HTTPS만 허용하고 자격 증명이 포함된 URL은 거부).
2. 세션이 완료될 때까지 Agent Auth를 롱 폴링합니다.

```http
GET /v1/agent-auth/oauth-authorization-sessions/{auth_id}?wait_seconds=25
```

응답의 `status`는 `pending`, `completed`, `failed`, `expired` 중 하나입니다. 상태가 `pending`인 동안 계속 폴링하세요. `completed`이면 그 슬러그를 연결된 것으로 표시합니다. `failed`나 `expired`이면 호출자에게 새 실행을 시작해 새 연결 링크를 받으라고 요청하세요.

UI에 액세스 토큰을 넣지 마세요. Agent Auth가 호출자의 권한 부여를 저장하고, 에이전트는 재개할 때 `connections.get(...)`으로 이를 읽습니다.

### 실행 재개하기

`credentials`의 모든 항목이 연결되면 다음으로 재개합니다.

```json
{
  "type": "credential_authorization_completed",
  "connected_slugs": ["engineering-notion"]
}
```

위에서 보인 것처럼 그 객체를 `stream.respond(resume, { interruptId: stream.interrupt?.id })`에 전달하세요. 권한 부여가 아직 누락된 상태에서 재개하면 게이트가 새 페이로드로 다시 인터럽트를 발생시킵니다.

### 기본 제공 Slack 처리

에이전트가 Slack 채널을 통해 실행되면 Slack은 HTTPS `connect_url`이 포함된 OAuth 항목을 렌더링합니다. 호출자가 링크를 열고 동의를 완료하면 Slack이 실행을 재개하므로, 서비스를 연결하기 위해 LangSmith를 열 필요가 없습니다.

**스크린샷 자리표시자:** 여기에 Slack OAuth 인가 메시지 스크린샷을 추가하세요.

*Slack OAuth 인가 메시지*

## 연결 살펴보기와 삭제하기

연결 메타데이터를 살펴보려면 `list`나 `get`을 사용합니다. `list`는 이 프로젝트가 사용하는 연결뿐 아니라 워크스페이스의 모든 연결을 표시합니다.

```bash
uv run mda connections list
uv run mda connections get organization-tavily
uv run mda connections delete organization-tavily
```

기계가 읽을 수 있는 출력을 얻으려면 `list`나 `get`에 `--json`을 전달하세요. 확인 메시지를 건너뛰려면 `delete`에 `--yes`를 전달하세요.

## 로컬에서 개발하기

`mda dev`에서 에이전트 소유 불투명 연결은 `MDA_DEV_<SLUG>`를 읽습니다. CLI는 슬러그를 대문자로 변환하고 하이픈을 밑줄로 바꿉니다. 예를 들어 `organization-tavily`는 `MDA_DEV_ORGANIZATION_TAVILY`를 읽습니다.

사용자 소유 연결에는 인증된 호출자와 Agent Auth가 필요합니다. [인가 인터럽트](#handle-the-authorization-interrupt)를 처음부터 끝까지 시험하려면 에이전트를 배포하세요.

## 현재 제한 사항 살펴보기

연결은 LangSmith Managed Agents [베타](release-stages.md)의 일부입니다. 현재 릴리스에는 다음과 같은 미비점이 있습니다.

- **사용자 소유 API 키**: 사용자 소유 연결은 OAuth 권한 부여를 담습니다. Slack과 Studio는 호출자별 API 키를 수집하지 않으며, CLI는 이를 위한 빈 슬롯을 만들지 않습니다. 대신 에이전트 소유 시크릿을 사용하거나, 다음 절에서 설명하는 대로 사용자 지정 프런트엔드에서 키를 수집하세요.
- **사용자 지정 채널**: Slack과 Studio는 호출자 신원을 확인하고 호출자를 위해 인가를 완료합니다. 사용자 지정 프런트엔드는 [인가 인터럽트](#handle-the-authorization-interrupt)를 직접 처리합니다.
- **워크스페이스 UI**: LangSmith는 UI에 연결을 나열하지 않습니다. 연결 메타데이터에는 `mda connections list`와 `mda connections get`을 사용하세요.
- **권한 부여 가시성**: `mda connections list`는 워크스페이스 범위이며, 어떤 배포가 슬러그 아래에 자격 증명을 가지고 있는지 보고하지 않습니다. 실행이 `no agent connection is set for slug '<slug>'`로 실패하면 `list`에 슬러그가 표시되더라도 이 배포가 그 슬러그의 자격 증명을 소유하지 않는다는 뜻입니다. 프로젝트 루트에서 `mda connections create <slug>`를 실행해 만드세요.

??? note "Agent Auth로 사용자 소유 API 키 저장하기"

    `"kind": "secret"`인 인터럽트 항목에는 `connect_url`이 없습니다. 사용자 지정 프런트엔드에서 이를 수집하려면 숨겨진 입력으로 값을 요청한 다음, 기존 연결 슬러그에 대해 자격 증명을 만드세요.

    ```http
    POST /v1/agent-auth/connections
    ```

    ```json
    {
      "slug": "organization-tavily",
      "display_name": "organization-tavily",
      "credential": {
        "kind": "secret",
        "owner_type": "user",
        "owner_id": "<caller-identity-id>",
        "value": "<api-key>"
      }
    }
    ```

    Agent Auth는 그 슬러그의 기존 연결을 재사용하고 호출자의 시크릿을 연결합니다. 시크릿 자료는 쓰기 전용입니다. 생성에 성공하면 그 슬러그를 연결된 것으로 표시하고 실행을 재개하세요.

## 함께 보기

- [LangSmith Managed Agents CLI 레퍼런스](managed-agents-cli.md)
- [MCP 서버에 연결하기](managed-agents-mcp-connectors.md)
- [사용자 지정 도구 추가하기](managed-agents-tools.md)
- [Managed Agents에 신원 추가하기](managed-agents-identity.md)
- [에이전트 배포하기](managed-agents-deploy.md)
- [휴먼 인 더 루프](https://docs.langchain.com/oss/python/langchain/frontend/human-in-the-loop)
