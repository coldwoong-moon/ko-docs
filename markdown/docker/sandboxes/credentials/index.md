<!-- 원문: https://docs.docker.com/sandboxes/credentials/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자격 증명과 시크릿

에이전트가 서비스를 호출하는 데 API 키나 토큰이 필요하면 자격 증명을 시크릿으로 저장할 수 있습니다. 예를 들어 [Docker AI Models](../models.md)를 사용하는 에이전트는 별도의 모델 제공업체 키 없이 실행할 수 있지만, 풀 리퀘스트를 열려면 여전히 GitHub 자격 증명이 필요합니다.

[자격 증명 주입](injection.md)을 사용하면 샌드박스 밖의 프록시가 일치하는 요청에 API 키를 추가하므로 에이전트가 키를 읽지 않고도 서비스를 사용할 수 있습니다. [시크릿을 저장하는 위치](storage.md)에 따라 이를 사용할 수 있는 샌드박스가 결정됩니다.

## 서비스 시크릿

Anthropic, OpenAI, GitHub 같은 [기본 제공 서비스](../../sandboxes-cli/configuration/credentials/index.md#built-in-services)에는 서비스 시크릿을 사용하세요. [키트](../kits/index.md)에서 자체 서비스를 정의할 수도 있습니다. 두 경우 모두 인증 규칙은 이미 마련되어 있습니다. 사용자는 자격 증명을 제공하면 됩니다.

예를 들어 Anthropic API 키로 Claude Code를 사용하려면 [CLI](../../sandboxes-cli/configuration/credentials/index.md#store-a-secret)나 [웹 콘솔](../../sandboxes-web/secrets.md#configure-a-secret)에서 Anthropic 서비스용 키를 저장하세요. 일부 에이전트는 OAuth로 제공업체에 로그인하는 것도 지원합니다.

## 사용자 지정 시크릿

서비스가 기본 제공되지 않고 키트에도 정의되어 있지 않다면 사용자 지정 시크릿을 사용하세요. 자격 증명을 받을 수 있는 호스트를 직접 지정합니다.

예를 들어 에이전트가 회사 내부 트래커에서 이슈를 조회해야 한다면 트래커의 API 토큰과 호스트 이름으로 사용자 지정 시크릿을 만드세요.

[CLI로 사용자 지정 시크릿을 구성](../../sandboxes-cli/configuration/credentials/custom-secrets.md)하거나 [웹 콘솔에서 추가](../../sandboxes-web/secrets.md#add-a-custom-secret)하세요.

## 이미지와 도구의 자격 증명

비공개 이미지나 키트를 로컬로 풀하려면 [레지스트리 자격 증명](../../sandboxes-cli/configuration/credentials/registry-access.md)을 구성하세요.

로컬 MCP 게이트웨이는 에이전트를 대신해 MCP 서버에 연결할 때 자체 시크릿을 사용합니다. [MCP 도구](../mcp-tools.md)가 샌드박스에 연결되는 방식과 [MCP 시크릿](../../sandboxes-cli/mcp-gateway.md#manage-header-secrets)을 구성하는 방법을 참고하세요.
