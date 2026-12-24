<!-- 원문: https://docs.docker.com/sandboxes/security/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 보안 모델

로컬 샌드박스는 경량 가상 머신(microVM)에서 실행됩니다. 에이전트는 microVM 안에서 sudo로 패키지를 설치하고, 이미지를 빌드하고, 컨테이너를 실행할 수 있습니다. 컴퓨터에 대한 접근은 샌드박스와 어떤 리소스를 공유하는지에 따라 달라집니다.

## 신뢰 경계

- [직접 마운트된 작업 공간](../workspaces.md#share-a-directory-from-your-computer)은 공유 디렉터리에 대한 읽기-쓰기 접근 권한을 에이전트에 부여합니다. [클론 모드](isolation.md#clone-mode)에서는 호스트 저장소가 읽기 전용으로 마운트되고 에이전트는 비공개 클론을 편집합니다. 호스트 작업 공간 없이 샌드박스를 만들 수도 있습니다.
- 호스트 프록시는 [아웃바운드 네트워크 정책](../network-access.md)을 강제합니다. [자격 증명 주입](../credentials/injection.md)을 사용하는 서비스의 경우 프록시가 일치하는 HTTPS 요청에 관리형 자격 증명을 제공합니다. SSH 에이전트를 전달하면 VM의 프로세스가 호스트에 있는 키로 인증하도록 SSH 에이전트에 요청할 수 있습니다.
- 지원되는 에이전트는 기본적으로 [공유 스킬 저장소](../../sandboxes-cli/workflows/agent-skills.md)를 읽기 전용으로 마운트합니다. 생성할 때 `--skills` 또는 [`skills.defaultMode`](../../sandboxes-cli/configuration/settings.md#skillsdefaultmode)로 다른 모드를 선택할 수 있습니다.
- [MCP 도구](../mcp-tools.md)가 있는 에이전트는 MCP 게이트웨이를 통해 서버를 호출할 수 있습니다. 로컬 stdio 서버는 호스트에서 호스트 권한으로 실행됩니다. 서버를 등록할 때 도구가 호스트에서 무엇을 할 수 있는지 고려하세요.

### MicroVM 격리

이 토폴로지는 무엇이 microVM 전용인지, 무엇이 명시적으로 마운트되는지, 어떤 호스트 리소스가 에이전트의 접근 범위 밖에 남는지를 보여 줍니다.

microVM 격리 경계 살펴보기

구성 요소나 레이블이 붙은 연결을 선택하여 무엇이 전용이고, 마운트되어 있고, 접근할 수 없는지 확인하세요.

네트워크 정책과 자격 증명 주입을 거치는 아웃바운드 요청의 흐름을 따라가 보려면 [아키텍처](../architecture.md#follow-an-authenticated-request)를 참고하세요.

VM 내부의 커널, 네트워크 프로토콜, Docker 데몬에 대한 자세한 내용은 [격리 계층](isolation.md)을 참고하세요. 에이전트가 처음에 갖는 권한은 [기본 보안 상태](defaults.md)를 참고하세요.

## 에이전트 승인 프롬프트

일부 에이전트 키트는 명령마다 승인을 요청하지 않고 실행할 수 있는 모드로 에이전트를 시작합니다. 이 경우에도 샌드박스는 에이전트가 접근할 수 있는 파일과 서비스를 제한합니다. 이 제한 안에서 에이전트는 쓰기 가능한 작업 공간의 파일을 편집하거나 삭제하는 등 변경을 수행할 수 있습니다.

명령이 실행되기 전에 검토하려면 [사용하는 에이전트](../../sandboxes-cli/agents/index.md)의 권한 모드를 확인하세요. 예를 들어 [Claude Code 시작 명령](../../sandboxes-cli/agents/claude-code.md#default-startup-command)을 참고하세요.

## 보안 고려 사항

프로젝트에 쓰기 권한이 있는 에이전트는 나중에 컴퓨터에서 코드를 실행하는 파일을 변경할 수 있습니다. 빌드 스크립트, CI 구성, IDE 작업, 에이전트 설정을 실행하기 전에 변경 사항을 검토하세요. `.git/hooks`의 변경 사항은 `git diff`에 나타나지 않으므로 Git 훅은 따로 확인하세요. 쓰기 권한을 제어하는 방법은 [작업 공간 격리](isolation.md#workspace-isolation)를 참고하세요.

`sbx policy ls`로 샌드박스에 적용되는 [네트워크 규칙](../network-access.md)을 검토하세요. `*.googleapis.com` 같은 와일드카드는 에이전트에 필요한 것보다 더 많은 서비스에 대한 접근 권한을 부여할 수 있습니다. 규칙을 실제로 사용하는 대상으로 좁히세요.

키트는 샌드박스 안에서 root 권한으로 설치 명령을 실행합니다. 공급망 위험을 줄이기 위해 `sbx`는 키트 설치를 소스 허용 목록으로 제한하며, 기본값은 Docker Hub만 허용하는 것입니다. [키트 소스 제한하기](../../sandboxes-cli/use-kits.md#restrict-kit-sources)를 참고하세요.

샌드박스에 공유 스킬 저장소에 대한 쓰기 권한을 부여하면 그 에이전트가 다른 샌드박스에서 읽는 지침이나 스크립트를 변경할 수 있습니다. 샌드박스의 접근 모드를 선택하거나 사용하지 않도록 설정하려면 [에이전트 스킬 공유하기](../../sandboxes-cli/workflows/agent-skills.md)를 참고하세요.

## 조직 전체 제어

관리자는 라이선스가 있는 구성원의 로컬 샌드박스에 [조직 정책](../../ai-governance/organization/index.md)을 적용할 수 있습니다. 이 정책은 네트워크 접근, 파일 시스템 접근, 에이전트가 사용할 수 있는 MCP 도구를 관리할 수 있습니다.
