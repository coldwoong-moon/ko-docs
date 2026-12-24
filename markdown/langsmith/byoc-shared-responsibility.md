<!-- 원문: https://docs.langchain.com/langsmith/byoc-shared-responsibility | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC 공동 책임 모델

LangSmith BYOC 배포에서 LangChain과 사용자의 조직이 운영, 보안, 지원, 규정 준수에 걸쳐 책임을 나누는 방식입니다.

BYOC 공동 책임 모델은 LangSmith BYOC 배포에서 LangChain이 관리하는 것과 사용자의 조직이 관리하는 것을 정의합니다. 이 모델에서는 정상 운영 중에 민감한 데이터가 LangChain 인프라를 거치지 않습니다. 아래 섹션은 플랫폼과 인프라, 데이터와 보안, 운영과 지원에 걸친 구분을 다룹니다.

!!! tip

    다른 호스팅 옵션은 [클라우드](shared-responsibility-model.md)와 [셀프 호스팅](self-hosted-shared-responsibility.md) 공동 책임 모델을 참고하세요.

    컨트롤 플레인과 데이터 플레인의 기술 구조는 [AWS](byoc-architecture-aws.md), [GCP](byoc-architecture-gcp.md), [Azure](byoc-architecture-azure.md)의 BYOC 아키텍처를 참고하세요.

## 접근 모델

- **컨트롤 플레인과 데이터 플레인의 분리**: 컨트롤 플레인은 LangChain이 실행합니다. 데이터 플레인이 있는 클라우드 환경은 사용자가 소유하고, 그 환경 안의 인프라는 LangChain이 위임된 접근 권한으로 관리합니다.
- **최소 권한 접근과 예외적인 비상 접근(break-glass)**: LangChain이 갖는 일상적인 접근 권한은 프로비저닝과 운영으로 범위가 제한됩니다. 정상 운영에는 데이터 접근이 필요하지 않습니다. 인시던트 문제 해결에는 고객이 승인한 비상 접근이 필요할 수 있으며, 공유 지원 채널을 통해 부여됩니다.
- **클라우드 계정에 대한 책임은 사용자에게 있음**: 클라우드 계정이나 구독의 거버넌스, 네트워크 연결, 내부 접근 정책은 사용자가 제어합니다.

각 클라우드에서 LangChain이 갖는 정확한 접근 권한은 [AWS의 교차 계정 IAM 권한](byoc-architecture-aws.md#cross-account-iam-permissions), [GCP의 접근과 권한](byoc-architecture-gcp.md#access-and-permissions), [Azure의 접근과 권한](byoc-architecture-azure.md#access-and-permissions)을 참고하세요.

## 플랫폼과 인프라

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **서비스 범위와 아키텍처** | <ul><li>BYOC 아키텍처 정의</li><li>조직 구성, 인증, 청구 메타데이터, 프런트엔드 자산을 포함한 컨트롤 플레인 운영</li></ul> | <ul><li>보안팀, 인프라팀, 애플리케이션팀의 승인 확보</li><li>BYOC 아키텍처가 요구 사항을 충족하는지 확인</li></ul> |
| **클라우드 계정 소유권** | <ul><li>고객이 위임한 역할과 범위 안의 권한으로만 운영</li></ul> | <ul><li>클라우드 계정 또는 구독과 예산 소유</li><li>AWS의 서비스 제어 정책 같은 계정 가드레일 소유</li><li>조직 구조와 계정 수명 주기 소유</li></ul> |
| **프로비저닝과 변경** | <ul><li>LangSmith 데이터 플레인을 실행하는 BYOC 인프라와 Kubernetes 리소스 프로비저닝</li><li>BYOC 관리 구성 요소의 업데이트와 롤아웃 관리</li><li>공유 지원 채널로 들어온 변경 요청의 접수 확인과 일정 수립</li></ul> | <ul><li>온보딩 단계를 승인하고 필요한 계정 정보와 리전 정보 제공</li><li>BYOC 관리 리소스를 직접 편집하지 않기</li><li>공유 지원 채널로 변경 요청</li></ul> |
| **네트워킹** | <ul><li>AWS PrivateLink, GCP Private Service Connect, Azure Private Link 같은 지원되는 연결 모델에 맞게 LangSmith 구성 요소 구성</li><li>데이터 플레인 로드 밸런서와 그 뒤의 모든 것을 프로비저닝하고 운영</li><li>필요한 엔드포인트와 제약 사항 안내</li></ul> | <ul><li>사용자와 애플리케이션이 LangSmith BYOC 데이터 플레인에 연결하는 데 필요한 내부 연결 소유</li><li>인터넷 연결 로드 밸런서의 경우 웹 애플리케이션 방화벽(WAF)이나 콘텐츠 전송 네트워크(CDN) 같은 앞단의 에지 제어 소유</li></ul> |
| **로드 밸런서** | <ul><li>데이터 플레인을 만들 때 선택한 비공개 또는 인터넷 연결 로드 밸런서 프로비저닝. AWS에서는 기본적으로 Network Load Balancer(NLB)이며 Application Load Balancer(ALB)도 가능합니다. 유형은 생성한 뒤에 바꿀 수 없습니다.</li><li>리스너와 TLS 인증서 운영, AWS에서는 [소스 IP 허용 목록](byoc-operations-aws.md#ingress-allowlist)도 운영</li><li>ALB에 연결된 사용자의 AWS WAF 웹 ACL과 AWS Shield Advanced를 그대로 유지</li></ul> | <ul><li>AWS WAF는 NLB에 연결할 수 없으므로, 사용하려면 데이터 플레인을 만들 때 ALB 선택</li><li>웹 ACL을 만들어 ALB에 연결하고, 오탐과 요청 본문 검사 한도를 포함해 규칙 관리</li><li>AWS Shield Advanced를 활성화하고, ALB 앞의 CDN이나 Amazon CloudFront 배포 소유</li><li>ALB는 [AWS PrivateLink](byoc-operations-aws.md#connect-with-aws-privatelink)를 지원하지 않으므로 [VPC 피어링, 전송 게이트웨이, VPN](byoc-operations-aws.md#connect-with-vpc-peering-a-transit-gateway-or-a-vpn)을 통해 ALB 데이터 플레인에 비공개로 연결</li><li>생성할 때 비공개 또는 인터넷 연결 선택. ALB에서는 변경하면 ALB가 교체되고 웹 ACL 연결이 끊어지므로 나중에 바꿀 수 없습니다.</li></ul> |
| **컨트롤 플레인** | <ul><li>인증, 조직 구성, API 키 관리 운영</li><li>정적 프런트엔드 자산을 제공하고 사용량 화면과 청구 화면 운영</li></ul> | <ul><li>조직 수준 관리자를 관리하고, 누가 데이터 플레인과 워크스페이스를 만들고 관리할 수 있는지 통제</li></ul> |
| **데이터 플레인 서비스** | <ul><li>트레이스, 프롬프트, 데이터셋, 평가, Insights, 배포를 수집하고 쿼리하는 서비스 운영</li><li>모니터링, 스케일링, 업그레이드로 해당 서비스를 정상 상태로 유지</li></ul> | <ul><li>BYOC 클러스터나 비공개 네트워크에 관련 없는 워크로드를 함께 두지 않기</li><li>사용자의 환경에서 애플리케이션 동작 검증</li></ul> |
| **스케일링과 용량** | <ul><li>BYOC 관리 서비스 모니터링과 스케일링</li><li>가능하면 중요한 스케일링 전에 예상 비용 영향과 함께 사전 통지</li></ul> | <ul><li>클라우드 서비스 할당량이 배포된 서비스에 충분한지 확인하고 필요하면 상향 요청</li><li>클라우드 계정에 발생하는 비용 영향 수용</li><li>내부 비용 가드레일과 알림 정의</li></ul> |
| **업그레이드와 패치** | <ul><li>BYOC 관리 구성 요소에 업그레이드와 패치 롤아웃</li><li>주요 변경과 유지 관리 기간 조율</li></ul> | <ul><li>이해관계자 소통과 스테이징 검증을 포함한 내부 변경 관리 계획</li><li>자체 변경 통제 절차 준수</li></ul> |

업그레이드, 오토스케일링, 유지 관리 기간의 동작 방식은 [AWS](byoc-operations-aws.md) 또는 [Azure](byoc-operations-azure.md)의 BYOC 운영을 참고하세요. GCP에서는 [GKE와 컴퓨팅](byoc-architecture-gcp.md#gke-and-compute)과 [데이터 플레인 설정 변경하기](byoc-onboarding-gcp.md#change-data-plane-settings)를 참고하세요.

!!! note

    AWS에서 [BYOVPC](byoc-byovpc-aws.md)를 사용하면 다음도 사용자가 만들고 유지 관리합니다.

    - VPC
    - 서브넷
    - 경로
    - 게이트웨이
    - 고객 측 VPC 엔드포인트
    - 흐름 로그
    - 이그레스 제어

    LangChain은 프로비저닝 전에 제공된 네트워크를 검증하고 그 안의 워크로드 인프라를 관리합니다. 고객 관리형 네트워크 리소스는 운영 중에도, 데이터 플레인을 삭제한 뒤에도 사용자의 책임입니다.

## 데이터와 보안

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **고객 데이터** | <ul><li>정상 운영에서 민감한 데이터가 LangChain 인프라를 거치지 않도록 시스템 설계</li><li>정상 운영에서 고객 데이터에 접근하지 않기</li></ul> | <ul><li>분류, 보존, 접근 제어를 포함해 데이터 플레인의 데이터 소유</li><li>그 데이터에 대한 법적 의무와 규정 준수 의무 소유</li><li>데이터 내보내기나 공유를 내부적으로 승인</li></ul> |
| **데이터 상주** | <ul><li>사용자가 지정한 클라우드 리전 안에서만 모든 데이터 플레인 구성 요소와 스토리지 프로비저닝</li><li>정상 운영 중 고객 데이터를 LangChain 관리 인프라 밖에 유지</li></ul> | <ul><li>온보딩할 때 필요한 클라우드 리전 지정</li><li>데이터 상주 요구 사항이 바뀌면 미리 알림</li></ul> |
| **시크릿 관리** | <ul><li>런타임 시크릿에 고객 계정의 시크릿 저장소 사용</li><li>컨트롤 플레인에 민감한 값을 저장하지 않고 시크릿 참조</li></ul> | <ul><li>조직별 키 관리 요구 사항 적용</li></ul> |
| **비상 접근** | <ul><li>고객의 승인과 정해진 절차에 따라 인시던트 완화에만 비상 접근 사용</li><li>접근의 기간과 범위 최소화</li><li>가능하면 사전 통지</li><li>시각, 수행한 작업, 접근한 데이터를 담은 사후 요약 전달</li></ul> | <ul><li>필요할 때 비상 접근 승인</li><li>내부 승인 워크플로 정의</li><li>인시던트 이후 접근 로그와 기록 검토</li></ul> |
| **접근 감사 로그** | <ul><li>AWS에서는 EKS 감사 로그를 포함해 LangChain의 접근이 기록되도록 사용자의 계정에 로깅 인프라 프로비저닝</li><li>사용자를 대신해 해당 로그를 보거나 분석하거나 알림을 보내지 않음</li></ul> | <ul><li>LangChain이 맡는 역할에 대한 AWS CloudTrail이나 Azure Activity Log처럼 LangChain 활동에 대한 클라우드 제공자의 계정 수준 로그 보존</li><li>Azure에서는 LangSmith가 구성하지 않는 리소스 로그와 네트워크 로그를 수집하도록 진단 설정과 흐름 로그 구성</li><li>해당 로그를 보고 분석하며 자체 알림 설정</li><li>공유 지원 채널로 LangChain에 이상 징후 에스컬레이션</li></ul> |
| **보안 인시던트 통지** | <ul><li>컨트롤 플레인, 회사 시스템, BYOC 빌드 및 릴리스 파이프라인을 포함해 LangChain 소유 인프라에서 사용자의 배포에 영향을 주는 보안 인시던트가 확인되면 통지</li><li>인시던트 범위, 영향 평가, 해결 단계 공유</li><li>공동 포렌식 협조</li><li>사용자의 클라우드 계정 안에서 보안 모니터링을 실행하지 않음</li></ul> | <ul><li>EDR, IDS, 컨테이너 보안, 클라우드 보안 태세 관리, 로그 집계 같은 계정 내 BYOC 구성 요소의 보안 모니터링 배포와 운영</li><li>그 모니터링이 BYOC 관리 리소스의 운영에 영향을 주지 않게 하기</li><li>보안 담당자를 지정하고 내부 인시던트 대응 절차 정의</li><li>고객 측 자격 증명이나 접근의 침해가 의심되면 LangChain에 신속히 통지</li></ul> |
| **규정 준수와 감사** | <ul><li>BYOC 아키텍처와 운영 모델 문서 제공</li><li>접근 로그, 변경 기록, 보안 정책, 침투 테스트 요약을 포함해 LangChain이 운영하는 통제의 감사 증거 제공</li><li>SOC 2, ISO 27001, 이에 준하는 감사 프로그램 지원</li></ul> | <ul><li>클라우드 환경과 모든 고객 관리형 통제의 규정 준수 상태 소유</li><li>그 환경에 대한 감사와 증거 수집을 수행하거나 조율</li></ul> |

각 클라우드에서 LangChain의 범위를 정하는 접근 방식은 [접근 모델](#access-model)을 참고하세요. AWS에서 비상 접근이 동작하는 방식은 [비상 접근](byoc-operations-aws.md#break-glass-access)을 참고하세요. 감사 로그의 위치와 접근 방법은 [AWS](byoc-operations-aws.md#auditing) 또는 [Azure](byoc-operations-azure.md#auditing)의 감사를 참고하세요.

## 운영과 지원

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **관측 가능성** | <ul><li>BYOC 관리 구성 요소의 서비스 수준 모니터링과 알림 제공 및 운영</li><li>진단에 필요할 때 고객이 제공하는 신호 요청</li></ul> | <ul><li>요청받은 로그, 지표, 타임스탬프를 자체 시스템에서 제공</li><li>문제 해결에 필요하면 네트워킹 계층에서도 같은 정보 제공</li></ul> |
| **인시던트 대응과 지원** | <ul><li>컨트롤 플레인과 BYOC 관리 데이터 플레인 서비스를 포함해 LangChain이 관리하는 구성 요소의 1차 대응자 역할</li><li>공유 지원 채널로 소통 조율</li></ul> | <ul><li>클라우드 정책, 내부 네트워킹, 접근 제어를 포함해 고객이 소유한 계층의 1차 대응자 역할</li><li>조사에 필요한 접근 권한과 승인을 제때 제공</li></ul> |
| **백업과 재해 복구** | <ul><li>LangChain이 관리하는 데이터 플레인 구성 요소의 백업 절차 정의와 운영</li><li>단일 리전의 여러 가용 영역에 걸쳐 고가용성으로 데이터 플레인 프로비저닝</li></ul> | <ul><li>내부 복구 목표를 정의하고 LangChain 팀과 검증</li><li>BYOC 범위 밖에 있는 고객 관리형 데이터 저장소의 백업 소유</li></ul> |
| **유지 관리 기간과 변경 동결** | <ul><li>합의된 유지 관리 기간 안에 인프라 유지 관리와 업그레이드 수행</li><li>부하 증가처럼 데이터 플레인이 올바르게 동작하는 데 변경이 필요한 경우에만 그 기간 밖에서 조치</li><li>합리적인 사전 통지가 있으면 민감한 업무 기간의 변경 동결 요청 수용</li></ul> | <ul><li>AWS 유지 관리 기간은 LangSmith UI에서 설정하고 GCP와 Azure는 API 사용</li><li>회계 마감이나 주요 릴리스 같은 예정된 변경 동결을 합리적인 기간을 두고 미리 알림</li></ul> |
| **오프보딩과 종료** | <ul><li>계약이 종료되면 합의된 기간 안에 LangChain이 관리하는 모든 리소스, IAM 역할, 위임된 접근 권한 제거</li><li>프로비저닝 해제가 완료되었음을 서면으로 확인</li></ul> | <ul><li>공유 지원 채널로 오프보딩 시작</li><li>확인을 받은 뒤 리소스와 접근 권한이 정리되었는지 검증</li><li>BYOC와 연결된 고객 관리형 역할과 접근 권한 철회</li></ul> |

## 함께 보기

- [AWS](byoc-architecture-aws.md), [GCP](byoc-architecture-gcp.md), [Azure](byoc-architecture-azure.md)의 BYOC 아키텍처
- [AWS](byoc-operations-aws.md)와 [Azure](byoc-operations-azure.md)의 BYOC 운영
- [BYOC FAQ](byoc-faq.md)
- [클라우드 공동 책임 모델](shared-responsibility-model.md)
- [셀프 호스팅 공동 책임 모델](self-hosted-shared-responsibility.md)
