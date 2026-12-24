<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/testdata/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# TestData 데이터 소스 설정하기

이 문서에서는 TestData 데이터 소스를 설정하는 방법을 설명합니다. TestData에는 외부 연결이나 인증이 필요하지 않으므로 설정할 것이 거의 없습니다.

데이터 소스 관리에 대한 일반적인 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

데이터 소스를 추가하고 설정하려면 Organization administrator 역할이 있어야 합니다.

## 데이터 소스 추가하기

TestData 데이터 소스를 추가하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `TestData`를 입력합니다.
1. **TestData**를 선택합니다.
1. **Add new data source**를 클릭합니다.

데이터 소스의 **Settings** 탭으로 이동합니다.

## 설정 옵션

TestData에는 모든 데이터 소스에 공통된 표준 옵션 외에 다른 설정이 필요하지 않습니다.

| 설정 | 설명 |
| ----------- | ------------------------------------------------------------------------ |
| **Name** | 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. |
| **Default** | 새 패널에서 이 데이터 소스를 미리 선택할지 여부를 정의합니다. |

## 연결 확인하기

**Save & test**를 클릭하여 데이터 소스를 확인합니다. 테스트가 성공하면 다음 메시지가 표시됩니다.

**Data source is working**

테스트가 실패하면 일반적인 문제와 해결 방법은 [TestData 문제 해결하기](https://grafana.com/docs/grafana/latest/datasources/testdata/troubleshooting/)를 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다. 프로비저닝에 대한 자세한 내용은 [데이터 소스 프로비저닝하기](../../../administration/provisioning/index.md#data-sources)를 참고하세요.

TestData에는 `jsonData`나 `secureJsonData` 필드가 필요하지 않습니다.

**YAML 예제**

```yaml
apiVersion: 1

datasources:
  - name: TestData
    type: grafana-testdata-datasource
    access: proxy
```

## Terraform으로 프로비저닝하기

Terraform으로 데이터 소스를 프로비저닝하려면 [`grafana_data_source` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 사용합니다.

```hcl
resource "grafana_data_source" "testdata" {
  name = "TestData"
  type = "grafana-testdata-datasource"
}
```

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.

## 다음 단계

TestData 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- 사용할 수 있는 33개 시나리오로 [쿼리를 작성](https://grafana.com/docs/grafana/latest/datasources/testdata/query-editor/)하여 시뮬레이션된 데이터를 생성합니다.
- [템플릿 변수를 사용](../template-variables/index.md)하여 재사용할 수 있는 동적 대시보드를 만듭니다.
- [경보를 설정](https://grafana.com/docs/grafana/latest/datasources/testdata/alerting/)하여 시뮬레이션된 데이터로 경보 규칙의 프로토타입을 만들고 테스트합니다.
- 데이터 소스에 문제가 발생하면 [문제를 해결](https://grafana.com/docs/grafana/latest/datasources/testdata/troubleshooting/)합니다.
