<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# CloudWatch 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 대시보드 상단의 드롭다운 선택 상자에 이러한 변수를 나열하여 대시보드에 표시되는 데이터를 변경할 수 있게 합니다. Grafana에서는 이러한 변수를 템플릿 변수라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수 사용하기

변수 편집 화면의 **Query type** 필드에서 다음 CloudWatch 데이터 소스 쿼리를 지정할 수 있습니다.
이를 사용하여 변수의 옵션 목록을 `regions`, `namespaces`, `metric names`, `dimension keys/values` 같은 값으로 채웁니다.

| 이름 | 반환되는 목록 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Regions** | 모든 AWS 리전입니다. |
| **Namespaces** | CloudWatch가 지원하는 모든 네임스페이스입니다. |
| **Metrics** | 네임스페이스의 메트릭입니다. (사용자 지정 메트릭의 경우 리전을 지정하거나 "default"를 사용합니다.) |
| **Dimension Keys** | 네임스페이스의 차원 키입니다. |
| **Dimension Values** | 지정한 `region`, `namespace`, `metric`, `dimension key`와 일치하는 차원 값입니다. 더 구체적인 결과를 얻으려면 차원 `filters`를 사용합니다. |
| **EBS Volume IDs** | 지정한 `region`과 `instance ID`에 일치하는 볼륨 ID입니다. |
| **EC2 Instance Attributes** | 지정한 `region`, `attribute name`, `filters`와 일치하는 어트리뷰트입니다. |
| **Resource ARNs** | 지정한 `region`, `resource type`, `tags`와 일치하는 ARN입니다. |
| **Statistics** | 모든 표준 통계입니다. |
| **Log Groups** | 지정한 `region`과 선택적 로그 그룹 `prefix`에 일치하는 로그 그룹입니다. 변수 값은 로그 그룹 ARN입니다. |
| **Accounts** | 지정한 `region`에 대해 연결된 모니터링 계정의 ID입니다. 교차 계정 관측 가능성이 활성화된 경우에만 사용할 수 있습니다. |

교차 계정 관측 가능성이 활성화되면 **Metrics**, **Dimension Keys**, **Dimension Values**, **Log Groups** 쿼리 유형에 선택적 **Account** 필드도 표시됩니다. 이를 사용하여 연결된 특정 모니터링 계정을 대상으로 지정하거나, 설정하지 않은 채로 두어 연결된 모든 계정을 쿼리합니다. 자세한 내용은 [교차 계정 관측 가능성](../query-editor/index.md#cross-account-observability)을 참고하세요.

사용 가능한 차원에 대한 자세한 내용은 [CloudWatch 메트릭 및 차원 레퍼런스](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CW_Support_For_AWS.html)를 참고하세요.

CloudWatch가 제공하는 메트릭에 대한 자세한 내용은 [CloudWatch 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/DeveloperGuide/CW_Support_For_AWS.html)를 참고하세요.

### 쿼리에서 변수 사용하기

쿼리에 변수를 포함하려면 Grafana 변수 구문을 사용합니다. 쿼리 변수는 쿼리를 사용하여 데이터 소스에서 값을 동적으로 가져옵니다.
자세한 내용은 [변수 구문 문서](../../../visualizations/dashboards/variables/variable-syntax.md)를 참고하세요.

CloudWatch 메트릭 쿼리는 **Region**, **Namespace**, **Metric name**, 차원 키, 차원 값 필드에서 변수를 지원합니다.

예를 들어 **Regions** 쿼리 유형으로 `region`이라는 변수를 만들고 **EC2 Instance Attributes** 쿼리 유형으로 `instance`라는 변수를 만들면, 쿼리 편집기의 **Region**을 `$region`으로, 차원 값을 `$instance`로 설정하여 메트릭 쿼리에서 참조할 수 있습니다. 그러면 선택한 리전과 인스턴스를 변경할 때 대시보드가 업데이트됩니다.

## EC2 인스턴스 어트리뷰트 쿼리하기

**EC2 Instance Attributes** 쿼리 유형은 AWS [`ec2:DescribeInstances`](http://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeInstances.html) API를 사용하여 인스턴스 메타데이터를 가져옵니다. 변수 편집기에서 다음 필드로 설정합니다.

- **Region:** 쿼리할 AWS 리전입니다.
- **Attribute name:** 일치하는 각 인스턴스에 대해 반환할 인스턴스 어트리뷰트입니다.
- **Filters:** *선택 사항입니다.* 반환되는 인스턴스를 제한하는 필터입니다.

!!! note

    이전의 `ec2_instance_attribute(region, attributeName, filters)` 쿼리 구문도 계속 지원됩니다. Grafana는 이를 사용하는 기존 변수를 EC2 Instance Attributes 쿼리 유형으로 자동 마이그레이션합니다.

### 필터

각 필터에는 키와 쉼표로 구분된 일치 값 목록이 있습니다. 인스턴스 프로퍼티 같은 [`ec2:DescribeInstances`가 지원하는 필터](http://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeInstances.html)를 사용합니다. 태그로 필터링하려면 `tag:<name>` 형식의 키를 사용합니다(예: `tag:Environment`).

### 어트리뷰트 선택하기

쿼리는 인스턴스마다 어트리뷰트를 하나씩 반환합니다. 단일 값을 가지며 객체나 배열이 아닌 어트리뷰트, 즉 플랫 어트리뷰트를 선택할 수 있습니다. 이러한 어트리뷰트는 AWS EC2 [`Instance`](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_Instance.html) 객체의 필드를 그대로 반영하며, 이 객체에서 각 어트리뷰트의 정의를 찾을 수 있습니다. 사용 가능한 어트리뷰트는 AWS API를 따르므로 다음 목록이 전부가 아닐 수 있습니다.

- `AmiLaunchIndex`
- `Architecture`
- `ClientToken`
- `EbsOptimized`
- `EnaSupport`
- `Hypervisor`
- `ImageId`
- `InstanceId`
- `InstanceLifecycle`
- `InstanceType`
- `KernelId`
- `KeyName`
- `LaunchTime`
- `Platform`
- `PrivateDnsName`
- `PrivateIpAddress`
- `PublicDnsName`
- `PublicIpAddress`
- `RamdiskId`
- `RootDeviceName`
- `RootDeviceType`
- `SourceDestCheck`
- `SpotInstanceRequestId`
- `SriovNetSupport`
- `SubnetId`
- `VirtualizationType`
- `VpcId`

일부 어트리뷰트는 플랫 값이 아니라 객체입니다. 중첩된 값을 선택하려면 점 표기법을 사용합니다(예: `IamInstanceProfile.Arn`).

태그 값을 선택하려면 태그 이름 앞에 `Tags.`를 붙입니다. 예를 들어 `Name` 태그를 선택하려면 `Tags.Name`을 사용합니다.
