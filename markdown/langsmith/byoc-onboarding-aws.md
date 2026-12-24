<!-- 원문: https://docs.langchain.com/langsmith/byoc-onboarding-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS의 BYOC 온보딩

조직에 BYOC를 활성화하는 단계부터 워크스페이스를 만들고 비공개로 연결하는 단계까지, AWS 계정에 LangSmith BYOC 데이터 플레인을 설정합니다.

이 페이지는 AWS의 BYOC를 다룹니다. 다른 클라우드는 [GCP의 BYOC 온보딩](byoc-onboarding-gcp.md)이나 [Azure의 BYOC 온보딩](byoc-onboarding-azure.md)을 참고하세요.

## 시작하기 전에

LangChain이 AWS에 데이터 플레인을 프로비저닝하려면 먼저 다음이 필요합니다.

- **AWS의 LangSmith 조직**: [aws.smith.langchain.com](https://aws.smith.langchain.com)에서 조직을 만든 다음, BYOC를 활성화하도록 조직 ID를 LangChain 팀에 보냅니다.
- **AWS 계정**: LangChain은 LangSmith BYOC 전용의 새 계정을 권장하지만 필수는 아닙니다.
- **지원되는 리전**: [지원되는 AWS 리전](byoc.md#aws) 중 하나를 선택합니다.
- **IAM 역할과 외부 ID**: 외부 ID는 LangChain이 제공합니다. 이 ID로 [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)을 적용하면 LangChain이 데이터 플레인을 프로비저닝하고 관리하기 위해 맡는(assume) 역할이 만들어집니다. 반드시 이 모듈을 사용해야 합니다. [IAM 역할 만들기](#byoc-onboarding-on-aws)를 참고하세요.

## 데이터 플레인 설정하기

기본적으로 LangChain이 데이터 플레인용 VPC를 만듭니다. 네트워크를 직접 만들고 관리하려면 아래의 IAM 역할과 데이터 플레인을 만들기 전에 [AWS에서 자체 VPC 사용하기](byoc-byovpc-aws.md)를 따르세요.

1. **조직에 BYOC 활성화하기**

    [aws.smith.langchain.com](https://aws.smith.langchain.com)의 AWS LangSmith에서 조직을 만들거나 기존 조직을 재사용합니다.

    BYOC를 활성화하도록 조직 ID를 LangChain 팀에 보냅니다.

2. **IAM 역할 만들기**

    IAM 역할의 외부 ID는 LangChain이 제공합니다. **Settings > Data Planes**로 이동해 **Data Planes** 헤더 옆의 복사 버튼으로 복사합니다.

    복사한 외부 ID를 사용해 AWS 계정에 [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)을 적용합니다. 그러면 LangChain이 데이터 플레인을 프로비저닝하고 관리하기 위해 맡는(assume) 교차 계정 역할이 만들어집니다. 역할의 신뢰 정책은 `ExternalId` 조건에 이 값을 사용해야 합니다.

    BYOVPC를 사용한다면 `allow_vpc_creation_permissions = false`를 설정하고 `vpc_ids`에 VPC ID를 제공합니다. [권한이 축소된 IAM 역할 만들기](byoc-byovpc-aws.md#create-the-reduced-permission-iam-role)를 참고하세요.

    데이터 플레인을 자체 KMS 키로 암호화하려면 `cmk_service_key_arns`도 설정합니다. [자체 키 사용하기](byoc-byok-aws.md)를 참고하세요.

    !!! note

        LangChain은 LangSmith BYOC 전용의 새 AWS 계정을 권장합니다.

3. **데이터 플레인 만들기**

    **Settings > Data Planes**로 이동해 다음 매개변수로 데이터 플레인을 만듭니다.

    - **Name**: 소문자, 숫자, 하이픈으로 이루어진 최대 24자.
    - **AWS region**: [지원되는 리전](byoc.md#regions-and-cloud-providers) 중 하나.
    - **AWS IAM role ARN**: 이전 단계에서 만든 역할의 ARN으로, LangSmith가 고객의 계정에서 맡습니다.

    **Configuration**의 기본값은 대부분의 데이터 플레인에 적합합니다. 다음 설정을 변경할 수 있습니다.

    - **네트워크**: 기본적으로 LangSmith는 `10.20.0.0/16`처럼 `/16`부터 `/18`까지의 비공개 RFC 1918 CIDR 범위로 VPC를 만듭니다. 자체 VPC를 사용하려면 **Use existing VPC**를 선택하고 [VPC ID와 서브넷 ID](byoc-byovpc-aws.md#supply-the-vpc-and-subnet-ids)를 제공합니다. 로드 밸런서는 기본적으로 VPC 안에서만 연결할 수 있는 **Private**입니다. 애플리케이션에 공개 엔드포인트를 제공하려면 **Internet-facing**을 선택합니다. 자체 VPC를 사용하면 인터넷 연결 로드 밸런서에 공개 서브넷 ID가 필요합니다. 로드 밸런서 유형은 기본적으로 **Network Load Balancer**입니다. 자체 AWS WAF 웹 ACL을 연결하려면 **Application Load Balancer**를 선택합니다. ALB는 [AWS PrivateLink](byoc-operations-aws.md#connect-with-aws-privatelink)를 지원하지 않습니다. 유형은 생성한 뒤에 바꿀 수 없습니다.
    - **사용자 지정 도메인**: 기본적으로 데이터 플레인은 `<data plane ID>.aws.langchain-byoc.com`에서 제공됩니다. `langsmith.example.com` 같은 자체 호스트 이름으로 제공하려면 [사용자 지정 도메인 사용하기](#use-a-custom-domain)를 참고하세요. 호스트 이름은 생성한 뒤에 바꿀 수 없습니다.
    - **IAM 역할**: 기본적으로 LangSmith가 데이터 플레인 IAM 역할을 만듭니다. 직접 만든 역할을 사용하려면 **Use existing IAM roles**를 선택하고 [자체 IAM 역할 사용하기](byoc-byoiam-aws.md)를 따르세요.
    - **암호화 키**: 기본적으로 AWS 관리형 키가 저장된 데이터를 암호화합니다. 자체 KMS 키를 사용하려면 모든 서비스에 키 하나 또는 서비스별 키를 선택합니다. [자체 키 사용하기](byoc-byok-aws.md)를 참고하세요.
    - **샌드박스**: 기본적으로 꺼져 있습니다. Engine과 일부 평가자에 필요한 [샌드박스](sandboxes.md)를 실행하려면 켜세요.
    - **EKS API 접근**: 새 데이터 플레인은 기본적으로 PrivateLink를 통해 EKS API에 연결합니다.
    - **태그**: LangSmith가 만드는 AWS 리소스에 적용할 사용자 지정 태그로, 최대 40개입니다. 키는 고유해야 하며 값은 비어 있어도 됩니다. AWS와 LangSmith 시스템 태그는 예약되어 있습니다.

    데이터 플레인이 활성화된 뒤에는 유지 관리 기간, TTL 보존, 인그레스 허용 목록을 변경할 수 있습니다. [데이터 플레인 설정](byoc-operations-aws.md#data-plane-settings)을 참고하세요.

4. **프로비저닝 기다리기**

    LangChain이 고객을 대신해 인프라를 프로비저닝합니다. 데이터 플레인은 `Requested`에서 `Provisioning`을 거쳐 `Active`로 바뀝니다.

    BYOVPC에서는 LangSmith가 프로비저닝 전에 VPC와 서브넷을 검증한 다음 VPC 안에 워크로드 인프라를 만듭니다.

    !!! note

        데이터 플레인을 처음부터 끝까지 프로비저닝하는 데는 약 60~90분이 걸립니다.

    **Settings > Data Planes**에서 상태를 확인합니다. 데이터 플레인이 `Provisioning Failed`로 바뀌면 LangChain 팀에 문의하세요.

5. **비공개 연결 설정하기**

    데이터 플레인은 기본적으로 비공개 엔드포인트로 프로비저닝되므로, 연결하려면 Tailscale, AWS PrivateLink, VPC 피어링 같은 비공개 연결이 필요합니다.

    API URL은 **Settings > Data Planes**에서 찾을 수 있습니다.

    워크스페이스를 열었을 때 다음 화면이 보이면 사용 중인 컴퓨터가 그 워크스페이스의 데이터 플레인에 네트워크로 접근할 수 없는 것입니다. LangSmith 프런트엔드는 브라우저에서 실행되며 데이터 플레인을 직접 호출하므로, 컴퓨터가 데이터 플레인의 비공개 엔드포인트에 연결할 수 있는 네트워크에 있어야 합니다. 비공개 연결 수단으로 연결한 다음 페이지를 새로 고치세요.

    연결되어 있는데도 Chrome이나 Edge에서 이 화면이 계속 보이면 브라우저가 요청을 차단하고 있을 수 있습니다. [Chrome과 Edge에서 로컬 네트워크 접근 허용하기](byoc-usage.md#allow-local-network-access-in-chrome-and-edge)를 참고하세요.

    ![You may not have network access to this workspace라는 제목의 LangSmith 오류 화면. LangSmith가 선택한 워크스페이스의 데이터 플레인에 연결할 수 없다고 알리고, 다른 워크스페이스를 데이터 플레인별로 묶어 나열합니다. 연결할 수 있는 데이터 플레인에는 녹색 헤더와 활성화된 Switch 버튼이 있습니다. 연결할 수 없는 데이터 플레인에는 빨간색 헤더와 비활성화된 Switch 버튼이 있습니다.](../../langsmith/img/byoc-data-plane-unreachable.png.webp)

    이 화면에서 연결할 수 있는 데이터 플레인의 워크스페이스로 전환할 수 있으며, 클라우드 워크스페이스여도 됩니다.

    다른 AWS 계정의 애플리케이션에서 데이터 플레인에 연결하려면 [교차 계정 접근](byoc-operations-aws.md#cross-account-access)을 참고하세요.

6. **워크스페이스 만들기**

    새 데이터 플레인 안에 `dp-<data_plane_name>`이라는 워크스페이스가 자동으로 프로비저닝됩니다. 데이터 플레인에 연결할 수 있게 되기 전에는 이 워크스페이스에 접근할 수 없습니다.

    데이터 플레인에 워크스페이스를 추가로 만들 수 있습니다. 워크스페이스를 만들 때마다 대상 데이터 플레인을 선택하세요. 워크스페이스는 정확히 하나의 데이터 플레인에 속하고, 데이터 플레인은 여러 워크스페이스를 담을 수 있습니다.

    !!! warning

        워크스페이스를 만들 때 올바른 데이터 플레인을 신중하게 선택하세요. 생성한 뒤에는 워크스페이스를 다른 데이터 플레인으로 옮길 수 없습니다.

7. **(선택 사항) 기존 데이터 마이그레이션하기**

    기존 LangSmith 클라우드나 [셀프 호스팅](self-hosted.md) 인스턴스에서 옮기는 경우 사용자, 역할, 데이터셋, 프롬프트, 실험, 주석 대기열 구성, 자동화 규칙, 대시보드, Fleet 리소스를 복사할 수 있습니다. 트레이스 마이그레이션은 AWS에서 지원됩니다. LangChain 팀에 문의해 일정을 잡으세요.

    자세한 내용은 [BYOC로 마이그레이션하기](byoc-migration.md)를 참고하세요.

## 사용자 지정 도메인 사용하기

사용자 지정 도메인을 사용하면 데이터 플레인과 그 API URL, MCP 엔드포인트가 고객이 소유한 호스트 이름으로 제공됩니다. 인증서와 공개 DNS 레코드는 고객이 관리합니다.

### 요구 사항

- **호스트 이름**: 다음을 모두 충족하는 DNS 이름입니다.

    - `langsmith.example.com`처럼 고객이 제어하는 도메인에 있습니다.
    - `langchain-byoc.com`, `smithbox.dev`, `langchain.com`, `langchain.dev`에 속하지 않습니다.
    - 조직의 다른 데이터 플레인이 사용하지 않습니다.

- **ACM 인증서**: 다음을 모두 충족하는 AWS Certificate Manager 인증서입니다.

    - 상태가 `ISSUED`입니다. ACM에서 요청하거나 자체 인증서를 가져올 수 있습니다.
    - 데이터 플레인 리전에 있고, IAM 역할이 있는 AWS 계정에 있습니다.
    - 이름으로 또는 `*.example.com` 같은 와일드카드로 호스트 이름을 포함합니다. [0으로 스케일링되는 배포](byoc-serverless-dedicated.md#enable-scale-to-zero)를 사용하거나 나중에 활성화할 수 있다면 `*.<hostname>`도 포함해야 합니다. 예: `*.langsmith.example.com`.
    - `managed_by=langsmith` 태그가 있습니다. [`langsmith-byoc-role`](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role) 역할은 이 태그가 있는 인증서만 읽을 수 있습니다.

LangSmith는 인증서를 데이터 플레인 로드 밸런서에 연결합니다. 인증서를 변경, 갱신, 삭제하지 않습니다.

!!! warning

    사용자 지정 도메인을 사용하면 인증서와 DNS 레코드를 고객이 관리합니다. 만료되거나 취소되었거나 유효하지 않은 인증서, 또는 고객이 관리하는 DNS 레코드, 영역, 제공자로 인한 다운타임은 LangChain이 책임지지 않습니다.

### 사용자 지정 도메인 설정하기

1. ACM에서 인증서를 요청하거나 가져온 다음 `managed_by=langsmith` 태그를 추가합니다.
2. [데이터 플레인을 만들](#byoc-onboarding-on-aws) 때 **Configuration** 아래의 **Custom domain**을 엽니다. **Custom hostname**과 **ACM certificate ARN**을 입력합니다. API에서는 생성 요청에 설정합니다. LangSmith는 데이터 플레인을 만들기 전에 인증서를 확인합니다.
3. 로드 밸런서가 생성되면 추가할 DNS 레코드를 찾습니다.

    - **LangSmith에서**: **Settings > Data Planes**로 이동해 데이터 플레인에서 **Settings**를 선택하고 **Custom Domain** 탭을 엽니다.
    - **API로**: `GET /orgs/current/data-planes/<id>`에서 `custom_domain.dns_records`를 읽습니다.

4. 호스트 이름의 DNS 영역에 레코드를 추가합니다. 호스트 이름이 로드 밸런서를 가리키는 `CNAME` 레코드를 추가하고, 0으로 스케일링되는 배포를 사용한다면 `*.<hostname>`용 레코드도 추가합니다. 데이터 플레인이 실행되는 동안 레코드를 유지하세요.

LangSmith는 사용자 지정 도메인에 대한 공개 DNS 레코드를 만들지 않습니다. 비공개 로드 밸런서를 사용하면 LangSmith가 데이터 플레인 VPC에 호스트 이름용 비공개 Route 53 호스팅 영역도 만듭니다. 다른 네트워크에는 여전히 호스트 이름을 로드 밸런서로 확인하는 레코드가 필요합니다. [교차 계정 접근](byoc-operations-aws.md#cross-account-access)을 참고하세요.

### 인증서 갱신하기

ACM은 DNS 검증으로 발급한 인증서를 갱신합니다. 가져온 인증서는 기존 인증서가 만료되기 전에 새 인증서를 같은 ARN으로 다시 가져오세요. 로드 밸런서가 같은 ARN을 계속 사용하므로 LangSmith에서 변경할 것은 없습니다.

## 다음 단계

- [데이터 플레인 사용하기](byoc-usage.md): 애플리케이션과 API 클라이언트가 올바른 엔드포인트를 가리키게 합니다.
- [AWS의 BYOC 아키텍처](byoc-architecture-aws.md): LangChain이 프로비저닝하는 항목과 플레인이 통신하는 방식을 다룹니다.
