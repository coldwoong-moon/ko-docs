<!-- 원문: https://docs.docker.com/scout/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout

컨테이너 이미지는 레이어와 소프트웨어 패키지로 구성되며, 이들은 취약점에 노출될 수 있습니다. 이러한 취약점은 컨테이너와 애플리케이션의 보안을 손상시킬 수 있습니다.

Docker Scout는 소프트웨어 공급망 보안을 선제적으로 강화하는 솔루션입니다. Docker Scout는 이미지를 분석하여 소프트웨어 자재 명세서(Software Bill of Materials, SBOM)라고도 하는 구성 요소 목록을 작성합니다. 이 SBOM을 지속적으로 업데이트되는 취약점 데이터베이스와 대조하여 보안 약점을 찾아냅니다.

Docker Scout는 독립형 서비스이자 플랫폼으로, Docker Hub, Docker CLI, Docker Scout Dashboard를 통해 사용할 수 있습니다.

## 문서 둘러보기

- [빠른 시작](quickstart.md): Docker Scout로 할 수 있는 일과 시작하는 방법을 알아봅니다.
- [이미지 분석](explore/analysis.md): 이미지의 구성을 드러내고 자세히 살펴봅니다.
- [권고 데이터베이스](https://docs.docker.com/scout/advisory-db-sources/): Docker Scout가 사용하는 정보 출처를 알아봅니다.
- [통합](integrations/index.md): Docker Scout를 CI, 레지스트리, 기타 타사 서비스와 연결합니다.
- [대시보드](explore/dashboard.md): Docker Scout의 웹 인터페이스입니다.
- [정책](policy/index.md): 아티팩트가 공급망 모범 사례를 따르도록 합니다.
- [업그레이드](../subscription-billing/manage/plans.md): Personal 구독에는 저장소가 최대 1개 포함됩니다. 더 필요하면 업그레이드하세요.
- [CLI 레퍼런스](../reference/cli/docker/scout/index.md): 이미지를 분석하고 정책을 평가하는 Scout 명령과 옵션을 찾아봅니다.
