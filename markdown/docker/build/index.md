<!-- 원문: https://docs.docker.com/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build

Docker Build는 Docker Engine에서 가장 많이 쓰이는 기능 가운데 하나입니다. 이미지를 만들 때마다 Docker Build를 사용하는 것입니다. 빌드는 소프트웨어 개발 수명 주기의 핵심 부분으로, 코드를 패키징하고 묶어 어디로든 배송할 수 있게 해 줍니다.

Docker Build는 이미지를 빌드하는 명령 이상의 것이며, 코드를 패키징하는 일에만 쓰이는 것도 아닙니다. 일반적인 워크플로 작업뿐 아니라 더 복잡하고 고급스러운 시나리오까지 지원하는 도구와 기능의 생태계 전체입니다.

## 문서 둘러보기

- [소프트웨어 패키징](concepts/overview.md): 애플리케이션을 빌드하고 패키징해 로컬이든 클라우드든 어디서나 실행합니다.
- [다단계 빌드](building/multi-stage.md): 의존성을 최소화해 이미지를 작고 안전하게 유지합니다.
- [다중 플랫폼 이미지](building/multi-platform.md): 서로 다른 컴퓨터 아키텍처에서 이미지를 매끄럽게 빌드, 푸시, 풀, 실행합니다.
- [BuildKit](buildkit/index.md): 오픈 소스 빌드 엔진인 BuildKit을 살펴봅니다.
- [빌드 드라이버](builders/drivers/index.md): 빌드를 어디에서 어떻게 실행할지 구성합니다.
- [Docker Build Cloud](https://docs.docker.com/build-cloud/): 공유 캐시를 갖춘 관리형 클라우드 빌더에서 빌드를 실행합니다.
- [익스포터](exporters/index.md): Docker 이미지뿐 아니라 원하는 어떤 아티팩트든 내보냅니다.
- [빌드 캐싱](cache/index.md): 패키지 설치처럼 비용이 큰 작업을 불필요하게 반복하지 않게 합니다.
- [Bake](bake/index.md): Bake로 빌드를 오케스트레이션합니다.
- [CLI 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/): 이미지를 빌드하고 빌더를 관리하기 위한 Buildx 명령과 옵션을 찾아봅니다.
