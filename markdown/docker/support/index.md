<!-- 원문: https://docs.docker.com/support/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 제품 지원 받기

Docker는 구독 수준과 필요에 따라 여러 지원 채널을 제공합니다.

## 문서 둘러보기

- [지원 포털](portal.md): 유료 구독의 지원 케이스를 만들고 추적합니다.
- [Docker Desktop 문제 해결](../desktop/troubleshoot-and-support/troubleshoot/index.md): 진단 정보를 수집하고 Docker Desktop 문제를 조사합니다.

## 커뮤니티 지원

모든 Docker 사용자는 커뮤니티 리소스를 통해 지원을 요청할 수 있으며, Docker 또는 커뮤니티가 가능한 범위에서 최선을 다해 응답합니다.

- [Docker 커뮤니티 포럼](https://forums.docker.com/)
- [Docker 커뮤니티 Slack](http://dockr.ly/comm-slack)

## 유료 구독 지원

모든 Docker Pro, Team, Business 구독자는 Docker 제품에 대한 이메일 지원을 받습니다.

!!! tip "Tip"

    지원을 요청하기 전에 해당 제품의 문제 해결 문서를 검토하세요.

유료 구독자는 [Docker 지원 포털](portal.md)에서 케이스를 만들고 추적합니다. [접근할 수 있는 사용자](portal.md#who-gets-access)에서는 Premium Support의 자동 접근을 포함한 등록 방식을 다룹니다. 같은 페이지의 [심각도 수준](portal.md#severity-levels)과 [케이스 상태](portal.md#case-statuses)도 참고하세요.

### 지원 응답 시간

- Docker Pro: 영업일 기준 5일 이내
- Docker Team: 영업일 기준 2일 이내, 24×5 이용 가능
- Docker Business: 영업일 기준 1일 이내, 24×5 이용 가능

Docker Verified Publisher(DVP) 조직에는 보유한 Docker Pro, Team 또는 Business 구독의 응답 시간이 적용됩니다. 이러한 구독이 없으면 다음 응답 시간이 적용됩니다.

- DVP Starter: 영업일 기준 3일 이내
- DVP Growth: 영업일 기준 2일 이내, 24×5 이용 가능

!!! tip "Tip"

    더 빠른 응답 시간과 24×7 이용을 제공하는 Premium Support는 [Docker Business 및 Docker Hardened Images 구독자](https://www.docker.com/pricing?ref=Docs&refAction=DocsSupport)가 추가 기능으로 이용할 수 있습니다.

## Docker Desktop 지원

Docker Desktop 지원은 유료 구독으로 이용할 수 있습니다.

### 지원 범위

=== "Covered"

    Docker Desktop 지원에는 다음이 포함됩니다.

    - 구성 및 설치 문제
    - Desktop 업데이트
    - 계정 관리 및 결제
    - 로그인 문제
    - 속도 제한을 포함한 푸시 또는 풀 문제
    - 자동 빌드
    - 기본적인 제품 사용 방법에 관한 질문
    - 애플리케이션 비정상 종료 또는 예기치 않은 동작
    - Windows: BIOS에서 가상화 켜기
    - Windows: Windows 기능 켜기
    - Windows: 특정 [VM 또는 VDI 환경](../desktop/setup/vm-vdi.md) 안에서 실행하기(Docker Business 전용)

=== "Not covered"

    Docker Desktop 지원에서 제외되는 항목은 다음과 같습니다.

    - 베타 및 프리뷰 버전을 포함한 지원되지 않는 운영 체제
    - 최신 릴리스보다 오래된 버전(Docker Business 제외)
    - 교육, 사용자 지정, 통합
    - 변경되거나 수정된 Docker 소프트웨어
    - Docker Engine, Docker CLI 또는 기타 번들된 Linux 구성 요소
    - Docker가 제공하지 않는 서드 파티 애플리케이션
    - 실험적이라고 표시된 기능
    - 하드웨어 오작동, 남용 또는 부적절한 사용
    - 시스템 및 서버 관리 활동
    - 일상적인 제품 유지 관리(데이터 백업, 디스크 공간, 로그 순환)
    - 프로덕션 런타임으로서의 Desktop
    - 에뮬레이션을 사용해 다른 아키텍처의 컨테이너 실행
    - Kubernetes
    - 대규모 배포 및 여러 머신에 설치
    - 한 머신에서 여러 인스턴스 실행

### 지원되는 버전

Docker Desktop 지원 범위는 요금제에 따라 다릅니다.

| 요금제 | 지원되는 버전 | 구독당 머신 수 |
| :--- | :--- | :--- |
| Docker Pro | 최신 버전만 | 1대 |
| Docker Team | 최신 버전만 | 구독 시트당 1대 |
| Docker Business | 최신 버전 및 최대 6개월 이전 버전(수정은 최신 버전에만 제공) | 무제한 |

### 진단 데이터와 개인정보 보호

- 진단 번들에는 사용자 이름과 IP 주소 같은 개인 데이터가 포함될 수 있습니다.
- 접근은 문제 진단에 직접 관여하는 Docker, Inc. 직원으로 제한됩니다.
- Docker, Inc.는 기본적으로 업로드된 번들을 30일 후에 삭제합니다.
- 더 일찍 삭제하도록 요청하려면 진단 ID 또는 GitHub ID를 제공하세요.
- Docker, Inc.는 특정 사용자 문제를 조사하는 데만 데이터를 사용하지만 상위 수준의(개인을 식별하지 않는) 메트릭을 도출할 수 있습니다.

자세한 내용은 [Docker 데이터 처리 계약](https://www.docker.com/legal/data-processing-agreement)을 참고하세요.

## 다음 단계

- [Docker 지원 포털](portal.md)에서 케이스를 만들고 추적하세요.
- 시스템 요구 사항을 검토하세요: [Mac](../desktop/setup/install/mac-install.md#system-requirements), [Windows](../desktop/setup/install/windows-install.md#system-requirements), [Linux](../desktop/setup/install/linux/index.md#system-requirements)
- [Docker Desktop 이슈 트래커](https://github.com/docker/desktop-feedback)를 살펴보세요.
