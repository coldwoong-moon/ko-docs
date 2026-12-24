<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/catalog/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker MCP Catalog

**제공 상태:** 베타

!!! important "Important"

    MCP Catalog는 클래식 UI에서만 사용할 수 있습니다.

[Docker MCP Catalog](https://hub.docker.com/mcp)는 검증된 MCP 서버를 엄선하여 모은 것으로, 서버는 Docker 이미지로 패키징되어 Docker Hub를 통해 배포됩니다. 환경 충돌, 설정의 복잡성, 보안 우려 등 MCP 서버를 로컬에서 실행할 때 흔히 겪는 문제를 해결합니다.

카탈로그는 사용 가능한 MCP 서버의 출처 역할을 합니다. [프로필](profiles.md)에 서버를 추가할 때 카탈로그에서 서버를 선택합니다. 각 서버는 격리된 컨테이너로 실행되므로 이식성이 있고 여러 환경에서 일관되게 작동합니다.

## 카탈로그의 내용

Docker MCP Catalog에는 다음이 포함됩니다.

- 검증된 서버: 모든 서버는 버전이 관리되며 전체 출처 정보(provenance)와 SBOM 메타데이터를 포함합니다.
- 파트너 도구: New Relic, Stripe, Grafana 및 기타 신뢰할 수 있는 파트너의 서버입니다.
- Docker가 빌드한 서버: 보안 강화를 위해 Docker가 빌드하고 디지털 서명한, 로컬에서 실행되는 서버입니다.
- 원격 서비스: GitHub, Notion, Linear와 같은 외부 서비스에 연결되는 클라우드 호스팅 서버입니다.

### 로컬 서버와 원격 서버

카탈로그에는 실행 위치에 따라 두 가지 유형의 서버가 있습니다.

로컬 서버는 사용자의 머신에서 컨테이너로 실행됩니다. 다운로드한 후에는 오프라인에서도 작동하며, 예측 가능한 성능과 완전한 데이터 프라이버시를 제공합니다. 카탈로그의 모든 로컬 서버는 Docker가 빌드하고 서명합니다.

원격 서버는 제공업체의 인프라에서 실행되며 외부 서비스에 연결됩니다. 많은 원격 서버가 OAuth 인증을 사용하며, MCP Toolkit이 브라우저를 통해 이를 자동으로 처리합니다.

## 카탈로그 둘러보기

[hub.docker.com/mcp](https://hub.docker.com/mcp) 또는 Docker Desktop에서 직접 사용 가능한 MCP 서버를 둘러볼 수 있습니다.

1. Docker Desktop에서 **MCP Toolkit**을 선택합니다.
2. **Catalog** 탭을 선택하여 사용 가능한 서버를 둘러봅니다.
3. 서버를 선택하여 설명, 도구, 구성 옵션을 확인합니다.

## 프로필에 서버 추가하기

카탈로그의 서버를 프로필에 추가하려면 다음과 같이 합니다.

1. **Catalog** 탭에서 서버 옆의 체크박스를 선택합니다.
2. 드롭다운에서 서버를 추가할 프로필을 선택합니다.

단계별 안내와 클라이언트 연결 방법은 [MCP Toolkit 시작하기](get-started.md) 또는 [MCP 프로필](profiles.md)을 참고하세요.

## 사용자 지정 카탈로그

사용자 지정 카탈로그를 사용하면 팀이나 조직에 맞게 선별된 서버 모음을 구성할 수 있습니다. Docker 카탈로그에 있는 300개 이상의 서버를 모두 노출하는 대신, 사용할 수 있는 서버를 정확하게 정의합니다.

일반적인 사용 사례는 다음과 같습니다.

- 조직에서 사용을 승인한 서버로 제한
- 공개 서버와 함께 조직의 비공개 MCP 서버 추가
- 팀에서 사용하는 서버 버전 제어
- [Dynamic MCP](dynamic-mcp.md)를 사용하는 AI 에이전트가 사용할 수 있는 서버 집합 정의

### Dynamic MCP와 함께 사용자 지정 카탈로그 사용하기

사용자 지정 카탈로그는 에이전트가 대화 중에 필요에 따라 MCP 서버를 찾아 추가하는 [Dynamic MCP](dynamic-mcp.md)와 함께 사용할 때 특히 효과적입니다. 사용자 지정 카탈로그로 게이트웨이를 실행하면 `mcp-find` 도구는 해당 카탈로그 안에서만 검색합니다. 카탈로그에 300개 이상이 아니라 20개의 서버만 있다면, 에이전트는 이 선별된 집합 안에서 작업하며 매번 수동으로 구성하지 않아도 필요에 따라 도구를 찾고 활성화합니다.

### 사용자 지정 카탈로그 가져오기

팀원이 카탈로그를 만들어 게시했다면 OCI 레지스트리 참조를 사용하여 가져올 수 있습니다.

Docker Desktop에서:

1. **MCP Toolkit**을 선택하고 **Catalog** 탭을 선택합니다.
2. **Import catalog**를 선택합니다.
3. 카탈로그의 OCI 참조를 입력합니다(예: `registry.example.com/mcp/team-catalog:latest`).
4. **Import**를 선택합니다.

CLI 사용:

```console
$ docker mcp catalog pull <oci-reference>
```

가져온 카탈로그는 Docker 카탈로그와 나란히 표시되며, 카탈로그의 서버를 프로필에 추가할 수 있습니다.

### 사용자 지정 카탈로그 만들기 및 관리하기

사용자 지정 카탈로그를 만들고 관리하려면 CLI가 필요합니다. 다음을 포함한 단계별 안내는 CLI 사용 방법의 [사용자 지정 카탈로그](cli.md#custom-catalogs)를 참고하세요.

- Docker 카탈로그의 일부 선별하기
- 카탈로그에 비공개 서버 추가하기
- 선별된 카탈로그를 처음부터 빌드하기
- 팀에서 가져올 수 있도록 카탈로그를 레지스트리에 푸시하기

## 카탈로그에 MCP 서버 기여하기

MCP 서버 레지스트리는 <https://github.com/docker/mcp-registry>에서 확인할 수 있습니다. MCP 서버를 제출하려면 [기여 가이드라인](https://github.com/docker/mcp-registry/blob/main/CONTRIBUTING.md)을 따르세요.

풀 리퀘스트가 검토되고 승인되면 24시간 이내에 다음 위치에서 MCP 서버를 사용할 수 있습니다.

- Docker Desktop의 [MCP Toolkit 기능](toolkit.md)
- [Docker MCP Catalog](https://hub.docker.com/mcp)
- [Docker Hub](https://hub.docker.com/u/mcp)의 `mcp` 네임스페이스(Docker가 빌드한 MCP 서버의 경우)
