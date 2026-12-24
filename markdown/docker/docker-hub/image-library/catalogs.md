<!-- 원문: https://docs.docker.com/docker-hub/image-library/catalogs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성형 AI 콘텐츠

Docker Hub는 선별된 카탈로그와 샌드박스 키트를 포함한 생성형 AI 콘텐츠를 Generative AI 아래에 묶습니다. 카탈로그는 특정 개발 요구를 충족하도록 맞춘, 신뢰할 수 있고 바로 사용할 수 있는 컨테이너 이미지와 자원의 모음입니다. 미리 검증된 고품질 콘텐츠를 더 쉽게 찾을 수 있어 확신을 가지고 애플리케이션을 빠르게 빌드하고, 배포하고, 관리할 수 있습니다. Docker Hub의 카탈로그는 다음과 같은 역할을 합니다.

- 콘텐츠 검색 단순화: 정리되고 선별된 콘텐츠 덕분에 특정 도메인이나 기술에 맞는 도구와 자원을 쉽게 찾을 수 있습니다.
- 복잡성 감소: Docker와 파트너가 검증한 신뢰할 수 있는 자원은 보안, 안정성, 모범 사례 준수를 보장합니다.
- 개발 가속: 광범위한 조사나 설정의 번거로움 없이 고급 기능을 애플리케이션에 빠르게 통합합니다.

다음 절에서는 Docker Hub에서 사용할 수 있는 생성형 AI 콘텐츠를 간략하게 설명합니다.

## MCP Catalog

[MCP Catalog](https://hub.docker.com/mcp/)는 Model Context Protocol(MCP)과 호환되는 도구를 찾고, 공유하고, 실행하기 위한 중앙 집중식의 신뢰할 수 있는 레지스트리입니다. Docker Hub에 매끄럽게 통합된 이 카탈로그에는 다음이 포함됩니다.

- Docker 이미지로 패키징된 100개 이상의 검증된 MCP 서버
- New Relic, Stripe, Grafana 같은 파트너의 도구
- 게시자 검증이 포함된 버전 관리되는 릴리스
- Docker Desktop과 Docker CLI를 통한 간편한 가져오기와 실행 지원

각 서버는 격리된 컨테이너에서 실행되어 일관된 동작을 보장하고 구성의 번거로움을 최소화합니다. Claude Desktop이나 다른 MCP 클라이언트를 사용하는 개발자에게 이 카탈로그는 바로 끼워 쓸 수 있는 도구로 기능을 쉽게 확장하는 방법을 제공합니다.

MCP 서버에 대해 자세히 알아보려면 [MCP Catalog와 Toolkit](https://docs.docker.com/ai/mcp-catalog-and-toolkit/)을 참고하세요.

## AI Models Catalog

[AI Models Catalog](https://hub.docker.com/catalogs/models/)는 [Docker Model Runner](https://docs.docker.com/ai/model-runner/)와 함께 동작하는 선별된 신뢰할 수 있는 모델을 제공합니다. 이 카탈로그는 익숙한 Docker 도구로 가져오고, 실행하고, 상호 작용할 수 있는 미리 패키징된 모델을 바로 사용할 수 있게 제공해 AI 개발의 접근성을 높이도록 설계되었습니다.

AI Models Catalog와 Docker Model Runner를 사용하면 다음과 같은 일을 할 수 있습니다.

- Docker Hub나 OCI 호환 레지스트리에서 모델을 가져와 서빙하기
- OpenAI 호환 API를 통해 모델과 상호 작용하기
- Docker Desktop이나 CLI를 사용해 로컬에서 모델을 실행하고 테스트하기
- `docker model` CLI를 사용해 모델을 패키징하고 게시하기

생성형 AI 애플리케이션을 만들든, 워크플로에 LLM을 통합하든, 머신러닝 도구를 실험하든 AI Models Catalog는 모델 관리 경험을 단순하게 합니다.

## 샌드박스 키트

[샌드박스 키트](https://hub.docker.com/search?type=sbx_kit)는 AI 코딩 에이전트가 [Docker Sandbox](https://docs.docker.com/sandboxes/)에서 실행되는 데 필요한 것, 즉 이미지, 도구, 자격 증명, 네트워크 규칙, 시작 명령을 패키징합니다.

`sbx run`에 워크로드를 전달하고 `--kit`으로 믹스인을 추가합니다. `claude`와 `codex` 같은 내장 에이전트는 v3 워크로드를 사용하며 v3 믹스인만 받습니다. 자세한 내용은 [키트](https://docs.docker.com/sandboxes/kits/)를 참고하세요.
