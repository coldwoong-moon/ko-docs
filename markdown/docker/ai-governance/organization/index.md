<!-- 원문: https://docs.docker.com/ai-governance/organization/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 거버넌스

**구독:** AI Governance<br>
**대상:** 관리자

조직 거버넌스를 사용하면 관리자가 조직 전체에서 샌드박스가 할 수 있는 일을 제어할 수 있습니다. 개발자마다 로컬 정책으로 결정하는 대신, Docker Home에서 규칙을 한 번 설정하면 거버넌스가 적용되는 모든 개발자의 컴퓨터에 있는 샌드박스에 적용됩니다. 조직 정책은 기본적으로 거부하므로, 해당 샌드박스는 정책이 허용하는 것에만 도달하고, 마운트하고, 사용할 수 있습니다.

## 조직 거버넌스의 작동 방식

조직 거버넌스는 세 부분으로 구성됩니다. 라이선스와 로그인 강제는 누구에게 거버넌스가 적용되는지 결정하고, 조직 정책은 그 사용자의 샌드박스가 할 수 있는 일을 제어하며, 감사 로그는 정책이 내린 결정을 기록합니다.

### 라이선스와 로그인 강제

조직 거버넌스는 AI Governance 라이선스가 있는 조직 구성원에게 적용됩니다. 라이선스는 Docker Home에서 선택한 구성원에게 할당하거나, 자동 라이선스 할당을 켠 경우 구성원이 Docker Sandboxes에 로그인할 때 자동으로 할당합니다. 자세한 내용은 [라이선스 관리하기](../../accounts/organization/manage/manage-licenses.md)를 참고하세요. 각 정책은 조직 전체에 적용하거나 선택한 팀에만 적용할 수 있습니다.

개발자가 개인 계정으로 Docker Sandboxes에 로그인하면 규칙을 피할 수 있습니다. [로그인 강제](sign-in-enforcement.md)는 관리 대상 컴퓨터에서 조직 구성원만 샌드박스를 사용하도록 허용해 이 허점을 막습니다.

### 조직 정책

조직 정책은 샌드박스가 도달할 수 있는 대상, 개발자가 마운트할 수 있는 호스트 경로, 개발자가 등록하고 사용할 수 있는 MCP 서버를 제어합니다. Docker Home에서 만들거나 [AI Governance API](https://docs.docker.com/reference/api/ai-governance/)를 통해 프로그래밍 방식으로 만듭니다. 자세한 내용은 [조직 정책](policies/index.md)을 참고하세요.

### 감사 로그

[감사 로그](audit/index.md)는 각 샌드박스 요청에 대한 정책 결정 같은 조직의 거버넌스 활동을 기록합니다. Docker Home에서 보고 내보내거나 SIEM으로 전달할 수 있습니다.

## 개발자 경험

개발자는 계속 같은 `sbx` 명령을 사용합니다. 조직 정책이 강제되면 `sbx policy ls`의 상태 줄에 `Governance: Managed by <org>`가 표시되고, 관리자의 허용 규칙만 접근을 허용하므로 개발자 컴퓨터의 로컬 및 키트 허용 규칙은 더 이상 적용되지 않습니다. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](policies/index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요. 정책이 차단한 요청은 `Blocked by org policy`를 반환하며, [지원 메시지](manage-governance.md#configure-a-support-message)를 구성했다면 그 뒤에 이어서 표시됩니다.

## 시작하기

조직 거버넌스를 단계별로 설정하려면 [조직 거버넌스 시작하기](get-started.md)를 참고하세요. AI Governance 요금제를 이용하려면 [Docker 영업팀에 문의](https://www.docker.com/products/ai-governance/#contact-sales)하세요.
