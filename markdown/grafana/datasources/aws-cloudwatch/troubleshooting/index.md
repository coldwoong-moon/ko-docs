<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 데이터 소스 문제 해결

이 문서에서는 Amazon CloudWatch 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다. 설정 방법은 [CloudWatch 설정하기](../configure/index.md)를 참고하세요.

!!! note

    데이터 소스 상태 확인은 메트릭 권한과 로그 권한을 모두 검증합니다. IAM 정책이 이 중 하나에 대한 접근 권한만 부여하면(예: 메트릭 전용 또는 로그 전용) 상태 확인에 빨간색 상태가 표시됩니다. 그러나 권한이 있는 서비스는 여전히 사용할 수 있으며, 설정된 권한에 따라 메트릭이나 로그를 쿼리할 수 있습니다.

## 인증 오류

이러한 오류는 AWS 자격 증명이 유효하지 않거나, 누락되었거나, 필요한 권한이 없을 때 발생합니다. 다음 표를 사용하여 표시된 오류 메시지를 가장 가능성이 높은 원인 및 이를 해결하는 섹션과 대조하세요.

| 오류 메시지 | 가능한 원인 | 참고 |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `AccessDenied: User is not authorized to perform: cloudwatch:...` | IAM 정책에 필요한 CloudWatch 권한이 누락되었습니다. | [Access Denied 또는 Not authorized to perform this operation](#access-denied-or-not-authorized-to-perform-this-operation) |
| `InvalidClientTokenId` 또는 `UnrecognizedClientException: The security token included in the request is invalid` | 자격 증명이 유효하지 않거나, 비활성화되었거나, 교체되었거나, 일시적인 Grafana Cloud 인시던트가 진행 중입니다. | [InvalidClientTokenId 또는 UnrecognizedClientException](#invalidclienttokenid-or-unrecognizedclientexception) |
| `AccessDenied: ... not authorized to perform: sts:AssumeRole` | 역할 신뢰 관계, 역할 ARN, 외부 ID가 잘못되었습니다. | [Unable to assume role](#unable-to-assume-role) |
| `AccessDenied: ... no VPC endpoint policy allows the cloudwatch:ListMetrics action` | VPC 엔드포인트 정책이나 서비스 제어 정책(SCP)이 작업을 차단합니다. | [VPC 엔드포인트 정책이나 서비스 제어 정책에 의해 접근이 차단됨](#access-blocked-by-a-vpc-endpoint-policy-or-service-control-policy) |

### "Access Denied" 또는 "Not authorized to perform this operation"

**증상:**

- "Access Denied"로 Save & test가 실패함
- 쿼리가 권한 부여 오류를 반환합니다
- 네임스페이스, 메트릭, 차원이 로드되지 않음

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IAM 정책에 필요한 권한이 누락됨 | 사용자나 역할에 적절한 IAM 정책을 연결합니다. 메트릭에는 `cloudwatch:ListMetrics`, `cloudwatch:GetMetricData` 및 관련 권한이 필요합니다. 로그에는 `logs:DescribeLogGroups`, `logs:StartQuery`, `logs:GetQueryResults` 및 관련 권한이 필요합니다. 전체 정책 예제는 [CloudWatch 설정하기](../configure/index.md)를 참고하세요. |
| 잘못된 액세스 키 또는 시크릿 키 | AWS Console의 **IAM** > **Users** > 사용자 > **Security credentials**에서 자격 증명을 확인합니다. 필요하면 새 자격 증명을 생성합니다. |
| 자격 증명이 만료됨 | 임시 자격 증명의 경우 새로 생성합니다. 액세스 키의 경우 비활성화되거나 삭제되지 않았는지 확인합니다. |
| 잘못된 AWS 리전 | 데이터 소스 설정의 기본 리전이 리소스가 있는 위치와 일치하는지 확인합니다. |
| IAM 역할에 쿼리한 리전의 권한이 없음 | AWS는 리전별로 권한을 평가합니다. 역할에 일부 리전에서만 CloudWatch 접근 권한이 있으면 다른 리전을 쿼리할 때 `AccessDenied`가 반환되며, 오류에 리전 이름이 표시되지 않을 수 있습니다. 데이터 소스의 **Default Region**을 역할에 권한이 있는 리전으로 설정하고 IAM 정책이 허용하는 리전만 쿼리하세요. |
| Assume Role ARN이 잘못됨 | 역할 ARN 형식을 확인합니다: `arn:aws:iam::<account-id>:role/<role-name>`. AWS Console에 역할이 존재하는지 확인합니다. |

### "InvalidClientTokenId" 또는 "UnrecognizedClientException"

**증상:**

- `InvalidClientTokenId: The security token included in the request is invalid`로 Save & test가 실패함
- `UnrecognizedClientException: The security token included in the request is invalid`로 쿼리가 실패함
- 설정을 변경하지 않았는데 오류가 갑자기 나타남

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 액세스 키 또는 시크릿 키가 유효하지 않거나 잘못 입력됨 | AWS Console의 **IAM** > **Users** > 사용자 > **Security credentials**에서 자격 증명을 확인합니다. 데이터 소스 설정에 다시 입력합니다. |
| 자격 증명이 비활성화, 삭제, 교체됨 | AWS에서 새 자격 증명을 생성하고 데이터 소스 설정을 업데이트합니다. |
| 임시 자격 증명이 만료됨 | 새 임시 자격 증명을 생성하거나 Assume Role 같은 장기 인증 방법으로 전환합니다. |
| 일시적인 Grafana Cloud 인시던트 | 여러 데이터 소스가 동시에 `InvalidClientTokenId`로 실패하고 자격 증명이 변경되지 않았다면, 자격 증명을 교체하기 전에 [Grafana Cloud 상태 페이지](https://status.grafana.com/)에서 진행 중인 인시던트가 있는지 확인합니다. |

### "Unable to assume role"

**증상:**

- Assume Role ARN을 사용할 때 인증이 실패함
- 오류가 STS나 AssumeRole을 언급함(예: `AccessDenied: User is not authorized to perform: sts:AssumeRole`)

**해결 방법:**

1. IAM 역할의 신뢰 관계가 Grafana 자격 증명이 역할을 맡도록 허용하는지 확인합니다.
1. 신뢰 정책에 올바른 주체(Grafana를 실행하는 사용자 또는 역할)가 포함되어 있는지 확인합니다.
1. **Grafana Assume Role** 인증 방법을 사용하는 경우 신뢰 정책이 데이터 소스의 **Settings** 탭 안내 상자에 표시된 정확한 Grafana AWS 계정 ID와 외부 ID를 사용하는지 확인합니다. 다른 계정 ID를 입력하는 것은 assume-role 요청이 실패하게 만드는 흔한 실수입니다.
1. 외부 ID를 사용하는 경우 역할의 신뢰 정책과 Grafana 데이터 소스 설정에서 정확히 일치하는지 확인합니다.
1. 기본 자격 증명에 `sts:AssumeRole` 권한이 있는지 확인합니다.
1. 역할 ARN이 올바르고 역할이 존재하는지 확인합니다.

**신뢰 정책 예제:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::<your-account-id>:user/<grafana-user>"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<your-external-id>"
        }
      }
    }
  ]
}
```

### "Save & test"는 통과하지만 쿼리가 데이터를 반환하지 않음

**증상:**

- **Save & test**는 성공하지만 패널과 쿼리 편집기가 데이터를 반환하지 않음
- 연결 테스트를 통과했는데도 네임스페이스, 메트릭, 차원이 로드되지 않음
- **Assume Role ARN**을 사용할 때만 문제가 나타남

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 연결 테스트가 assume-role 단계만 검증함 | **Assume Role ARN**을 설정하면 **Save & test**는 기본 자격 증명이 `sts:AssumeRole`을 수행할 수 있는지 확인합니다. 맡은 역할에 CloudWatch나 Logs 권한이 있는지는 확인하지 않습니다. 필요한 쿼리 권한을 기본 자격 증명뿐만 아니라 맡은 역할에도 연결합니다. |
| 맡은 역할에 CloudWatch 권한이 누락됨 | 맡은 역할의 정책에 `cloudwatch:ListMetrics`, `cloudwatch:GetMetricData`, `logs:DescribeLogGroups`, `logs:StartQuery` 같은 메트릭 및 로그 작업을 추가합니다. 전체 정책 예제는 [CloudWatch 설정하기](../configure/index.md)를 참고하세요. |
| 권한이 잘못된 ID에 연결됨 | 정책이 기본 자격 증명을 제공하는 IAM 사용자나 역할이 아니라 **Assume Role ARN**에 지정된 역할에 연결되어 있는지 확인합니다. |

### 약 한 시간 후 데이터 소스가 작동을 멈춤

**증상:**

- 데이터 소스가 처음에는 작동하다가 약 한 시간 후 쿼리가 실패함
- 오류가 만료되었거나 유효하지 않은 보안 토큰을 언급함
- 데이터 소스를 다시 저장하거나 Grafana를 재시작하면 다시 실패할 때까지 일시적으로 접근이 복원됨

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 임시 자격 증명이 만료되고 새로 고쳐지지 않음 | Assume Role이나 STS처럼 임시 자격 증명을 사용하는 방법은 수명이 짧은 토큰을 발급합니다. 데이터 소스가 정적 임시 자격 증명을 사용하면 장기 기본 자격 증명을 사용하는 Assume Role이나 EKS/EC2 인스턴스 역할처럼 자동으로 새로 고쳐지는 인증 방법으로 전환합니다. [AWS 인증](../aws-authentication/index.md)을 참고하세요. |

### VPC 엔드포인트 정책이나 서비스 제어 정책에 의해 접근이 차단됨

**증상:**

- 자격 증명이 유효하고 IAM 정책이 작업을 허용하지만 요청이 여전히 `AccessDenied`로 실패함
- 오류가 VPC 엔드포인트 정책을 언급함(예: `AccessDenied: ... no VPC endpoint policy allows the cloudwatch:ListMetrics action`)
- VPC 내부나 FedRAMP 환경 같은 제한된 계정에서만 접근이 실패함

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VPC 엔드포인트 정책이 허용되는 작업을 제한함 | CloudWatch, Logs, EC2, STS VPC 엔드포인트의 정책을 업데이트하여 `cloudwatch:ListMetrics`와 `cloudwatch:GetMetricData` 같은 필요한 작업을 허용합니다. |
| 서비스 제어 정책(SCP)이 필요한 작업을 명시적으로 거부함 | 계정이나 조직 단위에 적용된 서비스 제어 정책을 검토합니다. SCP의 명시적 `Deny`는 IAM 정책의 모든 `Allow`를 재정의하므로 두 수준 모두에서 작업이 허용되어야 합니다. |
| 요청이 잘못된 엔드포인트를 통해 라우팅됨 | 데이터 소스 리전과 사용자 지정 엔드포인트가 필요한 작업을 허용하는 VPC 엔드포인트와 일치하는지 확인합니다. |

### AWS SDK Default 인증이 작동하지 않음

**증상:**

- AWS SDK Default를 사용할 때 데이터 소스 테스트가 실패함
- 로컬에서는 작동하지만 프로덕션에서는 실패함

**해결 방법:**

1. Grafana가 실행되는 환경에 AWS 자격 증명이 설정되어 있는지 확인합니다.
1. 기본 위치에서 자격 증명을 확인합니다.
    - 환경 변수(`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`)
    - 공유 자격 증명 파일(`~/.aws/credentials`)
    - EC2 인스턴스 메타데이터(EC2에서 실행하는 경우)
    - ECS 태스크 역할(ECS에서 실행하는 경우)
    - EKS 서비스 계정(EKS에서 실행하는 경우)
1. Grafana 프로세스에 자격 증명 파일을 읽을 권한이 있는지 확인합니다.
1. IRSA를 사용하는 EKS의 경우 사용자 `472`(`grafana`)가 프로젝션된 토큰에 접근할 수 있도록 Pod의 보안 컨텍스트를 설정합니다. 자세한 내용은 [AWS 인증](../aws-authentication/index.md)을 참고하세요.

### 자격 증명 파일을 찾을 수 없음

**증상:**

- 오류가 자격 증명 파일을 읽을 수 없음을 나타냄
- "Credentials file" 옵션을 사용할 때 인증이 실패함

**해결 방법:**

1. `grafana-server` 서비스를 실행하는 사용자의 `~/.aws/credentials`에 자격 증명 파일을 만듭니다.
1. 파일에 올바른 권한(`0644`)이 있는지 확인합니다.
1. 파일이 존재하지만 작동하지 않으면 `/usr/share/grafana/`로 이동하고 권한을 `0644`로 설정합니다.
1. 데이터 소스 설정의 프로파일 이름이 자격 증명 파일의 프로파일과 일치하는지 확인합니다.

## 연결 오류

이러한 오류는 Grafana가 AWS CloudWatch 엔드포인트에 연결할 수 없을 때 발생합니다.

### "Request timed out" 또는 연결 실패

**증상:**

- 데이터 소스 테스트가 타임아웃됨
- 타임아웃 오류로 쿼리가 실패함
- 간헐적인 연결 문제

**해결 방법:**

1. Grafana 서버에서 AWS 엔드포인트로의 네트워크 연결을 확인합니다.
1. 방화벽 규칙이 AWS 서비스로의 아웃바운드 HTTPS(포트 443)를 허용하는지 확인합니다.
1. VPC를 사용하는 경우 NAT 게이트웨이나 VPC 엔드포인트가 올바르게 설정되어 있는지 확인합니다.
1. Grafana Cloud에서 비공개 리소스에 연결하는 경우 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정합니다.
1. 기본 리전이 올바른지 확인합니다. 리전이 잘못되면 타임아웃이 더 길어질 수 있습니다.
1. 쿼리에 대량의 데이터가 포함되면 타임아웃 설정을 늘립니다.

### 사용자 지정 엔드포인트 설정 문제

**증상:**

- 사용자 지정 엔드포인트를 사용할 때 연결이 실패함
- 엔드포인트 URL이 거부됨

**해결 방법:**

1. 엔드포인트 URL 형식이 올바른지 확인합니다.
1. Grafana 서버에서 엔드포인트에 접근할 수 있는지 확인합니다.
1. 엔드포인트가 필요한 AWS API를 지원하는지 확인합니다.
1. VPC 엔드포인트의 경우 엔드포인트 정책이 필요한 작업을 허용하는지 확인합니다.

## CloudWatch Metrics 쿼리 오류

이러한 오류는 CloudWatch Metrics를 쿼리할 때 발생합니다.

### "No data" 또는 빈 결과

**증상:**

- 쿼리가 오류 없이 실행되지만 데이터를 반환하지 않습니다
- 차트에 "No data" 메시지가 표시됨

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 시간 범위에 데이터가 없음 | 대시보드 시간 범위를 넓힙니다. CloudWatch 메트릭은 해상도에 따라 보존 기간이 다릅니다. |
| 잘못된 네임스페이스 또는 메트릭 이름 | 네임스페이스(예: `AWS/EC2`)와 메트릭 이름(예: `CPUUtilization`)이 올바른지 확인합니다. |
| 잘못된 차원 | 차원 이름과 값이 AWS 리소스와 정확히 일치하는지 확인합니다. |
| Match Exact가 잘못 활성화됨 | Match Exact가 활성화되면 모든 차원을 지정해야 합니다. 비활성화하여 메트릭이 나타나는지 확인해 보세요. |
| 기간이 너무 김 | 시간 범위에 대한 데이터 포인트가 반환되도록 기간 설정을 줄이거나 "auto"로 설정합니다. |
| 사용자 지정 메트릭이 설정되지 않음 | 데이터 소스 설정의 **Namespaces of Custom Metrics**에 사용자 지정 메트릭 네임스페이스를 추가합니다. |

### "Metric not found" 또는 드롭다운에 메트릭이 나타나지 않음

**증상:**

- 예상한 메트릭이 쿼리 편집기에 나타나지 않음
- 네임스페이스의 메트릭 드롭다운이 비어 있음
- CloudWatch 콘솔에는 존재하는 특정 메트릭이 드롭다운에 없음

**해결 방법:**

1. 선택한 리전에 메트릭이 존재하는지 확인합니다.
1. 사용자 지정 메트릭의 경우 데이터 소스 설정의 **Namespaces of Custom Metrics**에 네임스페이스를 추가합니다.
1. IAM 정책에 `cloudwatch:ListMetrics` 권한이 포함되어 있는지 확인합니다.
1. CloudWatch는 `ListMetrics`를 페이지당 500개 결과로 제한합니다. 더 많은 메트릭을 가져오려면 [Grafana 설정 파일](../configure/index.md#configure-the-data-source-with-grafanaini)에서 `list_metrics_page_limit` 설정을 늘립니다.
1. **Metric name** 필드에 메트릭 이름을 직접 입력합니다. 일부 AWS 네임스페이스의 경우 데이터 소스가 미리 정의된 메트릭 목록을 사용하므로, 최신 메트릭이나 덜 일반적인 메트릭은 쿼리할 수 있더라도 드롭다운에 나타나지 않을 수 있습니다. CloudWatch 콘솔에 메트릭이 존재하면 정확한 이름을 입력하여 쿼리합니다.
1. Query Inspector를 사용하여 API 요청과 응답을 확인합니다.

### 차원 값이 로드되지 않음

**증상:**

- 차원 값 드롭다운이 채워지지 않음
- 와일드카드 검색이 결과를 반환하지 않음

**해결 방법:**

1. IAM 정책에 `cloudwatch:ListMetrics` 권한이 포함되어 있는지 확인합니다.
1. 차원 값을 로드하려면 먼저 네임스페이스와 메트릭이 선택되어 있는지 확인합니다.
1. EC2 차원의 경우 `ec2:DescribeTags`와 `ec2:DescribeInstances` 권한이 부여되어 있는지 확인합니다.
1. 차원 값에는 기존 메트릭이 필요합니다. 일치하는 메트릭이 없으면 값이 나타나지 않습니다.

### "Too many data points" 또는 API 스로틀링

**증상:**

- 스로틀링 오류로 쿼리가 실패함
- 패널이 여러 개이면 성능이 저하됨

**해결 방법:**

1. 데이터 포인트 수를 줄이도록 기간 설정을 늘립니다.
1. 쿼리의 시간 범위를 줄입니다.
1. 패널당 차원이나 와일드카드 쿼리 수를 줄입니다.
1. [AWS Service Quotas 콘솔](https://console.aws.amazon.com/servicequotas/)에서 초당 `GetMetricData` 요청에 대한 할당량 증가를 요청합니다.
1. API 호출을 줄이도록 Grafana에서 쿼리 캐싱을 활성화합니다.

이 섹션에서는 쿼리 수준의 스로틀링을 다룹니다. 계정 전체의 속도 제한과 할당량 증가는 [API 스로틀링 오류](#api-throttling-errors)를 참고하세요.

### 메트릭 수학 표현식 오류

**증상:**

- 표현식이 오류를 반환함
- 참조된 메트릭을 찾을 수 없음

**해결 방법:**

1. 참조된 각 메트릭에 고유한 ID가 설정되어 있는지 확인합니다.
1. 메트릭 ID가 소문자로 시작하고 문자, 숫자, 밑줄만 포함하는지 확인합니다.
1. 참조된 모든 메트릭이 같은 쿼리에 있는지 확인합니다.
1. 표현식 구문이 [AWS Metric Math](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/using-metric-math.html) 문서를 따르는지 확인합니다.
1. 메트릭 수학 표현식이 다른 쿼리 행을 참조하면 Grafana 경보에 사용할 수 없습니다.

## CloudWatch Logs 쿼리 오류

이러한 오류는 CloudWatch Logs를 쿼리할 때 발생합니다.

### "Query failed" 또는 로그가 나타나지 않음

**증상:**

- 로그 쿼리가 오류를 반환함
- 로그 데이터가 표시되지 않음

**해결 방법:**

1. 로그 그룹 이름이 올바르고 선택한 리전에 존재하는지 확인합니다.
1. IAM 정책에 `logs:StartQuery`, `logs:GetQueryResults`, `logs:DescribeLogGroups` 권한이 포함되어 있는지 확인합니다.
1. 시간 범위에 로그 데이터가 포함되어 있는지 확인합니다.
1. 쿼리 구문이 유효한지 확인합니다. CloudWatch Logs Insights QL의 경우 AWS Console에서 쿼리를 테스트합니다.
1. 쿼리 구문에 따라 올바른 쿼리 언어(Logs Insights QL, OpenSearch PPL, OpenSearch SQL)를 선택합니다.

### 로그 쿼리 타임아웃

**증상:**

- 쿼리가 오랫동안 실행된 후 실패함
- 오류에 타임아웃이 언급됨

**해결 방법:**

1. 데이터 소스 설정에서 **Query Result Timeout** 설정을 늘립니다(기본값은 30분).
1. 스캔되는 데이터양을 줄이도록 시간 범위를 좁힙니다.
1. 결과를 제한하도록 쿼리에 필터를 추가합니다.
1. 복잡한 쿼리를 더 작고 집중된 쿼리로 나눕니다.
1. 경보의 경우 [Grafana 설정 파일](../../../setup-grafana/configure-grafana/index.md#unified_alerting)에 정의된 타임아웃이 우선합니다.

### 선택기에 로그 그룹이 나타나지 않음

**증상:**

- 로그 그룹 선택기가 비어 있음
- 예상한 로그 그룹을 찾을 수 없음

**해결 방법:**

1. IAM 정책에 `logs:DescribeLogGroups` 권한이 포함되어 있는지 확인합니다.
1. 선택한 리전에 로그 그룹이 존재하는지 확인합니다.
1. 교차 계정 관측 가능성의 경우 `oam:ListSinks`와 `oam:ListAttachedLinks`에 대한 적절한 IAM 권한이 있는지 확인합니다.
1. 그룹이 많으면 접두사 검색을 사용하여 로그 그룹을 필터링합니다.
1. (교차 계정의 경우) 선택한 계정에 예상한 로그 그룹이 포함되어 있는지 확인합니다.

### OpenSearch SQL 쿼리 오류

**증상:**

- OpenSearch SQL 쿼리가 실패함
- SQL 쿼리의 구문 오류

**해결 방법:**

1. `FROM` 절에 로그 그룹 식별자나 ARN을 지정합니다.

    ```sql
    SELECT * FROM `log_group_name` WHERE `@message` LIKE '%error%'
    ```

1. 로그 그룹이 여러 개이면 `logGroups` 함수를 사용합니다.

    ```sql
    SELECT * FROM `logGroups(logGroupIdentifier: ['LogGroup1', 'LogGroup2'])`
    ```

1. Amazon CloudWatch는 OpenSearch SQL 명령의 일부만 지원합니다. 지원되는 구문은 [CloudWatch Logs 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData_Languages.html)를 참고하세요.

## 템플릿 변수 오류

이러한 오류는 CloudWatch 데이터 소스에서 템플릿 변수를 사용할 때 발생합니다.

### 변수가 값을 반환하지 않음

**증상:**

- 변수 드롭다운이 비어 있음
- 변수 오류로 대시보드 로드가 실패함

**해결 방법:**

1. 데이터 소스 연결이 작동하는지 확인합니다.
1. IAM 정책에 변수 쿼리 유형에 대한 권한이 포함되어 있는지 확인합니다.
    - **Regions:** 추가 권한이 필요하지 않습니다.
    - **Namespaces:** 추가 권한이 필요하지 않습니다.
    - **Metrics:** `cloudwatch:ListMetrics`가 필요합니다.
    - **Dimension Values:** `cloudwatch:ListMetrics`가 필요합니다.
    - **EC2 Instance Attributes:** `ec2:DescribeInstances`가 필요합니다.
    - **EBS Volume IDs:** `ec2:DescribeVolumes`가 필요합니다.
    - **Resource ARNs:** `tag:GetResources`가 필요합니다.
    - **Log Groups:** `logs:DescribeLogGroups`가 필요합니다.
1. 종속 변수의 경우 상위 변수에 유효한 선택이 있는지 확인합니다.
1. 리전이 올바르게 설정되어 있는지 확인합니다(데이터 소스의 기본 리전에는 "default" 사용).

템플릿 변수에 대한 자세한 내용은 [CloudWatch 템플릿 변수](../template-variables/index.md)를 참고하세요.

### 다중 값 템플릿 변수로 인해 쿼리가 실패함

**증상:**

- 여러 차원 값을 선택하면 쿼리가 실패함
- 검색 표현식 제한에 대한 오류

**해결 방법:**

1. 검색 표현식은 1,024자로 제한됩니다. 선택한 값의 수를 줄입니다.
1. 차원의 모든 메트릭을 쿼리하려면 "All"을 선택하는 대신 별표(`*`) 와일드카드를 사용합니다.
1. 다중 값 템플릿 변수는 차원 값에만 지원되며 Region, Namespace, Metric Name에는 지원되지 않습니다.

## 교차 계정 관측 가능성 오류

이러한 오류는 CloudWatch 교차 계정 관측 가능성 기능을 사용할 때 발생합니다.

### 교차 계정 쿼리가 실패함

**증상:**

- 연결된 계정의 메트릭이나 로그를 쿼리할 수 없음
- 모니터링 계정 배지가 나타나지 않음

**해결 방법:**

1. AWS CloudWatch 콘솔에서 교차 계정 관측 가능성이 설정되어 있는지 확인합니다.
1. 필요한 IAM 권한을 추가합니다.

    ```json
    {
      "Version": "2012-10-17",
      "Statement": [
        {
          "Action": ["oam:ListSinks", "oam:ListAttachedLinks"],
          "Effect": "Allow",
          "Resource": "*"
        }
      ]
    }
    ```

1. AWS에서 모니터링 계정과 소스 계정이 올바르게 연결되어 있는지 확인합니다.
1. 교차 계정 관측 가능성은 단일 리전 내에서 작동합니다. 모든 계정이 같은 리전에 있는지 확인합니다.
1. EC2 Instance Attributes는 CloudWatch API가 아니라 EC2 API를 사용하므로 여러 계정에 걸쳐 쿼리할 수 없습니다.

## 할당량 및 가격 문제

이러한 문제는 AWS 서비스 할당량 및 비용 관리와 관련이 있습니다.

### API 스로틀링 오류

**증상:**

- "Rate exceeded" 오류
- 대시보드 패널 로드가 간헐적으로 실패함

**해결 방법:**

1. 대시보드 새로 고침 빈도를 줄입니다.
1. `GetMetricData` 요청을 줄이도록 기간 설정을 늘립니다.
1. Grafana에서 쿼리 캐싱을 활성화합니다(Grafana Enterprise와 Grafana Cloud에서 사용 가능).
1. [AWS Service Quotas 콘솔](https://console.aws.amazon.com/servicequotas/)에서 할당량 증가를 요청합니다.
1. 메트릭 수학을 사용하여 비슷한 쿼리를 통합하는 것을 고려합니다.

단일 쿼리가 너무 많은 데이터 포인트를 반환하여 스로틀링이 발생하면 ["Too many data points" 또는 API 스로틀링](#too-many-data-points-or-api-throttling)을 참고하세요.

### 예상보다 높은 CloudWatch 비용

**증상:**

- AWS CloudWatch 비용이 예상보다 높음
- Grafana의 빈번한 API 호출

**해결 방법:**

1. `GetMetricData` API는 CloudWatch API 프리 티어에 해당하지 않습니다.
1. 대시보드 자동 새로 고침 빈도를 줄입니다.
1. 반환되는 데이터 포인트를 줄이도록 기간 설정을 늘립니다.
1. 반복되는 API 호출을 줄이도록 쿼리 캐싱을 사용합니다.
1. 변수 쿼리 설정을 검토합니다. 변수 새로 고침을 "On time range change" 대신 "On dashboard load"로 설정합니다.
1. 와일드카드는 여러 API 호출이 포함된 검색 표현식을 생성하므로 가능하면 차원에 사용하지 않습니다.

## 기타 일반적인 문제

이러한 문제는 특정 오류 메시지를 생성하지 않지만 흔히 발생합니다.

### 사용자 지정 메트릭이 나타나지 않음

**증상:**

- 애플리케이션이나 에이전트의 사용자 지정 메트릭이 네임스페이스 드롭다운에 표시되지 않음
- 표준 AWS 네임스페이스만 보임

**해결 방법:**

1. 데이터 소스 설정의 **Namespaces of Custom Metrics** 필드에 사용자 지정 메트릭 네임스페이스를 추가합니다.
1. 여러 네임스페이스는 쉼표로 구분합니다(예: `CWAgent,CustomNamespace`).
1. 선택한 리전의 CloudWatch에 사용자 지정 메트릭이 게시되었는지 확인합니다.

### 사전 설정된 대시보드가 작동하지 않음

**증상:**

- 가져온 대시보드에 데이터가 표시되지 않음
- 대시보드 변수가 로드되지 않음

**해결 방법:**

1. 대시보드의 데이터 소스 이름이 CloudWatch 데이터 소스와 일치하는지 확인합니다.
1. 대시보드의 AWS 리전 설정이 리소스가 있는 위치와 일치하는지 확인합니다.
1. IAM 정책이 필요한 서비스(EC2, Lambda, RDS 등)에 대한 접근 권한을 부여하는지 확인합니다.
1. 선택한 리전에 리소스가 존재하고 메트릭을 내보내고 있는지 확인합니다.

### Application Signals 트레이스 링크가 나타나지 않음

**증상:**

- 로그 항목에 Application Signals 트레이스 링크가 표시되지 않음
- `@xrayTraceId` 필드가 나타나지 않음

**해결 방법:**

1. Application Signals 데이터 소스가 설정되어 있고 CloudWatch 데이터 소스 설정에 연결되어 있는지 확인합니다.
1. 로그에 `@xrayTraceId` 필드가 포함되어 있는지 확인합니다.
1. 필드에 `@xrayTraceId`를 포함하도록 로그 쿼리를 업데이트합니다(예: `fields @message, @xrayTraceId`).
1. Application Signals 트레이스 ID를 로깅하도록 애플리케이션을 설정합니다. [AWS Application Signals 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Monitoring-Sections.html)를 참고하세요.

## 디버그 로깅 활성화하기

문제 해결을 위한 자세한 오류 정보를 캡처하려면 다음과 같이 합니다.

1. 설정 파일에서 Grafana 로그 수준을 `debug`로 설정합니다.

    ```ini
    [log]
    level = debug
    ```

1. `/var/log/grafana/grafana.log`(또는 설정된 로그 위치)에서 로그를 검토하세요.
1. 요청과 응답 세부 정보가 포함된 CloudWatch 관련 항목을 찾습니다.
1. 문제를 해결한 후 과도한 로그양을 피하도록 로그 수준을 `info`로 되돌립니다.

## 추가 도움 받기

위의 해결 방법을 시도했는데도 여전히 문제가 발생하면 다음을 수행합니다.

1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 확인합니다.
1. [CloudWatch 플러그인 GitHub 이슈](https://github.com/grafana/grafana/issues)에서 알려진 버그를 검토합니다.
1. 서비스별 안내는 [AWS CloudWatch 문서](https://docs.aws.amazon.com/cloudwatch/)를 참고합니다.
1. Enterprise, Cloud Pro, Cloud Contracted 사용자이면 Grafana 지원팀에 문의합니다.
1. 문제를 보고할 때는 다음을 포함합니다.
    - Grafana 버전
    - AWS 리전
    - 오류 메시지(민감한 정보는 가리기)
    - 재현 단계
    - 쿼리 설정(자격 증명과 계정 ID는 가림)
