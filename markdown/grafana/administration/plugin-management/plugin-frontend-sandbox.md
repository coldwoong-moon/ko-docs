<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-frontend-sandbox/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Plugins Frontend Sandbox로 보안 강화하기

!!! caution

    Plugin Frontend Sandbox [공개 미리 보기](https://grafana.com/docs/release-life-cycle/)는 사용 중단되었으며 Grafana 13.4에서 제거될 예정입니다.

Plugin Frontend Sandbox는 플러그인의 프런트엔드 코드가 Grafana 인터페이스에서 플러그인 자체의 영역에만 집중하도록 돕습니다.

Frontend Sandbox 안에서 실행되는 플러그인은 의도된 기능에 눈에 띄는 변화 없이 계속 정상적으로 작동해야 합니다.

## 의도된 용도

Frontend Sandbox는 Grafana 안에서 실행되는 플러그인 코드가 사용할 수 있는 브라우저 기능을 줄이는 추가 제어를 더하여 플러그인이 Grafana 인터페이스와 상호 작용하는 방식에 영향을 줍니다.

!!! warning

    신뢰하지 않는 소스의 플러그인은 절대 설치하지 마세요.

## 호환성과 요구 사항

다음 사항이 적용됩니다.

- Frontend Sandbox는 Grafana 11.5 이상에서 공개 미리 보기로 사용할 수 있습니다. 앱 플러그인, 패널 플러그인, 데이터 소스 플러그인을 포함한 모든 유형의 플러그인과 호환됩니다.
- Angular 기반 플러그인은 지원되지 않습니다.
- Grafana Labs가 개발하고 서명한 플러그인은 제외되며 샌드박스에서 실행할 수 없습니다.

## Frontend Sandbox 활성화하기

자체 호스팅 Grafana 설치의 경우 `security` 섹션의 `enable_frontend_sandbox_for_plugins` 설정 옵션을 사용하여 샌드박스에서 실행할 플러그인 ID를 추가합니다.

Grafana Cloud 사용자는 플러그인 카탈로그 페이지의 토글 스위치를 사용하여 플러그인마다 샌드박스를 활성화하거나 비활성화할 수 있습니다. 기본적으로 모든 플러그인에서 샌드박스가 비활성화되어 있습니다.

!!! note

    Frontend Sandbox를 활성화하면 특정 플러그인의 성능에 영향을 줄 수 있습니다. 플러그인을 완전히 신뢰하고 보안상의 영향을 이해하는 경우에만 샌드박스를 비활성화하세요.

## 문제 해결

Frontend Sandbox가 활성화된 상태에서 플러그인이 올바르게 작동하지 않으면 다음을 수행하세요.

1. 해당 플러그인에 대해 샌드박스를 일시적으로 비활성화합니다
1. 샌드박스 없이 플러그인이 올바르게 작동하는지 테스트합니다
1. 샌드박스를 비활성화해야만 플러그인이 작동하면 계속 사용하기 전에 신뢰할 수 있는 소스의 플러그인인지 확인합니다
1. 샌드박스와 관련된 문제를 플러그인 개발자에게 보고합니다
