<!-- 원문: https://docs.langchain.com/langsmith/byoc-networking-gcp | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GCP의 BYOC 네트워킹

LangSmith BYOC가 GCP 프로젝트에 만드는 네트워크, 고객의 네트워크를 연결하는 방법, 데이터 플레인에서 나가는 트래픽을 설명합니다.

LangSmith는 GCP 프로젝트에 BYOC 데이터 플레인마다 VPC 하나를 만듭니다. 이 페이지는 VPC의 주소 범위, 고객의 네트워크를 연결하는 방법, Google 네트워크 안에 머무는 트래픽과 인터넷이 필요한 트래픽을 설명합니다. LangSmith가 배포하는 그 밖의 모든 항목은 [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)를 참고하세요.

!!! note

    GCP의 BYOC는 [베타](release-stages.md)입니다. 네트워크 세부 사항은 릴리스마다 바뀔 수 있습니다. 이 페이지의 값은 현재 기본값입니다.

## 주소 범위

모든 서브넷은 직접 선택하는 `vpc_cidr`에서 나오며, 범위는 `/16`부터 `/18`까지입니다. 모든 서브넷에 Private Google Access가 켜져 있습니다.

| 범위 | 크기 | 용도 |
|-------|------|-----|
| GKE 서브넷 | 첫 번째 `/20` | GKE 노드. |
| 엔드포인트 서브넷 | `/24` | Memorystore용 Private Service Connect 엔드포인트. |
| 컨트롤 플레인 엔드포인트 서브넷 | `/24` | `us-central1`에 있는 LangSmith 컨트롤 플레인으로 가는 Private Service Connect 엔드포인트. |
| Private services access | `/20` | Cloud SQL 비공개 IP를 위해 Google 서비스와 피어링됨. |
| GKE 파드 | `/18` | GKE 서브넷의 보조 범위로, Private services access 범위 다음의 첫 번째 `/18`. |

`/18` VPC에는 파드 범위를 둘 공간이 없으므로 파드가 `192.168.0.0/18`을 사용하며, VPC는 그 범위와 겹치면 안 됩니다. 모든 범위를 VPC 안에 두려면 `/17`이나 `/16`을 사용하세요.

GKE 서비스는 VPC에서 범위를 가져가지 않습니다. GKE가 Google 관리 범위인 `34.118.224.0/20`을 할당하며, 이 범위는 클러스터 안에만 머물고 VPC 피어링으로 내보내지지 않습니다. 이전 데이터 플레인은 파드에 `192.168.0.0/18`, 서비스에 `192.168.64.0/18`을 계속 사용합니다.

VPC는 사용자 지정 서브넷을 가진 하나의 리전 VPC입니다. Cloud NAT는 고정 외부 IP 주소 하나를 사용하므로, 데이터 플레인의 트래픽을 받으려면 이 주소를 허용 목록에 추가하면 됩니다. Cloud NAT 로깅은 오류만 기록하도록 설정되어 있습니다.

## 고객의 네트워크 연결하기

데이터 플레인 엔드포인트는 기본적으로 내부용입니다. GKE 서브넷에 있는 내부 패스스루 로드 밸런서이며 전역 접근이 켜져 있어, 연결된 네트워크의 어느 리전에 있는 클라이언트든 연결할 수 있습니다. 공개와 내부 중 어느 것을 쓸지는 [데이터 플레인을 만들](byoc-onboarding-gcp.md#choose-a-public-or-internal-endpoint) 때 선택합니다.

내부 엔드포인트에 연결하려면 다음을 수행합니다.

- VPC 피어링이나 Cloud VPN 등으로 **고객의 네트워크를 데이터 플레인 VPC에 연결합니다**. 피어링은 GKE 파드 범위를 포함한 서브넷 경로를 교환하므로 고객의 네트워크와 겹치지 않는 `vpc_cidr`을 선택하세요. `/18` VPC를 사용하면 고객의 네트워크가 `192.168.0.0/18`과도 겹치면 안 됩니다.
- **고객의 네트워크에서 호스트 이름이 확인되게 합니다.** 주소 레코드는 데이터 플레인 VPC만 볼 수 있는 비공개 영역에 있으므로 비공개 주소가 공개되는 일은 없습니다.

MTU가 더 작은 네트워크를 연결한다면 VPC [MTU](#mtu)를 그에 맞게 설정하세요. 그 네트워크가 데이터 플레인 VPC로 기본 경로를 내보내더라도 Google API 트래픽은 여전히 [Private Google Access](#private-google-access)를 사용하고, 그 밖의 모든 이그레스는 가져온 경로를 따릅니다.

## MTU

VPC는 GCP 기본 MTU인 1460바이트를 사용합니다. 1440바이트의 허브 VPC나 인터커넥트처럼 MTU가 더 작은 네트워크에 VPC를 연결한다면 데이터 플레인을 만들 때 `mtu_bytes`를 설정하세요. LangSmith는 1300에서 8896까지 받습니다.

## Private Service Connect

- LangChain은 `us-central1`에 서비스 연결(service attachment)을 게시합니다. LangSmith는 데이터 플레인을 프로비저닝하는 동안 고객의 프로젝트를 수락 목록에 자동으로 추가합니다. 프로젝트를 직접 허용 목록에 추가할 필요가 없습니다.
- 데이터 플레인은 엔드포인트를 만듭니다. 엔드포인트는 컨트롤 플레인 엔드포인트 서브넷의 내부 주소와 서비스 연결로 가는 전달 규칙으로 이루어집니다. 다른 리전의 데이터 플레인은 전역 접근으로 엔드포인트에 연결합니다.
- 데이터 플레인 VPC에서만 보이는 `us-central1.p.api.smith.langchain.com`의 비공개 DNS 영역이 엔드포인트를 가리킵니다.
- Private Service Connect는 데이터 플레인에서 컨트롤 플레인으로 가는 트래픽만 전달합니다. 컨트롤 플레인은 GKE의 DNS 기반 엔드포인트로 클러스터에 연결합니다.

## Private Google Access

데이터 플레인은 `private.googleapis.com`으로 Google API에 연결하므로, 그 트래픽은 Google 네트워크 안에 머물고 VPC의 기본 경로에 의존하지 않습니다. LangSmith는 데이터 플레인 VPC에 다음을 만듭니다.

- **경로**: `199.36.153.8/30`(`private.googleapis.com`)과 `34.126.0.0/18`(일부 Google API의 직접 연결)이며, 둘 다 다음 홉은 기본 인터넷 게이트웨이입니다. 이름은 `langsmith-`로 시작합니다.
- **비공개 DNS 영역**: `googleapis.com`, `pkg.dev`, `gcr.io`가 `private.googleapis.com`으로 확인됩니다. `rep.googleapis.com` 영역은 `aiplatform.us-central1.rep.googleapis.com` 같은 리전 엔드포인트가 공개 주소를 유지하게 합니다. 이 영역들은 데이터 플레인 VPC에서만 보입니다.

이 경로는 피어링된 네트워크에서 가져온 것을 포함해 기본 경로보다 더 구체적입니다. 따라서 Secret Manager, Cloud Storage, Workload Identity, Cloud Logging, 그리고 Artifact Registry에서 이미지를 가져오는 트래픽은 그 네트워크를 거치지 않습니다. VPC 피어링은 다음 홉이 기본 인터넷 게이트웨이인 경로를 교환하지 않으므로 피어링된 네트워크는 이 경로를 학습하지 않으며 DNS도 바뀌지 않습니다.

## DNS와 인그레스

- **호스트 이름**: `<first 8 characters of the data plane ID>.gcp.langchain-byoc.com`입니다. 상위 영역은 LangChain이 소유합니다.
- **공개 영역**: 고객의 프로젝트에 있는 호스트 이름용 공개 Cloud DNS 영역으로, LangChain이 상위 영역에서 위임합니다.
- **공개 엔드포인트**: 외부 패스스루 로드 밸런서입니다. 호스트 이름이 인터넷에서 확인됩니다.
- **내부 엔드포인트**(기본값): GKE 서브넷의 내부 패스스루 로드 밸런서이며 전역 접근이 켜져 있습니다. 주소 레코드는 데이터 플레인 VPC에서만 보이는 비공개 영역에 있으므로 비공개 주소가 공개되는 일은 없습니다. 공개 영역은 위임과 인증서 챌린지를 위해 유지됩니다.
- **인그레스 허용 목록**: 선택적으로, 로드 밸런서가 직접 고른 소스 범위의 트래픽만 받게 할 수 있습니다. [인그레스 허용 목록](byoc-onboarding-gcp.md#ingress-allowlist)을 참고하세요.
- **TLS**: Let's Encrypt 인증서입니다. HTTP는 HTTPS로 리디렉션됩니다.
- **사용자 지정 도메인**: [사용자 지정 도메인](byoc-onboarding-gcp.md#use-a-custom-domain)을 사용하면 호스트 이름은 고객의 것입니다. LangSmith는 그 호스트 이름에 대해 공개 영역이나 Let's Encrypt 인증서를 만들지 않으며, 게이트웨이는 Secret Manager에 있는 고객의 인증서를 제공합니다. 내부 엔드포인트에서는 비공개 영역이 데이터 플레인 VPC 안에서 고객의 호스트 이름을 확인합니다.
- **게이트웨이 강화**: 게이트웨이는 라우팅하기 전에 경로를 정규화하고, 100 MiB를 넘는 요청 본문을 거부하고, 게이트웨이 파드마다 요청 수를 제한하고, `TRACE`, `TRACK`, `CONNECT`를 거부합니다.
- **컨트롤 플레인 경로**: 로그인 같은 경로는 Private Service Connect를 통해 컨트롤 플레인으로 전달됩니다.

## 컨테이너 이미지

LangSmith와 추가 기능은 LangChain의 Artifact Registry 저장소인 `us-docker.pkg.dev/langchain-artifacts/langsmith-byoc`에서 Private Google Access를 통해 이미지를 가져옵니다. 추가 기능은 cert-manager, trust-manager, External Secrets, Istio, KEDA입니다. Docker Hub, Quay, GitHub Container Registry에서 가져오는 이미지는 없습니다.

## 아웃바운드 트래픽

다음 트래픽에는 인터넷 접근이 필요하지 않습니다.

- **컨트롤 플레인**: Private Service Connect.
- **Google API와 이미지**: Private Google Access.
- **Cloud SQL과 Memorystore**: 비공개 IP와 Private Service Connect.

그 밖의 모든 이그레스는 VPC의 기본 경로로 나갑니다. 기본 경로는 Cloud NAT이거나, 고객의 네트워크에서 기본 경로를 가져왔다면 그 네트워크입니다. 네트워크에서 이 트래픽을 필터링한다면 다음 대상을 허용하세요.

| 기능 | 대상 |
|---------|--------------|
| 모델 제공자 | 워크스페이스가 사용하는 LLM 제공자. 예를 들어 `api.openai.com`과 `api.anthropic.com`, Azure OpenAI(`<resource>.openai.azure.com`), Amazon Bedrock(`bedrock-runtime.<region>.amazonaws.com`), 사용자 지정 기본 URL이 있습니다. Vertex AI의 Gemini를 포함한 Vertex AI에는 리전 엔드포인트 `aiplatform.<region>.rep.googleapis.com`만 허용하세요. Gemini Developer API(`generativelanguage.googleapis.com`)는 Private Google Access를 거치므로 항목이 필요 없습니다. |
| 인증서 | TCP 443의 `acme-v02.api.letsencrypt.org`, 그리고 DNS-01 전파 확인을 위해 TCP와 UDP 53의 `1.1.1.1`과 `8.8.8.8`로 가는 DNS. |
| GitHub에서 배포 빌드 | `github.com`, `api.github.com`, `codeload.github.com`, `pypi.org`, `files.pythonhosted.org`, `registry.npmjs.org`, 그리고 프로젝트가 사용하는 모든 패키지 인덱스나 git 호스트. |
| 에이전트 코드와 샌드박스 코드 | 코드가 호출하는 도구, API, 패키지 인덱스. |
| 웹훅, 알림, MCP 서버, 통합 | 직접 구성하는 URL. 예: `events.pagerduty.com`, `slack.com`. |

네트워크에서 TLS를 검사한다면 이 대상을 검사에서 제외하세요. 데이터 플레인의 워크로드는 고객의 검사용 CA를 신뢰하지 않습니다.

## 함께 보기

- [GCP의 BYOC 아키텍처](byoc-architecture-gcp.md)
- [GCP의 BYOC 온보딩](byoc-onboarding-gcp.md)
