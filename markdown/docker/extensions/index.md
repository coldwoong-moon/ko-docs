<!-- 원문: https://docs.docker.com/extensions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Extensions

!!! important "Important"

    Docker Extensions는 클래식 UI에서만 사용할 수 있습니다.

Docker Extensions를 사용하면 Docker Desktop 안에서 서드파티 도구를 사용해 기능을 확장할 수 있습니다.

즐겨 쓰는 개발 도구를 애플리케이션 개발 및 배포 워크플로에 매끄럽게 연결할 수 있습니다. 디버깅, 테스트, 보안, 네트워킹 기능으로 Docker Desktop을 보강하고, Extensions [SDK](extensions-sdk/index.md)를 사용해 사용자 지정 추가 기능을 만드세요.

누구나 Docker Extensions를 사용할 수 있으며, 설치할 수 있는 확장 수에는 제한이 없습니다.

## 문서 둘러보기

- [Extensions Marketplace](marketplace.md): Docker Desktop에서 확장을 찾아 설치합니다.
- [Extensions SDK](extensions-sdk/index.md): Docker Desktop 확장을 빌드하고 배포합니다.
- [비공개 마켓플레이스](private-marketplace.md): 조직에서 설치할 수 있는 확장을 제어합니다.

## 어떤 확장을 사용할 수 있나요?

파트너와 커뮤니티가 만든 확장과 Docker가 만든 확장이 함께 제공됩니다.
사용할 수 있는 확장 목록은 [Docker Hub](https://hub.docker.com/search?q=&type=extension)나 Docker Desktop 안의 Extensions Marketplace에서 살펴볼 수 있습니다.

## 보안과 신뢰

Docker Extensions는 호스트 머신에서 상승된 권한으로 실행됩니다. Docker Engine에 직접 접근하고, 파일 시스템의 파일을 읽고 쓰며, 네이티브 바이너리를 설치하고 실행할 수 있습니다.

Docker는 Marketplace에 제출된 확장을 검토하지만, 어떤 확장의 보안도 보장하지 않습니다. Marketplace 외부에서 설치한 확장은 전혀 검토되지 않은 것입니다. 신뢰하는 게시자의 확장만 설치하세요.

조직 관리자라면 [비공개 마켓플레이스 구성](private-marketplace.md)을 참고해 팀에서 설치할 수 있는 확장을 제어하세요.
