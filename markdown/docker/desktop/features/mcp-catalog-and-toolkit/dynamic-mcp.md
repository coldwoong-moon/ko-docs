<!-- 원문: https://docs.docker.com/ai/mcp-catalog-and-toolkit/dynamic-mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Dynamic MCP

Dynamic MCP를 사용하면 AI 에이전트가 대화 중에 수동 구성 없이 필요에 따라 MCP 서버를 찾아 추가할 수 있습니다. 에이전트 세션을 시작하기 전에 모든 MCP 서버를 미리 구성하는 대신, 클라이언트가 [MCP Catalog](catalog.md)를 검색하여 필요할 때 서버를 추가할 수 있습니다.

이 기능은 MCP 클라이언트를 [MCP Toolkit](toolkit.md)에 연결하면 자동으로 활성화됩니다. 게이트웨이는 에이전트가 런타임에 서버를 찾고 관리하는 데 사용하는 기본 도구 집합을 제공합니다.

!!! note "실험적"

    Dynamic MCP는 초기 개발 단계의 실험적 기능입니다. 자유롭게 사용해 보고 기능을 살펴볼 수 있지만, 예기치 않은 동작이나 제한을 겪을 수 있습니다. 버그 보고는 [GitHub 이슈](https://github.com/docker/mcp-gateway/issues)에, 일반적인 질문과 기능 요청은 [GitHub 토론](https://github.com/docker/mcp-gateway/discussions)에 남겨 주세요.

## 동작 방식

클라이언트를 MCP Gateway에 연결하면 게이트웨이는 활성 프로필의 MCP 서버와 함께 소수의 관리 도구를 노출합니다. 에이전트는 이러한 관리 도구를 사용하여 게이트웨이의 구성과 상호 작용할 수 있습니다.

| 도구             | 설명                                                              |
| ---------------- | ------------------------------------------------------------------------ |
| `mcp-find`       | 이름이나 설명으로 카탈로그에서 MCP 서버 검색             |
| `mcp-add`        | 현재 세션에 새 MCP 서버 추가                              |
| `mcp-config-set` | MCP 서버의 설정 구성                                     |
| `mcp-remove`     | 세션에서 MCP 서버 제거                                    |
| `mcp-exec`       | 현재 세션에 있는 도구를 이름으로 실행                |
| `code-mode`      | 여러 MCP 서버 도구를 결합하는 JavaScript 지원 도구 생성 |

이러한 도구를 사용하면 에이전트는 다시 시작하거나 수동으로 구성하지 않고도 카탈로그를 검색하고, 서버를 추가하고, 인증을 처리하고, 새로 추가된 도구를 바로 사용할 수 있습니다.

동적으로 추가된 서버와 도구는 *현재 세션에만* 연결됩니다. 프로필에 유지되지 않습니다. 새 세션을 시작하면 [MCP Toolkit](toolkit.md) 또는 [프로필](profiles.md)을 통해 프로필에 추가한 서버만 사용할 수 있습니다.

## 사전 요구 사항

Dynamic MCP를 사용하려면 다음이 필요합니다.

- [MCP Toolkit](toolkit.md)이 활성화된 Docker Desktop 4.50 이상 버전
- MCP를 지원하는 LLM 애플리케이션(예: Claude Desktop, Visual Studio Code, Claude Code)
- MCP Gateway에 연결하도록 구성된 클라이언트

설정 방법은 [Docker MCP Toolkit 시작하기](get-started.md)를 참고하세요.

## 사용법

Dynamic MCP는 MCP Toolkit을 사용하면 자동으로 활성화됩니다. 이제 연결된 클라이언트가 대화 중에 `mcp-find`, `mcp-add` 및 기타 관리 도구를 사용할 수 있습니다.

Dynamic MCP가 작동하는 모습을 보려면 AI 클라이언트를 Docker MCP Toolkit에 연결하고 다음 프롬프트를 사용해 보세요.

```plaintext
What MCP servers can I use for working with SQL databases?
```

이 프롬프트를 받으면 에이전트는 MCP Toolkit이 제공하는 `mcp-find` 도구를 사용하여 [MCP Catalog](catalog.md)에서 SQL 관련 서버를 검색합니다.

세션에 서버를 추가하려면 프롬프트를 작성하기만 하면 됩니다. 서버의 설치와 실행은 MCP Toolkit이 처리합니다.

```plaintext
Add the postgres mcp server
```

## 코드 모드를 사용한 도구 조합

`code-mode` 도구는 여러 MCP 서버 도구를 결합하는 사용자 지정 JavaScript 함수를 만들기 위한 실험적 기능으로 제공됩니다. 여러 서비스를 한 번의 작업으로 조율하는 워크플로를 가능하게 하는 것이 의도된 사용 사례입니다.

> **Note**
>
> 코드 모드는 초기 개발 단계이며 아직 일반적으로 사용할 만큼 안정적이지 않습니다. 현재 이 문서에서는 의도적으로 사용 예시를 생략합니다.
>
> 핵심 Dynamic MCP 기능(`mcp-find`, `mcp-add`, `mcp-config-set`, `mcp-remove`)은 문서대로 작동하며, 현재는 이 기능들을 중심으로 사용하는 것이 좋습니다.

아키텍처는 다음과 같이 작동합니다.

1. 에이전트가 서버 이름 목록과 도구 이름으로 `code-mode`를 호출합니다.
2. 게이트웨이가 해당 서버의 도구에 접근할 수 있는 샌드박스를 만듭니다.
3. 지정된 이름으로 새 도구가 현재 세션에 등록됩니다.
4. 에이전트가 새로 만들어진 도구를 호출합니다.
5. 코드가 지정된 도구에 접근할 수 있는 샌드박스에서 실행됩니다.
6. 결과가 에이전트에 반환됩니다.

샌드박스는 MCP 도구를 통해서만 외부와 상호 작용할 수 있으며, 이 도구들은 이미 권한이 제한된 격리된 컨테이너에서 실행되고 있습니다.

## 보안 고려 사항

Dynamic MCP는 MCP Toolkit의 정적 MCP 서버 구성과 동일한 보안 모델을 유지합니다.

- MCP Catalog의 모든 서버는 Docker가 빌드하고, 서명하고, 유지 관리합니다.
- 서버는 리소스가 제한된 격리된 컨테이너에서 실행됩니다.
- 코드 모드는 MCP 도구를 통해서만 상호 작용할 수 있는 격리된 샌드박스에서 에이전트가 작성한 JavaScript를 실행합니다.
- 자격 증명은 게이트웨이가 관리하며 컨테이너에 안전하게 주입됩니다.

동적 기능의 주요 차이점은 에이전트가 런타임에 새 도구를 추가할 수 있다는 점입니다.

## Dynamic MCP 비활성화하기

Dynamic MCP는 MCP Toolkit에서 기본적으로 활성화되어 있습니다. 정적으로 구성된 MCP 서버만 사용하려면 동적 도구 기능을 비활성화할 수 있습니다.

```console
$ docker mcp feature disable dynamic-tools
```

나중에 이 기능을 다시 활성화하려면 다음과 같이 합니다.

```console
$ docker mcp feature enable dynamic-tools
```

이 설정을 변경한 후에는 연결된 MCP 클라이언트를 다시 시작해야 할 수 있습니다.

## 더 읽을거리

동적 도구를 활용하는 방법에 대한 더 많은 예시와 아이디어는 [Dynamic MCP servers with Docker](https://docker.com/blog) 블로그 게시물을 확인하세요.
