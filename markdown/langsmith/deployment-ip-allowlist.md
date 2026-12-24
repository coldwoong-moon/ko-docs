<!-- 원문: https://docs.langchain.com/langsmith/deployment-ip-allowlist | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server로의 인바운드 접근 제한하기

LangSmith Cloud의 Agent Server에 접근할 수 있는 IP 주소와 CIDR 범위를 제한합니다.

인바운드 IP 허용 목록은 Agent Server에 접근할 수 있는 IP 주소와 CIDR 범위를 제한합니다. 다른 모든 주소의 요청은 Agent Server 앞단의 게이트웨이에서 `403 Forbidden`을 받으며 Agent Server에 도달하지 못합니다.

인바운드 IP 허용 목록은 LangSmith Cloud의 GCP US, GCP EU, GCP APAC [리전](https://docs.langchain.com/langsmith/cloud-regions)에서만 사용할 수 있습니다.

!!! note

    전체 LangSmith 조직에 접근할 수 있는 주소를 제한하려면 [IP 허용 목록으로 접근 제한하기](https://docs.langchain.com/langsmith/ip-allowlist)를 참고하세요. 자체 방화벽에서 허용할, LangSmith Cloud 자체가 사용하는 주소는 [LangSmith Cloud IP 주소](https://docs.langchain.com/langsmith/cloud-ip-allowlist)를 참고하세요.

## 허용 목록의 적용 대상

허용 목록은 [사용자 지정 도메인](agent-server-custom-domain.md)이 있으면 이를 포함해 Agent Server의 URL로 오는 모든 요청에 적용됩니다. LangSmith에 도달하는 연결의 주소를 대조합니다. LangSmith는 `X-Forwarded-For` 헤더를 무시하므로 프록시, VPN, NAT 게이트웨이 뒤에 있는 클라이언트는 공용 이그레스 주소로 허용해야 합니다.

배포 상태 확인 같은 LangSmith 자체 서비스는 항상 Agent Server에 접근할 수 있습니다. 이러한 LangSmith 주소는 모든 LangSmith 조직이 공유하므로, 허용 목록은 자신의 조직에서 온 LangSmith 트래픽과 다른 조직의 트래픽을 구분할 수 없습니다. 허용 목록은 인증을 대신하지 않습니다. Agent Server에서 [인증](auth.md)을 활성화된 상태로 유지하세요.

!!! warning

    [Studio](studio.md)는 브라우저에서 Agent Server에 연결합니다. 허용 목록이 있는 Agent Server에서 Studio를 사용하려면 브라우저가 연결하는 주소를 허용하세요. 다른 주소의 요청은 Studio에서 네트워크 오류나 CORS 오류로 실패합니다.

## 사전 준비

- 허용 목록을 변경하려면 `workspaces:security-policy:manage` 권한과 `deployments:update` 권한이 필요합니다. [워크스페이스 관리자](rbac.md#workspace-admin) 역할에는 둘 다 포함되어 있습니다. 권한이 없는 멤버는 허용 목록을 볼 수 있지만 편집할 수 없습니다.
- Agent Server는 LangSmith Cloud의 GCP [리전](https://docs.langchain.com/langsmith/cloud-regions#region-urls)인 GCP US, GCP EU, GCP APAC 중 하나에서 실행되어야 합니다. AWS US 리전과 Azure US 리전의 Agent Server는 인바운드 IP 허용 목록을 지원하지 않습니다. 셀프 호스팅, 하이브리드, BYOC Agent Server도 지원하지 않습니다.
- 조직에서 인바운드 IP 허용 목록이 활성화되어 있어야 합니다. **Agent Server Settings**에 **Network Access**가 나타나지 않으면 [LangChain 지원팀에 문의](https://support.langchain.com)해 조직에서 사용할 수 있는지 확인하세요.

## 허용 목록 설정하기

1. **Agent Servers** 보기에서 Agent Server를 선택합니다.
1. 오른쪽 위에서 톱니바퀴 아이콘(**Agent Server Settings**)을 선택합니다.
1. **Network Access**에 IP 주소나 CIDR 범위를 입력한 다음 **Enter**를 누릅니다. 항목마다 반복합니다.
1. **Save**를 선택합니다.

저장하면 최신 이미지로 새 [리비전](agent-server-revisions.md)이 만들어지고 Agent Server가 다시 시작됩니다. 허용 목록은 리비전이 배포되면 적용되며, 보통 1분 이내입니다.

허용 목록을 제거하고 모든 주소를 허용하려면 모든 항목을 삭제하고 저장하세요.

### 항목 형식

각 항목은 단일 IPv4 또는 IPv6 주소이거나, `203.0.113.10` 또는 `198.51.100.0/24`처럼 호스트 비트가 없는 CIDR 범위입니다. 목록에는 최대 200개 항목을 담을 수 있습니다.

다음에 해당하는 항목이 있으면 LangSmith는 업데이트를 거부합니다.

- 유효한 IP 주소나 CIDR 범위가 아니거나, `198.51.100.1/24`처럼 호스트 비트가 설정되어 있습니다.
- `.0`이나 `.255`로 끝나는 단독 IPv4 주소입니다. 대신 `198.51.100.0/24`나 `198.51.100.255/32` 같은 CIDR 표기법을 사용하세요.
- 멀티캐스트 범위에 속하거나 겹칩니다.

### API로 허용 목록 설정하기

[컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)에 보내는 `PATCH /v2/deployments/{deployment_id}` 요청의 `allowed_ip_ranges` 필드에 전체 목록을 보내세요. 각 요청은 기존 목록을 대체합니다. 목록을 제거하려면 빈 목록을 보내세요.

```bash
curl -X PATCH "https://api.host.langchain.com/v2/deployments/$DEPLOYMENT_ID" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -d '{"allowed_ip_ranges": ["203.0.113.10", "198.51.100.0/24"]}'
```

GCP EU 리전과 GCP APAC 리전에서는 [컨트롤 플레인 API 레퍼런스](https://docs.langchain.com/langsmith/api-ref-control-plane#host)에 나열된 리전별 컨트롤 플레인 호스트를 사용하세요.

## 허용 목록 상태 확인하기

허용 목록이 설정되어 있는 동안 **Network Access**에 상태가 표시됩니다.

| 상태 | 의미 |
| --- | --- |
| Waiting for deploy | 목록이 저장되었으며 현재 리비전의 배포가 끝나면 적용됩니다. |
| Applying | 리비전이 배포되었고 게이트웨이가 목록을 적용하고 있습니다. |
| Active | 게이트웨이가 목록을 시행합니다. |
| Not applied | 목록이 저장되었지만 적용되지 않았습니다. 예를 들어 마지막 리비전이 실패한 경우입니다. 적용하려면 Agent Server를 다시 배포하세요. |
| Not enforced | 목록을 적용할 수 없었습니다. 지원팀에 문의하세요. |

## 함께 보기

- [Agent Server 관리하기](manage-agent-server.md)
- [IP 허용 목록으로 LangSmith 조직에 대한 접근 제한하기](https://docs.langchain.com/langsmith/ip-allowlist)
- [LangSmith Cloud IP 주소](https://docs.langchain.com/langsmith/cloud-ip-allowlist)
- [Agent Server 이그레스 IP 주소](cloud-platform-features.md#allowlist-ip-addresses)
