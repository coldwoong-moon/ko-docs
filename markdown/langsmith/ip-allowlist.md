<!-- 원문: https://docs.langchain.com/langsmith/ip-allowlist | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# IP 허용 목록으로 접근 제한하기

LangSmith Cloud 조직에 대한 접근을 승인된 IP 주소와 CIDR 범위의 요청으로 제한합니다.

IP 허용 목록은 LangSmith 조직에 대한 접근을 승인한 IP 주소와 CIDR 범위의 요청으로 제한합니다. 다른 주소의 요청은 `403 Forbidden`을 받습니다.

대신 Agent Server에 도달할 수 있는 주소를 제한하려면 [Agent Server에 대한 인바운드 접근 제한하기](deployment-ip-allowlist.md)를 참고하세요. 자체 방화벽에서 허용할 LangSmith Cloud 자체의 주소는 [LangSmith Cloud IP 주소](cloud-ip-allowlist.md)를 참고하세요.

!!! note

    IP 허용 목록은 요청 시 [LangSmith Cloud](cloud.md) 조직에서 사용할 수 있습니다. 조직에서 활성화하려면 LangChain 계정 팀이나 [영업 팀](https://www.langchain.com/contact-sales)에 문의하세요.

## 허용 목록의 적용 대상

허용 목록이 활성화되면 LangSmith는 다음에서 목록 외부 주소의 요청을 거부합니다.

- LangSmith 웹 앱
- REST API와 LangSmith SDK
- OpenTelemetry 엔드포인트(`/otel/v1/traces`)를 포함한 트레이스 수집

허용 목록은 조직의 모든 워크스페이스와 개인 액세스 토큰 및 서비스 키를 포함한 모든 자격 증명 유형에 적용됩니다.

!!! warning

    LangSmith로 트레이스를 보내는 모든 서버나 서비스가 허용 목록에 있어야 합니다. 목록 외부 주소의 요청은 거부되므로, 허용 목록이 적용되는 즉시 해당 서버의 수집이 중단됩니다.

## 사전 준비 사항

- 조직의 IP 허용 목록은 LangChain이 활성화해야 합니다. 직접 켤 수는 없습니다. 활성화 여부를 확인하려면 [현재 조직 정보 가져오기](https://docs.langchain.com/langsmith/smith-api/orgs/get-current-organization-info)를 호출하고 응답에서 `"ip_allowlist_enabled": true`를 찾으세요.
- 허용 목록을 변경하려면 `organization:security-policy:manage` 권한이 필요합니다. [Organization Admin](rbac.md#organization-admin) 및 [Organization Operator](rbac.md#organization-operator) 역할에 이 권한이 포함됩니다.
- 개인 조직은 IP 허용 목록을 지원하지 않습니다.

## 허용 목록 설정하기

허용 목록은 API를 통해 구성합니다. [현재 조직 정보 업데이트하기](https://docs.langchain.com/langsmith/smith-api/orgs/update-current-organization-info) 엔드포인트의 `ip_allowlist` 필드에 허용할 항목의 전체 목록을 보내세요. 각 요청은 기존 목록을 대체합니다. 조직에 아직 허용 목록이 활성화되지 않았다면 요청은 `403 Forbidden`을 반환합니다.

```bash
curl -X PATCH https://api.smith.langchain.com/api/v1/orgs/current/info \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Organization-Id: $LANGSMITH_ORGANIZATION_ID" \
  -H "Content-Type: application/json" \
  -d '{"ip_allowlist": ["203.0.113.10", "198.51.100.0/24"]}'
```

리전 배포의 경우 리전 호스트(`eu.api.smith.langchain.com`, `apac.api.smith.langchain.com` 또는 `aws.api.smith.langchain.com`)의 같은 경로로 요청을 보내세요.

현재 목록을 보려면 [현재 조직 정보 가져오기](https://docs.langchain.com/langsmith/smith-api/orgs/get-current-organization-info)를 호출하고 `ip_allowlist` 필드를 읽으세요.

### 항목 형식

각 항목은 단일 IP 주소 또는 CIDR 범위입니다. IPv4와 IPv6를 모두 지원합니다. 목록에는 최대 200개의 항목을 담을 수 있습니다.

다음에 해당하는 항목이 있으면 LangSmith는 업데이트를 거부합니다.

- 유효한 IP 주소나 CIDR 범위가 아닌 경우
- `.0` 또는 `.255`로 끝나는 단독 IPv4 주소인 경우. 이는 보통 네트워크 주소나 브로드캐스트 주소를 실수로 입력했음을 뜻합니다. 해당 범위나 호스트를 허용하려는 의도라면 `198.51.100.0/24` 또는 `198.51.100.255/32` 같은 CIDR 표기법을 사용하세요.
- 멀티캐스트 범위 `224.0.0.0/4`에 속하거나 겹치는 경우

### 잠금 방지

업데이트를 보내는 IP 주소가 새 목록 안에 있어야 합니다. 그렇지 않으면 스스로 접근이 차단되지 않도록 LangSmith가 `400 Bad Request`로 업데이트를 거부합니다. 현재 주소를 포함하는 항목을 추가하고 다시 시도하세요.

이 검사는 LangSmith가 확인하는 요청의 공인 IP 주소를 사용합니다. VPN, 프록시 또는 NAT 게이트웨이 뒤에 있다면 컴퓨터의 로컬 주소가 아니라 게이트웨이의 공인 IP입니다.

## 허용 목록 제거하기

허용 목록 적용을 중지하려면 `ip_allowlist`를 빈 목록으로 설정하세요.

```bash
curl -X PATCH https://api.smith.langchain.com/api/v1/orgs/current/info \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Organization-Id: $LANGSMITH_ORGANIZATION_ID" \
  -H "Content-Type: application/json" \
  -d '{"ip_allowlist": []}'
```

빈 목록은 모든 IP 주소의 요청을 허용합니다.
