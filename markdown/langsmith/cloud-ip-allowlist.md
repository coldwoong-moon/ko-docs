<!-- 원문: https://docs.langchain.com/langsmith/cloud-ip-allowlist | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Cloud IP 주소

LangSmith Cloud의 고정 이그레스 및 인그레스 IP 주소와, 이를 방화벽이나 VPC 구성의 허용 목록에 추가하는 방법을 설명합니다.

LangSmith Cloud는 고정 IP 주소로 트래픽을 보내고 받습니다. LangSmith가 엔드포인트에 접근하고 네트워크가 LangSmith에 접근할 수 있도록 방화벽이나 VPC 구성의 허용 목록에 이 주소를 추가하세요.

!!! note

    LangSmith 조직에 접근할 수 있는 주소를 제한하려면 [IP 허용 목록으로 접근 제한하기](ip-allowlist.md)를 참고하세요. LangSmith Cloud의 GCP 리전에 배포한 Agent Server에 접근할 수 있는 주소를 제한하려면 [Agent Server의 인바운드 접근 제한하기](deployment-ip-allowlist.md)를 참고하세요.

## LangChain SaaS에서 나가는 이그레스

LangSmith 서비스에서 인터넷으로 나가는 트래픽은 NAT 게이트웨이를 거쳐 라우팅되며 다음 IP 주소에서 시작됩니다. Vertex AI 요청은 [Vertex AI 접근 허용하기](#allow-vertex-ai-access)에 설명된 대로 다른 경로를 사용할 수 있습니다.

!!! note

    [LangSmith Agent Server](agent-server.md)의 에이전트는 [별도의 IP 목록](cloud-platform-features.md#allowlist-ip-addresses)으로 이그레스합니다.

| GCP US | GCP EU | GCP APAC | AWS US | AZURE US |
| --- | --- | --- | --- | --- |
| 34.59.65.97 | 34.13.192.67 | 34.151.89.217 | 18.188.147.158 | 9.234.98.209 |
| 34.67.51.221 | 34.147.105.64 | 34.116.97.4 | 18.219.86.202 |  |
| 34.46.212.37 | 34.90.22.166 | 34.151.162.199 | 3.21.57.192 |  |
| 34.132.150.88 | 34.147.36.213 | 34.116.66.129 |  |  |
| 35.188.222.201 | 34.32.137.113 | 35.189.8.125 |  |  |
| 34.58.194.127 | 34.91.238.184 | 35.201.9.237 |  |  |
| 34.59.97.173 | 35.204.101.241 | 35.189.57.29 |  |  |
| 104.198.162.55 | 35.204.48.32 | 34.40.198.11 |  |  |
| 34.71.41.140 |  |  |  |  |
| 34.71.43.131 |  |  |  |  |
| 34.72.23.45 |  |  |  |  |

이 IP 주소를 허용 목록에 추가하면 자체 AzureOpenAI 서비스나 Playground 또는 Online Evaluation에 필요한 다른 엔드포인트에 연결할 때 유용할 수 있습니다.

### Vertex AI 접근 허용하기

GCP의 LangSmith SaaS에서 Vertex AI로 연결하는 경우 공용 이그레스 IP를 허용 목록에 추가하는 것만으로는 VPC Service Controls를 충족하지 못할 수 있습니다. Private Google Access는 NAT 게이트웨이의 공용 IP 주소를 사용하는 대신 Google API 트래픽을 Google 네트워크 안에 유지합니다. Google의 [소스 IP 접근 지침](https://docs.cloud.google.com/vpc-service-controls/docs/access-level-design#granting_access_based_on_source_ip)을 참고하세요.

LangSmith SaaS 리전에 해당하는 소스 프로젝트에 대해 VPC Service Controls 인그레스 규칙을 구성하세요.

| LangSmith SaaS 리전 | 소스 GCP 프로젝트 ID | 인그레스 규칙용 소스 프로젝트 번호 |
| -------------------- | --------------------- | -------------------------------------- |
| US (`smith.langchain.com`) | `langchain-prod` | `projects/83409505503` |
| EU (`eu.smith.langchain.com`) | `langchain-prod` | `projects/83409505503` |
| APAC (`apac.smith.langchain.com`) | `langchain-apac-prod` | `projects/774533884377` |

이 소스 프로젝트는 US, EU, APAC GCP SaaS 리전에서의 Vertex AI 연결 전용입니다. 인그레스 규칙에는 프로젝트 ID가 아니라 숫자 형식의 `projects/PROJECT_NUMBER` 값을 사용하세요. 규칙을 호출하는 신원, 대상 프로젝트, 필요한 Vertex AI 작업으로 제한하세요. 연결에는 여전히 적절한 IAM 권한이 필요합니다. Google의 [인그레스 규칙 구성](https://docs.cloud.google.com/vpc-service-controls/docs/ingress-egress-rules)을 참고하세요.

소스 프로젝트는 Vertex AI 모델의 리전이 아니라 LangSmith SaaS 리전을 기준으로 선택하세요. 파드나 노드를 확장해도 소스 프로젝트 번호는 바뀌지 않습니다. 소스 워크로드나 VPC 네트워크를 다른 프로젝트로 옮기면 필요한 허용 목록이 바뀔 수 있습니다.

## 이그레스 IP 목록

허용 목록 업데이트를 자동화하려면 <a href="/langsmith/egress-ip-addresses.json" target="_blank" rel="noopener noreferrer">이그레스 IP 목록(JSON)</a>을 가져오세요.

`addresses`를 다음 기준으로 필터링하세요.

- `service`: `langsmith` 또는 `langsmith-deployment`(배포된 에이전트).
- `cloud`: `gcp`, `aws`, `azure`.
- `region`: `us`, `eu`, `apac`.

일치하는 모든 `cidr`를 허용 목록에 추가하세요. 나열된 주소는 현재 또는 향후에 사용될 수 있습니다. 주기적으로 폴링하고 `version`을 비교해 변경을 감지하세요. 방화벽 규칙을 업데이트하기 전에 추가 및 제거된 항목을 검토하세요.

## LangChain SaaS로 들어오는 인그레스

LangChain 엔드포인트는 다음 고정 IP 주소에 매핑됩니다. 트래픽은 **GCP 로드 밸런서**(US/EU/APAC), `centralus`의 **Azure** 인그레스, 또는 **AWS US**의 경우 `us-east-2`의 **Network Load Balancer**(API 및 게이트웨이 호스트 이름)에서 종료됩니다.

| GCP US                | GCP EU              | GCP APAC             | AWS US        | Azure      |
| --------------------- | ------------------- | -------------------- | ------------- | ---------- |
| 34.8.121.39           | 34.95.92.214        | 34.149.149.213       | 3.129.27.169  | 20.106.1.6 |
| 34.107.251.234        | 34.13.73.122        |                      | 13.58.107.119 |            |
|                       |                     |                      | 16.59.151.49  |            |
|                       |                     |                      | 16.59.98.147  |            |
|                       |                     |                      | 3.134.146.243 |            |
|                       |                     |                      | 3.150.87.246  |            |
| 34.56.47.75 (신규)     | 34.32.254.168 (신규) | 34.151.160.163 (신규) |               |            |

사설 네트워크가 LangSmith Cloud(`api.smith.langchain.com`, `smith.langchain.com`, `beacon.langchain.com`, `eu.api.smith.langchain.com`, `eu.smith.langchain.com`, `eu.beacon.langchain.com`, `apac.api.smith.langchain.com`, `apac.smith.langchain.com`, `apac.beacon.langchain.com`, `azure.smith.langchain.com`, `azure.api.smith.langchain.com`, `beacon.azure.langchain.com`, `aws.api.smith.langchain.com`, `aws.smith.langchain.com`)에 접근할 수 있도록 해당 리전 열의 모든 주소를 허용 목록에 추가하세요.

에어갭 환경이 아닌 셀프 호스팅 LangSmith와 Agent Server 배포는 [라이선스 확인과 사용량 보고](self-host-egress.md#billing-telemetry)에 Beacon을 사용합니다. 호스트 이름 기반 규칙에서는 SDK 추적을 포함한 LangSmith Cloud UI나 API를 위해 Beacon 호스트 이름을 허용 목록에 추가할 필요가 없습니다. Beacon은 모든 리전에서 UI 및 API와 같은 IP 주소를 공유하므로, IP 기반 규칙에서는 해당 리전 열의 모든 주소를 유지하세요.

GCP US, EU, APAC는 마지막 행의 추가 주소(`34.56.47.75`, `34.32.254.168`, `34.151.160.163`)로 이전하고 있습니다. 지금 이 주소들을 추가하세요. 현재 GCP 주소는 2027년 2월 10일까지 이 호스트 이름을 계속 서비스합니다. 그날 이후에는 호스트 이름이 추가 주소만 사용합니다. 호스트 이름이 더 이상 현재 GCP 주소로 해석되지 않는 것을 확인한 뒤에만 허용 목록에서 그 주소를 제거하세요. AWS US와 Azure 주소는 바뀌지 않습니다.

이 목록은 LangSmith Cloud 전용입니다. BYOC나 셀프 호스팅 배포는 자체 환경의 로드 밸런서를 사용합니다. BYOC 컨트롤 플레인 연결을 포함해 사설 네트워크가 공용 인터넷으로 Cloud에 접근한다면 해당 리전의 Cloud 주소를 허용 목록에 추가하세요. AWS PrivateLink, GCP Private Service Connect, Azure Private Link는 이 주소를 사용하지 않습니다.
