<!-- 원문: https://docs.langchain.com/langsmith/cloud-architecture-and-scalability | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Cloud 아키텍처

모든 LangSmith Cloud 리전이 실행하는 구성 요소와 이를 호스팅하는 GCP, AWS, Azure 서비스를 설명합니다.

!!! note

    이 페이지는 LangSmith Cloud에만 적용됩니다. 셀프 호스팅 LangSmith는 [셀프 호스팅 문서](self-hosted.md)를 참고하세요.

LangSmith Cloud는 Google Cloud Platform(GCP), Amazon Web Services(AWS), Microsoft Azure의 다섯 개 [리전](cloud-regions.md)에서 실행됩니다. 이 플랫폼은 높은 확장성을 갖도록 설계되었습니다. 많은 고객이 LLM 애플리케이션의 [관측성](observability.md), [평가](evaluation.md), [에이전트 배포](deploy-overview.md)를 위해 LangSmith에서 프로덕션 워크로드를 실행합니다.

## 구성 요소

모든 리전은 관리형 Kubernetes 클러스터에서 동일한 LangSmith 서비스를 실행합니다. 다음 절에서는 각 리전에서 이를 호스팅하는 클라우드 서비스를 나열합니다.

| 서비스 | 역할 |
|---------|------|
| LangSmith Frontend | LangSmith UI를 제공합니다. |
| LangSmith Backend | LangSmith API를 제공합니다. |
| LangSmith Platform Backend | 인증과 그 밖의 대량 작업을 처리합니다. 내부 서비스입니다. |
| LangSmith Playground | Playground 기능을 위해 LLM 제공자에게 요청을 전달합니다. |
| LangSmith Queue | 비동기 작업을 처리합니다. 내부 서비스입니다. |
| LangSmith ACE Backend | 격리된 런타임에서 사용자 지정 코드 평가자를 실행합니다. 내부 서비스입니다. |
| LangSmith Ingest Queue | 들어오는 트레이스를 처리합니다. 내부 서비스입니다. |

![LangSmith Cloud 아키텍처: 클라이언트는 에지와 로드 밸런서를 거쳐 LangSmith 서비스에 접근하고, 서비스는 Postgres, Redis, ClickHouse 또는 SmithDB, Blob 스토리지에 데이터를 저장합니다.](../../langsmith/img/cloud-arch-light.png.webp)

## GCP 서비스

US, EU, APAC 리전은 GCP에서 실행되며 다음 서비스를 사용합니다.

| 역할 | 서비스 |
|------|---------|
| 컨테이너 오케스트레이션 | Google Kubernetes Engine(GKE) |
| 실행 입력과 출력 | Google Cloud Storage(GCS) |
| 트랜잭션 워크로드 | Google Cloud SQL for PostgreSQL |
| 큐와 캐싱 | Google Cloud Memorystore for Redis |
| 트레이스 수집과 분석 | 같은 GCP 리전에서 호스팅되고 프라이빗 엔드포인트로 접근하는 ClickHouse Cloud |
| 트래픽 라우팅 | Google Cloud Load Balancer |
| 정적 자산 캐싱 | Google Cloud CDN |
| 보안과 속도 제한 | Google Cloud Armor. [API 속도 제한](cloud-rate-limits.md)을 참고하세요. |

## AWS 서비스

AWS US 리전은 `us-east-2`(오하이오)에서 실행되며 다음 서비스를 사용합니다.

| 역할 | 서비스 |
|------|---------|
| 컨테이너 오케스트레이션 | Amazon EKS |
| 실행 입력과 출력 | Amazon S3 |
| 트랜잭션 워크로드 | Amazon RDS for PostgreSQL |
| 큐와 캐싱 | Amazon ElastiCache for Redis |
| 트레이스 수집과 분석 | AWS PrivateLink로 접근하는 `us-east-2`의 ClickHouse Cloud |
| 트래픽 라우팅 | Elastic Load Balancing(Network Load Balancer)과 Istio 인그레스 게이트웨이 |
| 속도 제한 | Istio 인그레스 게이트웨이. [API 속도 제한](cloud-rate-limits.md)을 참고하세요. |
| 정적 자산 캐싱 | 웹 UI 호스트 이름 `aws.smith.langchain.com`을 포함한 Amazon CloudFront |
| 에지 보안 | AWS Managed Rules 공통 보호와 Bot Control 같은 관리형 규칙 그룹을 사용하는 CloudFront의 AWS WAF |

## Azure 서비스

Azure US 리전은 `centralus`(아이오와)에서 실행되며 다음 서비스를 사용합니다.

| 역할 | 서비스 |
|------|---------|
| 컨테이너 오케스트레이션 | Azure Kubernetes Service(AKS) |
| 실행 입력과 출력 | Azure Blob Storage |
| 트랜잭션 워크로드 | Azure Database for PostgreSQL 유연한 서버 |
| 큐와 캐싱 | Azure Managed Redis |
| 트레이스 수집과 분석 | `centralus`의 Azure Blob Storage에 데이터를 저장하는 SmithDB. 이 리전은 ClickHouse Cloud를 사용하지 않습니다. |
| 트래픽 라우팅 | AKS의 Istio 인그레스 게이트웨이 |
| 인증 데이터 | AWS `us-east-1`(버지니아 북부)에서 별도로 호스팅되는 Supabase |

## 함께 보기

- [Cloud 리전](cloud-regions.md): 각 리전의 URL과 데이터를 저장하는 위치
- [리전 FAQ](regions-faq.md): 리전별 인스턴스에 대한 규정 준수, 리전 선택, 요금 관련 질문
- [IP 주소](cloud-ip-allowlist.md): 방화벽이나 VPC의 허용 목록에 추가할 고정 IP 주소
- [사설 연결](cloud-private-connectivity.md): 공용 인터넷을 거치지 않고 LangSmith Cloud에 연결하기
