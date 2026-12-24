<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-shared-responsibility | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 공동 책임 모델

셀프 호스팅 LangSmith 배포에서 LangChain과 사용자의 조직이 소프트웨어, 인프라, 보안, 운영에 걸쳐 책임을 나누는 방식입니다.

셀프 호스팅 배포에서는 LangSmith 전체를 자체 Kubernetes 클러스터와 클라우드 계정에서 실행합니다. LangChain은 소프트웨어, 문서, 지원을 제공합니다. LangChain은 사용자의 환경에 접근할 수 없으므로 그 환경의 모든 운영 작업은 사용자의 몫입니다. 이는 LangChain이 위임된 접근 권한으로 데이터 플레인을 운영하는 [BYOC](https://docs.langchain.com/langsmith/byoc-shared-responsibility)와 다릅니다.

!!! tip

    다른 호스팅 옵션은 [클라우드](https://docs.langchain.com/langsmith/shared-responsibility-model)와 [BYOC](https://docs.langchain.com/langsmith/byoc-shared-responsibility) 공동 책임 모델을 참고하세요.

## 접근 모델

- **상시 접근 권한 없음**: LangChain은 사용자의 클라우드 계정, 클러스터, 데이터 저장소에 대한 자격 증명, IAM 역할, 네트워크 경로를 갖지 않습니다. 예외는 [LangSmith Managed ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)입니다. 이를 사용하면 LangChain이 백업과 복제를 포함해 ClickHouse 클러스터를 운영하고, 사용자는 그 클러스터로의 비공개 네트워크 연결을 유지 관리합니다.
- **고객이 시작한 공유만 허용**: LangChain은 사용자가 보내기로 선택한 지원 티켓, 진단 번들, 로그, 지표, 화면 공유만 볼 수 있습니다. LangSmith Intelligence에서 [Engine](https://docs.langchain.com/langsmith/engine-self-hosted)을 실행하면 Engine은 필요한 트레이스 콘텐츠와 코드를 LangChain이 관리하는 모델에도 보내며, 이 모델은 해당 내용을 보관하지 않고 처리합니다.
- **아웃바운드 전용 텔레메트리**: 인스턴스는 `beacon.langchain.com`으로 텔레메트리를 보냅니다. 청구 텔레메트리(라이선스 확인과 사용량 보고)는 필수입니다. 운영 텔레메트리와 사용 텔레메트리는 선택 사항이며 끌 수 있습니다. 그 어느 것에도 트레이스 콘텐츠는 들어 있지 않습니다. 자세한 내용은 [청구 및 운영 텔레메트리용 이그레스](https://docs.langchain.com/langsmith/self-host-egress)를 참고하세요. [Engine](https://docs.langchain.com/langsmith/engine-self-hosted)은 LangSmith Intelligence로 가는 별도의 아웃바운드 연결을 추가합니다. Engine이 LangSmith Intelligence에서 실행되면 `https://beacon.aws.langchain.com/intelligence`, 자체 모델 제공자를 사용하면 사용량 보고를 위해 `https://beacon.langchain.com/intelligence`입니다. [Engine용 LangSmith Intelligence](https://docs.langchain.com/langsmith/self-host-egress#langsmith-intelligence-for-engine)를 참고하세요.
- **환경에 대한 책임은 사용자에게 있음**: 클러스터, 데이터 저장소, 네트워크, ID, 배포 안의 모든 데이터는 사용자가 책임집니다.

## 지원 범위

- **지원이 종료된 버전**: N-1보다 오래된 버전은 패치를 받지 않습니다. 이러한 버전의 문제는 업그레이드로 해결합니다.
- **지원되지 않는 의존성**: [최소 버전](self-host-dependency-versions.md)보다 낮은 데이터 저장소는 지원되지 않습니다.
- **인프라 장애**: LangChain은 진단을 돕지만 클러스터, 네트워크, 데이터 저장소의 문제는 사용자가 해결합니다.
- **누락된 데이터**: 진단 번들과 요청받은 로그 또는 지표를 보내면 LangChain이 문제 분류를 시작합니다.

## 소프트웨어와 릴리스

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **소프트웨어** | <ul><li>릴리스, 버그 수정, 보안 패치, 테스트를 거친 업그레이드 경로 제공</li></ul> | <ul><li>지원되는 버전 범위 안에서 업그레이드 적용</li></ul> |
| **릴리스 주기** | <ul><li>약 6주마다 새 안정 메이저 버전을, 매주 중요 수정과 보안 수정만 담은 안정 패치를 출시</li><li>다음 메이저 버전의 프리뷰 채널 게시</li></ul> | <ul><li>프로덕션에서는 안정 버전 실행</li><li>비프로덕션 환경이 있으면 프리뷰 채널이나 새 메이저 버전을 먼저 그곳에서 테스트</li><li>없으면 메이저 업그레이드마다 변경 로그를 검토하고 모든 데이터 저장소를 백업</li></ul> |
| **버전 지원** | <ul><li>현재 메이저 버전(N)과 이전 버전(N-1, 중요 수정과 보안 수정만)을 지원</li><li>N-1보다 오래된 버전은 패치나 백포트 없이 지원 종료로 처리</li></ul> | <ul><li>N 또는 N-1 버전 유지</li><li>현재 버전의 지원이 끝나기 전, 출시 후 약 6주 이내에 각 메이저 업그레이드를 계획</li></ul> |
| **업그레이드** | <ul><li>릴리스별 업그레이드 참고 사항, 호환성이 깨지는 변경, 마이그레이션을 [셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)에 게시</li><li>호환성이 깨지는 변경, 서비스 추가나 제거, 데이터 마이그레이션을 안정 패치 릴리스에 넣지 않음. 이러한 변경은 새 메이저 버전에만 포함됩니다.</li><li>업그레이드 문제를 티켓으로 지원. 데이터베이스 마이그레이션은 앞으로만 진행되므로 롤백은 지원되지 않으며, LangChain 지원팀은 앞으로 나아가며 수정하도록 돕습니다.</li><li>[프리미엄 지원](https://www.langchain.com/support-plans) 고객의 경우 메이저 업그레이드 전에 업그레이드 계획을 검토하고, 문제가 생기면 참여할 대기 인력이 있도록 유지 관리 시간을 미리 조율</li></ul> | <ul><li>정확한 차트 버전 고정</li><li>업그레이드를 위한 유지 관리 시간을 잡고 공지</li><li>메이저 업그레이드 전에 데이터 저장소 백업</li><li>업그레이드를 실행하고 검증</li><li>LangChain이 대기하기를 원하면 메이저 업그레이드 전에 티켓 열기</li></ul> |
| **보안 패치** | <ul><li>[LangChain Trust Center](https://trust.langchain.com)에서 볼 수 있는 LangChain Infrastructure & Operations Security Policy 7.2절의 기한 안에 LangSmith 코드와 이미지의 취약점을 수정</li><li>안정 패치 릴리스로 수정 사항 제공</li><li>LangChain이 [사용 텔레메트리](https://docs.langchain.com/langsmith/self-host-egress#usage-telemetry)로 받은 조직 보안 연락처에 보안 공지 발송</li></ul> | <ul><li>보안 패치를 신속히 적용</li><li>Agent Server에 배포하는 에이전트 코드의 보안(의존성과 시크릿 포함)을 책임</li><li>[조직 보안 연락처](https://docs.langchain.com/langsmith/set-up-hierarchy#manage-security-contacts)를 최신 상태로 유지(LangSmith v0.18 이상). 사용 텔레메트리를 끄거나 오프라인 라이선스를 쓰면 LangChain은 이 연락처의 업데이트를 더 이상 받지 않지만 이미 받은 연락처는 보관합니다. 이를 지우려면 [사용 텔레메트리](https://docs.langchain.com/langsmith/self-host-egress#usage-telemetry)를 참고하세요. 사용 텔레메트리는 켜 둔 채 연락처만 보내지 않으려면 [보안 연락처 보고 비활성화하기](https://docs.langchain.com/langsmith/self-host-egress#disable-security-contact-reporting)를 참고하세요.</li></ul> |
| **이미지와 공급망** | <ul><li>이미지, 이미지 서명, SBOM 증명 게시</li><li>[FIPS 이미지 변형](self-host-fips.md) 게시</li></ul> | <ul><li>필요하면 업그레이드마다 새 이미지를 포함해 비공개 레지스트리로 [이미지 미러링](https://docs.langchain.com/langsmith/self-host-mirroring-images)</li><li>자체 정책에 따라 서명을 확인하고 이미지를 스캔</li></ul> |
| **라이선스** | <ul><li>라이선스 키(온라인 `lcl_` 키 또는 오프라인 서명 라이선스)와 사용 권한 발급</li><li>만료되기 전에 라이선스 키 갱신</li></ul> | <ul><li>키를 시크릿 저장소에 보관</li><li>온라인 라이선스를 사용하면 Beacon으로의 이그레스 허용</li></ul> |

릴리스 채널과 버전 번호 체계는 [릴리스 정책](https://docs.langchain.com/langsmith/release-versions)을 참고하세요. 업그레이드 단계는 [설치 업그레이드하기](self-host-upgrades.md)를 참고하세요.

## 플랫폼과 인프라

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **규모 산정과 용량** | <ul><li>레플리카 수와 데이터 저장소 크기를 담은 참조 아키텍처와 [확장 프로필](https://docs.langchain.com/langsmith/self-host-scale) 게시</li><li>온보딩 때 규모 산정 검토 수행</li></ul> | <ul><li>예상 규모에 맞게 인프라 프로비저닝</li><li>클라우드 할당량과 비용 책임</li></ul> |
| **인프라** | <ul><li>지원되는 구성과 [최소 버전](self-host-dependency-versions.md) 게시</li></ul> | <ul><li>Kubernetes 클러스터, 노드, 스토리지, 네트워킹, 백업, 재해 복구 관리</li><li>선택 구성 요소에 필요한 추가 인프라 제공. 예를 들어 [Sandboxes](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)에는 KVM 지원 노드와 JuiceFS, [Agent Server](enable-self-hosted-agent-server.md)에는 KEDA와 인그레스가 필요합니다.</li></ul> |
| **Kubernetes** | <ul><li>[최소 버전](self-host-dependency-versions.md#compute-and-orchestration)에 나열된 Kubernetes와 OpenShift 버전 지원</li><li>EKS, GKE, AKS에서 테스트</li><li>Helm 차트와 AWS, GCP, Azure용 참조 [Terraform 모듈](self-host-terraform.md) 제공</li></ul> | <ul><li>클러스터, 노드 이미지, 애드온의 프로비저닝, 업그레이드, 패치</li><li>승인 제어(admission control), 할당량, 보안 컨텍스트 같은 클러스터 정책을 LangSmith와 호환되게 유지</li></ul> |
| **데이터 저장소** | <ul><li>외부 데이터 저장소 설정 문서화</li><li>PostgreSQL, Redis 또는 Valkey, ClickHouse(LangSmith v0.19 이전)의 [최소 버전](self-host-dependency-versions.md) 지원 유지</li></ul> | <ul><li>PostgreSQL, Redis 또는 Valkey, Blob 스토리지, 트레이스 저장소의 프로비저닝과 실행. 트레이스 저장소는 LangSmith v0.19 이전에는 ClickHouse이고, 또는 [PostgreSQL 메타스토어, 객체 스토리지, 캐시 스토리지](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure)를 갖춘 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)입니다</li><li>각 데이터 저장소의 유지 관리, 업그레이드, 패치, 확장에 이르는 전체 수명 주기 책임. 고가용성, 백업, 재해 복구, 디스크 증가, 연결 제한이 포함됩니다.</li></ul> |
| **네트워킹** | <ul><li>[인그레스](self-host-ingress.md), [사용자 지정 TLS 인증서](self-host-custom-tls-certificates.md), 필요한 이그레스 문서화</li></ul> | <ul><li>로드 밸런서나 인그레스, DNS, TLS 인증서, 웹 애플리케이션 방화벽(WAF), 비공개 연결, 네트워크 정책, 이그레스 프록시나 방화벽 규칙 책임</li></ul> |
| **확장** | <ul><li>Helm 차트에 기본 리소스와 오토스케일링 범위 설정</li><li>부하 프로필별 확장 지침 제공</li></ul> | <ul><li>레플리카와 오토스케일링 조정</li><li>부하가 늘면 데이터 저장소와 노드 확장</li></ul> |
| **구성** | <ul><li>Helm 값과 [환경 변수](self-host-environment-variables.md) 문서화</li></ul> | <ul><li>`values.yaml`과 환경별 재정의를 소스 관리에 보관</li><li>원하면 자체 IaC(infrastructure-as-code) 또는 GitOps 파이프라인 실행</li></ul> |

## 데이터와 보안

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **고객 데이터** | <ul><li>두 가지 예외를 제외하고 고객 데이터에 접근하거나 저장하거나 처리하지 않음. 예외는 LangChain이 트레이스 저장소를 운영하는 LangSmith Managed ClickHouse와, Engine이 보내는 트레이스 콘텐츠를 보관하지 않고 처리하는 LangSmith Intelligence 기반 [Engine](https://docs.langchain.com/langsmith/engine-self-hosted)입니다</li><li>트레이스 입력, 출력, 프롬프트, 그 밖의 민감한 데이터를 텔레메트리에 넣지 않음</li></ul> | <ul><li>데이터 분류, 접근, 법적 의무, 그리고 진단 번들처럼 LangChain으로 데이터를 내보내는 일 책임</li></ul> |
| **데이터 보존** | <ul><li>[TTL과 데이터 보존](self-host-ttl.md) 제어 기능 제공</li></ul> | <ul><li>보존 정책 활성화와 설정</li><li>스토리지 증가 모니터링</li><li>Blob 스토리지에 수명 주기 규칙 적용</li></ul> |
| **ID와 접근** | <ul><li>제품에서 기본 인증, OIDC SSO, SCIM, RBAC, ABAC 지원</li></ul> | <ul><li>로그인 방식으로 기본 인증 또는 [SSO](https://docs.langchain.com/langsmith/self-host-sso) 선택</li><li>SSO의 경우 ID 제공자에 OIDC 클라이언트를 등록하고 관리하며 SCIM 구성</li><li>조직 관리자, 사용자 퇴사 처리, API 키, [SSO 복구](self-host-sso-recovery.md) 관리</li></ul> |
| **시크릿과 암호화** | <ul><li>[기존 Kubernetes 시크릿](self-host-using-an-existing-secret.md), 데이터 저장소로의 TLS와 mTLS, 사용자 지정 CA 지원</li></ul> | <ul><li>API 키 솔트, JWT 시크릿, 암호화 키, 데이터 저장소 자격 증명 같은 모든 시크릿의 생성, 저장, 교체</li><li>데이터 저장소와 버킷의 저장 데이터 암호화, KMS 정책 책임</li></ul> |
| **모델 제공자 접근** | <ul><li>플레이그라운드, Insights, Chat, 평가자를 위해 사용자가 구성한 모델 제공자에 연결</li></ul> | <ul><li>LLM 제공자 자격 증명, 모델 허용 목록, 제공자 데이터 계약의 제공과 관리</li></ul> |
| **인프라 보안** | <ul><li>없음. LangChain은 사용자의 인프라에 접근할 수 없습니다.</li></ul> | <ul><li>클러스터와 노드의 보안 강화</li><li>네트워크 격리, 런타임 보안, 인프라 취약점 스캔, 클라우드와 Kubernetes 감사 로그 책임</li></ul> |
| **감사 로그** | <ul><li>LangSmith에서 애플리케이션 수준 [감사 이벤트](https://docs.langchain.com/langsmith/audit-logs) 기록</li></ul> | <ul><li>원하면 감사 이벤트, 클라우드 로그, Kubernetes 감사 로그를 보관하고 SIEM으로 전달</li><li>알림과 에스컬레이션 책임</li></ul> |
| **텔레메트리 이그레스** | <ul><li>Beacon으로 보내는 모든 페이로드 문서화</li></ul> | <ul><li>`beacon.langchain.com`을 허용 목록에 추가하거나 오프라인 라이선스 사용</li><li>Engine을 사용하면 `engine.intelligenceBaseUrl`에 설정된 LangSmith Intelligence 엔드포인트도 허용 목록에 추가</li><li>정책상 필요하면 선택적 텔레메트리 끄기</li></ul> |
| **보안 사고** | <ul><li>LangSmith의 확인된 취약점을 LangChain이 받은 보안 연락처에 알리고 수정 사항 제공</li></ul> | <ul><li>자체 보안 모니터링과 사고 대응 수행</li><li>의심되는 제품 취약점을 LangChain에 보고</li></ul> |
| **규정 준수** | <ul><li>제품 보안 문서, SBOM, FIPS 이미지 제공</li></ul> | <ul><li>자체 환경의 규정 준수와 감사 책임</li></ul> |

## 운영과 지원

| 영역 | LangChain의 책임 | 사용자의 책임 |
| :---- | :---- | :---- |
| **관측 가능성** | <ul><li>지표, 대시보드, 알림 정의, 진단 번들 도구 제공</li><li>[텔레메트리 지표 레퍼런스](https://docs.langchain.com/langsmith/self-host-telemetry-metrics), [Datadog와 Grafana 대시보드](self-host-observability-dashboards.md), [Mission Control](https://docs.langchain.com/langsmith/self-hosted-mission-control) 게시</li></ul> | <ul><li>모니터링 스택을 실행하고 알림을 켜 둠</li><li>필요하면 운영 텔레메트리나 진단 번들로 지표와 로그를 LangChain에 공유</li></ul> |
| **운영** | <ul><li>흔한 운영 문제에 대한 런북과 지식 베이스 게시</li><li>온보딩 때 운영자 교육</li></ul> | <ul><li>클러스터, 네트워크, 데이터 저장소의 알림에 1차로 대응할 교육받은 운영자 지정</li></ul> |
| **사고** | <ul><li>필요한 데이터를 받으면 문제 분류</li><li>제품 결함 수정 제공</li><li>중대한 고객 문제에 대한 임시 패치 제공</li></ul> | <ul><li>클러스터, 네트워크, 데이터 저장소의 사고 감지와 해결</li><li>필요하면 진단 번들, 영향을 받은 시간대, 배포된 차트 버전을 첨부해 티켓 열기</li></ul> |
| **백업과 재해 복구** | <ul><li>RPO와 RTO 프로필이 담긴 [재해 복구 가이드](https://docs.langchain.com/langsmith/self-host-disaster-recovery) 게시</li></ul> | <ul><li>RPO와 RTO 설정</li><li>PostgreSQL, ClickHouse, Blob 스토리지를 조율된 시점으로 함께 백업</li><li>SmithDB를 사용하면 모든 SmithDB 데이터가 들어 있는 PostgreSQL 메타스토어와 객체 스토리지 백업</li><li>Helm 값, 시크릿, TLS 자료, 라이선스 키 백업</li><li>Sandboxes를 사용하면 지속 데이터가 들어 있는 JuiceFS 메타데이터 Redis도 백업</li><li>재해 복구 훈련 실시</li></ul> |
| **유지 관리 시간** | <ul><li>사용자 환경에서 변경을 예약하지 않음</li></ul> | <ul><li>업그레이드 시점 결정</li><li>유지 관리 시간과 변경 동결을 사용자에게 공지</li></ul> |
| **사용 종료** | <ul><li>라이선스와 지원 종료</li></ul> | <ul><li>LangSmith를 제거하고 자체 정책에 따라 데이터를 삭제하거나 보관</li></ul> |

## 함께 보기

- [셀프 호스팅 LangSmith](self-hosted.md)
- [릴리스 정책](https://docs.langchain.com/langsmith/release-versions)
- [셀프 호스팅 LangSmith의 재해 복구](https://docs.langchain.com/langsmith/self-host-disaster-recovery)
- [BYOC 공동 책임 모델](https://docs.langchain.com/langsmith/byoc-shared-responsibility)
- [클라우드 공동 책임 모델](https://docs.langchain.com/langsmith/shared-responsibility-model)
