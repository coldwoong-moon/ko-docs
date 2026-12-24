<!-- 원문: https://docs.langchain.com/langsmith/byoc-billing-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS의 BYOC 청구

LangSmith BYOC가 AWS 계정과 LangSmith 계약에 걸쳐 청구되는 방식, 비용이 발생하는 AWS 서비스, 배포 전에 확인할 계정 할당량을 설명합니다.

## 비용 모델

BYOC 배포에서는 두 가지 청구서가 따로 나옵니다.

- **AWS**: 데이터 플레인은 고객의 AWS 계정에서 실행되므로, 데이터 플레인이 만드는 인프라 비용은 AWS가 고객에게 직접 청구합니다.
- **LangSmith**: LangChain은 계약과 사용량에 따라 청구합니다.

LangSmith BYOC는 AWS Marketplace와 통합할 수 있습니다.

## 요금이 발생하는 AWS 서비스

다음 리소스는 고객 계정의 데이터 플레인 비용에 포함됩니다. AWS는 LangSmith 계약과 무관하게 자체 요율로 요금을 부과합니다. [BYOVPC](byoc-byovpc-aws.md)를 사용하면 네트워킹 비용은 직접 구성하고 관리하는 게이트웨이, 엔드포인트, 로깅에 따라 달라집니다.

| 서비스 | 대상 | 청구 기준 |
|---------|----------------|---------------|
| **Amazon EKS** | 데이터 플레인 클러스터의 Kubernetes 컨트롤 플레인 | 클러스터 시간당 |
| **Amazon EC2** | EKS 클러스터에서 실행되는 노드 | 인스턴스 시간당 |
| **Amazon RDS** | 관계형 워크로드용 인스턴스. SmithDB는 Aurora PostgreSQL Serverless v2 메타스토어를 사용합니다. | Multi-AZ를 포함한 인스턴스 시간당 요금에 스토리지, 백업, 스냅숏 추가. Aurora는 ACU 시간당 요금에 스토리지와 I/O가 더해집니다. |
| **Amazon ElastiCache** | 캐싱과 큐 워크로드용 Redis 인스턴스 | 노드 시간당 |
| **Amazon S3** | LangSmith 워크로드용 버킷, SmithDB 객체 저장소, VPC 흐름 로그. 아직 ClickHouse를 실행하는 데이터 플레인은 그 백업도 여기에 저장합니다. | 스토리지, 요청, 데이터 전송 |
| **Amazon EBS** | SmithDB 노드 부팅 볼륨을 포함한 노드 루트 디스크, 그리고 아직 ClickHouse를 실행하는 데이터 플레인의 ClickHouse 볼륨 | 월 GB당 요금에 gp3 기준치를 넘는 프로비저닝된 IOPS와 처리량 추가 |
| **리전 NAT 게이트웨이** | 비공개 서브넷에서 나가는 아웃바운드 이그레스 | 시간당 요금에 처리한 데이터 추가 |
| **Elastic Load Balancing** | 네트워크 로드 밸런서 2개: Istio 인그레스 앞에 1개, EKS API PrivateLink 엔드포인트용으로 1개. ALB 데이터 플레인에서는 애플리케이션 로드 밸런서가 인그레스 NLB를 대신합니다. | NLB 시간당 요금에 NLCU 추가. ALB는 ALB 시간당 요금에 LCU가 더해집니다. |
| **AWS PrivateLink** | 데이터 플레인이 사용하는 인터페이스 VPC 엔드포인트 | 가용 영역별 인터페이스 엔드포인트 시간당 요금에 처리한 데이터 추가 |
| **AWS Lambda와 Amazon EventBridge** | PrivateLink 엔드포인트 조정(reconciliation) | 호출당, 게시한 이벤트당 |
| **Amazon CloudWatch Logs** | EKS 컨트롤 플레인 로그 | 수집과 스토리지 |
| **VPC 흐름 로그** | S3로 흐름 로그 전송 | 전송한 GB당 |
| **Amazon Route 53** | 비공개 호스팅 영역 | 호스팅 영역당 월 요금에 쿼리 추가 |
| **AWS Secrets Manager** | RDS가 생성한 마스터 시크릿과 LangSmith가 참조하는 애플리케이션 시크릿 | 시크릿당 월 요금에 API 호출 추가 |

### 데이터 전송

BYOC에서 데이터 전송 비용이 발생하는 요인은 다음과 같습니다.

- 데이터 플레인이 여러 영역에 걸쳐 [고가용성](byoc-operations-aws.md#high-availability)으로 실행되므로 발생하는 가용 영역 간 트래픽.
- 모델 제공자를 호출하거나 웹훅으로 외부 API를 호출하는 경우처럼 NAT 게이트웨이를 거치는 이그레스.
- AWS가 주소 시간당 요금을 부과하는 공개 IPv4 주소. 리전 NAT 게이트웨이가 하나를 사용하고, 공개 인그레스를 켜면 인터넷 연결 로드 밸런서가 하나를 더 사용합니다.

## 서비스 한도

AWS는 리전별, 계정별로 기본 할당량을 적용합니다. 새 계정이나 사용량이 적은 계정에서는 기본값이 프로덕션에 너무 낮은 경우가 많으므로, 배포 전에 다음을 확인하고 필요하면 상향을 요청하세요.

- **EC2 vCPU 할당량**: 시스템 노드 3개와 Karpenter 워크로드를 감당하도록 최소 64 vCPU의 온디맨드 용량.
- **서브넷 IP 용량**: 파드, 노드, EKS ENI, 로드 밸런서, 그리고 애플리케이션 서브넷마다 인터페이스 엔드포인트 최소 12개를 위한 여유.
- **VPC 엔드포인트**: 인터페이스 엔드포인트 12개와 S3 게이트웨이 엔드포인트 1개를 위한 용량.
- **로드 밸런서**: Network Load Balancer 2개와 그 대상 그룹을 위한 용량. ALB 데이터 플레인에는 대신 Network Load Balancer 1개와 Application Load Balancer 1개가 필요합니다.
- **EKS**: EKS 클러스터 1개를 위한 용량.
- **스토리지**: 노드 디스크와 기타 영구 워크로드를 위한 EBS 볼륨 수와 스토리지 용량. 아직 ClickHouse와 ZooKeeper를 실행하는 데이터 플레인에서는 그 용량도 포함합니다.
- **데이터베이스**: RDS 인스턴스 2개, SmithDB 메타스토어용 Aurora 클러스터 1개(라이터와 리더), ElastiCache 복제본 3개를 위한 용량.
- **PrivateLink와 네트워킹**: 엔드포인트 서비스 1개와 리전 NAT 게이트웨이 1개를 위한 용량.

현재 기본값은 [AWS 서비스 할당량](https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html)을 참고하세요.

BYOVPC에서는 할당량을 확인할 때 기존 리소스 사용량과 선택한 엔드포인트 및 이그레스 구성을 함께 고려하세요. 제공하는 서브넷은 [서브넷 크기와 사용 가능한 IP 요구 사항](byoc-byovpc-aws.md#configure-the-vpc-and-subnets)도 충족해야 합니다.

프로비저닝이 멈추거나 실패하는 흔한 원인은 할당량 소진이며, 권한 누락과 서비스 제어 정책도 흔한 원인입니다. [프로비저닝이 실패하면 어떻게 되나요?](byoc-faq.md)를 참고하세요.

## 함께 보기

- [BYOC 아키텍처](byoc-architecture-aws.md)
- [운영](byoc-operations-aws.md)
- [BYOC FAQ](byoc-faq.md)
