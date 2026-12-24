<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/trusted-content/dsos-program/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker-Sponsored Open Source 프로그램

[Docker-Sponsored Open Source 이미지](https://hub.docker.com/search?badges=open_source)는 Docker가 이 프로그램을 통해 후원하는 오픈 소스 프로젝트에서 게시하고 유지 관리합니다.

이 프로그램에 속한 이미지에는 Docker Hub에서 특별한 배지가 표시되므로, Docker가 신뢰할 수 있고 안전하며 활발한 오픈 소스 프로젝트로 검증한 프로젝트를 사용자가 쉽게 식별할 수 있습니다.

Docker-Sponsored Open Source 배지

Docker-Sponsored Open Source(DSOS) 프로그램은 비상업적 오픈 소스 개발자에게 여러 기능과 혜택을 제공합니다.

이 프로그램은 자격을 갖춘 프로젝트에 다음 혜택을 제공합니다.

- 저장소 로고
- 검증된 Docker-Sponsored Open Source 배지
- 인사이트 및 분석
- 소프트웨어 공급망 관리를 위한 [Docker Scout](#docker-scout) 접근
- 개발자에 대한 속도 제한 해제
- Docker Hub에서의 검색 용이성 향상

이러한 혜택은 1년 동안 유효하며, 프로젝트가 프로그램 요구 사항을 계속 충족하면 게시자가 매년 갱신할 수 있습니다. 프로그램 회원과 프로젝트 네임스페이스에서 공개 이미지를 풀하는 모든 사용자는 무제한 풀과 무제한 이그레스를 이용할 수 있습니다.

### 저장소 로고

DSOS 조직은 Docker Hub의 개별 저장소에 사용자 지정 이미지를 업로드할 수 있습니다. 이를 통해 저장소별로 기본 조직 수준 로고를 재정의할 수 있습니다.

조직의 소유자 또는 편집자 역할이 있는 사용자만 저장소 로고를 변경할 수 있습니다.

#### 이미지 요구 사항

- 로고 이미지에 지원되는 파일 형식은 JPEG와 PNG입니다.
- 허용되는 최소 이미지 크기는 120×120픽셀입니다.
- 허용되는 최대 이미지 크기는 1000×1000픽셀입니다.
- 허용되는 최대 이미지 파일 크기는 5MB입니다.

#### 저장소 로고 설정

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. 로고를 변경하려는 저장소의 페이지로 이동합니다.
3. 현재 저장소 로고 위에 겹쳐 표시되는 카메라 아이콘
    (카메라 아이콘)
    모양의 로고 업로드 버튼을 선택합니다.
4. 열리는 대화 상자에서, 저장소의 로고로 설정하기 위해 업로드할
    PNG 이미지를 선택합니다.

#### 로고 제거

로고를 제거하려면 **Clear** 버튼(지우기 버튼)을 선택합니다.

로고를 제거하면 저장소는 조직 로고가 설정되어 있는 경우 조직 로고를, 그렇지 않은 경우 다음 기본 로고를 사용합니다.

3D 회색 정육면체 모양의 기본 로고

### 검증된 Docker-Sponsored Open Source 배지

Docker는 Docker Hub에서 이 배지가 있는 이미지가 활발한 오픈 소스 프로젝트로서 개발자가 신뢰할 수 있는 이미지임을 검증합니다.

Docker-Sponsored Open Source 배지가 있는 Fluent 조직

### 인사이트 및 분석

[인사이트 및 분석](insights-analytics.md) 서비스는 커뮤니티가 Docker 이미지를 어떻게 사용하는지에 대한 사용량 지표를 제공하여 사용자 행동에 대한 인사이트를 줍니다.

사용량 지표는 태그별 또는 다이제스트별 이미지 풀 횟수와 지리적 위치, 클라우드 제공업체, 클라이언트 등에 따른 세부 내역을 보여 줍니다.

분석 데이터를 보려는 기간을 선택할 수 있습니다. 데이터를 요약 형식 또는 원시 형식으로 내보낼 수도 있습니다.

### Docker Scout

DSOS 프로젝트는 최대 100개의 저장소에서 Docker Scout를 무료로 활성화할 수 있습니다. Docker Scout는 자동 이미지 분석, 공급망 관리 개선을 위한 정책 평가, CI 플랫폼 및 소스 코드 관리와 같은 타사 시스템과의 통합 등을 제공합니다.

Docker Scout는 저장소별로 활성화할 수 있습니다. 이 제품을 사용하는 방법은 [Docker Scout 문서](../../../../scout/index.md)를 참고하세요.

### Docker-Sponsored Open Source 프로그램의 자격 대상

프로그램 자격을 얻으려면 게시자는 공개 저장소에서 프로젝트 네임스페이스를 공유하고, [Open Source Initiative 정의](https://opensource.org/docs/osd)를 충족해야 하며, 상업화 경로 없이 활발히 개발 중이어야 합니다.

자세한 내용은 [Docker-Sponsored Open Source 프로그램](https://www.docker.com/community/open-source/application/) 신청 페이지에서 확인하세요.
