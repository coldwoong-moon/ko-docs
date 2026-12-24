<!-- 원문: https://docs.docker.com/sandboxes/local-and-cloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 샌드박스와 클라우드 샌드박스

로컬 샌드박스는 자신의 컴퓨터에서 실행됩니다. 클라우드 샌드박스는 Docker가 관리하는 인프라에서 실행되며 컴퓨터가 오프라인일 때도 계속 작업할 수 있습니다. CLI는 두 환경 모두에서 작동합니다. 웹 콘솔에서는 CLI로 만든 것을 포함한 클라우드 샌드박스를 열 수 있습니다.

## 실행 위치 선택하기

로컬 샌드박스는 컴퓨터와 [디렉터리를 공유](workspaces.md)할 수 있으므로 에이전트의 변경 사항이 편집기에 나타납니다. GPU나 USB 장치처럼 지원되는 하드웨어도 공유할 수 있습니다. Docker는 사용자 머신의 컴퓨팅 사용량을 측정하지 않습니다.

클라우드 샌드박스에는 자체 파일 시스템이 있습니다. 그곳에 저장소를 클론하거나 에이전트가 작업할 파일을 복사해 넣으세요.

| 리소스 | 로컬 | 클라우드 |
| --- | --- | --- |
| 컴퓨팅 | 자신의 머신의 CPU와 메모리를 사용합니다 | 계정에서 사용할 수 있는 [클라우드 컴퓨팅 크기와 플랫폼](../sandboxes-cli/cloud/usage.md#choose-resources-and-platform)을 사용합니다 |
| 게시된 서비스 | 호스트의 포트로 접근할 수 있습니다 | 공개 HTTPS URL로 접근할 수 있습니다 |
| [관리형 시크릿](credentials/storage.md) | CLI가 로컬 시크릿 저장소에서 읽습니다 | CLI가 클라우드 시크릿 저장소에서 읽습니다. 웹 콘솔에는 별도로 저장된 시크릿이 있습니다. |
| [아웃바운드 네트워크 접근](network-access.md) | 머신에 있는 규칙으로 시작합니다 | 클라우드 계정 및 샌드박스 정책을 사용합니다 |
| [Model Context Protocol(MCP) 도구](mcp-tools.md) | 머신에 등록된 서버를 사용합니다 | CLI나 웹 콘솔에서 시작할 때 서버를 선택합니다 |

이미 로컬 CLI 워크플로가 있다면 클라우드에서 실행할 때 바꿔야 할 옵션을 [로컬 시작 명령 조정하기](../sandboxes-cli/cloud/usage.md#adapt-a-local-launch)에서 확인하세요.

## 클라우드 컴퓨팅 선택하기

워크로드에 충분한 CPU와 메모리가 있는 크기를 선택하세요. sbx flex와 sbx + 모두에서 종량제 크기는 크기와 실행 시간에 따라 요금이 청구됩니다. sbx +에서는 계정당 샌드박스 하나에 대해 추가 컴퓨팅 요금 없이 포함(included) 유형을 선택할 수도 있습니다. 키트에 더 많은 리소스가 필요하면 더 큰 크기를 선택하세요. [샌드박스 컴퓨팅](../subscription-billing/plans/docker-sandboxes.md#sandbox-compute)을 참고하세요.

[CLI](../sandboxes-cli/cloud/lifetimes.md)에서는 요금제에 포함된 샌드박스가 기한 없이 시작되고 종량제 샌드박스의 기본값은 1시간입니다. [웹 콘솔](../sandboxes-web/sandboxes.md#choose-a-lifetime)에서는 모든 크기의 기본값이 1시간입니다. 샌드박스를 만들 때 다른 [수명](lifecycle.md#sandbox-lifetimes)을 선택할 수 있습니다.

요금제에 포함된 컴퓨팅에서 Docker AI Models를 사용하려면 [웹 콘솔에서 시작](get-started.md#use-your-included-sandbox)하세요. CLI에서 사용할 수 있는 크기와 키트 제한은 [리소스와 플랫폼 선택하기](../sandboxes-cli/cloud/usage.md#choose-resources-and-platform)를 참고하세요.

## 다른 환경에서 작업 이어 가기

같은 키트로 샌드박스를 시작하면 새로운 환경이 만들어집니다. 기존 샌드박스에 설치한 도구와 저장한 파일을 유지하려면 [로컬과 클라우드 사이에서 파일 시스템을 옮기세요](local-handoff.md).

작업을 중단했다가 같은 샌드박스로 돌아오는 방법은 [샌드박스 수명 주기](lifecycle.md)를 참고하세요.
