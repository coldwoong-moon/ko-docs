<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-integrate/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플러그인 백엔드 통신 허용하기

기본적으로 플러그인 백엔드와는 원격으로만 통신할 수 있습니다.

하지만 설치된 플러그인의 프런트엔드가 로컬에 설치된 다른 플러그인의 백엔드와 직접 통신하도록 Grafana 인스턴스를 설정할 수 있습니다. 예를 들어 이 설정을 사용하면 [캔버스 패널](../../visualizations/panels-visualizations/visualizations/canvas/index.md)이 `actions_allow_post_url` 옵션에서 허용하는 애플리케이션 리소스 API를 호출하도록 할 수 있습니다.

## 플러그인 통합하기

플러그인 간의 백엔드 통신을 활성화하려면 통신할 플러그인을 설정하세요. 설정 파일(운영 체제에 따라 `grafana.ini` 또는 `custom.ini`)에서 세미콜론을 제거하여 활성화한 다음 아래 설정 옵션을 지정합니다.

```
  actions_allow_post_url=
```

이 값은 글롭 일치를 사용하는 쉼표로 구분된 목록입니다.

- 백엔드가 있는 모든 플러그인에 대한 접근을 허용하려면 다음을 사용합니다.

```
actions_allow_post_url=/api/plugins/*
```

- 한 플러그인의 백엔드에만 접근하려면 다음을 사용합니다.

```
actions_allow_post_url=/api/plugins/<GRAFANA_SPECIAL_APP>
```
