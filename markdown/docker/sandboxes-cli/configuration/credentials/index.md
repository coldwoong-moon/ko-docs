<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/credentials/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자격 증명 관리하기

에이전트에 API 키나 토큰이 필요하면 에이전트가 호출하는 서비스의 시크릿으로 저장합니다. 제공자 키를 설정하지 않고 [Docker 추론 크레딧](../../../sandboxes/models.md)을 사용할 수도 있습니다. 이 경우에도 GitHub 같은 도구에 대한 접근 권한을 에이전트에 부여할 수 있습니다.

## 시크릿 저장하기

Claude Code에 Anthropic 접근 권한을 부여하려면 `sbx secret set` 프롬프트에 API 키를 입력한 다음 샌드박스를 시작합니다.

```console
$ sbx secret set anthropic
$ sbx run claude --name my-project
```

다른 제공자에는 해당 [서비스 식별자](#built-in-services)를 사용합니다. 제공자 구독을 사용한다면 [사용 중인 에이전트](../../agents/index.md)의 로그인 안내를 확인하세요.

클라우드에서 시작하려면 두 명령에 모두 `--cloud`를 추가합니다. CLI는 로컬 샌드박스와 클라우드 샌드박스에 별도의 시크릿 저장소를 사용하므로, 이미 로컬에 구성했더라도 클라우드 저장소에 키를 입력하세요.

```console
$ sbx --cloud secret set anthropic
$ sbx --cloud run claude --name cloud-project
```

OpenAI OAuth로 Codex를 사용하려면 `sbx --cloud secret set openai --oauth`를 사용합니다.

## 시크릿을 샌드박스 하나로 제한하기

서비스 시크릿은 같은 시크릿 저장소를 사용하는 샌드박스에서 사용할 수 있습니다. 한 샌드박스에 해당 서비스의 고유한 키를 제공하려면 샌드박스 이름을 지정합니다.

```console
$ sbx secret set openai --sandbox my-sandbox
```

샌드박스별 값이 우선합니다. 로컬 서비스 시크릿은 실행 중인 샌드박스에 적용됩니다. 클라우드 샌드박스에서는 샌드박스를 만들기 전에 `sbx --cloud secret set openai --sandbox my-sandbox`로 시크릿을 설정하세요. 클라우드 OAuth 자격 증명은 항상 계정 범위를 사용합니다.

## 시크릿 나열 및 제거하기

서비스 이름과 범위를 찾으려면 `sbx secret ls`를 실행합니다. 샌드박스별 시크릿을 제거할 때는 둘 다 사용합니다. 공유 시크릿의 경우 `--sandbox`를 생략합니다.

| 작업 | 로컬 샌드박스 | 클라우드 샌드박스 |
| --- | --- | --- |
| 시크릿 나열 | `sbx secret ls` | `sbx --cloud secret ls` |
| 공유 시크릿 제거 | `sbx secret rm github` | `sbx --cloud secret rm github` |
| 샌드박스별 시크릿 제거 | `sbx secret rm github --sandbox my-sandbox` | `sbx --cloud secret rm github --sandbox my-sandbox` |

로컬의 샌드박스별 시크릿을 제거하면, 해당 서비스의 전역 값이 있는 경우 샌드박스가 다시 그 값을 사용할 수 있습니다. 클라우드에서 제거할 때는 확인을 요청합니다. 스크립트에서는 `--force`를 사용하고 클라우드 시크릿을 하나씩 제거하세요.

로컬 목록에 `mcp:`로 시작하는 이름이 보인다면 이는 [MCP 게이트웨이](../../mcp-gateway.md)의 것입니다. 게이트웨이는 이를 OAuth 클라이언트 시크릿과 사용자 지정 요청 헤더에 사용합니다.

## 기본 제공 서비스

설정할 자격 증명의 서비스 식별자를 선택합니다.

| 서비스 | 로컬 API 도메인 | 클라우드 인증 |
| --- | --- | --- |
| `anthropic` | `api.anthropic.com`, `console.anthropic.com`, `claude.ai`, `mcp-proxy.anthropic.com` | API 키 |
| `copilot` | `api.githubcopilot.com`, `api.business.githubcopilot.com`, `api.enterprise.githubcopilot.com`, `api.individual.githubcopilot.com`, `copilot.github.com` | 기본 제공 클라우드 서비스 없음 |
| `cursor` | `api2.cursor.sh`, `api3.cursor.sh`, `repo42.cursor.sh`, `cursor.com` | API 키 |
| `devin` | `server.codeium.com`, `api.devin.ai` | 기본 제공 클라우드 서비스 없음 |
| `droid` | `api.factory.ai`, `app.factory.ai`, `relay.factory.ai` | API 키. 클라우드 관리형 OAuth는 지원되지 않음 |
| `github` | `api.github.com`, `github.com`, `raw.githubusercontent.com`, `gist.github.com`, `copilot.github.com`, `api.githubcopilot.com` | 토큰 |
| `google` | `generativelanguage.googleapis.com`, `oauth2.googleapis.com`, `aiplatform.googleapis.com`, `vertexai.googleapis.com` | API 키 |
| `groq` | `api.groq.com` | API 키 |
| `mistral` | `api.mistral.ai` | API 키 |
| `nebius` | `api.studio.nebius.com`, `api.tokenfactory.nebius.com` | API 키 |
| `openai` | `api.openai.com`, `openai.com`, `chatgpt.com`, `www.chatgpt.com` | API 키 또는 OAuth |
| `openrouter` | `openrouter.ai` | [사용자 지정 시크릿](custom-secrets.md#set-a-custom-secret) 사용 |
| `xai` | `api.x.ai` | API 키 |

GitHub Copilot에는 Copilot 접근 권한이 있는 `github` 시크릿을 사용합니다. Copilot CLI가 Copilot API 요청에 별도의 토큰을 사용하게 하려는 경우에만 `copilot` 시크릿을 설정하세요.

### 키트가 선언한 서비스

로컬 키트가 서비스를 선언한다면 `sbx secret set`에 해당 식별자를 사용합니다. 예를 들어 `sbx secret set my-service`를 실행하고 확인 메시지가 나타나면 키트의 자격 증명 요청을 승인합니다. 무인 실행을 위한 바인딩을 준비하려면 [키트 접근 승인하기](kit-approval.md)를 참고하세요.

## 기타 자격 증명 작업

- 특정 호스트와 헤더가 필요한 서비스를 위해 [사용자 지정 시크릿을 구성](custom-secrets.md)합니다.
- 셸, 로컬 명령, 볼트에서 [호스트 자격 증명을 가져오거나 확인](secret-sources.md)합니다.
- 비공개 이미지를 풀하거나 로컬 샌드박스에서 이미지를 게시하려면 [레지스트리 접근을 구성](registry-access.md)합니다.
- 키트를 무인으로 실행하기 전에 [키트의 자격 증명 요청을 승인](kit-approval.md)합니다.
- 워크로드를 작성할 때 [키트에 서비스를 선언](https://docs.docker.com/sandboxes/kits/author/capabilities/#declare-credentials-for-a-service)합니다.
- Git 작업과 커밋 서명을 위해 [SSH 에이전트를 전달](../../workflows/git.md#configure-ssh-agent-forwarding)합니다.
- 샌드박스를 이동하기 전에 [자격 증명 저장 위치와 범위를 확인](../../../sandboxes/credentials/storage.md)합니다.
- CLI가 운영 체제에서 시크릿을 저장하는 위치를 확인하려면 [로컬 시크릿 저장소를 찾아](local-secret-store.md) 봅니다.
