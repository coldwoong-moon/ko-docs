<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/testdata/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# TestData 데이터 소스

모든 대시보드는 데이터에서 시작하며, TestData 데이터 소스는 데이터를 즉시 제공합니다. TestData는 Grafana에 번들로 포함되어 있으므로 설치할 필요 없이 바로 사용할 수 있습니다. 외부 연결 없이 모든 [패널](../../visualizations/panels-visualizations/index.md)에 사용할 시뮬레이션된 시계열, 로그, 트레이스 등을 생성합니다. 대시보드의 프로토타입을 만들고, 까다로운 예외 상황으로 시각화를 시험하고, 경보 규칙을 실험하고, 다른 사람이 재현할 수 있는 방식으로 문제를 재현하는 데 사용하세요.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 로그 | 예 |
| 경보 | 예 |
| 어노테이션 | 예 |

## 시작하기

다음 페이지는 TestData 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [TestData 데이터 소스 설정하기](configure/index.md): 설정 및 프로비저닝 지침.
- [TestData 쿼리 편집기](https://grafana.com/docs/grafana/latest/datasources/testdata/query-editor/): 사용할 수 있는 33개 시나리오와 옵션 전체에 대한 참조.
- [TestData 경보](https://grafana.com/docs/grafana/latest/datasources/testdata/alerting/): 시뮬레이션된 데이터로 경보 규칙의 프로토타입을 만들고 테스트하기.
- [TestData 템플릿 변수](template-variables/index.md): 대시보드 변수와 함께 TestData 사용하기.
- [TestData 어노테이션](annotations/index.md): 시뮬레이션된 어노테이션 이벤트 생성하기.
- [TestData 문제 해결하기](https://grafana.com/docs/grafana/latest/datasources/testdata/troubleshooting/): 일반적인 문제의 해결 방법.

## 추가 기능

데이터 소스를 추가한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 시나리오를 실행합니다.
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 추가하여 쿼리 결과를 조작합니다.
- 프로토타입과 데모를 위해 시뮬레이션된 데이터로 [대시보드](../../visualizations/dashboards/build-dashboards/index.md)를 만듭니다.

## 미리 만들어진 대시보드

TestData에는 스트리밍 데이터 시나리오를 보여 주는 번들 대시보드가 포함되어 있습니다.

대시보드를 가져오려면 다음을 수행합니다.

1. 데이터 소스의 [설정 페이지](configure/index.md)로 이동합니다.
1. **Dashboards** 탭을 선택합니다.
1. **Streaming Example** 대시보드의 **Import**를 클릭합니다.

가져온 대시보드를 맞춤 설정하려면 먼저 다른 이름으로 저장하세요. 그러지 않으면 Grafana를 업그레이드할 때 맞춤 설정한 내용이 덮어써질 수 있습니다.

## 테스트 데이터로 문제 보고하기

시계열 데이터 렌더링과 관련된 문제를 GitHub에 보고하는 경우 TestData 데이터 소스를 사용하여 문제를 재현하세요. 이렇게 하면 개발자가 문제를 더 쉽게 재현하고 해결할 수 있습니다.

## 사용자 지정 버전의 TestData 사용하기

Grafana와 함께 제공되는 것과 다른 버전의 TestData를 사용하려면 번들 버전을 로드하지 않도록 Grafana를 설정할 수 있습니다. 이렇게 하면 TestData를 외부 플러그인으로 설치하고 수명 주기를 독립적으로 관리할 수 있습니다.

이를 활성화하려면 다음을 수행합니다.

1. 플러그인의 `as_external` 설정 필드를 `true`로 설정합니다.

    ```ini
    [plugin.grafana-testdata-datasource]
    as_external = true
    ```

1. Grafana를 재시작합니다.

기본 설정에서 Grafana는 번들로 포함된 핵심 버전의 TestData를 로드합니다. `as_external`이 `true`로 설정되어 있지 않으면 외부에서 설치한 버전은 효과가 없습니다.

## 플러그인 업데이트

TestData는 Grafana와 함께 제공되는 핵심 플러그인입니다. Grafana 인스턴스를 업그레이드하면 자동으로 업데이트됩니다.

TestData를 [외부 플러그인](#use-a-custom-version-of-testdata)으로 사용하는 경우 **Administration** > **Plugins and data** > **Plugins**로 이동하여 업데이트를 확인합니다.

!!! note

    Grafana Cloud에서는 플러그인이 자동으로 업데이트됩니다.
