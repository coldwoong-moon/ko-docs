<!-- 원문: https://docs.langchain.com/langsmith/agent-server-custom-domain | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server에 사용자 지정 도메인 설정하기

소유한 하위 도메인을 LangSmith Cloud의 Agent Server에 연결합니다.

사용자 지정 도메인을 사용하면 클라이언트가 소유한 하위 도메인으로 [Agent Server](deploy-to-cloud.md)에 접근할 수 있습니다. 기본 Agent Server URL도 계속 동작합니다.

## 사전 준비

- LangSmith Cloud에서 전용 컴퓨팅을 사용하는 유료 Agent Server를 사용하세요. 조직과 배포에서 이 기능을 사용할 수 있어야 합니다. 사용자 지정 도메인은 미리 보기 빌드, 무료 체험, scale-to-zero, BYOC, 하이브리드, 셀프 호스팅 배포에서 지원되지 않습니다.
- 배포를 업데이트할 권한(`deployments:update`)과 하위 도메인의 DNS 레코드를 편집할 권한이 필요합니다.
- Agent Server마다 `agent.example.com` 같은 정확한 하위 도메인 하나를 사용하세요. `https://`나 경로 없이 호스트 이름만 입력하세요. 루트 도메인과 와일드카드는 지원되지 않습니다.

**Agent Server Settings**에 **Custom Domain**이 나타나지 않으면 [LangChain 지원팀에 문의](https://support.langchain.com)해 Agent Server에서 사용할 수 있는지 확인하세요.

## 도메인 추가하고 확인하기

하위 도메인을 연결하려면 다음과 같이 합니다.

1. **Agent Servers**에서 Agent Server를 선택합니다. 톱니바퀴 아이콘(**Agent Server Settings**)을 선택합니다.
1. **Custom Domain**에 하위 도메인을 입력하고 **Add domain**을 선택합니다.
1. DNS 제공자에서 LangSmith에 표시된 이름과 값을 사용해 두 레코드를 모두 추가합니다.

    - **CNAME**: 하위 도메인이 표시된 대상을 직접 가리키게 합니다. 제공자가 프록시를 제공한다면 레코드를 DNS 전용으로 설정하세요.
    - **TXT**: 소유권을 증명하기 위해 표시된 레코드를 직접 추가합니다. 확인 후에도 레코드를 유지하세요.

1. **Verify DNS**를 선택합니다. 확인에 실패하면 두 레코드가 표시된 이름 및 값과 일치하는지 확인하세요. DNS 변경 사항이 전파될 때까지 기다린 다음 다시 시도하세요.
1. 상태가 **Issuing certificate**에서 **Live**로 바뀔 때까지 기다립니다. 상태가 **Failed**로 표시되면 **Custom Domain**에서 오류를 확인하세요. LangSmith는 인증서 발급을 자동으로 재시도합니다.
1. 상태가 **Live**가 되면 클라이언트를 전환하기 전에 사용자 지정 도메인으로 HTTPS 요청을 테스트합니다.

사용자 지정 도메인 변경은 다른 Agent Server 설정과 별도로 적용됩니다. **Save**를 선택할 필요가 없습니다.

![하위 도메인을 추가하고, DNS 레코드를 찾고, 상태가 Live가 될 때까지 확인하는 방법을 보여 주는 Agent Server 설정.](../../langsmith/img/agent-server-custom-domain-light.gif.webp)

*Agent Server Settings에서 사용자 지정 도메인을 추가하고 DNS를 확인합니다. 녹화 화면에는 예시 DNS 값이 사용되었습니다.*

## 도메인 제거하기

사용자 지정 도메인을 제거하기 전에 클라이언트를 기본 Agent Server URL로 다시 전환하세요. **Custom Domain**에서 **Remove domain**을 선택한 다음 확인합니다. LangSmith가 라우트를 제거하면 사용자 지정 도메인으로의 HTTPS 요청이 동작하지 않습니다. 하위 도메인을 재사용하려면 정리가 끝날 때까지 기다린 뒤 LangSmith가 제공하는 새 TXT 레코드를 사용하세요.

## 함께 보기

- [Agent Server 관리하기](manage-agent-server.md)
- [Agent Server로의 인바운드 접근 제한하기](deployment-ip-allowlist.md)
