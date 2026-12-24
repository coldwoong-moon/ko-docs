<!-- 원문: https://docs.docker.com/ai-governance/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 거버넌스

AI 거버넌스를 사용하면 조직 전체에서 로컬 샌드박스의 접근 규칙을 설정할 수 있습니다. 관리자는 에이전트가 도달할 수 있는 서비스, 샌드박스가 마운트할 수 있는 호스트 디렉터리, 에이전트가 사용할 수 있는 MCP 서버를 제어할 수 있습니다. 개발자도 자신의 컴퓨터에 있는 샌드박스의 네트워크 규칙을 설정할 수 있습니다.

두 환경에서 키트, 개발자의 규칙, 계정 정책이 연결에 미치는 영향은 [아웃바운드 네트워크 접근](../sandboxes/network-access.md)을 참고하세요.

## 문서 둘러보기

- [로컬 정책](local/index.md): 컴퓨터의 샌드박스가 도달할 수 있는 네트워크 대상을 제어합니다.
- [조직 거버넌스](organization/index.md): 조직의 샌드박스 정책, 감사 로그, 라이선스를 관리합니다.
- [문제 해결](troubleshooting.md): 거버넌스와 정책 문제를 진단합니다.
- [CLI 레퍼런스](https://docs.docker.com/reference/cli/sbx/policy/): 로컬 샌드박스 네트워크 규칙을 관리하는 `sbx policy` 명령과 옵션을 찾습니다.

## 규칙의 출처

### 로컬 정책과 키트

[로컬 네트워크 사전 설정](local/index.md#start-from-a-preset)에서 시작하고 키트가 제공하는 규칙을 살펴보세요. 조직에서 네트워크 정책을 강제한다면 [활성 규칙을 살펴보고](local/inspect.md) 샌드박스에 어떤 규칙이 적용되는지 확인하세요.

### 조직 거버넌스

조직에 [AI Governance 요금제](../subscription-billing/plans/ai-governance.md)가 있으면 관리자가 [조직 거버넌스](organization/index.md)로 규칙을 중앙에서 설정합니다. 라이선스가 있는 구성원에게 정책을 할당하고 [조직 감사 로그](organization/audit/index.md)에서 접근 결정을 검토하세요.

## 시작하기

개발자라면 한 샌드박스의 대상을 허용하고 차단하는 예제인 [로컬 정책 사용해 보기](local/try-it-out.md)부터 시작하세요.

관리자라면 [조직 거버넌스 시작하기](organization/get-started.md)부터 시작해 조직의 정책, 감사 로그, 라이선스, 로그인 강제, Docker Sandboxes를 설정하세요.
