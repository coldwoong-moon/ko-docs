<!-- 원문: https://docs.langchain.com/langsmith/aws-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS의 셀프 호스팅 LangSmith

[Amazon Web Services (AWS)](https://aws.amazon.com/)에서 LangSmith를 실행할 때 [셀프 호스팅](self-hosted.md) 모드는 관측 가능성 기능을 갖춘 완전한 LangSmith 플랫폼을 배포합니다.

이 페이지는 다음을 제공합니다.

- EKS에 배포하고, 관리형 서비스를 구성하고, 인증을 설정하는 [초기 설정 단계](#initial-setup).
- [AWS 전용 아키텍처 패턴](#reference-architecture)과 참조 다이어그램.
- [서비스 권장 사항](#compute-options)과 모범 사례.
- 운영 우수성, 보안, 안정성을 위한 [AWS Well-Architected 모범 사례](#aws-well-architected-best-practices).

!!! note

    LangChain은 EKS, RDS, ElastiCache, S3, 네트워킹을 하나의 워크플로로 프로비저닝하는 프로덕션용 [AWS용 Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)을 게시합니다. Terraform 경로와 Helm 전용 경로 중에서 고르려면 [Terraform으로 배포하기 개요](self-host-terraform.md)부터 시작하세요.

## 초기 설정

1. **Kubernetes에 배포하기**

    [Kubernetes 설치 가이드](kubernetes.md)를 따르세요. LangSmith는 Amazon Elastic Kubernetes Service(EKS)에서 테스트되었습니다.

    **EKS 관련 참고 사항:**

    - 영구 스토리지를 위해 EBS CSI Driver가 설치되어 있는지 확인하세요
    - `ebs.csi.aws.com` 스토리지 클래스 프로비저너를 사용하세요

2. **외부 서비스 구성하기**

    프로덕션 배포에서는 다음 AWS 관리형 서비스에 연결하세요.

    - **[Amazon S3](https://docs.langchain.com/langsmith/self-host-blob-storage#amazon-s3)**

        트레이스 데이터를 S3에 저장

    - **[Amazon RDS](self-host-external-postgres.md#amazon-rds)**

        PostgreSQL 데이터베이스

    - **[Amazon ElastiCache](self-host-external-redis.md#amazon-elasticache)**

        캐싱을 위한 Redis 또는 Valkey

    - **[ClickHouse Cloud](self-host-external-clickhouse.md)**

        분석 데이터베이스

3. **인증 설정하기**

    정적 자격 증명 없이 LangSmith 파드를 AWS 서비스에 인증하려면 [IAM Roles for Service Accounts (IRSA)](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)를 사용하세요.

    **주요 페이지:**

    - [S3 IRSA 구성](https://docs.langchain.com/langsmith/self-host-blob-storage#amazon-s3)
    - [RDS IAM 인증](self-host-external-postgres.md#iam-authentication)
    - [ElastiCache IAM 인증](self-host-external-redis.md#iam-authentication)

이러한 초기 설정 단계를 마친 뒤 아래에서 전체 AWS 아키텍처와 모범 사례를 살펴볼 수 있습니다.

## 참조 아키텍처

확장 가능하고 안전하며 복원력 있는 플랫폼을 제공하려면 AWS의 관리형 서비스를 활용하는 것이 좋습니다. 다음 아키텍처는 셀프 호스팅과 하이브리드에 모두 적용되며 [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)에 부합합니다.

![LangSmith 서비스와 AWS의 관계를 보여 주는 아키텍처 다이어그램](../../langsmith/img/aws-architecture-self-hosted.png.webp)

- **인그레스와 네트워킹**: 요청은 [VPC](https://aws.amazon.com/vpc/) 안의 [Amazon Application Load Balancer (ALB)](https://aws.amazon.com/elasticloadbalancing/application-load-balancer/)로 들어오며 [AWS WAF](https://aws.amazon.com/waf/)와 [IAM](https://aws.amazon.com/iam/) 기반 인증으로 보호됩니다.
- **프런트엔드와 백엔드 서비스:** 컨테이너는 ALB 뒤에서 오케스트레이션되어 [Amazon EKS](https://aws.amazon.com/eks/)에서 실행되며, 필요에 따라 클러스터 안의 다른 서비스로 요청을 라우팅합니다.
- **스토리지와 데이터베이스:**

    - [Amazon RDS for PostgreSQL](https://aws.amazon.com/rds/postgresql/) 또는 [Aurora](https://aws.amazon.com/rds/aurora/): 메타데이터, 프로젝트, 사용자, 배포된 에이전트의 단기 및 장기 메모리. LangSmith는 PostgreSQL 버전 14 이상을 지원합니다.
    - [Amazon ElastiCache](https://aws.amazon.com/elasticache/)(Redis 또는 Valkey): 캐싱과 작업 큐. ElastiCache는 단일 인스턴스 모드나 클러스터 모드일 수 있습니다. LangSmith에는 Redis OSS 버전 6.2 이상 또는 Valkey 8이 필요합니다.
    - ClickHouse + [Amazon EBS](https://aws.amazon.com/ebs/): 분석과 트레이스 스토리지.

        - 보안이나 규정 준수 때문에 불가능한 경우가 아니라면 [외부 관리형 ClickHouse 솔루션](self-host-external-clickhouse.md)을 사용하는 것이 좋습니다.
        - 하이브리드 배포에는 ClickHouse가 필요하지 않습니다.

    - [Amazon S3](https://aws.amazon.com/s3/): 트레이스 아티팩트와 텔레메트리를 위한 객체 스토리지.

- **LLM 통합:** 선택적으로 LLM 추론을 위해 [Amazon Bedrock](https://aws.amazon.com/bedrock/)이나 [Amazon SageMaker](https://aws.amazon.com/sagemaker/)로 요청을 프록시합니다.
- **모니터링과 관측 가능성:** [Amazon CloudWatch](https://aws.amazon.com/cloudwatch/)와 통합합니다

## 컴퓨팅 옵션

LangSmith는 요구 사항에 따라 여러 컴퓨팅 옵션을 지원합니다.

| 컴퓨팅 옵션 | 설명 | 적합한 대상 |
|-----------------|-------------|--------------|
| **Elastic Kubernetes Service(권장)** | 고급 확장과 멀티 테넌트 지원 | 대기업 |
| **EC2 기반** | 완전한 제어, BYO 인프라 | 규제 환경 또는 에어갭 환경 |

## AWS Well-Architected 모범 사례

이 참조 자료는 AWS Well-Architected Framework의 여섯 가지 기둥에 부합하도록 설계되었습니다.

### 운영 우수성

- IaC([CloudFormation](https://aws.amazon.com/cloudformation/) / [Terraform](https://www.terraform.io/))로 배포를 자동화합니다.
- 구성에 [AWS Systems Manager Parameter Store](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html)를 사용합니다.
- LangSmith 인스턴스가 [텔레메트리 데이터를 내보내도록](https://docs.langchain.com/langsmith/export-backend) 구성하고 [CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html)로 지속적으로 모니터링합니다.
- [Agent Server](agent-server.md)를 관리하는 권장 방법은 Agent Server 이미지를 빌드해 [ECR](https://aws.amazon.com/ecr/)에 푸시하는 CI 프로세스를 만드는 것입니다. PR이 병합되어 스테이징이나 프로덕션에 새 리비전을 배포하기 전에 풀 리퀘스트용 테스트 배포를 만드세요.

### 보안

- 최소 권한 정책을 적용한 [IAM](https://aws.amazon.com/iam/) 역할을 사용합니다.
- 저장 데이터 암호화([RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html), [S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html), ClickHouse 볼륨)와 전송 데이터 암호화(TLS 1.2+)를 활성화합니다.
- 자격 증명을 위해 [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/)와 통합합니다.
- 에이전트와 그 도구에 대한 접근을 보호하려면 LangSmith의 내장 인증 및 인가 기능과 함께 [Amazon Cognito](https://aws.amazon.com/cognito/)를 IDP로 사용합니다.

### 안정성

- LangSmith [데이터 플레인](data-plane.md)을 여러 리전에 복제합니다. LangSmith Agent Server를 위해 서로 다른 리전의 Kubernetes 클러스터에 동일한 데이터 플레인을 배포하세요. [RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html)와 [ECS](https://aws.amazon.com/ecs/) 서비스를 [Multi-AZ](https://aws.amazon.com/about-aws/global-infrastructure/regions_az/)로 배포하세요.
- 백엔드 워커에 [오토스케일링](https://aws.amazon.com/autoscaling/)을 구현합니다.
- [Amazon Route 53](https://aws.amazon.com/route53/) 상태 확인과 장애 조치 정책을 사용합니다.

### 성능 효율성

- 최적화된 컴퓨팅을 위해 [EC2](https://aws.amazon.com/ec2/) 인스턴스를 활용합니다.
- 자주 접근하지 않는 트레이스 데이터에 [S3 Intelligent-Tiering](https://aws.amazon.com/s3/storage-classes/intelligent-tiering/)을 사용합니다.

### 비용 최적화

- [Compute Savings Plans](https://aws.amazon.com/savingsplans/compute-pricing/)를 사용해 [EKS](https://aws.amazon.com/eks/) 클러스터를 알맞은 크기로 조정합니다.
- [AWS Cost Explorer](https://aws.amazon.com/aws-cost-management/aws-cost-explorer/) 대시보드로 비용 KPI를 모니터링합니다.

### 지속 가능성

- 온디맨드 컴퓨팅으로 유휴 워크로드를 최소화합니다.
- 텔레메트리를 지연 시간이 짧고 비용이 낮은 계층에 저장합니다.
- 비프로덕션 환경에 자동 종료를 활성화합니다.

## 보안과 규정 준수

LangSmith는 다음과 같이 구성할 수 있습니다.

- [PrivateLink](https://aws.amazon.com/privatelink/) 전용 접근(청구에 필요한 이그레스 외에는 공용 인터넷에 노출되지 않음).
- S3, RDS, EBS를 위한 [KMS](https://aws.amazon.com/kms/) 기반 암호화 키.
- [CloudWatch](https://aws.amazon.com/cloudwatch/)와 [AWS CloudTrail](https://aws.amazon.com/cloudtrail/)에 대한 감사 로깅.

고객은 필요에 따라 [GovCloud](https://aws.amazon.com/govcloud-us/), ISO 또는 HIPAA 리전에 배포할 수 있습니다.

## 모니터링과 평가

LangSmith를 사용하면 다음과 같은 일을 할 수 있습니다.

- [Bedrock](https://aws.amazon.com/bedrock/)이나 [SageMaker](https://aws.amazon.com/sagemaker/)에서 실행되는 LLM 앱의 트레이스를 수집합니다.
- [LangSmith 데이터셋](manage-datasets.md)으로 모델 출력을 평가합니다.
- 지연 시간, 토큰 사용량, 성공률을 추적합니다.

다음과 통합할 수 있습니다.

- [AWS CloudWatch](https://aws.amazon.com/cloudwatch/) 대시보드.
- [OpenTelemetry](https://opentelemetry.io/)와 [Prometheus](https://prometheus.io/) 익스포터.
