<!-- 원문: https://docs.langchain.com/langsmith/cloud-private-connectivity | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사설 연결

AWS PrivateLink, GCP Private Service Connect, Azure Private Link를 사용해 트래픽을 공용 인터넷에 노출하지 않고 LangSmith Cloud에 연결합니다.

!!! info

    [**Enterprise 전용입니다.**](https://docs.langchain.com/langsmith/pricing-plans) 사설 연결은 Enterprise 고객만 사용할 수 있습니다. 이 기능을 활성화하려면 계정 담당자나 [sales@langchain.dev](mailto:sales@langchain.dev)에 문의하세요.

Enterprise 고객은 [AWS PrivateLink](#aws-privatelink), [GCP Private Service Connect(PSC)](#gcp-private-service-connect), [Azure Private Link](#azure-private-link)를 사용해 트래픽을 공용 인터넷에 노출하지 않고 LangSmith에 연결할 수 있습니다.

## AWS PrivateLink

**AWS** 고객은 [AWS PrivateLink](https://docs.aws.amazon.com/vpc/latest/privatelink/)로 LangSmith에 연결해 어느 VPC에서든 사설 연결을 사용할 수 있습니다. 리전 간 연결은 기본으로 지원됩니다.

### 엔드포인트 서비스 이름

| 리전 | 서비스 이름 |
|--------|-------------|
| US (`us-east-2`) | `com.amazonaws.vpce.us-east-2.vpce-svc-054f37092752bff6b` |

### 설정

**1. 접근 요청하기:** 계정 담당자나 [sales@langchain.dev](mailto:sales@langchain.dev)에 AWS 계정 ID를 알려 주세요. LangChain이 엔드포인트 서비스의 허용된 보안 주체 목록에 계정을 추가합니다.

**2. 인터페이스 VPC 엔드포인트를 만듭니다**(AWS 계정에서). VPC CIDR(또는 LangSmith에 접근해야 하는 인스턴스)에서 들어오는 **TCP 443 인바운드**를 허용하는 보안 그룹을 연결하세요.

=== "AWS CLI"

    ```bash
    aws ec2 create-vpc-endpoint \
      --vpc-id <YOUR_VPC_ID> \
      --service-name <SERVICE_NAME_FROM_TABLE_ABOVE> \
      --vpc-endpoint-type Interface \
      --subnet-ids <YOUR_SUBNET_IDS> \
      --security-group-ids <YOUR_SECURITY_GROUP_ID> \
      --region <YOUR_REGION>
    ```

=== "Terraform"

    ```hcl
    resource "aws_vpc_endpoint" "langsmith" {
      vpc_id              = "<YOUR_VPC_ID>"
      service_name        = "<SERVICE_NAME_FROM_TABLE_ABOVE>"
      vpc_endpoint_type   = "Interface"
      subnet_ids          = ["<YOUR_SUBNET_IDS>"]
      security_group_ids  = ["<YOUR_SECURITY_GROUP_ID>"]
    }
    ```

**3. 수락을 기다립니다.** LangChain이 연결을 수락합니다. 엔드포인트 상태가 `pendingAcceptance`에서 `available`로 바뀝니다. 수락된 뒤 변경 사항이 완전히 전파되도록 몇 분 기다렸다가 연결을 시험하세요.

### DNS 구성하기

VPC 안에서 `aws.api.smith.langchain.com`이 VPC 엔드포인트의 프라이빗 DNS 이름으로 해석되도록 DNS를 구성하세요. Route 53 프라이빗 호스팅 영역, 사내 DNS 리졸버, VPC에서 접근할 수 있는 DNS 서버 등 어떤 사설 DNS 솔루션이든 사용할 수 있습니다.

먼저 엔드포인트의 DNS 이름을 가져옵니다.

```bash
aws ec2 describe-vpc-endpoints \
  --vpc-endpoint-ids <YOUR_ENDPOINT_ID> \
  --query 'VpcEndpoints[0].DnsEntries[0].DnsName' \
  --output text --region <YOUR_REGION>
```

그런 다음 `aws.api.smith.langchain.com`이 그 DNS 이름을 가리키도록 CNAME 레코드를 만드세요. 다음은 Route 53을 사용하는 예제입니다.

=== "AWS CLI"

    ```bash
    aws route53 create-hosted-zone \
      --name aws.api.smith.langchain.com \
      --vpc VPCRegion=<YOUR_REGION>,VPCId=<YOUR_VPC_ID> \
      --caller-reference langsmith-privatelink-$(date +%s) \
      --hosted-zone-config PrivateZone=true

    aws route53 change-resource-record-sets \
      --hosted-zone-id <HOSTED_ZONE_ID> \
      --change-batch '{
        "Changes": [{
          "Action": "CREATE",
          "ResourceRecordSet": {
            "Name": "aws.api.smith.langchain.com",
            "Type": "CNAME",
            "TTL": 300,
            "ResourceRecords": [{"Value": "<ENDPOINT_DNS_NAME>"}]
          }
        }]
      }'
    ```

=== "Terraform"

    ```hcl
    resource "aws_route53_zone" "langsmith_privatelink" {
      name = "aws.api.smith.langchain.com"

      vpc {
        vpc_id = "<YOUR_VPC_ID>"
      }
    }

    resource "aws_route53_record" "langsmith_privatelink" {
      zone_id = aws_route53_zone.langsmith_privatelink.zone_id
      name    = "aws.api.smith.langchain.com"
      type    = "CNAME"
      ttl     = 300
      records = [aws_vpc_endpoint.langsmith.dns_entry[0]["dns_name"]]
    }
    ```

### 연결 확인하기

VPC의 EC2 인스턴스나 컨테이너에서 다음을 실행하세요.

```bash
curl https://aws.api.smith.langchain.com/ok
```

## GCP Private Service Connect

**GCP**의 Enterprise 고객은 [Private Service Connect(PSC)](https://cloud.google.com/vpc/docs/private-service-connect)로 LangSmith에 연결해 트래픽을 공용 인터넷에 노출하지 않고 사설 연결을 사용할 수 있습니다.

### 서비스 연결 URI

다음 서비스 연결(service attachment) URI를 사용해 VPC에 PSC 엔드포인트를 만드세요.

| 리전 | 서비스 연결 URI |
|--------|----------------------|
| US (`us-central1`) | `projects/langchain-prod/regions/us-central1/serviceAttachments/gateway-psc-publish` |
| EU (`europe-west4`) | `projects/langchain-prod/regions/europe-west4/serviceAttachments/gateway-psc-publish` |
| APAC (`australia-southeast1`) | `projects/langchain-apac-prod/regions/australia-southeast1/serviceAttachments/gateway-psc-publish` |

### PSC 도메인

설정한 뒤 다음 도메인을 사용해 PSC 연결로 LangSmith에 접속하세요.

| 리전 | 도메인 |
|--------|--------|
| US | `us-central1.p.api.smith.langchain.com` |
| EU | `europe-west4.p.api.smith.langchain.com` |
| APAC | `australia-southeast1.p.api.smith.langchain.com` |

### 설정

**접근 요청하기:** 계정 담당자나 [sales@langchain.dev](mailto:sales@langchain.dev)에 GCP 프로젝트 ID를 알려 주세요. LangChain이 서비스 연결의 허용된 소비자 목록에 프로젝트를 추가합니다.

접근이 허용되면 gcloud CLI나 Terraform을 사용해 PSC 엔드포인트를 만들고 DNS를 구성하세요.

### PSC 엔드포인트 만들기

서비스 연결을 대상으로 하는 전달 규칙을 VPC에 만드세요.

=== "gcloud CLI"

    ```bash
    # Create the PSC endpoint
    gcloud compute forwarding-rules create langsmith-psc-endpoint \
      --region=<REGION> \
      --network=<YOUR_VPC_NETWORK> \
      --subnet=<YOUR_SUBNET> \
      --target-service-attachment=projects/langchain-prod/regions/<REGION>/serviceAttachments/gateway-psc-publish \
      --load-balancing-scheme=""

    # Get the assigned IP address
    gcloud compute forwarding-rules describe langsmith-psc-endpoint \
      --region=<REGION> \
      --format="value(IPAddress)"
    ```

=== "Terraform"

    ```hcl
    resource "google_compute_forwarding_rule" "langsmith_psc" {
      name                  = "langsmith-psc-endpoint"
      project               = "<YOUR_PROJECT_ID>"
      region                = "<REGION>"
      network               = "<YOUR_VPC_NETWORK>"
      subnetwork            = "<YOUR_SUBNET>"
      target                = "projects/langchain-prod/regions/<REGION>/serviceAttachments/gateway-psc-publish"
      load_balancing_scheme = ""
    }
    ```

### DNS 구성하기

VPC에 비공개 DNS 영역을 만들고 PSC 엔드포인트 IP를 가리키는 A 레코드를 추가하세요.

=== "gcloud CLI"

    ```bash
    # Create a private DNS zone
    gcloud dns managed-zones create langsmith-psc \
      --dns-name="<REGION>.p.api.smith.langchain.com." \
      --visibility=private \
      --networks=<YOUR_VPC_NETWORK>

    # Add an A record pointing to the PSC endpoint IP
    gcloud dns record-sets create "<REGION>.p.api.smith.langchain.com." \
      --zone=langsmith-psc \
      --type=A \
      --rrdatas=<PSC_ENDPOINT_IP>
    ```

=== "Terraform"

    ```hcl
    resource "google_dns_managed_zone" "langsmith_psc" {
      name        = "langsmith-psc"
      project     = "<YOUR_PROJECT_ID>"
      dns_name    = "<REGION>.p.api.smith.langchain.com."
      visibility  = "private"

      private_visibility_config {
        networks {
          network_url = "<YOUR_VPC_NETWORK_SELF_LINK>"
        }
      }
    }

    resource "google_dns_record_set" "langsmith_psc" {
      name         = "<REGION>.p.api.smith.langchain.com."
      project      = "<YOUR_PROJECT_ID>"
      managed_zone = google_dns_managed_zone.langsmith_psc.name
      type         = "A"
      ttl          = 300
      rrdatas      = [google_compute_forwarding_rule.langsmith_psc.ip_address]
    }
    ```

### 연결 확인하기

VPC의 VM에서 다음을 실행하세요.

```bash
curl https://<REGION>.p.api.smith.langchain.com/ok
```

## Azure Private Link

**Azure** 고객은 [Azure Private Link](https://learn.microsoft.com/en-us/azure/private-link/private-link-overview)를 통해 LangSmith Azure SaaS API에 연결할 수 있습니다. 가상 네트워크(VNet)의 프라이빗 엔드포인트가 LangSmith Private Link 서비스에 연결됩니다.

### 접근 요청하기

계정 담당자나 [sales@langchain.dev](mailto:sales@langchain.dev)에 Azure 구독 ID와 원하는 엔드포인트 리전을 알려 주세요. LangChain이 Private Link 서비스의 자동 승인 목록에 구독을 추가합니다. 서비스 리소스 ID도 LangChain이 제공합니다.

프라이빗 엔드포인트를 만들기 전에 구독 접근이 활성화되었다는 LangChain의 확인을 기다리세요. 허용 목록에 있는 구독의 새 연결은 자동으로 승인됩니다. 다른 구독의 연결은 수동 승인이 필요합니다.

### 프라이빗 엔드포인트 만들기

VNet의 기존 서브넷을 사용하세요. 엔드포인트 위치를 서브넷의 리전으로 설정하세요. 자리 표시자를 Azure 리소스 세부 정보와 LangChain이 제공한 서비스 리소스 ID로 바꾸세요.

다음 Terraform 예제는 [AzureRM 제공자](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/private_endpoint)를 사용합니다.

```hcl title="Terraform"
resource "azurerm_private_endpoint" "langsmith" {
  name                = "langsmith-private-endpoint"
  location            = "<YOUR_SUBNET_REGION>"
  resource_group_name = "<YOUR_RESOURCE_GROUP>"
  subnet_id           = "<YOUR_SUBNET_ID>"

  private_service_connection {
    name                           = "langsmith"
    private_connection_resource_id = "<LANGSMITH_PRIVATE_LINK_SERVICE_RESOURCE_ID>"
    is_manual_connection           = false
  }
}

output "langsmith_private_endpoint_id" {
  value = azurerm_private_endpoint.langsmith.id
}
```

구성을 적용하고 연결 상태가 `Approved`가 될 때까지 기다린 다음 연결을 시험하세요. 연결이 계속 `Pending`이면 프라이빗 엔드포인트 ID를 LangChain에 보내 구독 접근을 확인하고 대기 중인 요청을 해결하세요.

### DNS 구성하기

VNet 안에서 `azure.api.smith.langchain.com`이 프라이빗 엔드포인트의 IP 주소로 해석되도록 사설 DNS를 구성하세요. 같은 Terraform 구성에 다음 리소스를 추가하세요.

```hcl title="Terraform"
resource "azurerm_private_dns_zone" "langsmith" {
  name                = "azure.api.smith.langchain.com"
  resource_group_name = "<YOUR_RESOURCE_GROUP>"
}

resource "azurerm_private_dns_a_record" "langsmith" {
  name                = "@"
  zone_name           = azurerm_private_dns_zone.langsmith.name
  resource_group_name = "<YOUR_RESOURCE_GROUP>"
  ttl                 = 60
  records             = [azurerm_private_endpoint.langsmith.private_service_connection[0].private_ip_address]
}

resource "azurerm_private_dns_zone_virtual_network_link" "langsmith" {
  name                  = "langsmith-api"
  resource_group_name   = "<YOUR_RESOURCE_GROUP>"
  private_dns_zone_name = azurerm_private_dns_zone.langsmith.name
  virtual_network_id    = "<YOUR_VNET_ID>"
  registration_enabled  = false

  depends_on = [azurerm_private_dns_a_record.langsmith]
}
```

사용자 지정 DNS 서버를 사용한다면 `azure.api.smith.langchain.com`을 프라이빗 엔드포인트 IP로 해석하도록 구성하세요. Azure 프라이빗 DNS 영역을 연결하는 것만으로는 사용자 지정 리졸버가 구성되지 않습니다.

이 예제는 API 호스트 이름에 대한 사설 접근만 구성합니다. LangSmith UI나 다른 서비스에 대한 사설 접근은 LangChain에 문의해 추가 호스트 이름을 받으세요.

### 연결 확인하기

VNet의 VM이나 컨테이너에서 DNS가 프라이빗 엔드포인트 IP를 반환하고 HTTPS가 성공하는지 확인하세요.

```bash
nslookup azure.api.smith.langchain.com
curl --fail --show-error https://azure.api.smith.langchain.com/ok
```

LangSmith API 엔드포인트로 `https://azure.api.smith.langchain.com`을 계속 사용하세요. API 키와 워크스페이스 권한은 그대로 적용됩니다.
