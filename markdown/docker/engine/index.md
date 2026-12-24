<!-- 원문: https://docs.docker.com/engine/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine

Docker Engine은 애플리케이션을 빌드하고 컨테이너화하기 위한 오픈 소스 컨테이너화 기술입니다. Docker Engine은 다음으로 구성된 클라이언트-서버 애플리케이션으로 동작합니다.

- 오래 실행되는 데몬 프로세스 [`dockerd`](https://docs.docker.com/reference/cli/dockerd/)를 갖춘 서버
- 프로그램이 Docker 데몬과 통신하고 지시하는 데 사용할 수 있는 인터페이스를 명시하는 API
- 명령줄 인터페이스(CLI) 클라이언트 [`docker`](https://docs.docker.com/reference/cli/docker/)

CLI는 [Docker API](https://docs.docker.com/reference/api/engine/)를 사용해 스크립팅이나 직접적인 CLI 명령으로 Docker 데몬을 제어하거나 상호 작용합니다. 다른 많은 Docker 애플리케이션이 이 기반 API와 CLI를 사용합니다. 데몬은 이미지, 컨테이너, 네트워크, 볼륨 같은 Docker 객체를 만들고 관리합니다.

## 문서 둘러보기

- [Docker Engine 설치](install/index.md): 사용하는 배포판에 오픈 소스 Docker Engine을 설치하는 방법을 알아봅니다.
- [스토리지](storage/index.md): Docker 컨테이너에서 영속적인 데이터를 사용합니다.
- [네트워킹](network/index.md): 컨테이너 사이의 네트워크 연결을 관리합니다.
- [컨테이너 로그](logging/index.md): 컨테이너 로그를 보고 읽는 방법을 알아봅니다.
- [정리](manage-resources/pruning.md): 사용하지 않는 자원을 정리합니다.
- [데몬 구성](daemon/index.md): Docker 데몬의 구성 옵션을 자세히 살펴봅니다.
- [루트리스 모드](security/rootless/index.md): 루트 권한 없이 Docker를 실행합니다.
- [사용 중단된 기능](https://docs.docker.com/engine/deprecated/): 사용을 중단해야 할 Docker Engine 기능을 알아봅니다.
- [릴리스 노트](https://docs.docker.com/engine/release-notes/): 최신 버전의 릴리스 노트를 읽어 봅니다.
- [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/): 이미지, 컨테이너, 네트워크, 볼륨을 관리하기 위한 명령과 옵션을 찾아봅니다.
- [데몬 레퍼런스](https://docs.docker.com/reference/cli/dockerd/): `dockerd`의 시작 옵션과 구성 설정을 찾아봅니다.

## 라이선스

대기업(직원 250명 초과 또는 연 매출 1,000만 달러 초과)에서 Docker Desktop을 통해 얻은 Docker Engine을 상업적으로 사용하려면 [유료 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsEngine)이 필요합니다. Apache License, Version 2.0. 전체 라이선스는 [LICENSE](https://github.com/moby/moby/blob/master/LICENSE)를 참고하세요.
