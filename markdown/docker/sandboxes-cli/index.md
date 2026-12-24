<!-- 원문: https://docs.docker.com/sandboxes-cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sandboxes CLI

`sbx`를 사용하여 컴퓨터나 클라우드 샌드박스에서 코딩 에이전트를 시작합니다. CLI와 로컬 샌드박스 컴퓨팅은 상업적 작업을 포함하여 무료로 사용할 수 있습니다. 클라우드 컴퓨팅을 사용하려면 [sbx flex 또는 sbx +를 선택](../sandboxes-web/signup.md#choose-a-plan)하세요.

거버넌스 구독이 있는 조직의 관리자는 개발자들의 컴퓨터에 있는 로컬 샌드박스에 대해 [네트워크, 파일 시스템, MCP 정책을 관리](../ai-governance/organization/index.md)할 수 있습니다.

## 시작하기

[CLI를 설치](install.md)하고 로그인하세요. 코딩 에이전트를 시작하려면 [모델 소스를 선택](start.md)하세요.

| 환경 | 용도 | 시작하기 |
| --- | --- | --- |
| 로컬 샌드박스 | 컴퓨터의 파일과 지원되는 하드웨어로 작업 | [로컬 샌드박스 살펴보기](get-started.md) |
| 클라우드 샌드박스 | 로컬 가상화 없이 Docker 관리형 컴퓨팅에서 실행 | [클라우드에서 시작하기](cloud/index.md#get-started) |

두 환경은 자격 증명, 네트워크 정책, 수명 주기 제어가 서로 분리되어 있습니다. 워크플로를 조정하기 전에 [로컬 샌드박스와 클라우드 샌드박스 비교](../sandboxes/local-and-cloud.md)를 참고하세요.

애플리케이션에서 로컬 및 클라우드 샌드박스를 만들고 관리하려면 [Sandboxes API와 SDK](../sandboxes-api/index.md)를 참고하세요.

## 문서 둘러보기

클라우드 전용 명령과 설정은 [클라우드 샌드박스](cloud/index.md)를 참고하세요.

- [에이전트](agents/index.md): 에이전트를 선택하고 로컬 샌드박스에 맞게 구성합니다.
- [워크플로](workflows/index.md): 샌드박스에서 Git, 로컬 개발 도구, 인증, 자동화를 사용합니다.
- [구성](configuration/index.md): 자격 증명, 프로젝트 환경, GPU 패스스루, 업스트림 프록시를 관리합니다.
- [통합](integrations/index.md): SSH를 통해 편집기와 애플리케이션을 샌드박스에 연결합니다.
- [MCP 도구](mcp-gateway.md): 시작할 때 MCP 서버를 선택하거나 실행 중인 샌드박스에 연결합니다.
- [키트](use-kits.md): CLI로 워크로드 키트를 실행하고 믹스인을 추가합니다.
- [아키텍처](../sandboxes/architecture.md): microVM 격리, 작업 공간 마운트, 네트워킹을 이해합니다.
- [보안](../sandboxes/security/index.md): 격리, 자격 증명 처리, 네트워크 정책을 검토합니다.
- [CLI 레퍼런스](https://docs.docker.com/reference/cli/sbx/): `sbx` CLI의 명령과 옵션을 찾습니다.
- [문제 해결](troubleshooting.md): 일반적인 문제를 진단하고 해결 방법을 찾습니다.
- [FAQ](faq.md): 네트워크 요구 사항, 원격 측정, 로컬 샌드박스 설정에 대한 답을 찾습니다.

## 피드백

버그를 신고하거나 기능을 요청하려면 [github.com/docker/sbx-releases/issues](https://github.com/docker/sbx-releases/issues)에서 이슈를 여세요.
