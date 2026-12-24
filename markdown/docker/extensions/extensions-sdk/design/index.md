<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/design/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 확장 UI 스타일 개요

Docker의 디자인 시스템은 Docker 제품 전반의 시각적 일관성을 보장하고 [AA 수준 접근성 표준](https://www.w3.org/WAI/WCAG2AA-Conformance)을 충족하는 것을 목표로 끊임없이 발전하는 사양 모음입니다. 기본 스타일(색상, 타이포그래피)과 컴포넌트를 문서화해 그 일부를 확장 작성자에게 공개했습니다. [Docker Extensions 스타일 가이드](https://www.figma.com/file/U7pLWfEf6IQKUHLhdateBI/Docker-Design-Guidelines?node-id=1%3A28771)를 참고하세요.

확장은 전반적인 Docker Desktop UI와 어느 정도 일치해야 하며, Docker는 향후 이 요구 사항을 더 엄격하게 할 권리를 보유합니다.

UI를 시작하려면 아래 단계를 따르세요.

## 1단계: 프레임워크 선택하기

### 권장: Docker 테마를 사용하는 React+MUI

Docker Desktop의 UI는 React와 [MUI](https://mui.com/)(구체적으로는 Material UI)로 작성되었습니다. 이는 확장 빌드에 공식적으로 지원되는 유일한 프레임워크이며, `init` 명령이 자동으로 구성해 주는 프레임워크입니다. 이를 사용하면 작성자에게 상당한 이점이 있습니다.

- [Material UI 테마](https://www.npmjs.com/package/@docker/docker-mui-theme)를 사용해 Docker Desktop의 모양과 느낌을 자동으로 재현할 수 있습니다.
- 향후 이 조합을 특별히 대상으로 하는 유틸리티와 컴포넌트를 출시할 예정입니다(예: 사용자 지정 MUI 컴포넌트 또는 Docker와 상호 작용하기 위한 React 훅).

[MUI 모범 사례](mui-best-practices.md) 가이드를 읽고 앞으로도 계속 통용될 방식으로 Docker Desktop에서 MUI를 사용하는 방법을 알아보세요.

### 권장하지 않음: 다른 프레임워크

본인이나 팀에게 더 익숙하거나 재사용하려는 기존 자산이 있어서 다른 프레임워크를 선호할 수도 있습니다. 가능하기는 하지만 권장하지 않습니다. 다른 프레임워크를 사용하면 다음과 같은 결과가 따릅니다.

- Docker Desktop의 모양과 느낌을 수동으로 재현해야 합니다. 여기에는 많은 노력이 들며, Docker 테마와 충분히 비슷하지 않으면 사용자가 확장에 이질감을 느끼고 검토 과정에서 변경을 요청받을 수 있습니다.
- 유지 관리 부담이 커집니다. Docker Desktop의 테마가 변경될 때마다(어느 릴리스에서든 발생할 수 있음) 확장을 이에 맞게 수동으로 변경해야 합니다.
- 확장이 오픈 소스인 경우, 일반적인 관례를 의도적으로 피하면 커뮤니티가 기여하기 더 어려워집니다.

## 2단계: 아래 권장 사항 따르기

### MUI 모범 사례 따르기(해당하는 경우)

[MUI 모범 사례](mui-best-practices.md) 문서를 참고하세요.

### Docker 팔레트의 색상만 사용하기

로고 표시 같은 사소한 예외를 제외하고는 Docker 팔레트의 색상만 사용해야 합니다. 색상은 [스타일 가이드 문서](https://www.figma.com/file/U7pLWfEf6IQKUHLhdateBI/Docker-Design-Guidelines?node-id=1%3A28771)에서 찾을 수 있으며, 곧 MUI 테마와 CSS 변수를 통해서도 사용할 수 있습니다.

### 라이트/다크 모드에서 대응하는 색상 사용하기

색상은 팔레트의 각 변형에서 대응하는 색상이 본질적으로 같은 특성을 갖도록 선택되었습니다. 라이트 모드에서 `red-300`을 사용하는 곳에는 다크 모드에서도 `red-300`을 사용해야 합니다.

## 다음 단계

- [MUI 모범 사례](mui-best-practices.md)를 살펴봅니다.
- [확장을 게시](../extensions/index.md)하는 방법을 알아봅니다.
