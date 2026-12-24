<!-- 원문: https://docs.docker.com/ai-governance/organization/manage-governance/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 거버넌스 관리하기

**구독:** AI Governance<br>
**대상:** 관리자

Docker Home의 **Manage** 페이지는 AI 거버넌스가 조직에 적용되는 방식을 제어합니다. Docker가 샌드박스 활동을 기록하고 조직 정책을 강제할지, 정책이 구성원을 차단할 때 무엇이 표시될지, AI Governance 라이선스가 없는 구성원이 Docker Sandboxes를 사용할 수 있는지를 결정합니다.

## AI 거버넌스 켜기

AI Governance 요금제가 있으면 Docker가 조직 전체의 샌드박스 활동을 감사하기만 할지, 조직 정책도 강제할지 선택합니다. 조직 정책은 AI 거버넌스가 강제할 때만 효력이 있습니다. 샌드박스에 거버넌스를 적용하는 방식을 선택하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **AI Platform**을 펼치고 **Manage**를 선택합니다.
1. 모드를 선택합니다.

    - **Audit only**는 조직 정책을 강제하지 않고 AI Governance 라이선스가 있는 구성원의 활동을 기록합니다. 각 컴퓨터의 로컬 규칙은 계속 적용됩니다. 정책이 준비되기 전에 샌드박스가 하는 일을 검토하려면 이 모드를 선택하세요.
    - **Enforce policies**는 AI Governance 라이선스가 있는 구성원의 활동을 기록하고 조직 정책을 강제합니다. 해당 정책이 허용하지 않는 것은 모두 거부됩니다. 정책이 준비되면 이 모드를 선택하세요. 확인하려면 **Enforce**를 선택합니다.

1. **Save**를 선택합니다.

변경 사항은 몇 분 이내에 적용됩니다. 거버넌스가 적용되는 개발자는 파일 시스템 정책 없이 Docker Sandboxes를 사용할 수 없으므로, 파일 시스템 정책을 만들지 않은 상태에서 **Enforce policies**를 선택하면 Docker Home이 먼저 경고합니다.

Docker가 기록하는 활동을 검토하려면 [감사 로그](audit/index.md)를 참고하세요.

## 지원 메시지 구성하기

조직 소유자는 조직 정책이 샌드박스 동작을 차단할 때 정책 거부 세부 정보 뒤에 표시되는 지원 메시지를 선택적으로 추가할 수 있습니다. [AI Governance 라이선스가 없는 구성원을 차단](#block-members-without-a-license)하면 Docker가 해당 구성원의 Docker Sandboxes 사용을 차단할 때도 지원 메시지를 표시합니다. 이 메시지로 구성원에게 내부 지원 채널, 티켓 대기열, 보안 담당자를 안내하세요.

메시지를 설정하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **AI Platform**을 펼치고 **Manage**를 선택합니다.
1. **Support message**에 최대 500자를 입력합니다.

    **Support message**는 **Enforce policies**가 선택된 경우에만 편집할 수 있습니다. 자세한 내용은 [AI 거버넌스 켜기](#turn-on-ai-governance)를 참고하세요.

1. **Save**를 선택합니다.

Docker는 조직 정책으로 인한 거부, [승인이 필요한 정책](policies/network.md#approval-required-access)이 차단한 요청, 라이선스가 없어 차단된 구성원에 대해서만 메시지를 표시합니다. 비워 두면 Docker는 추가 연락처 문구 없이 정책 거부를 표시합니다.

## 라이선스가 없는 구성원 차단하기

기본적으로 AI Governance 라이선스가 없는 구성원은 Docker Sandboxes를 계속 사용할 수 있으며, 조직 정책이 적용되지 않습니다. 대신 이러한 구성원의 Docker Sandboxes 사용을 차단할 수 있습니다.

라이선스가 없는 구성원을 차단하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **AI Platform**을 펼치고 **Manage**를 선택합니다.
1. **Block Docker Sandboxes for members without an AI governance license**를 선택합니다.

    이 옵션은 **Enforce policies**가 선택된 경우에만 선택할 수 있습니다. 자세한 내용은 [AI 거버넌스 켜기](#turn-on-ai-governance)를 참고하세요.

1. 확인하려면 **Block members**를 선택합니다.
1. **Save**를 선택합니다.

차단된 구성원은 AI Governance 라이선스를 받을 때까지 Docker Sandboxes를 사용할 수 없습니다. [자동 라이선스 할당](../../accounts/organization/manage/manage-licenses.md#automatic-assignment)이 켜져 있으면 Docker는 구성원이 Docker Sandboxes를 사용할 때 라이선스를 할당하고, 더 할당할 라이선스가 없을 때만 차단합니다. [지원 메시지](#configure-a-support-message)를 구성했다면 차단된 구성원에게 표시됩니다.
