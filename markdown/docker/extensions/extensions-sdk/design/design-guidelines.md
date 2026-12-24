<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/design/design-guidelines/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 확장 디자인 가이드라인

Docker는 사용자에게 새 워크플로를 채택하도록 요구하기보다 기존 워크플로에 통합되는 도구를 만드는 것을 목표로 합니다. 확장을 만들 때 이 가이드라인을 따를 것을 강력히 권장합니다. Docker는 이러한 요구 사항을 바탕으로 Marketplace 게시를 검토하고 승인합니다.

다음은 확장을 만들 때 확인할 간단한 체크리스트입니다.

- 시작하기 쉬운가요?
- 사용하기 쉬운가요?
- 필요할 때 도움을 받기 쉬운가요?

## Docker Desktop과 일관된 경험 만들기

[Docker Material UI 테마](https://www.npmjs.com/package/@docker/docker-mui-theme)와 [Docker Extensions 스타일 가이드](https://www.figma.com/file/U7pLWfEf6IQKUHLhdateBI/Docker-Design-Guidelines?node-id=1%3A28771)를 사용해 확장이 Docker Desktop의 일부처럼 느껴지게 하고 사용자에게 매끄러운 경험을 제공하세요.

- 확장에 라이트 테마와 다크 테마가 모두 있는지 확인하세요. Docker 스타일 가이드에 따른 컴포넌트와 스타일을 사용하면 확장이 [AA 수준 접근성 표준](https://www.w3.org/WAI/WCAG2AA-Conformance)을 충족하게 됩니다.

- 확장 아이콘이 라이트 모드와 다크 모드 모두에서 보이는지 확인하세요.

- 탐색 동작이 Docker Desktop의 나머지 부분과 일관되는지 확인하세요. 헤더를 추가해 확장의 맥락을 설정하세요.

- 터미널 창을 포함하지 마세요. CLI에 비해 Docker Desktop이 갖는 장점은 사용자에게 풍부한 정보를 제공할 기회가 있다는 것입니다. 이 인터페이스를 최대한 활용하세요.

## 네이티브로 기능 빌드하기

- 사용자의 흐름을 방해하지 않도록, 특정 기능을 수행하기 위해 사용자가 CLI나 웹 페이지 등 Docker Desktop 외부로 이동해야 하는 상황을 피하세요. 대신 Docker Desktop에 네이티브인 기능을 빌드하세요.

## 복잡한 사용자 흐름 나누기

- 흐름이 너무 복잡하거나 개념이 추상적이면, 각 단계에 간단한 행동 유도(call-to-action)가 하나씩 있는 여러 단계로 흐름을 나누세요. 이렇게 하면 초보 사용자가 확장에 적응하는 데 도움이 됩니다.

- 행동 유도가 여러 개 있는 경우, 기본 버튼(채워진 버튼 스타일)과 보조 버튼(윤곽선 버튼 스타일)을 사용해 각 작업의 중요도를 전달하세요.

## 신규 사용자 온보딩

확장을 만들 때는 확장과 제품을 처음 사용하는 사용자가 그 부가 가치를 이해하고 쉽게 채택할 수 있게 하세요. 확장 안에 상황에 맞는 도움말을 포함하세요.

- 필요한 모든 정보가 Extensions Marketplace와 확장 상세 페이지에 추가되었는지 확인하세요. 여기에는 다음이 포함되어야 합니다.

    - 확장의 스크린샷. 스크린샷의 권장 크기는 2400x1600픽셀입니다.
    - 확장의 목적, 확장이 유용한 대상, 작동 방식을 다루는 자세한 설명.
    - 문서 등 필요한 자료에 대한 링크.

- 확장에 특히 복잡한 기능이 있다면 시작 페이지에 데모나 동영상을 추가하세요. 처음 사용하는 사용자가 빠르게 적응하는 데 도움이 됩니다.

## 다음 단계

- [디자인 원칙](design-principles.md)을 살펴봅니다.
- [UI 스타일 가이드라인](index.md)을 살펴봅니다.
- [확장을 게시](../extensions/index.md)하는 방법을 알아봅니다.
