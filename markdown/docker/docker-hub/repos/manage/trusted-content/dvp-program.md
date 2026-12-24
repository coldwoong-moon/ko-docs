<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/trusted-content/dvp-program/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Verified Publisher 프로그램

[Docker Verified Publisher 프로그램](https://hub.docker.com/search?badges=verified_publisher)은 Docker가 검증한 상업용 게시자의 고품질 이미지를 제공하는 유료 구독 프로그램입니다.

이 이미지는 개발 팀이 안전한 소프트웨어 공급망을 구축하도록 돕고, 과정 초기에 악성 콘텐츠에 노출되는 것을 최소화해 나중에 시간과 비용을 절약하게 합니다.

## 검증된 게시자가 될 수 있는 대상

Docker Hub에서 소프트웨어를 배포하는 독립 소프트웨어 공급업체라면 누구나 Verified Publisher 프로그램에 참여할 수 있습니다. 신청하려면 [Verified Publisher 프로그램 신청서](https://hub.docker.com/publisher-program/apply)를 참고하세요.

!!! note "Note"

    DVP 권한은 네임스페이스(조직)별로 적용됩니다. 여러 Docker Hub 네임스페이스를 운영하는 경우 네임스페이스마다 별도의 DVP 신청과 검증 절차가 필요합니다.

## 프로그램 혜택

Docker Verified Publisher 프로그램(DVP)은 Docker Hub 게시자에게 여러 기능과 혜택을 제공합니다. 이 프로그램은 참여 등급에 따라 다음 혜택을 제공합니다.

- [엔터프라이즈급 인프라](#enterprise-grade-infrastructure): 99.9% 가동 시간의
    고가용성 호스팅
- [검증된 게시자 배지](#verified-publisher-badge): 고품질 상업용 게시자를
    식별하는 특별한 배지
- [저장소 로고](#repository-logo): 개별 저장소에 사용자 지정
    로고 업로드
- [인사이트 및 분석](#insights-and-analytics): 상세한 사용량 지표 및
    커뮤니티 참여 데이터
- [취약점 분석](#vulnerability-analysis): Docker Scout를 사용한
    자동 보안 스캔
- [우선 검색 순위](#priority-search-ranking): Docker Hub 검색 결과에서의
    검색 용이성 향상

### 엔터프라이즈급 인프라

Docker Verified Publisher 프로그램은 전 세계 수백만 명의 개발자에게 서비스를 제공하는 Docker Hub의 엔터프라이즈 규모 인프라에서 운영됩니다. 게시한 콘텐츠는 다음과 같은 이점을 얻습니다.

- 고가용성 및 가동 시간: Docker의 시스템은 부하 분산 오토스케일링과 함께
    여러 가용 영역에 걸친 장애 조치를 위해 설계되어 99.9%의
    가동 시간을 제공합니다.
- 글로벌 전송 및 빠른 다운로드: Docker는 글로벌 CDN 및 캐싱 인프라를 활용하여
    99%가 넘는 캐시 적중률을 달성함으로써, 오리진 트래픽에 대한 의존도를 줄이고
    전 세계 개발자에게 빠른 접근을 보장합니다.
- 내구성: Docker는 문서화된 백업 정책을 유지하고 프로덕션 데이터의
    전체 백업을 매일 수행합니다.

평소처럼 이미지를 Docker Hub로 푸시하기만 하면 나머지는 Docker가 처리하여 전 세계 수백만 명의 개발자에게 이미지를 제공합니다.

![Docker Hub의 DVP 흐름](../../../../../../docker/docker-hub/repos/manage/trusted-content/images/dvp-hub-flow.svg)

자세한 내용은 [Docker의 가용성](https://www.docker.com/trust/availability/)을 참고하세요.

### 검증된 게시자 배지

이 프로그램에 속한 이미지에는 Docker Hub에서 특별한 배지가 있어 Docker가 고품질 상용 게시자로 검증한 프로젝트를 사용자가 더 쉽게 식별할 수 있습니다.

![Docker-Sponsored Open Source 배지](../../../../../../docker/docker-hub/images/verified-publisher-badge.png.webp)

### 저장소 로고

DVP 조직은 Docker Hub의 개별 저장소에 사용자 지정 이미지를 업로드할 수 있습니다. 이를 통해 저장소별로 기본 조직 수준 로고를 재정의할 수 있습니다.

저장소 로고를 관리하려면 [저장소 로고 관리](#manage-repository-logo)를 참고하세요.

### 취약점 분석

[Docker Scout](../../../../scout/index.md)는 Docker Hub에 게시된 DVP 이미지에 대한 자동 취약점 분석을 제공합니다. 이미지를 스캔하면 게시된 콘텐츠의 안전성을 보장하고, 개발자에게 이미지를 신뢰할 수 있음을 입증할 수 있습니다.

분석은 저장소별로 활성화할 수 있습니다. 이 기능의 사용에 대한 자세한 내용은 [기본 취약점 스캔](../vulnerability-scanning.md)을 참고하세요.

### 우선 검색 순위

검증된 게시자 이미지는 Docker Hub 검색 결과에서 더 눈에 잘 띄게 표시되므로 개발자가 콘텐츠를 더 쉽게 찾을 수 있습니다. 이렇게 향상된 검색 용이성은 개발자 커뮤니티에서 이미지 채택을 촉진하는 데 도움이 됩니다.

### 인사이트 및 분석

인사이트 및 분석 서비스는 커뮤니티가 Docker 이미지를 어떻게 사용하는지에 대한 사용량 지표를 제공하여 사용자 행동에 대한 인사이트를 줍니다.

분석 데이터에 접근할 수 있는 [웹 인터페이스](insights-analytics.md)와 [API](https://docs.docker.com/reference/api/dvp/latest/)가 모두 있습니다.

사용량 지표는 태그별 또는 다이제스트별, 지리적 위치별, 클라우드 제공업체별, 클라이언트별 등의 이미지 풀 횟수를 보여 줍니다.

## 지원

이 프로그램은 조직에 대한 지원을 변경하지 않습니다. 지원은 조직의 Docker 구독을 따르며, 유료 Docker 구독이 없는 경우 프로그램 등급을 따릅니다. 자세한 내용은 [지원 응답 시간](../../../../support/index.md#support-response-times)을 참고하세요.

## 저장소 로고 관리

Docker Verified Publisher 프로그램에 참여한 후에는 조직의 각 저장소에 사용자 지정 로고를 설정할 수 있습니다. 다음 요구 사항이 적용됩니다.

- 로고 이미지에 지원되는 파일 형식은 JPEG와 PNG입니다.
- 허용되는 최소 이미지 크기는 120×120픽셀입니다.
- 허용되는 최대 이미지 크기는 1000×1000픽셀입니다.
- 허용되는 최대 이미지 파일 크기는 5MB입니다.

조직의 소유자 또는 편집자 역할이 있는 사용자만 저장소 로고를 변경할 수 있습니다.

### 저장소 로고 설정

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. 로고를 변경하려는 저장소의 페이지로 이동합니다.
3. 현재 저장소 로고 위에 겹쳐 표시되는 카메라 아이콘(카메라 아이콘) 모양의
    로고 업로드 버튼을 선택합니다.
4. 열리는 대화 상자에서, 저장소의 로고로 설정하기 위해 업로드할
    PNG 이미지를 선택합니다.

### 로고 제거

로고를 제거하려면 **Clear** 버튼(지우기 버튼)을 선택합니다.

로고를 제거하면 저장소는 조직 로고가 설정되어 있는 경우 조직 로고를, 그렇지 않은 경우 다음 기본 로고를 사용합니다.

3D 회색 정육면체 모양의 기본 로고
