<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/design/mui-best-practices/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MUI 모범 사례

이 문서는 [Material UI 테마](https://www.npmjs.com/package/@docker/docker-mui-theme)를 사용하는 권장 방식을 따르고 있다고 가정합니다.
아래 단계를 따르면 Docker Desktop과의 호환성을 최대화하고 확장 작성자로서 해야 할 작업을 최소화할 수 있습니다. 이 내용은 [UI 스타일 개요](index.md)에 있는 MUI에 한정되지 않은 가이드라인을 보완하는 것으로 보아야 합니다.

## 테마는 언제든지 바뀔 수 있다고 가정하기

UI를 최대한 매력적으로 보이게 하려고 정밀한 색상, 오프셋, 글꼴 크기로 미세 조정하려는 유혹을 이겨 내세요. 지금 하는 모든 특수화는 현재 MUI 테마를 기준으로 하므로 테마가 바뀌면 더 나빠 보일 수 있습니다. 다음을 포함해(이에 국한되지 않음) 테마의 모든 부분이 예고 없이 변경될 수 있습니다.

- 글꼴 또는 글꼴 크기
- 테두리 두께 또는 스타일
- 색상:

    - 팔레트 구성 요소(예: `red-100`)의 RGB 값이 바뀔 수 있습니다.
    - 시맨틱 색상(예: `error`, `primary`, `textPrimary` 등)이 팔레트의 다른 구성 요소를 사용하도록 변경될 수 있습니다.
    - 배경 색상(예: 페이지나 대화 상자의 배경 색상)이 바뀔 수 있습니다.

- 간격:

    - 간격 기본 단위의 크기(`theme.spacing`을 통해 노출됨). 예를 들어 사용자가 UI의 밀도를 사용자 지정할 수 있게 될 수도 있습니다.
    - 문단 또는 그리드 항목 사이의 기본 간격

향후 테마 변경에도 견고하도록 UI를 빌드하는 가장 좋은 방법은 다음과 같습니다.

- 기본 스타일을 가능한 한 적게 재정의합니다.
- 시맨틱 타이포그래피를 사용합니다. 예를 들어 타이포그래피 HTML 요소(`<a>`, `<p>`, `<h1>` 등)를 직접 사용하는 대신 적절한 `variant`를 지정한 `Typography`나 `Link`를 사용합니다.
- 미리 정해진 크기를 사용합니다. 예를 들어 크기를 픽셀로 지정하는 대신 버튼에는 `size="small"`을, 아이콘에는 `fontSize="small"`을 사용합니다.
- 시맨틱 색상을 우선 사용합니다. 예를 들어 명시적인 색상 코드보다 `error`나 `primary`를 사용합니다.
- CSS를 가능한 한 적게 작성합니다. 대신 시맨틱 마크업을 작성합니다. 예를 들어 텍스트 문단 사이에 간격을 두려면 `Typography` 인스턴스에 `paragraph` prop을 사용합니다. 다른 요소에 간격을 두려면 기본 간격이 적용된 `Stack`이나 `Grid`를 사용합니다.
- Docker Desktop UI에서 본 시각적 관용 표현을 사용합니다. Docker가 테마 변경을 테스트할 때 주로 기준으로 삼는 것이기 때문입니다.

## 사용자 지정할 때는 한곳에 모으기

때로는 Docker 디자인 시스템에 없는 UI 요소가 필요할 수 있습니다. 그런 경우 먼저 Docker에 문의하는 것을 권장합니다. 내부 디자인 시스템에 이미 있을 수도 있고, 사용 사례를 수용하도록 디자인 시스템을 확장할 수도 있습니다.

문의한 후에도 직접 빌드하기로 했다면 새 UI를 재사용할 수 있는 방식으로 정의해 보세요. 사용자 지정 UI를 한곳에서만 정의하면 향후 핵심 테마가 바뀔 때 변경하기가 더 쉽습니다. 다음을 사용할 수 있습니다.

- 기존 컴포넌트의 새 `variant`. [MUI 문서](https://mui.com/material-ui/customization/theme-components/#creating-new-component-variants)를 참고하세요.
- MUI 믹스인(테마 안에 정의된 재사용 가능한 스타일 규칙의 자유로운 묶음)
- 새 [재사용 가능한 컴포넌트](https://mui.com/material-ui/customization/how-to-customize/#2-reusable-component)

위 옵션 중 일부는 MUI 테마를 확장해야 합니다. [테마 합성](https://mui.com/material-ui/customization/theming/#nesting-the-theme)에 대한 MUI 문서를 참고하세요.

## 다음 단계

- [UI 스타일 가이드](index.md)를 살펴봅니다.
- [확장을 게시](../extensions/index.md)하는 방법을 알아봅니다.
